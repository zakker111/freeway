/* Provider strip — one row layout and one set of labels for both pickers.
 *
 * Desktop and cloud track provider state differently (server-owned cooling
 * entries versus a local until map, deployment keys versus a local key), so
 * each page maps its own state into `facts`. Everything after that — dot
 * precedence, cooling countdown, last error, skipped model, local status,
 * key source, quota wording, row sorting and markup — lives here.
 *
 * Pure ESM: build/sync-preview.mjs inlines a classic-script copy into both
 * pages after the cooling core whose countdown label this reuses.
 */

/** Display form of a model id, identical in both editions. */
export function stripModelId(id) {
  return String(id || '').replace(/:free$/, '');
}

/** "54s ago", "3m ago", "2h ago"; missing times read as just now. */
export function agoLabel(ms) {
  if (!Number.isFinite(ms) || ms < 0) return 'just now';
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes}m ago` : `${Math.round(minutes / 60)}h ago`;
}

/**
 * The strip's facts for one provider, as each page can report them:
 *
 *   cooling  [{model, until}]  active cooldowns, soonest first
 *   error    {status, at}      newest failed attempt, or null
 *   skipped  [model]           models this turn's chain excluded, or null
 *   keyed    boolean           whether that provider can be called at all
 *   local    {available, modelCount} or null
 *   access   string            "add key", "your key", "deployment key", …
 *   quota    {rejected} | {freeDaily} | {credits} | {noLimit} | null
 *
 * A fact the edition does not have stays null instead of becoming a guess.
 */
function dotClass(facts) {
  if ((facts.cooling || []).length) return 'cooling';
  if (facts.error) return 'error';
  return facts.keyed ? 'ok' : 'idle';
}

/** HTML for one row's meta line, in the order both editions read it. */
export function partsFor(facts, now, escape) {
  const parts = [];
  const cooling = facts.cooling || [];
  if (cooling.length) {
    const soonest = cooling[0];
    const model = soonest.model ? ` · ${escape(stripModelId(soonest.model))}` : '';
    parts.push(
      `<b>${cooling.length}</b> cooling${model} ` +
        `<span data-until="${soonest.until}">${FreewayCooling.retryLabel(soonest.until, now)}</span>`,
    );
  }
  if (facts.error) parts.push(`last error <b>${escape(facts.error.status)}</b> · ${agoLabel(now - facts.error.at)}`);
  const skipped = (facts.skipped || []).filter(Boolean);
  if (skipped.length) parts.push(`skipped this turn: ${escape(skipped.map(stripModelId).join(', '))}`);
  if (facts.local) {
    parts.push(
      facts.local.available
        ? facts.local.modelCount
          ? `${facts.local.modelCount} model${facts.local.modelCount === 1 ? '' : 's'} pulled`
          : 'running · no models pulled'
        : 'not running · start with <code>ollama serve</code>',
    );
  }
  if (facts.access) parts.push(escape(facts.access));
  const quota = facts.quota;
  if (quota?.rejected) parts.push('key rejected');
  else if (typeof quota?.freeDaily === 'number') parts.push(`<b>${quota.freeDaily}</b> free requests left today`);
  else if (typeof quota?.credits === 'number') parts.push(`<b>${Number(quota.credits).toFixed(2)}</b> credits left`);
  else if (quota?.noLimit) parts.push('no credit limit');
  return parts;
}

/**
 * Draw the strip. `groups` is [{label?, rows: [{id, label, title, facts}]}];
 * the active provider is moved to the top of its group, as before.
 */
export function renderStrip(list, groups, { activeId, escape, onPick }) {
  list.textContent = '';
  for (const group of groups || []) {
    const rows = [...(group.rows || [])].sort(
      (a, b) => Number(b.id === activeId) - Number(a.id === activeId),
    );
    if (!rows.length) continue;
    if (group.label) {
      const heading = document.createElement('div');
      heading.className = 'group-label';
      heading.textContent = group.label;
      list.appendChild(heading);
    }
    for (const item of rows) {
      const facts = item.facts || {};
      const row = document.createElement('div');
      row.className = 'ps-row' + (item.id === activeId ? ' current' : '');
      row.dataset.provider = item.id;
      row.setAttribute('role', 'button');
      row.tabIndex = 0;
      if (item.title) row.title = item.title;
      const dot = document.createElement('span');
      dot.className = `ps-dot ${dotClass(facts)}`;
      const name = document.createElement('span');
      name.className = 'ps-name';
      name.textContent = item.label;
      const meta = document.createElement('span');
      meta.className = 'ps-meta';
      meta.innerHTML = partsFor(facts, Date.now(), escape).join(' · ');
      row.append(dot, name, meta);
      const pick = () => {
        if (item.id !== activeId) onPick?.(item.id);
      };
      row.addEventListener('click', pick);
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          pick();
        }
      });
      list.appendChild(row);
    }
  }
}

globalThis.FreewayProviderStrip = {
  stripModelId,
  agoLabel,
  partsFor,
  renderStrip,
};
