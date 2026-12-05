#!/usr/bin/env node
// Browser-level regression test for a cut-off answer.
//
//   CHROME_BIN=/path/to/chrome npm run test:cutoff
//
// The desktop page is served by the real app; only /api/* is replaced in the
// page. The mocked chat streams one piece of text and then the error app.mjs
// sends when a provider stops responding mid-answer, so the page must keep the
// text it already has and put the cut-off notice underneath it, instead of
// replacing the answer with the error.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluate, findChrome, freePort, launchChrome, sleep, waitForHttp, waitForPage } from './browser.mjs';

const root = path.resolve(import.meta.dirname, '..');
const chromeBin = findChrome();

if (!chromeBin) {
  console.error('SKIP: set CHROME_BIN to a Chrome or Chromium executable to run this test.');
  process.exit(0);
}

// This function is serialized into the page before the app boots.
function installHarness(config) {
  const realFetch = window.fetch.bind(window);
  const harness = { calls: [] };
  window.__cutoffHarness = harness;

  function json(body, status = 200) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  function sse(frames) {
    return new Response(frames.map((frame) => `data: ${JSON.stringify(frame)}\n\n`).join(''), {
      status: 200,
      headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  // Exactly the frames app.mjs sends when a stream dies after text arrived.
  function cutOff() {
    return sse([
      { type: 'meta', chain: ['mock/alpha-free'] },
      { type: 'delta', text: 'half an answer' },
      {
        type: 'error',
        reason: 'cut-off',
        message: 'The provider stopped responding mid-answer (30 seconds of silence), so this reply is cut off.',
        keepText: true,
      },
    ]);
  }

  window.fetch = async (input, init = {}) => {
    const raw = typeof input === 'string' ? input : input?.url;
    const url = new URL(raw, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init);
    const method = String(init.method || input?.method || 'GET').toUpperCase();

    if (url.pathname === '/api/chat') {
      harness.calls.push(Date.now());
      return cutOff();
    }

    if (url.pathname === '/api/status') {
      return json({ summary: { requests: 0, ok: 0, successRate: 0, avgMs: 0 }, recent: [], cooling: [] });
    }

    if (url.pathname === '/api/config') {
      return json({
        version: config.version,
        edition: 'browser-test',
        hasKey: true,
        requiresAccount: false,
        hasAccount: true,
        provider: 'openrouter',
        workspace: config.workspace,
        settings: config.settings,
        providers: config.providers,
        serverKeys: ['openrouter'],
        defaultProvider: 'openrouter',
        desktopDownloadUrl: 'https://github.com/zakker111/freeway/releases/latest',
        guard: { deploymentKey: true, perVisitorPerDay: 40, turnTokens: 1024, originFence: true },
      });
    }

    if (url.pathname === '/api/providers') {
      return json({ provider: 'openrouter', providers: config.providers });
    }

    if (url.pathname === '/api/models') {
      return json({
        provider: 'openrouter',
        tier: 'verified',
        models: [{ id: 'mock/alpha-free', name: 'Mock Alpha', context_length: 128_000 }],
      });
    }

    if (url.pathname === '/api/quota') {
      return json({ ok: true, freeDaily: 50, usage: 0, limitRemaining: 50, isFreeTier: true, source: 'server' });
    }

    if (url.pathname === '/api/budget') {
      return json({ active: false, limit: 40, used: 0, remaining: 40 });
    }

    if (url.pathname === '/api/threads') {
      return method === 'GET' ? json({ threads: [] }) : json({ ok: true });
    }

    if (url.pathname === '/api/processes') return json({ processes: [] });
    if (url.pathname === '/api/session/reset') return json({ ok: true });

    return json({ ok: true });
  };
}

async function startDesktopApp(temp) {
  const port = await freePort();
  const workspace = path.join(temp, 'workspace');
  fs.mkdirSync(workspace, { recursive: true });
  const config = path.join(temp, 'config.json');
  fs.writeFileSync(config, JSON.stringify({ workspace }, null, 2));
  let log = '';
  const app = spawn(
    process.execPath,
    ['app.mjs', '--host', '127.0.0.1', '--port', String(port), '--config', config],
    { cwd: root, env: { ...process.env, NO_OPEN: '1' }, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  app.stdout.on('data', (chunk) => (log += chunk));
  app.stderr.on('data', (chunk) => (log += chunk));
  try {
    await waitForHttp(`http://127.0.0.1:${port}/api/config`);
  } catch (error) {
    app.kill('SIGTERM');
    throw new Error(`${error.message}\nApp log:\n${log.slice(-2000)}`);
  }
  return { app, port, log: () => log };
}

async function startChrome(temp, onEvent) {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      return await launchChrome({
        chromePath: chromeBin,
        userDataDir: path.join(temp, 'chrome'),
        onEvent,
        timeoutMs: attempt === 1 ? 12_000 : 25_000,
      });
    } catch (error) {
      lastError = error;
      console.log('Chrome launch attempt ' + attempt + ' failed: ' + error.message.split('\n')[0]);
    }
    await sleep(1_000);
  }
  throw lastError;
}

async function openPage(browser, baseUrl) {
  const { cdp } = browser;
  await cdp.send('Storage.clearDataForOrigin', {
    origin: new URL(baseUrl).origin,
    storageTypes: 'all',
  });
  await cdp.send('Page.navigate', { url: baseUrl });
  await waitForPage(
    cdp,
    'document.readyState === "complete" && /alpha/i.test(document.querySelector("#modelBtn")?.textContent || "")',
    15_000,
  );
  await evaluate(
    cdp,
    `(() => {
      const input = document.querySelector('#input');
      const send = document.querySelector('#sendBtn');
      if (!input || !send) throw new Error('composer missing');
      return true;
    })()`,
  );
}


async function send(browser, text) {
  await evaluate(
    browser.cdp,
    `(() => {
      const input = document.querySelector('#input');
      input.value = ${JSON.stringify(text)};
      input.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#sendBtn').click();
      return true;
    })()`,
  );
}

function answerExpression() {
  return `(() => {
    const bubbles = [...document.querySelectorAll('#thread .bubble')];
    const last = bubbles[bubbles.length - 1];
    const line = last?.parentElement?.querySelector('.meta-line');
    return { text: last ? last.textContent : '', meta: line ? line.textContent : '' };
  })()`;
}

async function main() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-fallback-note-'));
  let app;
  let chrome;
  let cdp;
  let appLog = () => '';
  let chromeLog = () => '';
  const pageErrors = [];
  const results = [];

  async function check(name, fn) {
    try {
      await fn();
      results.push({ name, ok: true });
      console.log('  PASS  ' + name);
    } catch (error) {
      results.push({ name, ok: false, error });
      console.log('  FAIL  ' + name);
      console.log('        ' + (error?.stack || error?.message || error));
    }
  }

  try {
    const started = await startDesktopApp(temp);
    app = started.app;
    appLog = started.log;
    const browser = await startChrome(temp, (message) => {
      if (message.method === 'Runtime.exceptionThrown') {
        const details = message.params?.exceptionDetails;
        pageErrors.push(details?.exception?.description || details?.text || 'page exception');
      }
    });
    chrome = browser.chrome;
    chromeLog = browser.log;
    cdp = browser.cdp;
    const info = { cdp, chrome };

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(${installHarness.toString()})(${JSON.stringify({
        version: '2.22.3',
        workspace: path.join(temp, 'workspace'),
        providers: [
          {
            id: 'openrouter',
            label: 'OpenRouter',
            keyHint: 'sk-or-v1-…',
            keysUrl: 'https://openrouter.ai/settings/keys',
            tier: 'verified',
            planLabel: 'free · always',
            limitLines: ['Mocked for the browser test.'],
            note: 'Free models only.',
            hasKey: true,
            requiresAccount: false,
            hasAccount: true,
            anonymous: false,
            local: false,
            freePolicy: 'pricing',
          },
        ],
        settings: {
          system: '',
          maxTokens: 1024,
          temperature: null,
          tools: false,
          autoApprove: false,
          screenshotChecks: false,
          allowCommands: false,
          commandAllowlist: [],
        },
      })})`,
    });

    await check('a cut-off answer keeps its text and says it was cut off', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await send(info, 'Answer me halfway.');
      await waitForPage(cdp, `/stopped responding mid-answer/.test(${answerExpression()}.meta)`, 8000);
      const answer = await evaluate(cdp, answerExpression());
      assert.equal(answer.text.trim(), 'half an answer', 'the partial text was replaced: ' + JSON.stringify(answer));
      assert.match(answer.meta, /stopped responding mid-answer/);
      assert.match(answer.meta, /cut off/);
      assert.doesNotMatch(answer.text, /stopped responding/, 'the notice replaced the answer text');
    });

    await check('a reload shows the cut-off again instead of a finished answer', async () => {
      // Same tab and the same storage: the saved message carries the reason.
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${started.port}/` });
      await waitForPage(
        cdp,
        `/half an answer/.test(${answerExpression()}.text)`,
        15_000,
      );
      await waitForPage(cdp, `/stopped responding mid-answer/.test(${answerExpression()}.meta)`, 8000);
      const answer = await evaluate(cdp, answerExpression());
      assert.equal(answer.text.trim(), 'half an answer', 'the reload lost the partial text: ' + JSON.stringify(answer));
      assert.match(answer.meta, /cut off/, 'the reload presented the fragment as finished: ' + JSON.stringify(answer));
      const count = await evaluate(cdp, "[...document.querySelectorAll('#thread .msg.assistant')].length");
      assert.equal(count, 1, 'the cut-off answer was saved more than once');
    });
  } catch (error) {
    console.error('FAIL browser cut-off harness:', error.stack || error.message);
    console.error('App exit:', app?.exitCode);
    console.error('Chrome exit:', chrome?.exitCode);
    console.error('App log:', appLog().slice(-4000));
    console.error('Chrome log:', chromeLog().slice(-4000));
    process.exitCode = 1;
  } finally {
    cdp?.close();
    chrome?.kill('SIGTERM');
    app?.kill('SIGTERM');
    await sleep(200);
    fs.rmSync(temp, { recursive: true, force: true });
  }

  if (pageErrors.length) {
    console.log('\nPAGE ERRORS:');
    for (const error of pageErrors) console.log('  ' + error);
  }

  const failed = results.filter((result) => !result.ok).length;
  console.log(`\n${results.length - failed}/${results.length} browser cut-off checks passed`);
  if (failed || pageErrors.length) process.exitCode = 1;
}

await main();
