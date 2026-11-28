/* Cooling — one implementation for the desktop server and both pages.
 *
 * Callers store cooldowns however they like (rich entries on the server,
 * bare until timestamps in the cloud page) and share only this: how long a
 * cooldown lasts, whether an until timestamp is still in the future, and the
 * countdown label. Pure ESM: Node imports it directly, and
 * build/sync-preview.mjs inlines a classic-script copy into both pages.
 */

/** Cooldowns never outlive this, however generous the provider header. */
export const COOLDOWN_CAP_MS = 15 * 60_000;

/** Absolute time a cooldown starting now ends: now + wait, floor and cap applied. */
export function cooldownUntil(nowMs, retryAfterMs, fallbackMs, minMs = 0) {
  const wait = Number(retryAfterMs) > 0 ? Number(retryAfterMs) : Number(fallbackMs) || 0;
  return nowMs + Math.min(Math.max(wait, minMs), COOLDOWN_CAP_MS);
}

/** True while an until timestamp is still in the future; junk counts as expired. */
export function isCooling(untilMs, nowMs) {
  return Number(untilMs) > nowMs;
}

/** Composer countdown label for a cooldown ending at untilMs. */
export function retryLabel(untilMs, nowMs) {
  const left = Number(untilMs) - nowMs;
  return left > 0 ? `retry in ${Math.ceil(left / 1000)}s` : 'ready';
}

globalThis.FreewayCooling = {
  COOLDOWN_CAP_MS,
  cooldownUntil,
  isCooling,
  retryLabel,
};
