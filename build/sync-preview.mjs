#!/usr/bin/env node
// Copy the one shared preview core, diagnostics bridge and Chatty runtime into
// both pages. The pages are otherwise self-contained, so this keeps desktop and
// cloud on exactly the same shared behaviour.
import fs from 'node:fs';
import path from 'node:path';
import { PREVIEW_BRIDGE_SOURCE } from '../lib/preview-bridge.mjs';
import { toClassic } from '../lib/strip-esm.mjs';

const root = path.resolve(import.meta.dirname, '..');
const core = fs.readFileSync(path.join(root, 'shared', 'preview.js'), 'utf8');
if (core.includes('</script')) throw new Error('shared/preview.js contains a literal </script>');
if (PREVIEW_BRIDGE_SOURCE.includes('</script')) {
  throw new Error('lib/preview-bridge.mjs contains a literal </script>');
}
const bridgeJson = JSON.stringify(PREVIEW_BRIDGE_SOURCE).replace(/</g, () => '\\u003c');
const chatty = fs.readFileSync(path.join(root, 'shared', 'chatty.js'), 'utf8');
if (chatty.includes('</script')) throw new Error('shared/chatty.js contains a literal </script>');
const cooling = fs.readFileSync(path.join(root, 'shared', 'cooling.js'), 'utf8');
if (cooling.includes('</script')) throw new Error('shared/cooling.js contains a literal </script>');
const providerStrip = fs.readFileSync(path.join(root, 'shared', 'provider-strip.js'), 'utf8');
if (providerStrip.includes('</script')) {
  throw new Error('shared/provider-strip.js contains a literal </script>');
}
const fallbackNote = fs.readFileSync(path.join(root, 'shared', 'fallback-note.js'), 'utf8');
if (fallbackNote.includes('</script')) throw new Error('shared/fallback-note.js contains a literal </script>');
// The pages inline classic scripts, so the shared ESM source ships with its
// export keywords stripped. Leftover import/export syntax fails here instead
// of as a broken page; lib/pages.test.mjs re-parses every inline script,
// which keeps this transform honest.
const coolingClassic = toClassic(cooling, 'shared/cooling.js');
const providerStripClassic = toClassic(providerStrip, 'shared/provider-strip.js');
const fallbackNoteClassic = toClassic(fallbackNote, 'shared/fallback-note.js');

// The standalone cloud preview page cannot borrow the app's inline core, so the
// same shared source ships as its own script and is loaded before the viewer.
fs.writeFileSync(path.join(root, 'cloud', 'public', 'preview-core.js'), core);
console.log('synced preview core into cloud/public/preview-core.js');
const viewerPath = path.join(root, 'cloud', 'public', 'preview.html');
const viewer = fs.readFileSync(viewerPath, 'utf8');
if (!/src="\.\/preview-core\.js"/.test(viewer)) {
  throw new Error('cloud/public/preview.html: missing preview-core.js script');
}

for (const relative of ['public/index.html', 'cloud/public/index.html']) {
  const file = path.join(root, relative);
  const page = fs.readFileSync(file, 'utf8');
  const coreMarker = /<script id="preview-core">[\s\S]*?<\/script>/;
  const bridgeMarker = /<script type="application\/json" id="preview-bridge">[\s\S]*?<\/script>/;
  const chattyMarker = /<script id="chatty-core">[^]*?<[/]script>/;
  const coolingMarker = /<script id="cooling-core"[^>]*>[\s\S]*?<\/script>/;
  const providerStripMarker = /<script id="provider-strip-core"[^>]*>[\s\S]*?<\/script>/;
  const fallbackNoteMarker = /<script id="fallback-note-core"[^>]*>[\s\S]*?<\/script>/;
  if (!coreMarker.test(page)) throw new Error(`${relative}: missing <script id="preview-core">`);
  if (!bridgeMarker.test(page)) throw new Error(`${relative}: missing <script id="preview-bridge">`);
  if (!chattyMarker.test(page)) throw new Error(`${relative}: missing <script id="chatty-core">`);
  if (!coolingMarker.test(page)) throw new Error(`${relative}: missing <script id="cooling-core">`);
  if (!providerStripMarker.test(page)) {
    throw new Error(`${relative}: missing <script id="provider-strip-core">`);
  }
  if (!fallbackNoteMarker.test(page)) throw new Error(`${relative}: missing <script id="fallback-note-core">`);
  // A function replacer is required: `$'` and other dollar sequences inside
  // the core would otherwise be interpreted as replacement patterns.
  const next = page
    .replace(coreMarker, () => `<script id="preview-core">\n${core}\n</script>`)
    .replace(
      bridgeMarker,
      () => `<script type="application/json" id="preview-bridge">${bridgeJson}</script>`,
    )
    .replace(chattyMarker, () => `<script id="chatty-core">\n${chatty}\n</script>`)
    .replace(coolingMarker, () => `<script id="cooling-core">\n${coolingClassic}\n</script>`)
    .replace(
      providerStripMarker,
      () => `<script id="provider-strip-core">\n${providerStripClassic}\n</script>`,
    )
    .replace(
      fallbackNoteMarker,
      () => `<script id="fallback-note-core">\n${fallbackNoteClassic}\n</script>`,
    );
  fs.writeFileSync(file, next);
  console.log(`synced preview core + bridge + Chatty + provider strip into ${relative}`);
}
