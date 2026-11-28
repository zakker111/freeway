// Unit tests for the shared cooling core: the duration, expiry predicate and
// countdown label every edition chains its fallback, skip and display off.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOLDOWN_CAP_MS,
  cooldownUntil,
  isCooling,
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

test('isCooling is a strict timer: expired at the deadline, junk never cools', () => {
  assert.equal(isCooling(NOW + 1, NOW), true);
  assert.equal(isCooling(NOW, NOW), false);
  assert.equal(isCooling(NOW - 1, NOW), false);
  assert.equal(isCooling(undefined, NOW), false);
  assert.equal(isCooling(NaN, NOW), false);
  assert.equal(isCooling('soon', NOW), false);
});

test('isCooling is the regression test for the never-expiring cooldown', () => {
  // The desktop server once listed every cooled id with no expiry check, so
  // a model cooled for 2s stayed excluded for the whole session. An until
  // past its time must not count, however the caller stored it.
  assert.equal(isCooling(NOW + 2000, NOW), true);
  assert.equal(isCooling(NOW + 2000, NOW + 2000), false);
  assert.equal(isCooling(NOW + 2000, NOW + 60_000), false);
});

test('retryLabel counts whole seconds down, then says ready', () => {
  assert.equal(retryLabel(NOW + 2000, NOW), 'retry in 2s');
  assert.equal(retryLabel(NOW + 1, NOW), 'retry in 1s');
  assert.equal(retryLabel(NOW, NOW), 'ready');
  assert.equal(retryLabel(NOW - 5000, NOW), 'ready');
});
