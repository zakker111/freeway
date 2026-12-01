// The Requesty lineup rotates without notice, and the app only sends ids
// verified at $0. These tests pin the refresh script's pure rules with fake
// catalogs and fake table text, so no test touches the network or the disk.

import assert from 'node:assert/strict';
import test from 'node:test';

import { getProvider } from './providers.mjs';
import {
  buildPattern,
  refresh,
  selectFreeIds,
  withAllowlist,
  withFallbacks,
  withStamp,
} from '../scripts/refresh-requesty.mjs';

const TABLE_SNIPPET = `  {
    id: 'requesty',
    label: 'Requesty',
    // Zero-priced chat ids in Requesty's public /v1/models on 2026-11-29.
    allow: [
      /^(?:google\\/gemma-4-31b-it)$/i,
    ],
    deny: [/embed/i],
    fallbackModels: ['google/gemma-4-31b-it'],
    note: 'Free plan.',
  },
  {
    id: 'groq',
`;

test('free ids need chat API, $0 both ways, and no denied word', () => {
  const deny = [/embed/i, /rerank/i, /image/i, /audio/i, /tts/i];
  const models = [
    { id: 'a/ok', input_price: 0, output_price: 0 },
    { id: 'b/chat', api: 'chat', input_price: 0, output_price: 0 },
    { id: 'c/rerank', api: 'rerank', input_price: 0, output_price: 0 },
    { id: 'd/paid', input_price: 0.001, output_price: 0 },
    { id: 'e/embed', input_price: 0, output_price: 0 },
    { id: '', input_price: 0, output_price: 0 },
  ];
  assert.deepEqual(selectFreeIds(models, deny), ['a/ok', 'b/chat']);
});

test('the built pattern round-trips through the drift-check parser', async () => {
  const { allowlistedIds } = await import('../scripts/check-free-claims.mjs');
  const ids = ['google/gemma-4-31b-it', 'nvidia/nemotron-3.5-lightning-30b-a3b'];
  const pattern = buildPattern(ids);
  const parsed = allowlistedIds({ allow: [new RegExp(pattern.slice(1, -2), 'i')] });
  assert.deepEqual([...parsed].sort(), [...ids].sort());
});

test('the allowlist rewrite touches only the requesty regex', () => {
  const pattern = buildPattern(['a/b', 'c/d']);
  const next = withAllowlist(TABLE_SNIPPET, pattern);
  assert.ok(next.includes(pattern));
  assert.ok(next.includes("id: 'groq',"));
  assert.throws(() => withAllowlist("no entry here", pattern), /no requesty entry/);
});

test('fallbacks keep what is still $0 and fill from the fresh ids', () => {
  const { next, kept, removed } = withFallbacks(TABLE_SNIPPET, ['google/gemma-4-31b-it', 'a/b', 'c/d']);
  assert.deepEqual(kept, ['google/gemma-4-31b-it']);
  assert.deepEqual(removed, []);
  assert.deepEqual(next, ['google/gemma-4-31b-it', 'a/b', 'c/d']);
  const rotated = withFallbacks(TABLE_SNIPPET, ['a/b', 'c/d', 'e/f']);
  assert.deepEqual(rotated.removed, ['google/gemma-4-31b-it']);
  assert.ok(!rotated.next.includes('google/gemma-4-31b-it'));
});

test('the date stamp moves only with the ids, not every day', async () => {
  const before = TABLE_SNIPPET;
  // Same single id, different day: no write, so --check stays quiet.
  const same = await refresh({
    fetchJson: async () => ({ data: [{ id: 'google/gemma-4-31b-it', input_price: 0, output_price: 0 }] }),
    readTable: () => before,
    writeTable: () => {},
    today: '2026-12-01',
  });
  assert.equal(same.changed, false);
  // A moved lineup writes once, with the new date.
  let written = null;
  const moved = await refresh({
    fetchJson: async () => ({
      data: [
        { id: 'google/gemma-4-31b-it', input_price: 0, output_price: 0 },
        { id: 'a/b', input_price: 0, output_price: 0 },
      ],
    }),
    readTable: () => before,
    writeTable: (s) => {
      written = s;
    },
    today: '2026-12-01',
  });
  assert.equal(moved.changed, true);
  assert.ok(written.includes('2026-12-01'));
  assert.ok(written.includes('a/b'));
});

test('an empty or fully-billed catalog never empties the table', async () => {
  await assert.rejects(
    refresh({
      fetchJson: async () => ({ data: [] }),
      readTable: () => TABLE_SNIPPET,
      writeTable: () => {},
    }),
    /no models/,
  );
  await assert.rejects(
    refresh({
      fetchJson: async () => ({ data: [{ id: 'a/b', input_price: 1, output_price: 1 }] }),
      readTable: () => TABLE_SNIPPET,
      writeTable: () => {},
    }),
    /no zero-priced/,
  );
  await assert.rejects(
    refresh({
      fetchJson: async () => {
        throw new Error('socket hang up');
      },
      readTable: () => TABLE_SNIPPET,
      writeTable: () => {},
    }),
    /catalog request failed/,
  );
});

test('the shared table still carries the requesty entry this script edits', () => {
  const provider = getProvider('requesty');
  assert.ok(provider);
  assert.ok(Array.isArray(provider.allow) && provider.allow.length === 1);
  assert.ok(withStamp(TABLE_SNIPPET, '2026-12-02').includes('2026-12-02'));
});
