// One ESM-to-classic helper for the bundler, the preview sync and the
// pages parity test, so the copies cannot drift: build/bundle.mjs runs every
// concatenated module through it, build/sync-preview.mjs runs the cooling
// core through it, and lib/pages.test.mjs derives the expected inline copy
// with the same function it checks the pages against.
//
// Every input only uses `export function|const|...` at line start, so one
// prefix strip covers them all. Anything fancier (a future `export default`
// or `export {...}`) fails loudly below with the file name instead of
// shipping a broken page or bundle.
export function toClassic(source, label) {
  const classic = source.replace(/^export\s+/gm, '');
  // The trailing \s is load-bearing: app.mjs uses import.meta, which stays
  // valid in the ESM bundle (only the .cjs conversion rewrites it), so a
  // bare `import`/`export` word boundary here would break the build.
  const leftover = classic.match(/^\s*(import|export)\s/m);
  if (leftover) throw new Error(`${label}: could not strip "${leftover[0].trim()}"`);
  return classic;
}
