// Cloud edition of Freeway — a single Cloudflare Worker module.
//
// What this keeps from the desktop app: free models only, the light toned
// page, one server-side proxy so the key never sits in the HTML, browser-local
// chats and files, and the browser-side GitHub rail. What it drops, because a
// Worker cannot do it: filesystem tools, the command runner, managed dev
// servers, and server-side GitHub tools. The GitHub rail calls api.github.com
// from the page with a session-only token.
//
// The cloud edition is guest-only: there is no account login, no server-side
// chat history, no account files and no portable preview shares.
//
// Routes
//   GET    /                         the page (served from ./public)
//   GET    /healthz                  200 "ok"
//   GET    /api/config               version, server keys and limits
//   GET    /api/models?provider=…    free models only, already priced and sorted
//   GET    /api/quota                OpenRouter free-request allowance
//   GET    /api/budget               this visitor's shared-key turns left today
//   GET    /api/status               per-attempt timeouts and their running total
//   POST   /api/chat                 { model, messages } -> SSE or JSON
//
// The key comes from env.OPENROUTER_API_KEY when the deployment has it, and
// otherwise from an `x-openrouter-key` header the page sends only for that
// request. Either way it is never stored, logged or echoed back.

import { compactMessages } from '../lib/memory.mjs';
import { cleanImages, isChatModel, isFreeModel, recentImages, toUpstreamMessage } from '../lib/models.mjs';
import { withToolInstruction } from '../lib/tool-prompt.mjs';
import { scrubSecrets } from '../lib/redact.mjs';
import {
  PROVIDERS as SHARED_PROVIDERS,
  isAllowedModel,
  freePlanLabel,
  limitLines,
} from '../lib/providers.mjs';

const VERSION = '2.38.33-cloud';
const UPSTREAM = 'https://openrouter.ai/api/v1';
const MAX_BODY_BYTES = 1_500_000;
const MAX_MESSAGES = 60;
const MAX_TOTAL_CHARS = 56000;
const CATALOG_TTL_MS = 10 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 30;
// A deployment key is paid for by the owner and shared by everyone, so a turn
// that spends it is fenced to this site, budgeted per visitor, and capped in size.
const VISITOR_DAILY_LIMIT = 40;
const SHARED_TURN_TOKENS = 1024;
// The same three waits as the desktop app, for the same reason: a provider that
// says nothing must not hold the request open until the edge gives up. Headers
// arrive within 20 seconds, a started stream must not go quiet for 30, and the
// 120-second budget covers every model attempt this request makes instead of
// being paid again on each one. The env names are the desktop app's, so a test
// and an operator use one vocabulary.
const FIRST_BYTE_MS = 20_000;
const STREAM_IDLE_MS = 30_000;
const TURN_BUDGET_MS = 120_000;

// Exported so a test can assert the defaults without waiting 20 seconds for one.
export const TIMEOUTS = { firstByteMs: FIRST_BYTE_MS, idleMs: STREAM_IDLE_MS, budgetMs: TURN_BUDGET_MS };

// Session telemetry, the same shape the desktop keeps in lib/status.mjs: which
// wait ended each model attempt, and a running total per wait since this
// isolate started. In memory only, so a cold start begins clean and no usage
// history outlives the isolate.
const STATUS_MAX_ENTRIES = 60;
const STATUS_STARTED_AT = Date.now();
const STATUS_KINDS = new Set(['ok', 'rate-limit', 'upstream', 'request', 'network', 'stream', 'credit']);
const TIMEOUT_KEYS = { 'first-byte': 'firstByte', idle: 'idle', budget: 'budget', 'cut-off': 'cutOff' };
const statusAttempts = [];
const statusTimeouts = { firstByte: 0, idle: 0, budget: 0, cutOff: 0 };

// An upstream refusal, named the way the desktop names it.
function attemptStatus(status) {
  if (status === 429) return 'rate-limit';
  if (status === 401 || status === 402 || status === 403) return 'credit';
  if (status >= 500) return 'upstream';
  return 'request';
}

// One row per model attempt. `timeout` stays null unless a limit ended the
// attempt, so the route can say which wait fired instead of leaving it to be
// inferred from the latency.
function recordAttempt({ model, provider = null, attempt = 1, status = 'request', ms = null, timeout = null }) {
  const wait = Object.prototype.hasOwnProperty.call(TIMEOUT_KEYS, timeout) ? timeout : null;
  const entry = {
    at: new Date().toISOString(),
    model: typeof model === 'string' && model.trim() ? model.trim().slice(0, 120) : null,
    provider: typeof provider === 'string' && provider.trim() ? provider.trim().slice(0, 60) : null,
    attempt: Number.isInteger(attempt) && attempt > 0 ? attempt : 1,
    status: STATUS_KINDS.has(status) ? status : 'request',
    ms: Number.isFinite(ms) ? Math.max(0, Math.round(ms)) : null,
    timeout: wait,
  };
  if (wait) statusTimeouts[TIMEOUT_KEYS[wait]] += 1;
  statusAttempts.push(entry);
  // The buffer is bounded; the totals above are not.
  if (statusAttempts.length > STATUS_MAX_ENTRIES) {
    statusAttempts.splice(0, statusAttempts.length - STATUS_MAX_ENTRIES);
  }
  return entry;
}

function statusSummary() {
  const total = statusAttempts.length;
  const ok = statusAttempts.filter((entry) => entry.status === 'ok').length;
  const timed = statusAttempts.filter((entry) => Number.isFinite(entry.ms));
  return {
    since: new Date(STATUS_STARTED_AT).toISOString(),
    requests: total,
    ok,
    failed: total - ok,
    // null rather than 0 when nothing has happened: "no data" is not "0%".
    successRate: total ? Math.round((ok / total) * 100) : null,
    avgMs: timed.length ? Math.round(timed.reduce((sum, entry) => sum + entry.ms, 0) / timed.length) : null,
    slowestMs: timed.length ? Math.max(...timed.map((entry) => entry.ms)) : null,
    // Cumulative for this isolate, outliving the bounded rows above: these are
    // the numbers a limit is tuned against.
    timeouts: {
      firstByte: statusTimeouts.firstByte,
      idle: statusTimeouts.idle,
      budget: statusTimeouts.budget,
      cutOff: statusTimeouts.cutOff,
      total: statusTimeouts.firstByte + statusTimeouts.idle + statusTimeouts.budget + statusTimeouts.cutOff,
    },
  };
}

const BASE_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'cache-control': 'no-store',
};

const PAGE_CSP = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  // blob: is the composer's attachment: it is compressed from a
  // URL.createObjectURL(file) URL before it is sent.
  "img-src 'self' data: blob:",
  "connect-src 'self' https://api.github.com",
  "frame-src https:",
  "base-uri 'none'",
  // Guest-only cloud: nothing posts anywhere.
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

// ---------------------------------------------------------------- catalog

let catalogCache = { at: 0, models: [], error: null };
// OpenRouter's per-key quota, shared by every visitor on a server key. Keep the
// exact key with the entry: a short suffix is not an identity, and two keys that
// happen to share one must never share cached quota data.
let quotaCache = { at: 0, key: '', data: null };
const hits = new Map();

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...BASE_HEADERS,
      ...extra,
    },
  });
}

/** Turn either Retry-After form (seconds or HTTP date) into the provider's delay. */
function retryAfterMsFrom(headers, fallbackMs = 2_000) {
  const raw = headers?.get?.('retry-after');
  if (raw) {
    const seconds = Number(raw);
    if (Number.isFinite(seconds) && seconds > 0) return Math.round(seconds * 1000);
    const date = Date.parse(raw);
    if (Number.isFinite(date)) {
      const wait = date - Date.now();
      if (wait > 0) return wait;
    }
  }
  return Math.min(Math.max(Number(fallbackMs) || 2_000, 1), 2_000);
}

function retryHeader(ms) {
  return ms ? { 'retry-after': String(Math.max(1, Math.ceil(ms / 1000))) } : {};
}

function msUntilUtcMidnight() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime();
}

/** OpenRouter writes prices as strings of dollars per token; free means "0". */
function isFree(model) {
  return isFreeModel(model);
}

/**
 * Free *and* able to hold a conversation. The chat-output rule lives in the
 * shared model helpers, so the desktop picker and this page answer alike.
 */
function isFreeChatModel(model) {
  return isFree(model) && isChatModel(model);
}

function isExpired(model, now = Date.now()) {
  if (!model?.expiration_date) return false;
  const at = Date.parse(model.expiration_date);
  return Number.isFinite(at) && at <= now;
}

function toPicker(model) {
  return {
    id: model.id,
    name: model.name ?? model.id,
    vendor: String(model.id).split('/')[0],
    context: model.context_length ?? 0,
    maxOutput: model?.top_provider?.max_completion_tokens ?? null,
    tools: Array.isArray(model?.supported_parameters) && model.supported_parameters.includes('tools'),
    vision:
      Array.isArray(model?.architecture?.input_modalities) &&
      model.architecture.input_modalities.includes('image'),
  };
}

async function loadCatalog(env, force = false) {
  const fresh = Date.now() - catalogCache.at < CATALOG_TTL_MS;
  if (!force && fresh && catalogCache.models.length) return catalogCache;
  // /api/config waits for this call, so it must never outlive the edge's own
  // patience: a slow catalog used to reach the ~5s limit and turn the first
  // visitor's page load into "Site unavailable" instead of a degraded page.
  let res;
  try {
    res = await fetch(`${baseFor(getProvider('openrouter'), env)}/models`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(2_500),
    });
  } catch (error) {
    catalogCache = {
      at: Date.now() - CATALOG_TTL_MS + 30_000,
      models: catalogCache.models,
      error: scrubSecrets(`catalog fetch failed: ${String(error?.message ?? error).slice(0, 160)}`),
    };
    return catalogCache;
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    catalogCache = {
      at: Date.now() - CATALOG_TTL_MS + 30_000, // retry in 30s, not 10min
      models: catalogCache.models,
      error: scrubSecrets(`catalog ${res.status}: ${text.slice(0, 200)}`),
    };
    return catalogCache;
  }
  let body;
  try {
    body = await res.json();
  } catch {
    // A proxy or provider can answer 200 with an HTML error page or a truncated
    // body. Keep the last good catalog and retry soon instead of turning every
    // /api/models request into a generic 500.
    catalogCache = {
      at: Date.now() - CATALOG_TTL_MS + 30_000,
      models: catalogCache.models,
      error: 'catalog returned invalid JSON',
    };
    return catalogCache;
  }
  const models = Array.isArray(body?.data) ? body.data : [];
  catalogCache = { at: Date.now(), models, error: null };
  return catalogCache;
}

async function freeModels(env) {
  const { models } = await loadCatalog(env);
  return models
    .filter((m) => isFreeChatModel(m) && !isExpired(m))
    .map(toPicker)
    .sort((a, b) => (b.context - a.context) || a.id.localeCompare(b.id));
}

// ---------------------------------------------------------------- helpers

/** Browser requests carrying a shared key must come from this site. */
function isSameOriginRequest(request, expectedOrigin) {
  const origin = request.headers.get('origin');
  // A non-browser client has no Origin header; the per-visitor budget still applies.
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(expectedOrigin).origin;
  } catch {
    return false;
  }
}

function clientIp(request) {
  return request.headers.get('cf-connecting-ip') || 'local';
}

function overRate(ip) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

// ------------------------------------------------------------- providers
// Single source of truth: the table lives in lib/providers.mjs. This file
// keeps only the adapter below, the public list, and the per-request URL
// helpers — policy, plans, patterns and notes exist exactly once.
// Desktop field names are aliased to the ones the Worker code already uses
// (keyName -> keyEnv, baseUrl -> base, freePolicy -> policy, fallbackModels
// -> fallback), so nothing else in this file changes. Ollama stays
// desktop-only: a Worker cannot reach 127.0.0.1.
function adaptProvider(provider) {
  return {
    ...provider,
    keyEnv: provider.keyName,
    base: provider.baseUrl,
    policy: provider.freePolicy,
    fallback: provider.fallbackModels,
  };
}

/** The shared table minus Ollama, with the field names the Worker uses. */
export const PROVIDERS = Object.fromEntries(
  SHARED_PROVIDERS.filter((provider) => !provider.local).map((provider) => [provider.id, adaptProvider(provider)]),
);

function getProvider(id) {
  return Object.prototype.hasOwnProperty.call(PROVIDERS, id) ? PROVIDERS[id] : null;
}

/** Same gate as before: pricing is decided by the live catalog, not patterns. */
function isAllowed(provider, id) {
  if (provider.freePolicy === 'pricing') return true;
  return isAllowedModel(provider, id);
}

function providerList() {
  return Object.values(PROVIDERS).map((provider) => ({
    id: provider.id,
    label: provider.label,
    keyHint: provider.keyHint,
    keysUrl: provider.keysUrl,
    requiresAccount: Boolean(provider.requiresAccount),
    accountHint: provider.accountHint ?? '',
    freePlan: provider.freePlan,
    planLabel: freePlanLabel(provider.freePlan),
    limitLines: limitLines(provider),
    anonymous: Boolean(provider.anonymous),
    tier: provider.policy === 'pricing' ? 'verified' : 'free-tier',
    note: provider.note,
  }));
}

function baseFor(provider, env, account = '') {
  const override = String(env?.[`${provider.id.toUpperCase()}_BASE_URL`] ?? '').trim();
  const raw = (override || provider.base).replace('{account}', account ? encodeURIComponent(account) : '');
  return raw.replace(/\/+$/, '');
}

function modelsUrlFor(provider, env, account = '') {
  return `${baseFor(provider, env, account)}/models`;
}

function chatUrlFor(provider, env, account = '') {
  return `${baseFor(provider, env, account)}${provider.chatPath ?? '/chat/completions'}`;
}

// A turn may try at most three models, all from the same provider. This is a
// small retry budget, not a provider fallback chain: the page's provider choice
// is a decision, and a model that cannot answer is the only thing we replace.
const RETRY_MODEL_LIMIT = 3;
const RETRY_CATALOG_TTL_MS = 5 * 60_000;
const retryCatalogCache = new Map();

function retryableStatus(status) {
  return status === 404 || status === 429 || status >= 500;
}

function keyTag(key) {
  return String(key ?? '').slice(-8);
}

/**
 * Extra model ids the selected provider can offer. OpenRouter's live free
 * catalog is authoritative. For allowlist providers, prefer the seeded list;
 * only ask /models when there is no seeded list, so a normal turn does not add
 * a second network request. The cache is keyed by a key suffix, never the key.
 */
async function fallbackIds(provider, key, env, account) {
  if (provider.fallback?.length) return provider.fallback;
  const cacheKey = `${provider.id}:${keyTag(key)}`;
  const cached = retryCatalogCache.get(cacheKey);
  if (cached && Date.now() - cached.at < RETRY_CATALOG_TTL_MS) return cached.ids;
  try {
    const ids = (await remoteModels(provider, key, env, account)).map((model) => model.id);
    if (retryCatalogCache.size >= 100) retryCatalogCache.clear();
    retryCatalogCache.set(cacheKey, { at: Date.now(), ids });
    return ids;
  } catch {
    // A failed catalog request must not replace the actual chat error.
    return [];
  }
}

async function sameProviderChain(provider, wanted, env, key, account, enabled) {
  if (!enabled) return [wanted];
  const chain = [wanted];
  const add = (id) => {
    if (chain.length >= RETRY_MODEL_LIMIT) return;
    if (typeof id !== 'string' || !id || chain.includes(id)) return;
    if (!isAllowed(provider, id)) return;
    chain.push(id);
  };
  try {
    if (provider.id === 'openrouter') {
      for (const model of await freeModels(env)) add(model.id);
    } else {
      for (const id of await fallbackIds(provider, key, env, account)) add(id);
    }
  } catch {
    // The requested model is still a valid single attempt if a catalog fails.
  }
  return chain;
}

/** The second credential: server env first, then the per-request header. */
function accountForRequest(request, env, provider) {
  if (!provider.accountEnv) return '';
  const server = String(env?.[provider.accountEnv] ?? '').trim();
  if (server) return server;
  return String(request.headers.get('x-provider-account') ?? '').trim();
}

/** Server env key first (Sites secret), then the per-request header from the page. */
function resolveKey(request, env, provider) {
  // A public endpoint has no key on either side; say so, rather than reporting
  // the missing secret the deployment does not need.
  if (provider.anonymous) return { key: '', source: 'anonymous' };
  const server = String(env?.[provider.keyEnv] ?? '').trim();
  if (server) return { key: server, source: 'server' };
  const header = String(request.headers.get('x-provider-key') ?? '').trim();
  if (header) return { key: header, source: 'browser' };
  return { key: '', source: 'none' };
}

async function remoteModels(provider, key, env, account = '') {
  const response = await fetch(modelsUrlFor(provider, env, account), {
    headers: {
      ...(key ? { authorization: `Bearer ${key}` } : {}),
      accept: 'application/json',
    },
    signal: AbortSignal.timeout(15_000),
  });
  // A rejected key is not an absent /models route: do not answer it with the
  // fallback list, or a bad key looks like a working provider.
  if (response.status === 401 || response.status === 403) {
    throw Object.assign(new Error(`${provider.label} rejected the key.`), { code: 'key_rejected' });
  }
  let ids = [];
  if (response.ok) {
    const body = await response.json().catch(() => ({}));
    ids = (Array.isArray(body?.data) ? body.data : []).map((model) => model?.id).filter(Boolean);
  }
  // Gemini's OpenAI layer may not expose /models; its native endpoint does.
  if (ids.length === 0 && provider.nativeBase) {
    const native = await fetch(`${provider.nativeBase}/models?key=${encodeURIComponent(key)}`, {
      signal: AbortSignal.timeout(15_000),
    });
    if (native.ok) {
      const body = await native.json().catch(() => ({}));
      ids = (Array.isArray(body?.models) ? body.models : [])
        .filter((model) => (model?.supportedGenerationMethods ?? []).includes('generateContent'))
        .map((model) => String(model?.name ?? '').replace(/^models\//, ''))
        .filter(Boolean);
    }
  }
  // A compatibility layer that hides /models (Cohere's) still gets a picker.
  if (ids.length === 0 && Array.isArray(provider.fallback)) ids = provider.fallback;

  return ids
    .filter((id) => isAllowed(provider, id))
    .sort((a, b) => a.localeCompare(b))
    .map((id) => ({ id, name: id, context: 0, tools: true }));
}

function publicError(status, code, message, extra = {}) {
  // Upstream bodies sometimes quote the credential they rejected. No error
  // path — chat, catalog, auth or a catch-all — may pass that through.
  return json(
    { error: code, message: scrubSecrets(String(message)), ...extra },
    status,
    retryHeader(extra.retryAfterMs),
  );
}

function perVisitorLimit(env) {
  const configured = Number(env?.VISITOR_DAILY_LIMIT);
  return Number.isFinite(configured) && configured > 0
    ? Math.min(Math.round(configured), 10_000)
    : VISITOR_DAILY_LIMIT;
}

const BUDGET_SCHEMA = `CREATE TABLE IF NOT EXISTS budget (
  day TEXT NOT NULL,
  ip TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, ip)
)`;

// One row per visitor per UTC day. Only turns the deployment pays for are
// counted: a visitor chatting on their own pasted key spends their own quota.
// A missing IP or a broken database allows the turn rather than failing closed
// on something that is not the visitor's fault.
/** Today's row for one visitor. Reading it never changes it. */
async function budgetRow(env, ip) {
  const day = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(BUDGET_SCHEMA).run();
  const counted = await env.DB.prepare('SELECT used FROM budget WHERE day = ? AND ip = ?')
    .bind(day, ip)
    .all();
  return { day, used: Number(counted?.results?.[0]?.used) || 0 };
}

/**
 * What is left of this visitor's shared-key turns today, for the Status panel.
 * It reports, it does not spend: the page calls this before and after a turn.
 */
async function budgetStatus(env, request) {
  const limit = perVisitorLimit(env);
  // Every server-keyed turn is charged, not just OpenRouter's, so the Status
  // panel has to be active whenever any provider has a deployment key.
  const active = deploymentKeyIds(env).length > 0;
  const day = new Date().toISOString().slice(0, 10);
  const idle = { active, limit, used: 0, remaining: limit, day };
  if (!active || !env?.DB) return idle;
  const ip = clientIp(request);
  if (!ip) return idle;
  try {
    const { used } = await budgetRow(env, ip);
    return { active, limit, used, remaining: Math.max(0, limit - used), day };
  } catch {
    // A broken database must not turn into a 500 in the Status panel.
    return idle;
  }
}

/** Providers whose key the deployment supplies itself, mirrors the page's list. */
function deploymentKeyIds(env) {
  return Object.values(PROVIDERS)
    .filter(
      (provider) =>
        String(env?.[provider.keyEnv] ?? '').trim() &&
        (!provider.accountEnv || String(env?.[provider.accountEnv] ?? '').trim()),
    )
    .map((provider) => provider.id);
}

async function takeBudget(env, request) {
  if (!env?.DB) return { ok: true, skipped: 'no-db' };
  const ip = clientIp(request);
  if (!ip) return { ok: true, skipped: 'no-ip' };
  const limit = perVisitorLimit(env);
  const day = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(BUDGET_SCHEMA).run();
  // One statement, not read-then-write: two requests arriving together must
  // not both observe the last remaining turn. The WHERE applies only to the
  // upsert, so a new row still inserts normally.
  const result = await env.DB.prepare(
    'INSERT INTO budget (day, ip, used) VALUES (?, ?, 1) ' +
      'ON CONFLICT(day, ip) DO UPDATE SET used = used + 1 WHERE budget.used < ?',
  )
    .bind(day, ip, limit)
    .run();
  // D1 always reports the row count here. Without one the insert cannot be
  // confirmed, and treating that as "one turn allowed" is what let a database
  // that answers in an unexpected shape hand out unlimited shared-key turns.
  const changes = Number(result?.meta?.changes ?? result?.changes ?? 0);
  if (!Number.isFinite(changes) || changes <= 0) {
    const { used } = await budgetRow(env, ip);
    return { ok: false, used, limit };
  }
  return { ok: true, limit };
}

function normaliseMessages(input) {
  const list = Array.isArray(input) ? input : [];
  if (list.length > MAX_MESSAGES) return { error: 'too_many_messages' };
  let chars = 0;
  const out = [];
  for (const raw of list) {
    const role = raw?.role;
    if (role !== 'user' && role !== 'assistant' && role !== 'system') {
      return { error: 'bad_role' };
    }
    const content = typeof raw?.content === 'string' ? raw.content : '';
    if (!content.trim() && role !== 'assistant') return { error: 'empty_message' };
    const images = role === 'user' ? cleanImages(raw?.images) : [];
    chars += content.length;
    out.push({ role, content, ...(images.length ? { images } : {}) });
  }
  if (chars > MAX_TOTAL_CHARS) return { error: 'too_long' };
  if (!out.length) return { error: 'empty_conversation' };
  return { messages: out, hasImages: out.some((message) => message.images?.length) };
}

// ---------------------------------------------------------------- routes

const encoder = new TextEncoder();

function sseFrame(data) {
  return encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
}

const envMs = (env, name, fallback) => {
  const value = Number(env?.[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

const limitsFrom = (env) => ({
  firstByteMs: envMs(env, 'FIRST_BYTE_MS', FIRST_BYTE_MS),
  idleMs: envMs(env, 'STREAM_IDLE_MS', STREAM_IDLE_MS),
  budgetMs: envMs(env, 'TURN_BUDGET_MS', TURN_BUDGET_MS),
});

const secs = (ms) => String(Math.round(ms / 100) / 10);

// One guard per attempt. `waiting` times the response headers, `arm`/`chunk`
// time the body read, and the budget ends a chain that has spent its time.
// Which wait fired is recorded here rather than read off the rejection, so the
// message does not depend on how a runtime reports an aborted body read.
function stallGuard(budgetMs, limits) {
  const controller = new AbortController();
  let stall = null;
  let timer = null;
  const abortAfter = (kind, ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stall = stall || kind;
      controller.abort();
    }, Math.max(1, ms));
  };
  const budgetTimer = setTimeout(() => {
    stall = stall || 'budget';
    controller.abort();
  }, Math.max(1, budgetMs));
  return {
    signal: controller.signal,
    get stall() {
      return stall;
    },
    waiting: () => abortAfter('first-byte', Math.min(limits.firstByteMs, Math.max(1, budgetMs))),
    arm: () => abortAfter('idle', limits.idleMs),
    // The first chunk proves the provider is answering, so the budget stops
    // guarding this request from then on: a long answer is never cut short.
    chunk: () => {
      clearTimeout(budgetTimer);
      abortAfter('idle', limits.idleMs);
    },
    close: () => {
      clearTimeout(timer);
      clearTimeout(budgetTimer);
    },
  };
}

// Each wait names itself, instead of every silence reading as one generic
// network error.
function stallMessage(limits, kind) {
  if (kind === 'idle') return `The provider stopped sending data for ${secs(limits.idleMs)} seconds.`;
  if (kind === 'budget') return `The models used this turn's ${secs(limits.budgetMs)}-second limit before one answered.`;
  return `The provider did not answer within ${secs(limits.firstByteMs)} seconds.`;
}

// Text that already reached the page makes a broken stream a cut-off answer,
// not a provider that never answered.
function cutOffMessage(limits, kind) {
  return kind === 'idle'
    ? `The provider stopped responding mid-answer (${secs(limits.idleMs)} seconds of silence), so this reply is cut off.`
    : 'The provider stopped responding mid-answer, so this reply is cut off.';
}

/**
 * Relay the provider's delta stream as compact SSE frames. Failures after the
 * first byte cannot change the status any more, so they travel as an `error`
 * frame the page can render in place.
 */
function streamAnswer(upstream, { model, started, source, provider, retriedFrom, fallbackRetryAfterMs, memory, limits, guard, attempt, attemptStarted }) {
  let modelSeen = model;
  let usage = null;
  // Whether any text actually reached the page. A stream that dies after text
  // is a cut-off answer; one that dies before it is an empty timeout.
  let sent = false;
  return new Response(
    new ReadableStream({
      async start(controller) {
        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            // Every chunk is proof the provider is still talking.
            guard.chunk();
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const raw = trimmed.slice(5).trim();
              if (!raw || raw === '[DONE]') continue;
              let event;
              try {
                event = JSON.parse(raw);
              } catch {
                continue;
              }
              const delta = event?.choices?.[0]?.delta?.content;
              if (typeof delta === 'string' && delta) {
                sent = true;
                controller.enqueue(sseFrame({ delta }));
              }
              if (event?.model) modelSeen = event.model;
              if (event?.usage) usage = event.usage;
            }
          }
          recordAttempt({
            model: modelSeen,
            provider,
            attempt,
            status: 'ok',
            ms: Date.now() - attemptStarted,
          });
          controller.enqueue(
            sseFrame({
              done: true,
              model: modelSeen,
              usage,
              ms: Date.now() - started,
              keySource: source,
              provider,
              retriedFrom,
              ...(fallbackRetryAfterMs ? { fallbackRetryAfterMs } : {}),
            }),
          );
        } catch {
          const stall = guard.stall;
          // Text that already reached the page makes this a cut-off, counted
          // apart from an empty stream that never answered at all.
          recordAttempt({
            model: modelSeen,
            provider,
            attempt,
            status: stall ? (sent ? 'stream' : 'network') : 'network',
            ms: Date.now() - attemptStarted,
            timeout: stall ? (sent ? 'cut-off' : stall) : null,
          });
          const message = stall
            ? sent
              ? cutOffMessage(limits, stall)
              : stallMessage(limits, stall)
            : 'The stream stopped early. Try again.';
          try {
            controller.enqueue(
              sseFrame({
                error: stall ? 'timeout' : 'stream_failed',
                message,
                // `keepText` tells the page the deltas above are a real,
                // partial answer to keep rather than replace.
                ...(stall && sent ? { reason: 'cut-off', keepText: true } : {}),
              }),
            );
          } catch {
            // The client cancelled while the read was failing; nobody to tell.
          }
        } finally {
          guard.close();
          try {
            controller.close();
          } catch {
            // Already closed by the client going away.
          }
        }
      },
      cancel() {
        guard.close();
        upstream.body.cancel?.().catch(() => {});
      },
    }),
    {
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-store',
        'x-accel-buffering': 'no',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer',
        // The page picks a provider; this says which one answered.
        'x-answer-provider': provider ?? '',
        ...(retriedFrom ? { 'x-retried-from': retriedFrom } : {}),
        ...(fallbackRetryAfterMs ? { 'x-fallback-retry-after-ms': String(fallbackRetryAfterMs) } : {}),
        ...(memory?.compacted
          ? {
              'x-memory-compacted': String(memory.compacted),
              'x-memory-before': String(memory.beforeTokens),
              'x-memory-after': String(memory.afterTokens),
            }
          : {}),
      },
    },
  );
}

async function handleChat(request, env) {
  if (overRate(clientIp(request))) {
    return publicError(429, 'rate_limited', 'Too many requests from this address. Wait a minute.', {
      retryAfterMs: 60_000,
    });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return publicError(413, 'body_too_large', 'Message too large.');
  let body;
  try {
    body = JSON.parse(raw || '{}');
  } catch {
    return publicError(400, 'bad_json', 'Request body was not JSON.');
  }

  const requestedProvider =
    typeof body.provider === 'string' && body.provider.trim() ? body.provider.trim() : 'openrouter';
  const provider = getProvider(requestedProvider);
  if (!provider) return publicError(400, 'bad_provider', `Unknown provider "${requestedProvider}".`);
  const wanted = typeof body.model === 'string' ? body.model.trim() : '';
  if (!wanted) return publicError(400, 'missing_model', 'Pick a model first.');

  // Free-only gate. OpenRouter: the id must be free in the live catalog.
  // Groq/Gemini: it must match the provider's allowlist and no deny rule.
  if (provider.id === 'openrouter') {
    const free = await freeModels(env);
    if (!free.some((model) => model.id === wanted)) {
      return publicError(400, 'not_free', `${wanted} is not a free model in the live catalog.`);
    }
  } else if (!isAllowed(provider, wanted)) {
    return publicError(400, 'not_free', `${wanted} is not on the ${provider.label} free-tier list.`);
  }

  const parsed = normaliseMessages(body.messages);
  if (parsed.error) {
    const messages = {
      too_many_messages: 'This conversation is too long for the cloud edition.',
      too_long: 'This conversation is too long. Start a new chat.',
      empty_message: 'A message was empty.',
      bad_role: 'A message had an unknown role.',
      empty_conversation: 'There is nothing to send yet.',
    };
    return publicError(400, parsed.error, messages[parsed.error] ?? 'Bad request.');
  }
  if (parsed.hasImages && provider.id !== 'openrouter') {
    return publicError(
      400,
      'vision_provider',
      'Image attachments only work through an OpenRouter free vision model. Switch provider or remove the image.',
    );
  }
  if (parsed.hasImages) {
    const catalog = await freeModels(env);
    const picked = catalog.find((model) => model.id === wanted);
    if (!picked?.vision) {
      return publicError(
        400,
        'vision_required',
        `${wanted} cannot read images. Pick a free model marked vision and send it again.`,
        { model: wanted },
      );
    }
  }

  // Fold older turns into one note before the request leaves the Worker. The
  // browser and D1 keep every message; this only shapes the upstream payload.
  const memory = compactMessages(parsed.messages);

  // Key last, so the free-only rule answers even on a keyless deployment.
  const { key, source } = resolveKey(request, env, provider);
  if (!key && !provider.anonymous) {
    return publicError(
      401,
      'missing_key',
      `No ${provider.label} key on this deployment. Add ${provider.keyEnv} in Sites > Secrets, or paste your own key in the page settings.`,
    );
  }
  const account = accountForRequest(request, env, provider);
  if (provider.requiresAccount && !account) {
    return publicError(
      401,
      'missing_account',
      `${provider.label} also needs its Account ID. Add it in the page settings or set ${provider.accountEnv}.`,
    );
  }

  // A shared key is the owner's money, so a turn that spends it must come from
  // this site and stay inside a per-visitor daily budget. A visitor's own key is
  // theirs to spend and is deliberately left unfenced.
  if (source === 'server') {
    if (String(env?.APP_ORIGIN ?? '').trim() && !isSameOriginRequest(request, env.APP_ORIGIN)) {
      return publicError(403, 'foreign_origin', 'That request came from another site.');
    }
    const budget = await takeBudget(env, request).catch(() => ({ ok: true, skipped: 'db-error' }));
    if (!budget.ok) {
      const wait = msUntilUtcMidnight();
      return publicError(
        429,
        'visitor_budget',
        `This visitor has used today's ${budget.limit} shared-key requests. Paste your own key in the page settings to keep chatting, or come back tomorrow.`,
        { retryAfterMs: wait, resetAt: new Date(Date.now() + wait).toISOString() },
      );
    }
  }

  const streamRequested = body.stream !== false;
  const started = Date.now();
  // Tools are only usable on the single-JSON path. Compute the exact list once
  // so the prompt instruction and the request body cannot disagree.
  const offeredTools =
    !streamRequested && Array.isArray(body.tools) && body.tools.length > 0
      ? body.tools.slice(0, 8)
      : [];
  const upstreamMessages = withToolInstruction(
    recentImages(memory.messages, 2).map(toUpstreamMessage),
    offeredTools,
  );
  // Images and tool calls depend on the selected model's capabilities, so a
  // model retry is only safe for a plain text turn.
  const canRetryModel = !parsed.hasImages && offeredTools.length === 0;
  const modelIds = await sameProviderChain(provider, wanted, env, key, account, canRetryModel);
  // The selected provider is the whole provider decision. Retry models inside
  // it, but never send the conversation to another service; only the user can
  // change provider.
  const attempts = modelIds.map((model) => ({ provider, key, account, source, model }));

  const limits = limitsFrom(env);
  const budgetStarted = Date.now();
  let upstream = null;
  // The guard of the attempt that answered: the body is read under it after
  // the loop, so it outlives the iteration.
  let answerGuard = null;
  let used = attempts[0];
  let usedIndex = 1;
  let usedStarted = Date.now();
  let failure = null;
  let firstFallbackMs = 0;
  for (const [index, attempt] of attempts.entries()) {
    used = attempt;
    usedIndex = index + 1;
    const attemptStarted = Date.now();
    usedStarted = attemptStarted;
    const budgetLeft = limits.budgetMs - (Date.now() - budgetStarted);
    if (budgetLeft <= 0) {
      // The chain has spent this request's time; another hop would only add a
      // wait the visitor has already paid for.
      failure = publicError(504, 'timeout', stallMessage(limits, 'budget'));
      // The budget ended the turn before this hop could start; still the limit
      // firing, so it is counted like the waits that fire inside an attempt.
      recordAttempt({
        model: attempt.model,
        provider: attempt.provider.id,
        attempt: usedIndex,
        status: 'network',
        ms: Date.now() - budgetStarted,
        timeout: 'budget',
      });
      break;
    }
    const guard = stallGuard(budgetLeft, limits);
    guard.waiting();
    try {
      const headers = { 'content-type': 'application/json' };
      // Anonymous providers take no credential; sending an empty bearer token
      // would be a malformed request rather than a keyless one.
      if (attempt.key) headers.authorization = `Bearer ${attempt.key}`;
      // Attribution headers are an OpenRouter feature; other providers ignore or
      // reject them, so they only go where they belong.
      if (attempt.provider.id === 'openrouter') {
        headers['http-referer'] = 'https://freebuff.page';
        headers['x-title'] = `Freeway ${VERSION}`;
      }
      upstream = await fetch(chatUrlFor(attempt.provider, env, attempt.account), {
        method: 'POST',
        headers,
        // Bounded like the desktop app: a provider that stops talking must not
        // hold the Worker open until the platform kills the request.
        signal: guard.signal,
        body: JSON.stringify({
          model: attempt.model,
          // Recent images only: older pictures stay visible in the chat but are
          // not re-uploaded on every turn. Fallbacks are disabled for images.
          messages: upstreamMessages,
          stream: streamRequested,
          max_tokens: Math.min(
            Number.isFinite(body.max_tokens) ? Math.min(Math.max(Number(body.max_tokens), 64), 4096) : 2048,
            // The page may ask for more, but a shared key never spends it.
            used.source === 'server' ? SHARED_TURN_TOKENS : 4096,
          ),
          ...(Number.isFinite(body.temperature)
            ? { temperature: Math.min(Math.max(Number(body.temperature), 0), 2) }
            : {}),
          // Tools only make sense on the single-JSON path; the stream has no place
          // to report a tool call back to this page.
          ...(offeredTools.length > 0 ? { tools: offeredTools, tool_choice: 'auto' } : {}),
          ...(streamRequested && attempt.provider.id === 'openrouter'
            ? { stream_options: { include_usage: true } }
            : {}),
          // Ask for the cost of this request so the page can say "free" or "$x"
          // per answer; without this OpenRouter reports tokens only.
          ...(attempt.provider.id === 'openrouter' ? { usage: { include: true } } : {}),
        }),
      });
    } catch (error) {
      guard.close();
      const stall = guard.stall;
      recordAttempt({
        model: attempt.model,
        provider: attempt.provider.id,
        attempt: usedIndex,
        status: 'network',
        ms: Date.now() - attemptStarted,
        timeout: stall,
      });
      failure = stall
        ? publicError(504, 'timeout', stallMessage(limits, stall))
        : publicError(
            502,
            'upstream_unreachable',
            `Could not reach ${attempt.provider.label}: ${String(error?.message ?? error).slice(0, 160)}`,
          );
      upstream = null;
      // A stall is the endpoint, not the model: another model behind the same
      // provider would wait out the same silence.
      if (stall || index >= attempts.length - 1) break;
      continue;
    }
    // Headers are in, so the wait is now for the body.
    guard.arm();
    if (upstream.ok) {
      answerGuard = guard;
      break;
    }

    // A refused response still has a body worth reading, and that read can stall
    // too: the guard is armed, so it fails at the idle limit like the stream.
    const text = await upstream.text().catch(() => '');
    const bodyStall = guard.stall;
    guard.close();
    if (bodyStall) {
      recordAttempt({
        model: attempt.model,
        provider: attempt.provider.id,
        attempt: usedIndex,
        status: 'network',
        ms: Date.now() - attemptStarted,
        timeout: bodyStall,
      });
      failure = publicError(504, 'timeout', stallMessage(limits, bodyStall));
      upstream = null;
      break;
    }
    let payload = null;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
    const detail = scrubSecrets(String(payload?.error?.message ?? text ?? '')).slice(0, 300);
    const map = {
      401: ['key_rejected', `${attempt.provider.label} rejected the key. Check it and try again.`],
      402: ['no_free_plan', `${attempt.provider.label} wants a paid plan for this key. This app only uses free plans.`],
      403: ['forbidden', `${attempt.provider.label} refused this model for this key.`],
      429: ['upstream_rate', `${attempt.provider.label} is rate limiting this model. Try again in a moment.`],
      404: ['unknown_model', `${attempt.provider.label} does not know this model any more. Pick another.`],
    };
    const [code, message] = map[upstream.status] ?? ['upstream_error', `${attempt.provider.label} returned ${upstream.status}.`];
    // 429 and 5xx are transient. Keep the provider's own delay (seconds or an
    // HTTP date); if it did not send one, use the same bounded fallback the page
    // would otherwise invent. Other statuses must not start a cooldown.
    const retryAfterMs =
      upstream.status === 429 || upstream.status >= 500
        ? retryAfterMsFrom(upstream.headers)
        : null;
    const errorBody = {
      error: code,
      message,
      detail,
      status: upstream.status,
      keySource: attempt.source,
      model: attempt.model,
      ...(retryAfterMs ? { retryAfterMs } : {}),
    };
    recordAttempt({
      model: attempt.model,
      provider: attempt.provider.id,
      attempt: usedIndex,
      status: attemptStatus(upstream.status),
      ms: Date.now() - attemptStarted,
    });
    failure = json(errorBody, upstream.status >= 500 ? 502 : upstream.status, retryHeader(retryAfterMs));
    const canRetry = retryableStatus(upstream.status) && index < attempts.length - 1;
    if (canRetry && retryAfterMs) firstFallbackMs = firstFallbackMs || retryAfterMs;
    upstream = null;
    if (!canRetry) break;
  }

  if (!upstream) return failure ?? publicError(502, 'upstream_unreachable', 'No free provider answered.');
  const retriedFrom = used.model === wanted ? null : wanted;
  // The page cools the preferred model and counts it down in the composer,
  // so a retried answer carries the failed attempt's own delay with it.
  const fallbackRetryAfterMs = retriedFrom ? firstFallbackMs || 0 : 0;

  if (streamRequested) {
    return streamAnswer(upstream, {
      model: used.model,
      started,
      source: used.source,
      provider: used.provider.id,
      retriedFrom,
      fallbackRetryAfterMs,
      memory,
      limits,
      guard: answerGuard,
      attempt: usedIndex,
      attemptStarted: usedStarted,
    });
  }

  // A single-JSON answer is bounded the same way: the guard of the answering
  // attempt is still armed while this body is read.
  const text = await upstream.text().catch(() => '');
  const answerStall = answerGuard?.stall;
  answerGuard?.close();
  if (answerStall) {
    recordAttempt({
      model: used.model,
      provider: used.provider.id,
      attempt: usedIndex,
      status: 'network',
      ms: Date.now() - usedStarted,
      timeout: answerStall,
    });
    return publicError(504, 'timeout', stallMessage(limits, answerStall));
  }
  let payload = null;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = null;
  }

  const choice = payload?.choices?.[0];
  const answer = typeof choice?.message?.content === 'string' ? choice.message.content : '';
  const toolCalls = Array.isArray(choice?.message?.tool_calls) ? choice.message.tool_calls : [];
  // A model that only calls a tool has no text yet; that is not an empty answer.
  if (!answer.trim() && !toolCalls.length) {
    const reason = choice?.finish_reason ? ` (finish reason: ${choice.finish_reason})` : '';
    recordAttempt({
      model: used.model,
      provider: used.provider.id,
      attempt: usedIndex,
      status: 'stream',
      ms: Date.now() - usedStarted,
    });
    return publicError(
      502,
      'empty_answer',
      `${used.provider.label} returned no text${reason}. Try another free model.`,
    );
  }

  recordAttempt({
    model: payload?.model ?? used.model,
    provider: used.provider.id,
    attempt: usedIndex,
    status: 'ok',
    ms: Date.now() - usedStarted,
  });
  return json({
    text: answer,
    model: payload?.model ?? used.model,
    provider: used.provider.id,
    retriedFrom,
    ...(fallbackRetryAfterMs ? { fallbackRetryAfterMs } : {}),
    usage: payload?.usage ?? null,
    ms: Date.now() - started,
    keySource: used.source,
    toolCalls,
    finishReason: choice?.finish_reason ?? null,
    memory: memory.compacted
      ? {
          compacted: memory.compacted,
          beforeTokens: memory.beforeTokens,
          afterTokens: memory.afterTokens,
        }
      : null,
  });
}

async function handlePage(request, env) {
  const asset = await env.ASSETS.fetch(request);
  const headers = new Headers(asset.headers);
  headers.set('content-security-policy', PAGE_CSP);
  headers.set('x-content-type-options', 'nosniff');
  headers.set('x-frame-options', 'DENY');
  headers.set('referrer-policy', 'no-referrer');
  // The page is versioned by this Worker, not by the asset host. A revalidated
  // HIT is how a fix looks missing after a deploy: always hand it over fresh.
  headers.set('cache-control', 'no-store, max-age=0');
  headers.delete('etag');
  headers.delete('last-modified');
  return new Response(asset.body, { status: asset.status, headers });
}

async function handle(request, env, ctx) {
  {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname === '/healthz') {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return publicError(405, 'method', 'Use GET.');
        }
        return new Response(request.method === 'HEAD' ? null : 'ok', {
          headers: { 'content-type': 'text/plain', ...BASE_HEADERS },
        });
      }

      if (pathname === '/api/config' && request.method === 'GET') {
        // The page shell must answer on a cold isolate. The catalog is only
        // needed for the free-model count here (the page loads the real list
        // from /api/models), so waiting on a slow upstream used to push the
        // first visit past the edge's patience and serve "Site unavailable".
        // Answer from whatever is cached and warm the catalog after the fact.
        const catalog = catalogCache;
        if (!catalog.models.length && typeof ctx?.waitUntil === 'function') {
          ctx.waitUntil(loadCatalog(env).catch(() => {}));
        }
        const free = catalog.models.filter((m) => isFreeChatModel(m) && !isExpired(m));
        const { source } = resolveKey(request, env, getProvider('openrouter'));
        // Which providers already have a deployment key: the page must not ask
        // for a pasted key that the Worker can supply itself.
        const serverKeys = deploymentKeyIds(env);
        return json({
          version: VERSION,
          edition: 'cloud',
          freeModels: free.length,
          hasKey: source === 'server',
          acceptsBrowserKey: source !== 'server',
          serverKeys,
          // What the deployment does to protect a shared key: the Status panel
          // says so instead of leaving visitors to discover it at the limit.
          guard: {
            // takeBudget charges every server-keyed turn, so the panel must be
            // active for any deployment key, not only OpenRouter's.
            deploymentKey: serverKeys.length > 0,
            perVisitorPerDay: perVisitorLimit(env),
            turnTokens: SHARED_TURN_TOKENS,
            originFence: Boolean(String(env?.APP_ORIGIN ?? '').trim()),
          },
          catalogError: catalog.error ?? null,
          defaultProvider: 'openrouter',
          providers: providerList(),
          // A desktop download link must be stable; a tunnel or a chat preview
          // host expires and leaves the cloud page pointing at nothing.
          desktopDownloadUrl: 'https://github.com/zakker111/freeway/releases/latest',
        });
      }

      if (pathname === '/api/models' && request.method === 'GET') {
        const provider = getProvider(url.searchParams.get('provider') || 'openrouter');
        if (!provider) {
          return publicError(400, 'bad_provider', `Unknown provider "${url.searchParams.get('provider')}".`);
        }

        if (provider.id === 'openrouter') {
          const models = await freeModels(env);
          if (!models.length) {
            return publicError(503, 'no_models', 'The OpenRouter catalog came back empty. Try again shortly.');
          }
          return json({ provider: provider.id, tier: 'verified', models });
        }

        const { key } = resolveKey(request, env, provider);
        if (!key && !provider.anonymous) {
          return publicError(401, 'missing_key', `A ${provider.label} key is needed to list its models.`);
        }
        const account = accountForRequest(request, env, provider);
        if (provider.requiresAccount && !account) {
          return publicError(401, 'missing_account', `A ${provider.label} Account ID is also needed.`);
        }
        let models;
        try {
          models = await remoteModels(provider, key, env, account);
        } catch (error) {
          if (error.code === 'key_rejected') {
            return publicError(401, 'key_rejected', error.message);
          }
          throw error;
        }
        return json({ provider: provider.id, tier: 'free-tier', models });
      }

      if (pathname === '/api/quota') {
        if (request.method !== 'GET') return publicError(405, 'method', 'Use GET.');
        const quotaProvider = getProvider('openrouter');
        const { key: quotaKey, source: quotaSource } = resolveKey(request, env, quotaProvider);
        if (!quotaKey) {
          return json({ ok: false, reason: 'no-key', source: 'none' }, 200, { 'cache-control': 'private, no-store' });
        }
        if (quotaCache.data && quotaCache.key === quotaKey && Date.now() - quotaCache.at < 60_000) {
          return json({ ...quotaCache.data, cached: true }, 200, { 'cache-control': 'private, no-store' });
        }
        try {
          const upstream = await fetch(`${UPSTREAM}/key`, {
            headers: { authorization: `Bearer ${quotaKey}`, accept: 'application/json' },
            signal: AbortSignal.timeout(15_000),
          });
          if (!upstream.ok) {
            return json(
              { ok: false, reason: upstream.status === 401 ? 'key_rejected' : 'upstream', status: upstream.status },
              200,
              { 'cache-control': 'private, no-store' },
            );
          }
          const body = await upstream.json();
          const data = body?.data ?? {};
          const quota = {
            ok: true,
            // Numbers only: never echo the key, its label or an account id.
            freeDaily: data.free_model_daily_requests ?? null,
            usage: Number(data.usage) || 0,
            limitRemaining: data.limit_remaining ?? null,
            isFreeTier: Boolean(data.is_free_tier),
            source: quotaSource,
          };
          quotaCache = { at: Date.now(), key: quotaKey, data: quota };
          return json(quota, 200, { 'cache-control': 'private, no-store' });
        } catch {
          return json({ ok: false, reason: 'network' }, 200, { 'cache-control': 'private, no-store' });
        }
      }

      // Session telemetry, like the desktop's Status tab: which wait fired per
      // attempt, a running total per wait, and the limits those counts are
      // measured against. No prompts, no keys, no model output.
      if (pathname === '/api/status' && request.method === 'GET') {
        return json(
          {
            version: VERSION,
            edition: 'cloud',
            summary: statusSummary(),
            recent: statusAttempts.slice(),
            limits: { timeouts: limitsFrom(env) },
          },
          200,
          { 'cache-control': 'private, no-store' },
        );
      }

      // What is left of this visitor's shared-key turns today. Never spends one.
      if (pathname === '/api/budget' && request.method === 'GET') {
        return json(await budgetStatus(env, request), 200, { 'cache-control': 'private, no-store' });
      }

      if (pathname === '/api/chat') {
        if (request.method !== 'POST') return publicError(405, 'method', 'Use POST.');
        return handleChat(request, env);
      }

      if (pathname.startsWith('/api/')) return publicError(404, 'not_found', 'No such route.');

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return publicError(405, 'method', 'Only GET is allowed here.');
      }

      return handlePage(request, env);
    } catch (error) {
      console.error('worker error', scrubSecrets(String(error?.stack ?? error)));
      return publicError(500, 'internal', 'Something broke on the server. Try again.');
    }
  }
}

export default {
  fetch(request, env, ctx) {
    return handle(request, env, ctx);
  },
};
