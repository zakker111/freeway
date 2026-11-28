#!/usr/bin/env node
// Browser-level regression test for the composer cooling notice.
//
//   CHROME_BIN=/path/to/chrome npm run test:fallback-note
//
// The desktop page is served by the real app; only /api/* is replaced in the
// page. The mocked chat answers via the fallback model while the preferred
// one cools, so the composer must name the fallback, count the cooldown down,
// and say when the preferred model is back — and stay quiet when the
// preferred model answers directly.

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
  const harness = { calls: [], scenario: 'fallback' };
  window.__fallbackHarness = harness;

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

  function answeredBy(model, chain) {
    return sse([
      { type: 'meta', chain },
      { type: 'delta', text: 'An answer.' },
      { type: 'done', done: true, model, usage: { prompt_tokens: 3, completion_tokens: 4 } },
    ]);
  }

  window.fetch = async (input, init = {}) => {
    const raw = typeof input === 'string' ? input : input?.url;
    const url = new URL(raw, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init);
    const method = String(init.method || input?.method || 'GET').toUpperCase();

    if (url.pathname === '/api/chat') {
      harness.calls.push(Date.now());
      if (harness.scenario === 'direct') {
        return answeredBy('mock/alpha-free', ['mock/alpha-free']);
      }
      if (harness.scenario === 'excluded') {
        return answeredBy('mock/beta-free', ['mock/beta-free']);
      }
      return answeredBy('mock/beta-free', ['mock/alpha-free', 'mock/beta-free']);
    }

    if (url.pathname === '/api/status') {
      const until = new Date(Date.now() + 2000).toISOString();
      return json({
        summary: { requests: 1, ok: 1, successRate: 100, avgMs: 4 },
        recent: [{ model: 'mock/beta-free', status: 'ok', ms: 4 }],
        cooling: [
          {
            model: 'mock/alpha-free',
            reason: 'rate-limit',
            at: new Date(Date.now() - 100).toISOString(),
            until,
            retryAfterMs: Math.max(0, Date.parse(until) - Date.now()),
          },
        ],
      });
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

async function setScenario(browser, scenario) {
  await evaluate(browser.cdp, `window.__fallbackHarness.scenario = ${JSON.stringify(scenario)}; true`);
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

function noteExpression() {
  return `(() => {
    const node = document.querySelector('#fallbackNote');
    return { hidden: !node || node.hidden, text: node ? node.textContent : '' };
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

    await check('a fallback answer names the fallback and counts the cooldown down', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'fallback');
      await send(info, 'Say hello via the fallback.');
      await waitForPage(
        cdp,
        `!${noteExpression()}.hidden && /instead of mock\\/alpha-free/.test(${noteExpression()}.text)`,
        8000,
      );
      const note = await evaluate(cdp, noteExpression());
      assert.match(note.text, /Answered via mock\/beta-free instead of mock\/alpha-free/);
      assert.match(note.text, /cooling, retry in \ds/, 'the cooldown countdown is missing: ' + note.text);
    });

    await check('the notice says when the preferred model is back', async () => {
      await waitForPage(cdp, `/is back/.test(${noteExpression()}.text)`, 8000);
      const note = await evaluate(cdp, noteExpression());
      assert.match(note.text, /mock\/alpha-free is back/);
    });

    await check('a preferred model excluded at turn start is explained too', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'excluded');
      await send(info, 'Say hello while alpha cools.');
      await waitForPage(
        cdp,
        `!${noteExpression()}.hidden && /instead of mock\\/alpha-free/.test(${noteExpression()}.text)`,
        8000,
      );
      const note = await evaluate(cdp, noteExpression());
      assert.match(note.text, /Answered via mock\/beta-free instead of mock\/alpha-free/);
      assert.match(note.text, /cooling, retry in \ds/);
    });

    await check('a direct answer from the preferred model stays quiet', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'direct');
      await send(info, 'Say hello directly.');
      await waitForPage(cdp, `window.__fallbackHarness.calls.length === 1`, 8000);
      await sleep(1500);
      const note = await evaluate(cdp, noteExpression());
      assert.equal(note.hidden, true, 'the notice showed for a direct answer: ' + note.text);
    });
  } catch (error) {
    console.error('FAIL browser fallback-note harness:', error.stack || error.message);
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
  console.log(`\n${results.length - failed}/${results.length} browser fallback-note checks passed`);
  if (failed || pageErrors.length) process.exitCode = 1;
}

await main();
