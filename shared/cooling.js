/* Cooling — one implementation for the desktop server and both pages.
 *
 * Callers store cooldowns however they like (rich entries on the server,
 * bare until timestamps in the cloud page) and share only this: how long a
 * cooldown lasts, whether an until timestamp is still in the future, and the
 * countdown label. Pure ESM: Node imports it directly, and
 * build/sync-preview.mjs inlines a classic-script copy into both pages.
 */

/** The only invented cooldown: a provider that sent no usable delay. */
export const DEFAULT_COOLDOWN_MS = 2_000;

/** Absolute end of a cooldown: the provider's exact delay, or at most 2s. */
export function cooldownUntil(nowMs, retryAfterMs, fallbackMs = DEFAULT_COOLDOWN_MS) {
  const explicit = Number(retryAfterMs);
  if (explicit > 0) return nowMs + explicit;
  const fallback = Number(fallbackMs);
  return nowMs + (fallback > 0 ? Math.min(fallback, DEFAULT_COOLDOWN_MS) : DEFAULT_COOLDOWN_MS);
}

/** True while an until timestamp is still in the future; junk counts as expired. */
export function isCooling(untilMs, nowMs) {
  return Number(untilMs) > nowMs;
}

/** Composer countdown label for a cooldown ending at untilMs. */
export function retryLabel(untilMs, nowMs) {
  const left = Number(untilMs) - nowMs;
  if (left <= 0) return 'ready';
  const total = Math.ceil(left / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  // A provider can hand back a reset date weeks away (a monthly quota), so the
  // label says the size of that wait instead of counting it in minutes.
  if (days) return `retry in ${days}d ${hours}h`;
  if (hours) return `retry in ${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `retry in ${minutes ? `${minutes}m ${String(seconds).padStart(2, '0')}s` : `${seconds}s`}`;
}

globalThis.FreewayCooling = {
  DEFAULT_COOLDOWN_MS,
  cooldownUntil,
  isCooling,
  retryLabel,
};
