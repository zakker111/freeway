#!/usr/bin/env node
// Browser-level regression test for the cloud composer fallback notice.
//
//   CHROME_BIN=/path/to/chrome npm run test:cloud-fallback-note
//
// The real cloud Worker is served locally (cloud/dev.mjs); only /api/models
// and /api/chat are replaced in the page. A fallback answer must name the
// model that answered and count the preferred model's cooldown down, then say
// when it is back — whether the fallback happened server-side mid-turn, via
// the client-side cooling skip at turn start, or in tool mode — and a direct
// answer from the preferred model must stay quiet.

import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluate, findChrome, freePort, launchChrome, sleep, waitForHttp, waitForPage } from './browser.mjs';

const root = path.resolve(import.meta.dirname, '..');
const chromeBin = findChrome();

if (!chromeBin) {
  console.log('SKIP: set CHROME_BIN to a Chrome or Chromium executable to run this test.');
  process.exit(0);
}

// This function is serialized into the page before the app boots.
function installHarness() {
  const realFetch = window.fetch.bind(window);
  const harness = { calls: [], scenario: 'fallback' };
  window.__cloudFallbackHarness = harness;

  function json(body, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8', ...extraHeaders },
    });
  }

  function sse(frames, extraHeaders = {}) {
    return new Response(frames.map((frame) => `data: ${JSON.stringify(frame)}\n\n`).join(''), {
      status: 200,
      headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', ...extraHeaders },
    });
  }

  function streamAnswer(model, retry) {
    const headers = {};
    if (retry) {
      headers['x-retried-from'] = retry.from;
      headers['x-fallback-retry-after-ms'] = String(retry.ms);
    }
    return sse(
      [
        { delta: 'An answer.' },
        { done: true, model, usage: { prompt_tokens: 3, completion_tokens: 4 } },
      ],
      headers,
    );
  }

  window.fetch = async (input, init = {}) => {
    const raw = typeof input === 'string' ? input : input?.url;
    const url = new URL(raw, location.href);
    if (url.pathname === '/api/models') {
      return json({
        provider: 'openrouter',
        tier: 'verified',
        models: [
          { id: 'mock/alpha-free', name: 'Mock Alpha', context_length: 128000 },
          { id: 'mock/beta-free', name: 'Mock Beta', context_length: 64000 },
        ],
      });
    }
    if (url.pathname === '/api/chat') {
      harness.calls.push(Date.now());
      if (harness.scenario === 'direct-beta') {
        return streamAnswer('mock/beta-free', null);
      }
      if (harness.scenario === 'direct') {
        return streamAnswer('mock/alpha-free', null);
      }
      if (harness.scenario === 'fallback-long') {
        return streamAnswer('mock/beta-free', { from: 'mock/alpha-free', ms: 60000 });
      }
      if (harness.scenario === 'rate-limit-days') {
        // A quota reset date weeks away: the page must report that wait, not
        // park the composer and the next message behind it.
        return json(
          {
            error: 'upstream_rate',
            message: 'OpenRouter is rate limiting this model. Try again in a moment.',
            model: 'mock/alpha-free',
            retryAfterMs: 2_297_500_000,
          },
          429,
          { 'retry-after': '2297500' },
        );
      }
      if (harness.scenario === 'rate-limit-short') {
        // A wait short enough to be worth holding the next message for.
        return json(
          {
            error: 'upstream_rate',
            message: 'OpenRouter is rate limiting this model. Try again in a moment.',
            model: 'mock/alpha-free',
            retryAfterMs: 3_000,
          },
          429,
          { 'retry-after': '3' },
        );
      }
      if (harness.scenario === 'cut-off') {
        // The Worker's idle limit fired after some text: the frames say the
        // answer is cut off and that the text already sent should stay.
        return sse([
          { delta: 'Half an answer.' },
          {
            error: 'timeout',
            reason: 'cut-off',
            keepText: true,
            message:
              'The provider stopped responding mid-answer (30 seconds of silence), so this reply is cut off.',
          },
        ]);
      }
      if (harness.scenario === 'fallback-tool') {
        return json({
          text: 'An answer.',
          model: 'mock/beta-free',
          provider: 'openrouter',
          retriedFrom: 'mock/alpha-free',
          fallbackRetryAfterMs: 3000,
          usage: { prompt_tokens: 3, completion_tokens: 4 },
          toolCalls: [],
          ms: 12,
        });
      }
      return streamAnswer('mock/beta-free', { from: 'mock/alpha-free', ms: 3000 });
    }
    return realFetch(input, init);
  };
}

function cloudWorkerBundle() {
  const bundle = path.join(root, 'cloud', 'dist', 'worker.mjs');
  if (fs.existsSync(bundle)) return bundle;
  console.log('  BUILD cloud/dist/worker.mjs (missing)');
  const built = spawnSync(process.execPath, ['build.mjs'], {
    cwd: path.join(root, 'cloud'),
    stdio: 'pipe',
    encoding: 'utf8',
  });
  if (built.status !== 0) {
    throw new Error(`cloud build failed:\n${built.stdout}\n${built.stderr}`);
  }
  return bundle;
}

async function startCloudHarness(temp) {
  cloudWorkerBundle();
  const port = await freePort();
  let log = '';
  const app = spawn(process.execPath, ['cloud/dev.mjs'], {
    cwd: root,
    env: { ...process.env, PORT: String(port), NODE_OPTIONS: '--experimental-sqlite' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  app.stdout.on('data', (chunk) => (log += chunk));
  app.stderr.on('data', (chunk) => (log += chunk));
  try {
    await waitForHttp(`http://127.0.0.1:${port}/api/config`, 20_000);
  } catch (error) {
    app.kill('SIGTERM');
    throw new Error(`${error.message}\nCloud harness log:\n${log.slice(-2000)}`);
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
      sessionStorage.setItem('orc.key.openrouter', 'test-key');
      for (const dialog of [...document.querySelectorAll('dialog[open]')]) {
        try { dialog.close(); } catch (error) {}
      }
      const input = document.querySelector('#input');
      const send = document.querySelector('#send');
      if (!input || !send) throw new Error('composer missing');
      return true;
    })()`,
  );
}

async function setScenario(browser, scenario) {
  await evaluate(browser.cdp, `window.__cloudFallbackHarness.scenario = ${JSON.stringify(scenario)}; true`);
}

async function chatCalls(browser) {
  return evaluate(browser.cdp, 'window.__cloudFallbackHarness.calls.length');
}

async function send(browser, text) {
  const before = await chatCalls(browser);
  await evaluate(
    browser.cdp,
    `(() => {
      const input = document.querySelector('#input');
      input.value = ${JSON.stringify(text)};
      input.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#send').click();
      return true;
    })()`,
  );
  await waitForPage(browser.cdp, `window.__cloudFallbackHarness.calls.length === ${before + 1}`, 8000);
}

function lastMessageExpression() {
  return `(() => {
    const nodes = [...document.querySelectorAll('#thread .msg')];
    const node = nodes[nodes.length - 1];
    return {
      text: node ? node.textContent : '',
      bubble: node ? (node.querySelector('.bubble')?.textContent || '') : '',
      error: node ? node.classList.contains('error') : false,
    };
  })()`;
}

function noteExpression() {
  return `(() => {
    const node = document.querySelector('#fallbackNote');
    return { hidden: !node || node.hidden, text: node ? node.textContent : '' };
  })()`;
}

async function main() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-cloud-fallback-note-'));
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
    const started = await startCloudHarness(temp);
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
      source: `(${installHarness.toString()})()`,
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
      assert.match(note.text, /cooling, retry in \d+s/, 'the cooldown countdown is missing: ' + note.text);
    });

    await check('the notice says when the preferred model is back', async () => {
      await waitForPage(cdp, `/is back/.test(${noteExpression()}.text)`, 8000);
      const note = await evaluate(cdp, noteExpression());
      assert.match(note.text, /mock\/alpha-free is back/);
    });

    await check('a model skipped cooling at turn start is explained too', async () => {
      await setScenario(info, 'fallback-long');
      await send(info, 'Cool alpha for a while.');
      await waitForPage(
        cdp,
        `!${noteExpression()}.hidden && /instead of mock\\/alpha-free/.test(${noteExpression()}.text)`,
        8000,
      );
      await setScenario(info, 'direct-beta');
      await send(info, 'Say hello while alpha cools.');
      await waitForPage(
        cdp,
        `!${noteExpression()}.hidden && /instead of mock\\/alpha-free/.test(${noteExpression()}.text)`,
        8000,
      );
      const banner = await evaluate(cdp, `document.querySelector('#bannerSlot')?.textContent || ''`);
      assert.match(banner, /Skipped cooling mock\/alpha-free/, 'the skip explained itself nowhere: ' + banner);
      const note = await evaluate(cdp, noteExpression());
      assert.match(note.text, /Answered via mock\/beta-free instead of mock\/alpha-free/);
      // This scenario cools alpha for a full minute, which the shared label
      // renders as "1m 00s" (then "59s" as it counts down), not "60s".
      assert.match(note.text, /cooling, retry in (?:\d+m )?\d+s/);
    });

    await check('a tool-mode fallback names the fallback too', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await evaluate(
        cdp,
        `(() => {
          localStorage.setItem('orc.settings', JSON.stringify({ tools: true }));
          document.querySelector('#modeBuild').click();
          return true;
        })()`,
      );
      await setScenario(info, 'fallback-tool');
      await send(info, 'Say hello via the tool fallback.');
      await waitForPage(
        cdp,
        `!${noteExpression()}.hidden && /instead of mock\\/alpha-free/.test(${noteExpression()}.text)`,
        8000,
      );
      const note = await evaluate(cdp, noteExpression());
      assert.match(note.text, /Answered via mock\/beta-free instead of mock\/alpha-free/);
      assert.match(note.text, /cooling, retry in \d+s/);
    });

    await check('a cut-off answer keeps its text and says it was cut off', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'cut-off');
      await send(info, 'Answer, then stop talking.');
      await waitForPage(cdp, `/Half an answer\\./.test(${lastMessageExpression()}.bubble)`, 8000);
      await waitForPage(cdp, `/cut off/.test(${lastMessageExpression()}.text)`, 8000);
      const message = await evaluate(cdp, lastMessageExpression());
      assert.match(message.bubble, /Half an answer\./, 'the streamed text was wiped: ' + JSON.stringify(message));
      assert.match(message.text, /stopped responding mid-answer/);
      assert.match(message.text, /cut off/);
      assert.equal(/That did not work/.test(message.text), false, 'the cut-off was reported as a plain failure');
      assert.equal(await chatCalls(info), 1, 'a cut-off answer was retried');
    });

    await check('a reload keeps the cloud cut-off notice', async () => {
      // Same tab and the same browser storage: the saved message carries the reason.
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${started.port}/` });
      await waitForPage(cdp, `/Half an answer\\./.test(${lastMessageExpression()}.bubble)`, 15_000);
      await waitForPage(cdp, `/cut off/.test(${lastMessageExpression()}.text)`, 8000);
      const message = await evaluate(cdp, lastMessageExpression());
      assert.match(message.bubble, /Half an answer\./, 'the reload lost the text: ' + JSON.stringify(message));
      assert.match(message.text, /cut off/, 'the reload presented the fragment as finished: ' + JSON.stringify(message));
      const count = await evaluate(cdp, "[...document.querySelectorAll('#thread .msg.assistant')].length");
      assert.equal(count, 1, 'the cut-off answer was saved more than once');
    });

    await check('branching keeps the cloud cut-off notice', async () => {
      // Branch redraws the transcript from state.messages, a second render path
      // next to opening a chat: the notice has to survive that redraw too.
      const clicked = await evaluate(cdp, `(() => {
        document.querySelector('#thread .bubble')?.setAttribute('data-branch-marker', '1');
        const buttons = [...document.querySelectorAll('#thread .msg.assistant [data-act="branch"]')];
        const button = buttons[buttons.length - 1];
        if (!button) return false;
        button.click();
        return true;
      })()`);
      assert.equal(clicked, true, 'there was no branch action to click');
      const rebuilt = await evaluate(cdp, "!document.querySelector('#thread [data-branch-marker]')");
      assert.equal(rebuilt, true, 'branching did not rebuild the transcript');
      await waitForPage(cdp, `/cut off/.test(${lastMessageExpression()}.text)`, 8000);
      const message = await evaluate(cdp, lastMessageExpression());
      assert.match(message.bubble, /Half an answer\./, 'branching lost the text: ' + JSON.stringify(message));
      assert.match(message.text, /cut off/, 'branching presented the fragment as finished: ' + JSON.stringify(message));
    });

    await check('a provider reset date weeks away is reported, not held', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'rate-limit-days');
      await send(info, 'Are you there?');
      await waitForPage(cdp, `/rate limiting/.test(${lastMessageExpression()}.text)`, 8000);
      const ui = await evaluate(
        cdp,
        `(() => {
          const button = document.querySelector('#send');
          const chip = document.querySelector('#nextSend');
          return {
            disabled: button.disabled,
            label: button.textContent.trim(),
            chipHidden: !chip || chip.hidden,
            banner: document.querySelector('#bannerSlot').innerText,
            body: document.body.innerText,
          };
        })()`,
      );
      assert.equal(ui.disabled, false, 'a weeks-long provider wait parked Send');
      assert.equal(ui.label, 'Send', 'Send reads as queued: ' + ui.label);
      assert.equal(ui.chipHidden, true, 'a gate chip is counting down a weeks-long wait');
      // Reported where the user can see it, not only in the screen-reader region.
      assert.match(ui.banner, /26d 14h/, 'the weeks-long wait is not reported: ' + ui.banner);
      assert.doesNotMatch(ui.banner, /\d{4,}m/, 'the report prints the wait as four figures of minutes');
      assert.doesNotMatch(ui.body, /\d{4,}m ?\d{2}s/, 'the wait is printed as four figures of minutes');
      // The next press goes out at once instead of joining a held queue.
      await setScenario(info, 'direct');
      await send(info, 'Second try.');
    });

    await check('a short provider wait still holds the next message', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'rate-limit-short');
      await send(info, 'Wait a moment.');
      // The page spends a few automatic retries on a short limit before it
      // gives up and holds the composer, so this wait is longer than 8s.
      await waitForPage(cdp, "document.querySelector('#send').disabled === true", 20_000);
      const ui = await evaluate(
        cdp,
        `(() => {
          const chip = document.querySelector('#nextSend');
          return { label: document.querySelector('#send').textContent.trim(), chip: chip ? chip.textContent.trim() : '' };
        })()`,
      );
      assert.equal(ui.label, 'Queued', 'a short wait no longer holds the next message');
      assert.match(ui.chip, /next send in [1-3]s/, 'the chip does not count the short wait down');
      // Let the gate clear so the next check starts from an open composer.
      await sleep(3300);
    });

    await check('a direct answer from the preferred model stays quiet', async () => {
      await openPage(info, `http://127.0.0.1:${started.port}/`);
      await setScenario(info, 'direct');
      await send(info, 'Say hello directly.');
      await waitForPage(cdp, 'window.__cloudFallbackHarness.calls.length === 1', 8000);
      await sleep(1500);
      const note = await evaluate(cdp, noteExpression());
      assert.equal(note.hidden, true, 'the notice showed for a direct answer: ' + note.text);
    });
  } catch (error) {
    console.error('FAIL browser cloud fallback-note harness:', error.stack || error.message);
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
  console.log(`\n${results.length - failed}/${results.length} browser cloud fallback-note checks passed`);
  if (failed || pageErrors.length) process.exitCode = 1;
}

await main();
