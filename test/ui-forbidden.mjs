#!/usr/bin/env node
// Browser-level regression test for the 403 verify-then-reload policy.
//
//   CHROME_BIN=/path/to/chrome npm run test:forbidden
//
// handleForbidden reloads only when the 403 itself carries the server's
// stale-token signal (code "app_token_stale"): no verification round-trip,
// so GET /api/config being public can never mask a restart again. This
// boots the real app, stubs fetch in the page, and proves both directions:
//   1. every token-gated route 403s with the signal while /api/config
//      stays 200 → the page reloads exactly once, with no second request,
//      and comes back healthy;
//   2. only a write is refused with a codeless 403 while the token still
//      works → a plain error surfaces and the page never reloads.
// It skips (exit 0) when Chrome is not installed.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  evaluate as evaluatePage,
  findChrome,
  freePort,
  launchChrome,
  sleep,
  waitForJson,
  waitForPage,
} from './browser.mjs';

const root = path.resolve(import.meta.dirname, '..');
const chromeBin = findChrome();
if (!chromeBin) {
  console.error('SKIP: set CHROME_BIN to a Chrome or Chromium executable to run this test.');
  process.exit(0);
}

const LOG_KEY = 'freeway.forbidden.probe.log';
const UNLOAD_KEY = 'freeway.forbidden.unloads';

// Everything except the forbidden surface is answered here; no provider is
// ever called. The mode flag is a plain window property so a reload resets
// it and the rebooted page talks to the real backend again.
function installHarness() {
  // NOTE: this function is stringified into the page, so it cannot close
  // over module scope — every constant it needs is inlined below.
  const LOG = 'freeway.forbidden.probe.log';
  const realFetch = window.fetch.bind(window);
  const fail = (status = 403, code) =>
    new Response(JSON.stringify({ error: `harness ${status}`, ...(code ? { code } : {}) }), {
      status,
      headers: { 'content-type': 'application/json' },
    });

  window.__forbiddenMode = 'off'; // 'off' | 'all' | 'write'
  const record = (method, path, stubbed) => {
    try {
      const log = JSON.parse(localStorage.getItem(LOG) || '[]');
      log.push({ t: Date.now(), method, path, stubbed });
      localStorage.setItem(LOG, JSON.stringify(log));
    } catch {
      /* a full store must not break the page under test */
    }
  };

  window.fetch = async (input, init = {}) => {
    const raw = typeof input === 'string' ? input : input?.url;
    const url = new URL(raw, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init);
    const method = String(init?.method || 'GET').toUpperCase();
    const mode = window.__forbiddenMode;
    // The model and provider lists come from the real upstream, which the
    // 403 policy never touches: answer them here so the test runs with no
    // network and a dead token cannot break the rebooted page's boot.
    if (url.pathname === '/api/models') {
      record(method, url.pathname, true);
      return new Response(
        JSON.stringify({
          provider: 'ovh',
          tier: 'free-tier',
          models: [
            { id: 'mock/free-one', name: 'Mock Free One', vendor: 'mock', context: 128_000, free: true, tools: true },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    if (url.pathname === '/api/providers') {
      record(method, url.pathname, true);
      return new Response(JSON.stringify({ provider: 'ovh', providers: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    // A dead token: every gated route refuses with the stale-token signal,
    // exactly like a restarted server. /api/config stays 200 because the
    // real route is public.
    if (mode === 'all' && url.pathname !== '/api/config') {
      record(method, url.pathname, true);
      return fail(403, 'app_token_stale');
    }
    // A refused write with a live token: only the thread write is blocked,
    // and the 403 carries no signal.
    if (mode === 'write' && method !== 'GET' && method !== 'HEAD' && url.pathname.startsWith('/api/threads')) {
      record(method, url.pathname, true);
      return fail(403);
    }
    record(method, url.pathname, false);
    return realFetch(input, init);
  };
}

async function main() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-forbidden-'));
  const workspace = path.join(temp, 'workspace');
  fs.mkdirSync(workspace);
  const config = path.join(temp, 'config.json');
  fs.writeFileSync(config, JSON.stringify({ workspace }, null, 2));

  let app;
  let chrome;
  let cdp;
  let appLog = '';
  let chromeLog = () => '';
  const results = [];
  const stage = async (name, fn) => {
    try {
      const detail = await fn();
      results.push({ name, ok: true });
      console.log(`  PASS  ${name}${detail ? ' :: ' + JSON.stringify(detail) : ''}`);
    } catch (error) {
      results.push({ name, ok: false });
      console.log(`  FAIL  ${name}`);
      console.log(`        ${error.message}`);
    }
  };

  try {
    const appPort = await freePort();
    app = spawn(
      process.execPath,
      ['app.mjs', '--host', '127.0.0.1', '--port', String(appPort), '--config', config],
      { cwd: root, env: { ...process.env, NO_OPEN: '1' }, stdio: ['ignore', 'pipe', 'pipe'] },
    );
    app.stdout.on('data', (chunk) => (appLog += chunk));
    app.stderr.on('data', (chunk) => (appLog += chunk));
    await waitForJson(`http://127.0.0.1:${appPort}/api/config`);

    // A keyless provider so no key card gates the page; the test never
    // touches keys, models or chats.
    const shell = await (await fetch(`http://127.0.0.1:${appPort}/`)).text();
    const appToken = shell.match(/const APP_TOKEN = "([A-Za-z0-9]+)"/)?.[1];
    assert.ok(appToken, 'the served page has no app token');
    const switched = await fetch(`http://127.0.0.1:${appPort}/api/config`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-app-token': appToken },
      body: JSON.stringify({ provider: 'ovh' }),
    });
    assert.equal(switched.status, 200, 'could not switch the test app to the keyless provider');

    const browser = await launchChrome({
      chromePath: chromeBin,
      userDataDir: path.join(temp, 'chrome'),
      viewport: { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false },
    });
    chrome = browser.chrome;
    cdp = browser.cdp;
    chromeLog = browser.log;
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(${installHarness.toString()})();`,
    });

    const evaluate = (expression) => evaluatePage(cdp, expression);
    const waitFor = (expression, timeoutMs = 20_000) => waitForPage(cdp, expression, timeoutMs);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${appPort}/` });
    await waitFor('document.readyState === "complete" && typeof api === "function"');
    await waitFor('typeof FreewayChatty !== "undefined"');

    const unloads = () => evaluate(`JSON.parse(localStorage.getItem('${UNLOAD_KEY}') || '[]')`);
    const statusText = () => evaluate(`document.querySelector('#status')?.textContent || ''`);
    const armUnloadLogger = () =>
      evaluate(
        `window.onbeforeunload = () => { try {
          const log = JSON.parse(localStorage.getItem('${UNLOAD_KEY}') || '[]');
          log.push(Date.now());
          localStorage.setItem('${UNLOAD_KEY}', JSON.stringify(log));
        } catch {} }; true`,
      );
    const requestLog = () => evaluate(`JSON.parse(localStorage.getItem('${LOG_KEY}') || '[]')`);

    await stage('a dead token reloads exactly once and the page comes back healthy', async () => {
      await evaluate(`localStorage.setItem('${LOG_KEY}', '[]'); localStorage.setItem('${UNLOAD_KEY}', '[]'); true`);
      await armUnloadLogger();
      const message = await evaluate(`(async () => {
        window.__forbiddenMode = 'all';
        window.__t0 = Date.now();
        try { await api("/api/threads"); return 'unexpected-ok'; }
        catch (error) { return error.message; }
      })()`);
      assert.match(message, /restarted.*Reloading/, `a dead token did not take the restart path: ${message}`);

      // The reload fires ~120ms after the probe; the rebooted page talks to
      // the real backend again because the mode flag does not survive it.
      await waitFor('document.readyState === "complete" && typeof api === "function"');
      await sleep(2500);
      const after = await unloads();
      assert.equal(after.length, 1, `expected exactly one reload, saw ${after.length}`);
      assert.equal(
        await evaluate(`sessionStorage.getItem('openrouter.tokenReload') || 'none'`),
        'none',
        'a successful request after the reload did not clear the once-per-tab flag',
      );
      assert.doesNotMatch(
        await statusText(),
        /Reconnecting|out of date/,
        'the rebooted page still reports a stale tab',
      );
      // The page is alive on the same token: a plain read works.
      assert.equal(await evaluate(`(async () => { await api("/api/threads"); return 'ok'; })()`), 'ok');

      // The decision came from the 403 body's own signal, so there is no
      // second round-trip: between the trigger and the unload the only GET
      // is the trigger itself, and the public route is never touched. A
      // regression that drops the signal fails here with no reload.
      const t0 = await evaluate(`window.__t0 || 0`);
      const windowed = (await requestLog()).filter((entry) => entry.t >= t0 && entry.t <= after[0]);
      const threadGets = windowed.filter((entry) => entry.method === 'GET' && entry.path === '/api/threads');
      assert.equal(threadGets.length, 1, `the 403 took more than one round-trip: ${JSON.stringify(windowed)}`);
      const configGets = windowed.filter((entry) => entry.path === '/api/config');
      assert.equal(configGets.length, 0, `the page fell back to the public route: ${JSON.stringify(windowed)}`);
      return { unloads: after.length, roundTrips: threadGets.length };
    });

    await stage('a refused write with a live token never reloads', async () => {
      const before = (await unloads()).length;
      await armUnloadLogger();
      await evaluate(`localStorage.setItem('${LOG_KEY}', '[]'); true`);
      const marker = `alive-${Date.now()}`;
      const message = await evaluate(`(async () => {
        window.__forbiddenMode = 'write';
        window.__probeAlive = ${JSON.stringify(marker)};
        window.__t0 = Date.now();
        try { await api("/api/threads/probe-thread-1", { method: "PUT", body: "{}" }); return 'unexpected-ok'; }
        catch (error) { return error.message; }
      })()`);
      assert.match(message, /did not reload/, `a refused write did not take the no-reload path: ${message}`);
      await sleep(1500);
      assert.equal((await unloads()).length, before, 'a refused write reloaded the page');
      assert.equal(await evaluate(`window.__probeAlive`), marker, 'the page reloaded under the probe');
      assert.equal(
        await evaluate(`sessionStorage.getItem('openrouter.tokenReload') || 'none'`),
        'none',
        'a refused write armed the reload guard',
      );
      assert.doesNotMatch(await statusText(), /Reconnecting|out of date/, 'a refused write reported a stale tab');
      // The error came from the signal's absence, not from a probe: the
      // refused PUT is there, and no second request of any kind follows it.
      const t0 = await evaluate(`window.__t0 || 0`);
      const windowed = (await requestLog()).filter((entry) => entry.t >= t0);
      assert.ok(
        windowed.some((entry) => entry.method === 'PUT' && entry.stubbed),
        `the refused write is missing: ${JSON.stringify(windowed)}`,
      );
      const followUpGets = windowed.filter((entry) => entry.method === 'GET');
      assert.equal(followUpGets.length, 0, `the refused 403 caused a second round-trip: ${JSON.stringify(windowed)}`);
      return { message };
    });
  } catch (error) {
    console.error('FAIL browser forbidden probe:', error.message);
    results.push({ name: 'harness', ok: false });
  } finally {
    cdp?.close();
    chrome?.kill('SIGTERM');
    app?.kill('SIGTERM');
    await sleep(200);
    fs.rmSync(temp, { recursive: true, force: true });
  }

  const failed = results.filter((result) => !result.ok);
  if (failed.length) {
    if (appLog) console.error('App log:', appLog.trim().split('\n').slice(-8).join('\n'));
    if (chromeLog()) console.error('Chrome log:', chromeLog().trim().split('\n').slice(-8).join('\n'));
    console.error(`FAIL browser forbidden probe: ${results.length - failed.length}/${results.length} stages passed.`);
    process.exitCode = 1;
  } else {
    console.log('PASS browser forbidden probe: a dead token reloads once, a refused write never does.');
  }
}

await main();
