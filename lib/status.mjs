// Session telemetry: which model answered, which fell over and how long each
// attempt took. Deliberately in memory only — nothing is written to disk, so a
// restart starts clean and no usage history outlives the process.

const STATUS_MAX_ENTRIES = 60;

// Anything the chat loop can decide about one attempt. Unknown values are
// recorded as "request" so a typo can never create an unrenderable row.
const KNOWN = new Set(['ok', 'rate-limit', 'upstream', 'request', 'network', 'stream', 'credit']);

// Which wait ended an attempt. The limits are guesses until real traffic says
// otherwise, so these are counted for the whole session, not just the buffered
// entries: the buffer keeps the last 60 attempts, while a tuning pass needs
// every timeout since the process started. `cut-off` is the idle limit firing
// after text reached the page.
const TIMEOUTS = new Set(['first-byte', 'idle', 'budget', 'cut-off']);

const TIMEOUT_KEYS = { 'first-byte': 'firstByte', idle: 'idle', budget: 'budget', 'cut-off': 'cutOff' };

function cleanModel(value) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 120) : null;
}

function cleanProvider(value) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 60) : null;
}

export function createStatusLog({ limit = STATUS_MAX_ENTRIES, now = Date.now } = {}) {
  const startedAt = now();
  const entries = [];
  const timeouts = { firstByte: 0, idle: 0, budget: 0, cutOff: 0 };

  function record(input = {}) {
    const timeout = TIMEOUTS.has(input.timeout) ? input.timeout : null;
    const entry = {
      at: new Date(now()).toISOString(),
      model: cleanModel(input.model),
      // Which provider the attempt belonged to, so the picker can show one
      // provider's last failure without guessing from the model id.
      provider: cleanProvider(input.provider),
      attempt: Number.isInteger(input.attempt) && input.attempt > 0 ? input.attempt : 1,
      status: KNOWN.has(input.status) ? input.status : 'request',
      ms: Number.isFinite(input.ms) ? Math.max(0, Math.round(input.ms)) : null,
      // null unless a timeout ended this attempt, so the row can say which wait
      // fired instead of leaving it to be inferred from the latency.
      timeout,
    };
    if (timeout) timeouts[TIMEOUT_KEYS[timeout]] += 1;
    entries.push(entry);
    // A bounded buffer: the page never needs the whole session, and growing an
    // array for hours of use is pointless.
    if (entries.length > limit) entries.splice(0, entries.length - limit);
    return entry;
  }

  function list() {
    // Newest last, matching the order the chat loop produced them.
    return entries.slice();
  }

  function summary() {
    const total = entries.length;
    const ok = entries.filter((entry) => entry.status === 'ok').length;
    const timed = entries.filter((entry) => Number.isFinite(entry.ms));
    const avgMs = timed.length
      ? Math.round(timed.reduce((sum, entry) => sum + entry.ms, 0) / timed.length)
      : null;
    return {
      since: new Date(startedAt).toISOString(),
      requests: total,
      ok,
      failed: total - ok,
      // null rather than 0 when nothing has happened: "no data" is not "0%".
      successRate: total ? Math.round((ok / total) * 100) : null,
      avgMs,
      slowestMs: timed.length ? Math.max(...timed.map((entry) => entry.ms)) : null,
      // Cumulative for this session; these are the numbers a limit is tuned
      // against, so they outlive the bounded `entries` buffer above.
      timeouts: {
        firstByte: timeouts.firstByte,
        idle: timeouts.idle,
        budget: timeouts.budget,
        cutOff: timeouts.cutOff,
        total: timeouts.firstByte + timeouts.idle + timeouts.budget + timeouts.cutOff,
      },
    };
  }

  function reset() {
    entries.length = 0;
    for (const key of Object.keys(timeouts)) timeouts[key] = 0;
  }

  return { record, list, summary, reset, startedAt };
}

export const statusLimits = { MAX_ENTRIES: STATUS_MAX_ENTRIES };
