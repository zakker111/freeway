#!/usr/bin/env node
// Refreshes Requesty's free-model allowlist from its public catalog.
//
// Requesty rotates which models are free, and the app only ever sends ids that
// were verified at $0 in and out. This script re-reads the catalog and rebuilds
// the anchored allowlist in the single shared table (lib/providers.mjs — the
// cloud Worker adapts that table, so there is nothing to rewrite in
// cloud/worker.mjs). Fallbacks that started billing are rotated out. It refuses
// to write anything when the catalog fails or lists no free chat ids, so a bad
// response cannot quietly empty the provider.
//
// Usage:
//   node scripts/refresh-requesty.mjs           # fetch and rewrite lib/providers.mjs
//   node scripts/refresh-requesty.mjs --check   # exit 1 when the table is stale, write nothing
//
// Review the printed added/removed ids and commit the diff. No version bump:
// the allowlist is data, and the next release carries it with its normal bump.
// The scheduled .github/workflows/refresh-requesty.yml runs this and opens a
// PR when the catalog moved, so the weekly free-claims check stays green
// without a manual edit.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getProvider } from '../lib/providers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG = 'https://router.requesty.ai/v1/models';
export const TABLE = join(ROOT, 'lib/providers.mjs');

export const escapeId = (id) => String(id).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

export function buildPattern(ids) {
  return `/^(?:${[...new Set(ids)].sort().map(escapeId).join('|')})$/i`;
}

/** Ids the free rule accepts: chat API, $0 in and out, not a denied media id. */
export function selectFreeIds(models, deny = []) {
  return [
    ...new Set(
      (Array.isArray(models) ? models : [])
        .filter((model) => typeof model?.id === 'string' && model.id)
        .filter((model) => model.api === undefined || model.api === 'chat')
        .filter((model) => Number(model.input_price) === 0 && Number(model.output_price) === 0)
        .filter((model) => !(deny ?? []).some((pattern) => pattern.test(model.id)))
        .map((model) => model.id),
    ),
  ].sort();
}

/** The requesty block of the shared table: from its entry to the next provider. */
export function requestyBlock(src) {
  const at = src.indexOf("id: 'requesty',");
  if (at < 0) return null;
  const nextProvider = src.indexOf("\n  {\n    id: '", at + 1);
  return { at, end: nextProvider < 0 ? src.length : nextProvider, slice: src.slice(at, nextProvider < 0 ? undefined : nextProvider) };
}

/** Replace the single anchored allowlist regex inside the requesty block. */
export function withAllowlist(src, pattern) {
  const block = requestyBlock(src);
  if (!block) throw new Error('no requesty entry in the shared table');
  const re = /\/\^\(\?:[\s\S]*?\)\$\/i/;
  const match = re.exec(block.slice);
  if (!match) throw new Error('no allowlist pattern after the requesty entry');
  const absolute = block.at + match.index;
  return `${src.slice(0, absolute)}${pattern}${src.slice(absolute + match[0].length)}`;
}

/** Rotate fallbacks: keep the ones still $0, then fill from the fresh ids (max 3). */
export function withFallbacks(src, ids) {
  const block = requestyBlock(src);
  if (!block) throw new Error('no requesty entry in the shared table');
  const re = /(fallbackModels: \[)([^\]]*)(\])/;
  const match = re.exec(block.slice);
  if (!match) throw new Error('no fallback list after the requesty entry');
  const current = [...match[2].matchAll(/'([^']+)'|"([^"]+)"/g)].map((m) => m[1] ?? m[2]);
  const kept = current.filter((id) => ids.includes(id));
  const removed = current.filter((id) => !ids.includes(id));
  const next = [...kept, ...ids.filter((id) => !kept.includes(id))].slice(0, 3);
  const line = next.map((id) => `'${id}'`).join(', ');
  const absolute = block.at + match.index;
  const nextSrc = `${src.slice(0, absolute)}${match[1]}${line}${match[3]}${src.slice(absolute + match[0].length)}`;
  return { nextSrc, kept, removed, next };
}

export function withStamp(src, today = new Date().toISOString().slice(0, 10)) {
  return src.replace(
    /(Zero-priced chat ids in Requesty's public \/v1\/models on )\d{4}-\d{2}-\d{2}(\.)/,
    `$1${today}$2`,
  );
}

function fail(message) {
  console.error(`refresh-requesty: ${message}`);
  process.exit(1);
}

export async function refresh({ fetchJson = null, readTable = null, writeTable = null, today = new Date().toISOString().slice(0, 10) } = {}) {
  const provider = getProvider('requesty');
  if (!provider) throw new Error('no requesty entry in the shared table');
  const doFetch =
    fetchJson ??
    (async (url) => {
      const response = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`catalog answered ${response.status}`);
      return response.json().catch(() => ({}));
    });
  let body;
  try {
    body = await doFetch(CATALOG);
  } catch (error) {
    throw new Error(`catalog request failed (${error?.message || error})`);
  }
  const models = Array.isArray(body?.data) ? body.data : [];
  if (models.length === 0) throw new Error('catalog returned no models; nothing written');
  const ids = selectFreeIds(models, provider.deny);
  if (ids.length === 0) throw new Error('no zero-priced chat ids right now; nothing written');

  const read = readTable ?? (() => readFileSync(TABLE, 'utf8'));
  const src = read();
  const pattern = buildPattern(ids);
  const withList = withAllowlist(src, pattern);
  const { nextSrc: withLists, removed } = withFallbacks(withList, ids);
  // The date names the verification day, so it moves only when the ids or the
  // fallbacks moved — otherwise every day after the stamp would look stale.
  const next = withLists !== src ? withStamp(withLists, today) : src;
  const changed = next !== src;
  if (changed && writeTable) writeTable(next);
  else if (changed && !writeTable) writeFileSync(TABLE, next);
  return { ids, total: models.length, pattern, removed, changed };
}

const args = new Set(process.argv.slice(2));
if (import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1] || '').href) {
  if (args.has('--check')) {
    const before = readFileSync(TABLE, 'utf8');
    let result;
    try {
      // Read-only run: never touch the table, just compare in memory.
      result = await refresh({ readTable: () => before, writeTable: () => {} });
    } catch (error) {
      fail(error.message);
    }
    // refresh() with a no-op writer reports changed without writing.
    if (result.changed) {
      console.log(`refresh-requesty: stale — ${result.ids.length} free chat ids, ${result.removed.length} fallback(s) removed`);
      for (const id of result.ids) console.log(`  ${id}`);
      process.exit(1);
    }
    console.log(`refresh-requesty: up to date — ${result.ids.length} free chat ids`);
    process.exit(0);
  }
  let result;
  try {
    result = await refresh();
  } catch (error) {
    fail(error.message);
  }
  console.log(`Requesty catalog: ${result.total} models, ${result.ids.length} free chat ids`);
  for (const id of result.ids) console.log(`  ${id}`);
  if (result.removed.length > 0) {
    console.log(`Fallback removed (no longer $0): ${result.removed.join(', ')}`);
  }
  console.log(
    result.changed
      ? `Allowlist written to ${TABLE.replace(`${ROOT}/`, '')}.`
      : 'Allowlist already up to date; nothing written.',
  );
}
