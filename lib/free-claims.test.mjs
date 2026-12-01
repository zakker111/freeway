// The free-claims check exists because Requesty's lineup dropped
// novita/ling-3.1-flash while the table still offered it, and nothing said a
// word: the catalog that proves "free" was only read by the refresh script,
// never asserted. These tests pin the check's rules with fake catalogs, so no
// test touches the network.

import assert from 'node:assert/strict';
import test from 'node:test';

import { PROVIDERS, getProvider } from './providers.mjs';
import {
  MANUAL,
  allowlistedIds,
  checkOpenRouter,
  checkPresence,
  checkProvider,
  checkRequesty,
  liveIds,
  run,
} from '../scripts/check-free-claims.mjs';

const chatModel = (id, prompt = '0', completion = '0') => ({
  id,
  pricing: { prompt, completion },
  architecture: { input_modalities: ['text'], output_modalities: ['text'] },
});

const escapeRegExp = (id) => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function fakeFetch(routes) {
  const calls = [];
  const fetchJson = async (url, headers) => {
    calls.push({ url, headers });
    if (Object.hasOwn(routes, url)) {
      const route = routes[url];
      if (route instanceof Error) throw route;
      return route;
    }
    throw new Error(`unexpected fetch of ${url}`);
  };
  return { fetchJson, calls };
}

test('the allowlist parses back into the exact ids it was built from', () => {
  const requesty = getProvider('requesty');
  const ids = allowlistedIds(requesty);
  assert.ok(Array.isArray(ids) && ids.length > 0);
  // Every fallback must be one of the parsed ids, or the check compares the
  // live catalog against the wrong set.
  for (const id of requesty.fallbackModels) assert.ok(ids.includes(id), `${id} is not in the parsed allowlist`);
  assert.equal(allowlistedIds({ allow: [/foo/] }), null);
  assert.equal(allowlistedIds({}), null);
});

test('OpenRouter drifts only when no free chat model remains', () => {
  assert.equal(checkOpenRouter([chatModel('a:free'), chatModel('b:paid', '1', '2')]).status, 'ok');
  const drifted = checkOpenRouter([chatModel('b:paid', '1', '2')]);
  assert.equal(drifted.status, 'drift');
  assert.equal(checkOpenRouter([]).status, 'drift');
  // A free audio-only model can never answer here, so it must not count.
  const audio = chatModel('c:audio');
  audio.architecture.output_modalities = ['text', 'audio'];
  assert.equal(checkOpenRouter([audio]).status, 'drift');
});

test('Requesty drifts when an allowlisted id starts billing or vanishes', () => {
  const requesty = getProvider('requesty');
  const live = allowlistedIds(requesty).map((id) => ({ id, api: 'chat', input_price: 0, output_price: 0 }));
  const ok = checkRequesty(requesty, live);
  assert.equal(ok.status, 'ok');

  const billing = live.map((model) =>
    model.id === requesty.fallbackModels[0] ? { ...model, input_price: 0.001 } : model,
  );
  const drifted = checkRequesty(requesty, billing);
  assert.equal(drifted.status, 'drift');
  assert.match(drifted.detail, new RegExp(escapeRegExp(requesty.fallbackModels[0])));

  const gone = live.filter((model) => model.id !== requesty.fallbackModels[0]);
  assert.equal(checkRequesty(requesty, gone).status, 'drift');
  // An empty catalog proves nothing: the endpoint may just be down.
  assert.equal(checkRequesty(requesty, []).status, 'unreachable');
});

test('a presence check needs the fallbacks listed and the gate matching', () => {
  const ovh = getProvider('ovh');
  const live = { data: [...ovh.fallbackModels.map((id) => ({ id })), { id: 'whisper-large-v3' }] };
  assert.equal(checkPresence(ovh, live).status, 'ok');

  const missing = { data: live.data.slice(1) };
  const drifted = checkPresence(ovh, missing);
  assert.equal(drifted.status, 'drift');
  assert.match(drifted.detail, new RegExp(escapeRegExp(ovh.fallbackModels[0])));

  assert.equal(checkPresence(ovh, { data: [{ id: 'whisper-large-v3' }] }).status, 'drift');
  assert.equal(checkPresence(ovh, { data: [] }).status, 'unreachable');
});

test('live ids come from the data envelope', () => {
  assert.deepEqual(liveIds({ data: [{ id: 'a' }, 'b'] }), ['a', 'b']);
  assert.deepEqual(liveIds({}), []);
  assert.deepEqual(liveIds(null), []);
});

test('a removed provider is gone from the table', () => {
  // Mistral was removed: Free mode covers Vibe/Studio only and API keys need
  // billing activation, so no rule may reference it anymore.
  assert.equal(getProvider('mistral'), null);
  assert.ok(!PROVIDERS.some((provider) => provider.id === 'mistral'));
});

test('Ollama is free by definition and needs no remote check', async () => {
  const { fetchJson, calls } = fakeFetch({});
  const result = await checkProvider(getProvider('ollama'), { fetchJson, env: {} });
  assert.equal(result.status, 'ok');
  assert.equal(calls.length, 0);
});

test('a key-gated provider without a key is skipped, not drift', async () => {
  const { fetchJson, calls } = fakeFetch({});
  const result = await checkProvider(getProvider('groq'), { fetchJson, env: {} });
  assert.equal(result.status, 'skipped');
  assert.match(result.detail, /GROQ_API_KEY/);
  assert.equal(calls.length, 0);
});

test('Cloudflare without an account id is skipped even with a token', async () => {
  const { fetchJson } = fakeFetch({});
  const result = await checkProvider(getProvider('cloudflare'), {
    fetchJson,
    env: { CLOUDFLARE_API_TOKEN: 'token' },
  });
  assert.equal(result.status, 'skipped');
  assert.match(result.detail, /CLOUDFLARE_ACCOUNT_ID/);
});

test('a key-gated provider with a key checks its fallbacks live', async () => {
  const groq = getProvider('groq');
  const live = { data: [{ id: 'openai/gpt-oss-120b' }] };
  const { fetchJson, calls } = fakeFetch({ 'https://api.groq.com/openai/v1/models': { status: 200, body: live } });
  const result = await checkProvider(groq, { fetchJson, env: { GROQ_API_KEY: 'gsk_x' } });
  assert.equal(result.status, 'ok');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers.authorization, 'Bearer gsk_x');
});

test('a rejected key warns instead of failing', async () => {
  const groq = getProvider('groq');
  const { fetchJson } = fakeFetch({ 'https://api.groq.com/openai/v1/models': { status: 401, body: {} } });
  const result = await checkProvider(groq, { fetchJson, env: { GROQ_API_KEY: 'gsk_bad' } });
  assert.equal(result.status, 'key-error');
});

test('a 401 on a public endpoint is drift; a dead one is not', async () => {
  const openrouter = getProvider('openrouter');
  const denied = fakeFetch({ 'https://openrouter.ai/api/v1/models': { status: 401, body: {} } });
  assert.equal((await checkProvider(openrouter, { fetchJson: denied.fetchJson, env: {} })).status, 'drift');

  const dead = fakeFetch({ 'https://openrouter.ai/api/v1/models': new Error('socket hang up') });
  assert.equal((await checkProvider(openrouter, { fetchJson: dead.fetchJson, env: {} })).status, 'unreachable');
});

test('run() fails on drift, passes on warnings, and always lists the manual checks', async () => {
  const ovh = getProvider('ovh');
  const live = { data: ovh.fallbackModels.map((id) => ({ id })) };
  const green = await run({
    providers: [getProvider('ollama'), getProvider('groq'), getProvider('openrouter')],
    env: {},
    fetchJson: fakeFetch({ 'https://openrouter.ai/api/v1/models': { status: 200, body: { data: [chatModel('a')] } } })
      .fetchJson,
  });
  assert.equal(green.code, 0);
  assert.ok(green.lines.some((line) => line.startsWith('SKIP groq')));
  assert.ok(green.lines.some((line) => line.startsWith('MANUAL openrouter-terms')));

  const red = await run({
    providers: [ovh],
    env: {},
    fetchJson: fakeFetch({ 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models': { status: 200, body: { data: [] } } })
      .fetchJson,
  });
  // An empty catalog is unreachable, not drift: the endpoint may just be down.
  assert.equal(red.code, 0);

  const gone = await run({
    providers: [ovh],
    env: {},
    fetchJson: fakeFetch({
      'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models': { status: 200, body: { data: [{ id: 'whisper-large-v3' }] } },
    }).fetchJson,
  });
  assert.equal(gone.code, 1);
  assert.match(gone.summary, /ovh/);
});

test('every provider in the table is covered by exactly one rule', async () => {
  // A provider nobody checks is a claim nobody re-verifies; a provider two
  // rules check is a report that contradicts itself.
  const { fetchJson } = fakeFetch({});
  for (const provider of PROVIDERS) {
    const result = await checkProvider(provider, { fetchJson, env: {} });
    if (provider.freePolicy === 'local') assert.equal(result.status, 'ok');
    else if (provider.anonymous || provider.freePolicy === 'pricing' || provider.id === 'requesty') {
      assert.ok(['ok', 'drift', 'unreachable'].includes(result.status), `${provider.id}: ${result.status}`);
    } else {
      assert.equal(result.status, 'skipped', `${provider.id} should wait for its key`);
    }
  }
});

test('the manual list names the claims no endpoint can prove', () => {
  assert.ok(MANUAL.length >= 4);
  for (const item of MANUAL) {
    assert.ok(item.id && item.claim && item.how, 'a manual entry without a how is just a worry');
  }
  assert.ok(MANUAL.some((item) => item.id === 'openrouter-terms'));
});
