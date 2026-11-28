// Unit tests for the shared cooling core: the expiry predicate every edition
// chains its fallback, skip and countdown display off.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOLDOWN_CAP_MS,
  cooldownUntil,
  entryUntil,
  isLive,
  liveEntries,
  liveIds,
  retryLabel,
} from '../shared/cooling.js';

const NOW = 1_000_000;

test('cooldownUntil honors the provider delay', () => {
  assert.equal(cooldownUntil(NOW, 2000, 60_000), NOW + 2000);
});

test('cooldownUntil falls back when the provider sends no usable delay', () => {
  assert.equal(cooldownUntil(NOW, 0, 60_000), NOW + 60_000);
  assert.equal(cooldownUntil(NOW, -5, 30_000), NOW + 30_000);
  assert.equal(cooldownUntil(NOW, NaN, 30_000), NOW + 30_000);
});

test('cooldownUntil caps at fifteen minutes and honors a floor', () => {
  assert.equal(cooldownUntil(NOW, 60 * 60_000, 60_000), NOW + COOLDOWN_CAP_MS);
  assert.equal(COOLDOWN_CAP_MS, 15 * 60_000);
  assert.equal(cooldownUntil(NOW, 1000, 60_000, 5000), NOW + 5000);
  assert.equal(cooldownUntil(NOW, 0, 60_000, 5000), NOW + 60_000);
});

test('entryUntil reads bare timestamps and rich entries, nothing else', () => {
  assert.equal(entryUntil(NOW + 5), NOW + 5);
  assert.equal(entryUntil({ at: NOW, until: NOW + 5, reason: 'rate-limit' }), NOW + 5);
  assert.equal(entryUntil(undefined), 0);
  assert.equal(entryUntil(null), 0);
  assert.equal(entryUntil('soon'), 0);
  assert.equal(entryUntil({}), 0);
  assert.equal(entryUntil({ until: 'soon' }), 0);
  assert.equal(entryUntil(NaN), 0);
});

test('isLive is a strict timer: expired at the deadline', () => {
  assert.equal(isLive(NOW + 1, NOW), true);
  assert.equal(isLive(NOW, NOW), false);
  assert.equal(isLive(NOW - 1, NOW), false);
  assert.equal(isLive({ until: NOW + 1 }, NOW), true);
  assert.equal(isLive(undefined, NOW), false);
});

test('liveIds skips expired entries in both store shapes', () => {
  const map = new Map([
    ['cool/a', { at: NOW, until: NOW + 2000, reason: 'rate-limit' }],
    ['spent/b', { at: NOW - 5000, until: NOW - 1, reason: 'rate-limit' }],
  ]);
  assert.deepEqual(liveIds(map, NOW), ['cool/a']);
  const object = { 'cool/a': NOW + 2000, 'spent/b': NOW - 1 };
  assert.deepEqual(liveIds(object, NOW), ['cool/a']);
  assert.deepEqual(liveIds({}, NOW), []);
  assert.deepEqual(liveIds(null, NOW), []);
});

test('liveIds is the regression test for the never-expiring cooldown', () => {
  // The desktop server once returned every cooled id with no expiry check, so
  // a model cooled for 2s stayed excluded for the whole session. An entry past
  // its until must not be listed, however it is stored.
  const map = new Map([['mock/alpha-free', { at: NOW, until: NOW + 2000, reason: 'rate-limit' }]]);
  assert.deepEqual(liveIds(map, NOW), ['mock/alpha-free']);
  assert.deepEqual(liveIds(map, NOW + 2000), []);
  assert.deepEqual(liveIds(map, NOW + 60_000), []);
});

test('liveEntries keeps store order and pairs ids with until timestamps', () => {
  const map = new Map([
    ['b', { until: NOW + 3000 }],
    ['a', NOW + 1000],
  ]);
  assert.deepEqual(liveEntries(map, NOW), [
    ['b', NOW + 3000],
    ['a', NOW + 1000],
  ]);
});

test('retryLabel counts whole seconds down, then says ready', () => {
  assert.equal(retryLabel(NOW + 2000, NOW), 'retry in 2s');
  assert.equal(retryLabel(NOW + 1, NOW), 'retry in 1s');
  assert.equal(retryLabel(NOW, NOW), 'ready');
  assert.equal(retryLabel(NOW - 5000, NOW), 'ready');
});
