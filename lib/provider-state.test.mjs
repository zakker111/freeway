import test from 'node:test';
import assert from 'node:assert/strict';

import { coolingFor, lastErrorFor, providerStates } from './provider-state.mjs';

const NOW = Date.parse('2026-12-04T10:00:00.000Z');

const providers = [
  { id: 'openrouter', label: 'OpenRouter', planLabel: 'free models' },
  { id: 'groq', label: 'Groq', planLabel: 'daily quota' },
  { id: 'ollama', label: 'Ollama', planLabel: 'local', local: true },
];

test('cooling is grouped by provider and drops expired entries', () => {
  const cooling = [
    { model: 'a/free', provider: 'openrouter', reason: 'rate-limit', until: NOW + 45_000 },
    { model: 'b/free', provider: 'openrouter', reason: 'upstream', until: NOW + 5_000 },
    { model: 'old/free', provider: 'openrouter', reason: 'rate-limit', until: NOW - 1_000 },
    { model: 'llama', provider: 'ollama', reason: 'network', until: NOW + 30_000 },
  ];
  const rows = coolingFor(cooling, 'openrouter', NOW);
  assert.deepEqual(rows.map((row) => row.model), ['b/free', 'a/free']);
  assert.equal(rows[0].retryAfterMs, 5_000);
  assert.equal(rows[1].reason, 'rate-limit');
  assert.equal(rows[1].until, '2026-12-04T10:00:45.000Z');
  assert.deepEqual(coolingFor(cooling, 'groq', NOW), []);
});

test('an entry with no provider is not attributed to anyone', () => {
  const cooling = [{ model: 'a/free', reason: 'rate-limit', until: NOW + 1_000 }];
  assert.deepEqual(coolingFor(cooling, 'openrouter', NOW), []);
});

test('the last error is the newest failure for that provider, never an ok row', () => {
  const recent = [
    { at: '2026-12-04T09:59:00.000Z', provider: 'openrouter', model: 'a/free', status: 'rate-limit' },
    { at: '2026-12-04T09:59:30.000Z', provider: 'openrouter', model: 'a/free', status: 'ok' },
    { at: '2026-12-04T09:58:00.000Z', provider: 'openrouter', model: 'b/free', status: 'upstream' },
    { at: '2026-12-04T09:59:45.000Z', provider: 'groq', model: 'llama', status: 'network' },
  ];
  const error = lastErrorFor(recent, 'openrouter', NOW);
  assert.equal(error.status, 'rate-limit');
  assert.equal(error.model, 'a/free');
  assert.equal(error.agoMs, 60_000);
  assert.equal(lastErrorFor([], 'openrouter', NOW), null);
});

test('every provider gets a state block, with nothing invented', () => {
  const states = providerStates({
    providers,
    cooling: [{ model: 'a/free', provider: 'openrouter', reason: 'rate-limit', until: NOW + 10_000 }],
    recent: [],
    now: NOW,
  });
  assert.equal(states.length, 3);
  assert.equal('skipped' in states[0].state, false);
  assert.equal(states[0].state.quotaReported, true);
  assert.equal(states[1].state.cooling.length, 0);
  assert.equal(states[1].state.lastError, null);
  assert.equal(states[1].state.quotaReported, false);
  // A local provider has no key quota to report either.
  assert.equal(states[2].state.quotaReported, false);
  assert.equal(states[2].label, 'Ollama');
});
