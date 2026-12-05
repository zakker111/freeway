// Unit tests for the shared cooling core: the duration, expiry predicate and
// countdown label every edition chains its fallback, skip and display off.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_COOLDOWN_MS,
  cooldownUntil,
  durationText,
  isCooling,
  retryLabel,
} from '../shared/cooling.js';

const NOW = 1_000_000;

test('cooldownUntil honors the provider delay', () => {
  assert.equal(cooldownUntil(NOW, 2000, 60_000), NOW + 2000);
});

test('cooldownUntil invents at most two seconds without a provider delay', () => {
  assert.equal(DEFAULT_COOLDOWN_MS, 2_000);
  assert.equal(cooldownUntil(NOW, 0, 60_000), NOW + 2_000);
  assert.equal(cooldownUntil(NOW, -5, 30_000), NOW + 2_000);
  assert.equal(cooldownUntil(NOW, NaN, 30_000), NOW + 2_000);
});

test('cooldownUntil keeps the provider delay exactly, however long', () => {
  assert.equal(cooldownUntil(NOW, 90 * 60_000), NOW + 90 * 60_000);
  assert.equal(cooldownUntil(NOW, 1000, 60_000), NOW + 1000);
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

test('retryLabel counts seconds down and reads long waits in minutes', () => {
  assert.equal(retryLabel(NOW + 2000, NOW), 'retry in 2s');
  assert.equal(retryLabel(NOW + 1, NOW), 'retry in 1s');
  assert.equal(retryLabel(NOW + 90_000, NOW), 'retry in 1m 30s');
  assert.equal(retryLabel(NOW + 900_000, NOW), 'retry in 15m 00s');
  assert.equal(retryLabel(NOW, NOW), 'ready');
  assert.equal(retryLabel(NOW - 5000, NOW), 'ready');
});

test('durationText is the one wait shape both pages print', () => {
  assert.equal(durationText(0), '0s');
  assert.equal(durationText(3_000), '3s');
  assert.equal(durationText(90_000), '1m 30s');
  assert.equal(durationText(3_600_000), '1h 00m');
  assert.equal(durationText(5_400_000), '1h 30m');
  assert.equal(durationText(2_297_500_000), '26d 14h');
});

test('retryLabel says a wait measured in weeks in days, not in minutes', () => {
  // A monthly quota hands back its reset date: 26 days, not "38291m".
  assert.equal(retryLabel(NOW + 2_297_500_000, NOW), 'retry in 26d 14h');
  assert.equal(retryLabel(NOW + 3_600_000, NOW), 'retry in 1h 00m');
  assert.equal(retryLabel(NOW + 5_400_000, NOW), 'retry in 1h 30m');
});
