/* Cooling — one implementation for the desktop server and both pages.
 *
 * A cooldown is a timer, not a ban: an entry counts only while its delay has
 * not run out. Every edition stores cooldowns differently (the desktop server
 * keeps rich {at, until, reason} entries in a Map; the cloud page keeps bare
 * until timestamps in state), so this core works on both shapes: an entry is
 * either an until timestamp in ms or an object with one. The policy knobs —
 * which fallback delay a 429 gets, the minimum wait — stay with each caller;
 * the expiry predicate, the cap and the countdown label are shared, so a
 * timer fix lands in every edition at once.
 *
 * Pure ESM: Node imports it directly, and build/sync-preview.mjs inlines a
 * classic-script copy into both pages, where the window bridge below exposes
 * it to the page scripts.
 */

/** Cooldowns never outlive this, however generous the provider header. */
export const COOLDOWN_CAP_MS = 15 * 60_000;

/** Absolute time a cooldown starting now ends: now + wait, floor and cap applied. */
export function cooldownUntil(nowMs, retryAfterMs, fallbackMs, minMs = 0) {
  const wait = Number(retryAfterMs) > 0 ? Number(retryAfterMs) : Number(fallbackMs) || 0;
  return nowMs + Math.min(Math.max(wait, minMs), COOLDOWN_CAP_MS);
}

/** Until timestamp of an entry in ms; unknown shapes count as expired. */
export function entryUntil(entry) {
  if (typeof entry === 'number') return Number.isFinite(entry) ? entry : 0;
  const until = entry && typeof entry === 'object' ? entry.until : 0;
  return typeof until === 'number' && Number.isFinite(until) ? until : 0;
}

/** True while the entry's delay has not run out. */
export function isLive(entry, nowMs) {
  return entryUntil(entry) > nowMs;
}

/** Live [id, untilMs] pairs in store order, from a Map or a plain object. */
export function liveEntries(store, nowMs) {
  const pairs = store instanceof Map ? [...store.entries()] : Object.entries(store || {});
  const out = [];
  for (const [id, entry] of pairs) {
    const until = entryUntil(entry);
    if (until > nowMs) out.push([id, until]);
  }
  return out;
}

/** Ids still cooling down. */
export function liveIds(store, nowMs) {
  return liveEntries(store, nowMs).map(([id]) => id);
}

/** Composer countdown label for a cooldown ending at untilMs. */
export function retryLabel(untilMs, nowMs) {
  const left = Number(untilMs) - nowMs;
  return left > 0 ? `retry in ${Math.ceil(left / 1000)}s` : 'ready';
}

if (typeof window !== 'undefined') {
  window.FreewayCooling = {
    COOLDOWN_CAP_MS,
    cooldownUntil,
    entryUntil,
    isLive,
    liveEntries,
    liveIds,
    retryLabel,
  };
}
