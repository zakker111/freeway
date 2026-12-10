#!/usr/bin/env node
// Re-checks every provider's free claim against what its own endpoints say,
// and reports drift. Free tiers rotate without notice (Requesty's lineup
// dropped novita/ling-3.1-flash while the table still offered it), so the
// catalogs that prove "free" are re-read here instead of trusted from the
// last verification.
//
// What each check can actually prove:
// - openrouter: the public catalog still lists free chat models (pricing).
// - requesty: the public catalog still prices every allowlisted id at $0,
//   and every fallback is still free (its lineup is the one that rotates).
// - ovh: the keyless endpoint still answers without auth, still lists every
//   fallback, and the allow patterns still match something live.
// - key-gated providers (groq, gemini, cohere, sambanova, aionlabs, zai,
//   freeai, cloudflare): only checked when their key (and account, for
//   Cloudflare) is in the environment. Then every fallback must be listed
//   live and pass the provider's own allow/deny gate.
// - local Ollama has nothing remote to check.
//
// What no endpoint can prove is listed as MANUAL in the report instead of
// being silently skipped: the OpenRouter zero-purchase Terms conflict, card
// requirements, unpublished quotas. Those need a human in a signup flow.
//
// Exit 1 when something that was free now bills (or vanished); exit 0
// otherwise. A fetch that fails outright (timeout, 5xx, bad JSON) warns and
// passes: a flaky endpoint must not turn a green branch red, and the same
// rule as scripts/check-release-drift.mjs applies. A 401/403 on an endpoint
// that used to be public IS drift — the free claim changed — so that fails.
// When the Requesty check fails, `npm run refresh:requesty` rewrites the
// allowlist in the shared table (daily automation opens the PR for you).
//
// Both editions share the one table in lib/providers.mjs (the cloud Worker
// adapts it), so only one table is checked.
//
// Usage:
//   node scripts/check-free-claims.mjs
//
// No dependencies; plain Node 20+.

import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  PROVIDERS,
  accountFor,
  headersFor,
  isAllowedModel,
  keyFor,
  modelsUrl,
} from '../lib/providers.mjs';
import { isChatModel, isFreeModel } from '../lib/models.mjs';

const TIMEOUT_MS = 20_000;

/**
 * Claims no endpoint can verify. Each names the provider, the open question,
 * and the signup-flow check that would settle it. Printed with every report
 * so "the script passed" is never read as "everything is verified".
 */
export const MANUAL = [
  {
    id: 'openrouter-terms',
    claim: 'OpenRouter :free access with zero purchases',
    how: 'the :free quotas are documented, but the Terms also say API calls need purchased credits',
  },
  {
    id: 'cohere-card',
    claim: 'Cohere trial key with no card',
    how: 'Cohere publishes the trial quota but does not confirm no card is needed',
  },
  {
    id: 'sambanova-plans',
    claim: 'SambaNova free use for a new account',
    how: 'the rate-limit docs describe free use, but the plans page asks for a payment method first',
  },
  {
    id: 'zai-quota',
    claim: 'Z.AI GLM-4.7-Flash quota and no-card signup',
    how: 'the model is listed at zero price, but no public quota and no confirmed card-free signup exist',
  },
  {
    id: 'aionlabs-card',
    claim: 'Aion Labs free API with no card',
    how: 'the pricing page says no card, but the rate-limits page now requires verifying a payment card (never charged) to activate the free allowance',
  },
];

/**
 * The Requesty allowlist is one anchored alternation of exact ids. Split it
 * back into the ids it was built from so the live catalog can be compared
 * against them. Null when the shape changed — the caller reports that as a
 * skip, not as a pass, so a format change cannot silently disable the check.
 */
export function allowlistedIds(provider) {
  const source = String(provider?.allow?.[0] ?? '');
  const match = /^\/\^\(\?:([\s\S]*)\)\$\/i$/.exec(source);
  if (!match || provider.allow.length !== 1) return null;
  return match[1].split('|').map((id) => id.replace(/\\(.)/g, '$1'));
}

/** Live catalog ids from the OpenAI `{data:[{id}]}` shape every checked provider returns. */
export function liveIds(body) {
  const list = Array.isArray(body?.data) ? body.data : [];
  return list.map((model) => (typeof model === 'string' ? model : model?.id)).filter((id) => typeof id === 'string' && id);
}

/** Models the Requesty free rule accepts: chat API, $0 in and out, not a media/rerank id. */
export function requestyFreeIds(provider, models) {
  return (Array.isArray(models) ? models : [])
    .filter((model) => model && (model.api === undefined || model.api === 'chat'))
    .filter((model) => Number(model.input_price) === 0 && Number(model.output_price) === 0)
    .map((model) => model.id)
    .filter((id) => typeof id === 'string' && id)
    .filter((id) => !(provider.deny ?? []).some((pattern) => pattern.test(id)));
}

/** OpenRouter: the priced catalog must still contain free chat models. */
export function checkOpenRouter(models) {
  const list = Array.isArray(models) ? models : [];
  const free = list.filter((model) => isFreeModel(model) && isChatModel(model));
  if (free.length === 0) {
    return { status: 'drift', detail: `the public catalog lists ${list.length} models and none is a free chat model` };
  }
  return { status: 'ok', detail: `${free.length} free chat models in the public catalog` };
}

/** Requesty: every allowlisted id must still be $0, and every fallback with it. */
export function checkRequesty(provider, models) {
  const list = Array.isArray(models) ? models : [];
  const expected = allowlistedIds(provider);
  if (!expected) {
    return { status: 'skipped', detail: 'the allowlist is no longer a single id alternation; the parser needs updating' };
  }
  if (list.length === 0) {
    return { status: 'unreachable', detail: 'the public catalog listed no models; not counted as drift' };
  }
  const free = new Set(requestyFreeIds(provider, models));
  if (free.size === 0) {
    return { status: 'drift', detail: `the public catalog lists ${list.length} models and none is $0` };
  }
  const billed = expected.filter((id) => !free.has(id));
  const fallbacks = (provider.fallbackModels ?? []).filter((id) => !free.has(id));
  if (billed.length > 0 || fallbacks.length > 0) {
    const names = [...new Set([...fallbacks, ...billed])].join(', ');
    return { status: 'drift', detail: `no longer $0 in the public catalog: ${names}` };
  }
  const fresh = [...free].filter((id) => !expected.includes(id));
  const suffix = fresh.length > 0 ? `; new $0 ids not offered yet: ${fresh.join(', ')}` : '';
  return { status: 'ok', detail: `${expected.length} allowlisted ids still $0${suffix}` };
}

/**
 * A keyless or keyed catalog must still list every fallback, and the allow
 * patterns must still match something live — otherwise the picker offers ids
 * the provider no longer serves.
 */
export function checkPresence(provider, body) {
  const ids = liveIds(body);
  if (ids.length === 0) {
    return { status: 'unreachable', detail: 'the catalog listed no models; not counted as drift' };
  }
  const missing = (provider.fallbackModels ?? []).filter((id) => !ids.includes(id));
  if (missing.length > 0) {
    return { status: 'drift', detail: `fallback no longer listed: ${missing.join(', ')}` };
  }
  const refused = (provider.fallbackModels ?? []).filter((id) => !isAllowedModel(provider, id));
  if (refused.length > 0) {
    return { status: 'drift', detail: `fallback refused by the provider's own gate: ${refused.join(', ')}` };
  }
  const matched = ids.filter((id) => isAllowedModel(provider, id));
  if (matched.length === 0) {
    return { status: 'drift', detail: `the allow patterns match nothing in the ${ids.length} live ids` };
  }
  return { status: 'ok', detail: `${matched.length} live ids pass the gate, fallbacks all listed` };
}

async function defaultFetchJson(url, headers) {
  const response = await fetch(url, {
    headers: { accept: 'application/json', ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return { status: response.status, body: await response.json() };
}

/**
 * Check one provider. `fetchJson` is injectable so tests can answer without
 * touching the network; `env` carries the keys a key-gated check needs.
 */
export async function checkProvider(provider, { fetchJson = defaultFetchJson, env = process.env } = {}) {
  if (provider.freePolicy === 'local') {
    return { id: provider.id, status: 'ok', detail: 'local daemon — free by definition, nothing remote to check' };
  }
  // OpenRouter and Requesty prove free-ness from public pricing, so they are
  // always checked; every other keyed provider needs its key in the
  // environment (anonymous providers are never keyed).
  const needsKey = !provider.anonymous && provider.freePolicy !== 'pricing' && provider.id !== 'requesty';
  let key = '';
  if (needsKey) {
    key = keyFor(provider, {}, env);
    const missing = !key ? provider.keyName : provider.accountEnv;
    if (!key || (provider.requiresAccount && !accountFor(provider, {}, env))) {
      return { id: provider.id, status: 'skipped', detail: `needs ${missing} in the environment` };
    }
  }

  let status;
  let body;
  try {
    ({ status, body } = await fetchJson(modelsUrl(provider, env), headersFor(provider, key)));
  } catch (error) {
    return { id: provider.id, status: 'unreachable', detail: `catalog request failed (${error?.message || error}); not counted as drift` };
  }
  if (status === 401 || status === 403) {
    if (needsKey) {
      return { id: provider.id, status: 'key-error', detail: `catalog answered ${status}; the key in the environment is rejected` };
    }
    return { id: provider.id, status: 'drift', detail: `the public catalog answered ${status}; the keyless claim changed` };
  }
  if (status < 200 || status >= 300) {
    return { id: provider.id, status: 'unreachable', detail: `catalog answered ${status}; not counted as drift` };
  }
  if (!Array.isArray(body?.data)) {
    return { id: provider.id, status: 'unreachable', detail: 'the catalog answered in an unknown shape; not counted as drift' };
  }

  if (provider.id === 'openrouter') return { id: provider.id, ...checkOpenRouter(body.data) };
  if (provider.id === 'requesty') return { id: provider.id, ...checkRequesty(provider, body.data) };
  return { id: provider.id, ...checkPresence(provider, body) };
}

const LINE = { ok: 'ok', drift: 'DRIFT', skipped: 'SKIP', unreachable: 'UNREACHABLE', 'key-error': 'KEY-ERROR' };

/**
 * Check every provider and report. Resolves to exit code 1 only on drift;
 * unreachable endpoints, missing keys and key errors warn and pass, so a
 * flaky network or an unset secret never turns a green branch red.
 */
export async function run({ fetchJson = defaultFetchJson, env = process.env, providers = PROVIDERS } = {}) {
  const results = [];
  for (const provider of providers) {
    results.push(await checkProvider(provider, { fetchJson, env }));
  }
  const lines = results.map((result) => `${LINE[result.status] ?? result.status} ${result.id} — ${result.detail}`);
  for (const item of MANUAL) lines.push(`MANUAL ${item.id} — ${item.claim}: ${item.how}.`);
  const drift = results.filter((result) => result.status === 'drift');
  const summary = drift.length > 0
    ? `${drift.length} drifted: ${drift.map((result) => result.id).join(', ')}`
    : 'no drift';
  return { code: drift.length > 0 ? 1 : 0, results, lines, summary };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const { code, lines, summary } = await run();
  for (const line of lines) console.log(line);
  console.log(summary);
  process.exitCode = code;
}
