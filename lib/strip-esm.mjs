// One ESM-stripping implementation for the bundler, the preview sync and the
// pages parity test, so the copies cannot drift: build/bundle.mjs strips every
// module it concatenates, build/sync-preview.mjs strips the cooling core into
// a classic page script, and lib/pages.test.mjs derives the expected inline
// copy from the same function it checks the pages against.

/** Drop ESM export keywords so the source runs as a classic script. */
export function stripExports(source) {
  return source
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, '')
    .replace(/^export\s+default\s+/gm, 'const __default = ')
    .replace(/^export\s+/gm, '');
}

/** Fail with the label when import/export syntax survived the strip, instead
 * of shipping a broken page or bundle. */
export function assertClassic(source, label) {
  const leftover = source.match(/^\s*(import|export)\s/m);
  if (leftover) throw new Error(`${label}: could not strip "${leftover[0].trim()}"`);
}
