/* Fallback notice — one wording, countdown and is-back for both pages.
 *
 * Desktop and cloud both name the model that actually answered instead of
 * the preferred one, count the preferred model's cooldown down, then say it
 * is back. The only thing that differs is where the cooldown end comes from,
 * so each page injects it: desktop polls /api/status (the server owns
 * cooldowns there), cloud reads its local until map (the worker forwards the
 * preferred model's retry-after with every fallback answer). Pure ESM:
 * build/sync-preview.mjs inlines a classic-script copy into both pages,
 * next to the cooling core whose countdown label this reuses.
 */

/** Display form of a model id, identical in both editions. */
export function shortNoteId(id) {
  return String(id || '').replace(':free', '');
}

export function fallbackAnsweredText(answered, preferred) {
  return `Answered via ${answered} instead of ${preferred}`;
}

export function fallbackBackText(preferred) {
  return `${preferred} is back — next answer uses it.`;
}

/** One notice controller per page. getUntil(preferred) returns the cooldown
 * end as a timestamp (or 0 when unknown); the static note still names the
 * fallback either way. The countdown span carries data-until so each page's
 * existing 1s ticker keeps it current; the timer flips it at expiry. */
export function createFallbackNote({ getUntil, formatId = shortNoteId, noteId = 'fallbackNote' } = {}) {
  let timer = 0;

  function clear() {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
    const el = document.getElementById(noteId);
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
  }

  async function show(answered, preferred) {
    clear();
    if (!answered || !preferred || answered === preferred) return;
    const el = document.getElementById(noteId);
    if (!el) return;
    const shown = formatId(answered);
    const want = formatId(preferred);
    const who = fallbackAnsweredText(shown, want);
    const until = (await getUntil(preferred)) || 0;
    if (until > Date.now()) {
      el.textContent = `${who} — ${want} cooling, `;
      const wait = document.createElement('span');
      wait.dataset.until = String(until);
      wait.textContent = FreewayCooling.retryLabel(until, Date.now());
      el.appendChild(wait);
      el.appendChild(document.createTextNode('.'));
      timer = setTimeout(() => {
        timer = 0;
        el.textContent = fallbackBackText(want);
      }, until - Date.now());
    } else {
      el.textContent = `${who}.`;
    }
    el.hidden = false;
  }

  return { show, clear };
}

globalThis.FreewayFallbackNote = {
  shortNoteId,
  fallbackAnsweredText,
  fallbackBackText,
  createFallbackNote,
};
