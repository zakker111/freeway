// Per-provider state for the model picker, built only from what the app
// already tracks: the session cooling map, the session status log, and whether
// a provider publishes a key quota. A value the app does not have stays null
// instead of becoming a guess.

import { isCooling } from '../shared/cooling.js';

function cleanId(value) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 120) : null;
}

function timeOf(value) {
  const ms = typeof value === 'number' ? value : Date.parse(String(value ?? ''));
  return Number.isFinite(ms) ? ms : null;
}

/** Cooling rows for one provider, soonest to expire first. */
export function coolingFor(cooling, providerId, now = Date.now()) {
  const rows = [];
  for (const entry of cooling ?? []) {
    if (!entry || entry.provider !== providerId) continue;
    const until = timeOf(entry.until);
    // A cooldown is a timer, not a ban: an expired entry is not state.
    if (until === null || !isCooling(until, now)) continue;
    rows.push({
      model: cleanId(entry.model),
      reason: typeof entry.reason === 'string' ? entry.reason : null,
      until: new Date(until).toISOString(),
      retryAfterMs: Math.max(0, until - now),
    });
  }
  return rows.sort((a, b) => a.retryAfterMs - b.retryAfterMs);
}

/** The newest failed attempt for one provider, or null when it has none. */
export function lastErrorFor(recent, providerId, now = Date.now()) {
  let best = null;
  for (const entry of recent ?? []) {
    if (!entry || entry.provider !== providerId || entry.status === 'ok') continue;
    const at = timeOf(entry.at);
    if (at === null) continue;
    if (!best || at > best.at) best = { at, entry };
  }
  if (!best) return null;
  return {
    model: cleanId(best.entry.model),
    status: typeof best.entry.status === 'string' ? best.entry.status : 'request',
    at: new Date(best.at).toISOString(),
    agoMs: Math.max(0, now - best.at),
  };
}

/** Attach a `state` block to each public provider row. */
export function providerStates({ providers = [], cooling = [], recent = [], now = Date.now() } = {}) {
  return providers.map((provider) => {
    const rows = coolingFor(cooling, provider.id, now);
    return {
      ...provider,
      state: {
        cooling: rows,
        lastError: lastErrorFor(recent, provider.id, now),
        // Only OpenRouter publishes a key quota; the page fills that in from
        // /api/key. Every other provider stays explicitly unreported.
        quotaReported: provider.id === 'openrouter',
      },
    };
  });
}
