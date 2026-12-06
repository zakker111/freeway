#!/usr/bin/env node
// Proves the upstream waits really abort, because nothing covered them:
//
//   1. no answer at all      -> the first-byte limit fires (real 20s default)
//   2. three silent models   -> the chain stops at the first one
//   3. headers, then silence -> the idle limit cuts the stream
//   4. 500 headers, then a body that never finishes -> that read is bounded too
//   5. text, then silence    -> reported as a cut-off, not a finished answer
//   6. a chain of fast errors -> ends at the attempt cap, with no turn timer
//   7. a local model         -> gets its own, much longer silence allowance
//   8. the app still answers afterwards
//
// Cases 2 to 8 shrink the waits through the env overrides so they run in a few
// seconds; case 1 keeps the real defaults and takes ~20s. Run it directly or
// through `npm run test:timeouts`.

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(HERE, '..', 'app.mjs');
const KEY = ['sk-or-v1-', 's'.repeat(32)].join('');

const model = (id) => ({
  id,
  name: id,
  pricing: { prompt: '0', completion: '0' },
  context_length: 128_000,
  supported_parameters: ['tools', 'max_tokens'],
  architecture: { input_modalities: ['text'] },
});

const sse = (res, payload) => res.write(`data: ${JSON.stringify(payload)}\n\n`);

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  });
}

/** A provider where every id says how it misbehaves. */
async function startMock(ids) {
  const held = new Set();
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/api/v1/models') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ data: ids.map(model), total_count: ids.length }));
      return;
    }
    if (url.pathname === '/api/v1/key') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ data: { label: 'timeout test', usage: 0, is_free_tier: true } }));
      return;
    }
    if (url.pathname === '/api/v1/chat/completions') {
      const body = JSON.parse((await readBody(req)) || '{}');
      const id = String(body.model ?? '');
      const asked = Array.isArray(body.messages)
        ? [...body.messages].reverse().find((message) => message.role === 'user')?.content
        : undefined;
      if (id === 'fail/body-stall') {
        // Headers and the start of a body, then silence: the error path reads
        // that body, so the read needs the same bound as the stream.
        res.writeHead(500, { 'content-type': 'application/json' });
        res.write('{"error":');
        held.add(res);
        return;
      }
      if (id.startsWith('fail/')) {
        res.writeHead(500, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'upstream exploded' } }));
        return;
      }
      if (id === 'good/answer' || asked === 'please answer') {
        res.writeHead(200, { 'content-type': 'text/event-stream' });
        sse(res, { id: 'x', model: id, choices: [{ delta: { content: 'hello from good' } }] });
        sse(res, {
          id: 'x',
          model: id,
          choices: [{ delta: {}, finish_reason: 'stop' }],
          usage: { prompt_tokens: 1, completion_tokens: 3, cost: 0 },
        });
        res.write('data: [DONE]\n\n');
        res.end();
        return;
      }
      if (id === 'cut/partial') {
        // Some text arrives and then the provider dies: the case that used to
        // pass for a finished answer.
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
        sse(res, { id: 'x', model: id, choices: [{ delta: { content: 'half an answer' } }] });
        held.add(res);
        return;
      }
      if (id === 'stall/headers') {
        // Headers first, then nothing: the provider is alive but has stopped
        // talking, which is the case the idle limit exists for.
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
        res.flushHeaders?.();
      }
      // stall/*: accept the request and answer nothing at all.
      held.add(res);
      return;
    }
    res.writeHead(404);
    res.end();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    base: `http://127.0.0.1:${server.address().port}/api/v1`,
    close: () => {
      for (const res of held) res.destroy();
      server.close();
    },
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function startApp(upstream, env = {}) {
  const configDir = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-timeout-'));
  const port = 3600 + Math.floor(Math.random() * 300);
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [APP], {
    env: {
      ...process.env,
      ...env,
      PORT: String(port),
      OPENROUTER_BASE_URL: upstream,
      OPENROUTER_API_KEY: KEY,
      OPENROUTER_CONFIG: path.join(configDir, 'config.json'),
      NO_OPEN: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', (chunk) => (logs += chunk));
  child.stderr.on('data', (chunk) => (logs += chunk));

  let html = null;
  for (let attempt = 0; attempt < 150 && html === null; attempt += 1) {
    try {
      const response = await fetch(`${base}/`);
      if (response.ok) html = await response.text();
    } catch {
      await sleep(100);
    }
  }
  if (html === null) throw new Error(`app did not start:\n${logs}`);
  const token = /const APP_TOKEN = "([a-f0-9]{32})"/.exec(html)?.[1];
  assert.ok(token, 'app token missing from the page');
  return { base, token, stop: () => child.kill('SIGKILL'), logs: () => logs };
}

async function turn(app, modelId, content = 'hello', provider = null) {
  const started = Date.now();
  const response = await fetch(`${app.base}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-app-token': app.token },
    body: JSON.stringify({
      messages: [{ role: 'user', content }],
      model: modelId,
      ...(provider ? { provider } : {}),
    }),
  });
  assert.equal(response.status, 200, 'chat endpoint refused the turn');
  const events = [];
  let text = '';
  let buffer = '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf('\n\n');
    while (boundary >= 0) {
      const block = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      for (const line of block.split('\n')) {
        if (!line.startsWith('data: ')) continue;
        try {
          const event = JSON.parse(line.slice(6));
          events.push(event);
          if (event.type === 'delta') text += event.text ?? '';
        } catch {
          /* a heartbeat or a split JSON frame */
        }
      }
      boundary = buffer.indexOf('\n\n');
    }
  }
  return { ms: Date.now() - started, events, text };
}

const errorOf = (result) => result.events.find((event) => event.type === 'error') ?? null;

/** The session status log, which the Status tab and a tuning pass both read. */
async function status(app) {
  const response = await fetch(`${app.base}/api/status`);
  assert.equal(response.status, 200, 'the status route refused to answer');
  return response.json();
}

const results = [];
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log('  PASS  ' + name);
  } catch (error) {
    results.push({ name, ok: false, error });
    console.log('  FAIL  ' + name);
    console.log('        ' + String(error.message).split('\n').join('\n        '));
  }
}

async function main() {
  // 1. The real defaults: a provider that never sends headers is given up on
  //    at the first-byte limit, not after a turn-wide timer.
  await check('a silent provider fails at the 20-second first-byte limit', async () => {
    const mock = await startMock(['stall/never']);
    const app = await startApp(mock.base);
    try {
      const result = await turn(app, 'stall/never');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.match(error.message, /did not answer within 20 seconds/);
      assert.ok(
        result.ms >= 17_000 && result.ms <= 27_000,
        `the abort fired at ${result.ms}ms, expected about 20000ms`,
      );
      // A limit can only be tuned if the status log says it fired, and against
      // which number.
      const log = await status(app);
      assert.equal(log.summary.timeouts.firstByte, 1, 'the first-byte timeout was not counted');
      assert.equal(log.summary.timeouts.total, 1);
      assert.equal(log.limits.timeouts.firstByteMs, 20_000, 'the status route hides the limit it counts against');
      assert.equal(log.limits.timeouts.idleMs, 30_000);
      assert.equal(log.limits.timeouts.localFirstByteMs, 600_000, 'the local allowance is not published');
      assert.equal(log.limits.timeouts.localIdleMs, 30_000, 'the local idle allowance is not the hosted one');
      assert.equal(log.recent.at(-1).timeout, 'first-byte', 'the attempt row does not say which wait fired');
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 2. Three silent models must not mean three waits: the first stall ends the
  //    chain, because the next model sits behind the same endpoint.
  await check('a silent provider does not walk the fallback chain', async () => {
    const mock = await startMock(['stall/a', 'stall/b', 'stall/c']);
    const app = await startApp(mock.base, { FIRST_BYTE_MS: '300', STREAM_IDLE_MS: '300' });
    try {
      const result = await turn(app, 'stall/a');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.match(error.message, /did not answer within 0\.3 seconds/);
      assert.ok(
        result.ms >= 150 && result.ms <= 1200,
        `the turn took ${result.ms}ms; three first-byte waits would be about 900ms`,
      );
      const retries = result.events.filter((event) => event.type === 'retry');
      assert.equal(retries.length, 0, 'the chain was walked after a stall');
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 3. Headers arrive and the answer never starts: the idle limit cuts it.
  await check('a stream that goes quiet is cut by the idle limit', async () => {
    const mock = await startMock(['stall/headers', 'stall/never']);
    const app = await startApp(mock.base, { FIRST_BYTE_MS: '1000', STREAM_IDLE_MS: '300' });
    try {
      const result = await turn(app, 'stall/headers');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.match(error.message, /stopped sending data for 0\.3 seconds/);
      assert.ok(result.ms >= 200 && result.ms <= 1200, `the abort fired at ${result.ms}ms, expected about 300ms`);
      const log = await status(app);
      assert.equal(log.summary.timeouts.idle, 1, 'the idle timeout was not counted');
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 4. A 500 whose body never finishes: the error body is read under the same
  //    idle limit, so a stalled read fails instead of hanging the turn.
  await check('a stalled error body is cut by the idle limit', async () => {
    const mock = await startMock(['fail/body-stall']);
    const app = await startApp(mock.base, { FIRST_BYTE_MS: '1000', STREAM_IDLE_MS: '300' });
    try {
      const result = await turn(app, 'fail/body-stall');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.match(error.message, /stopped sending data for 0\.3 seconds/);
      assert.ok(result.ms >= 200 && result.ms <= 1500, `the abort fired at ${result.ms}ms, expected about 300ms`);
      // The stalled error body is the same idle limit, on the body read.
      const log = await status(app);
      assert.equal(log.summary.timeouts.idle, 1, 'the stalled error body was not counted as an idle timeout');
      assert.equal(log.recent.at(-1).timeout, 'idle', 'the attempt row does not say which wait fired');
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 5. Text arrived, then the stream died. The fragment must not be passed off
  //    as a finished answer: the turn reports a cut-off and the page keeps the
  //    text it already has.
  await check('a stream that dies mid-answer is reported as cut off', async () => {
    const mock = await startMock(['cut/partial']);
    const app = await startApp(mock.base, { FIRST_BYTE_MS: '2000', STREAM_IDLE_MS: '300' });
    try {
      const result = await turn(app, 'cut/partial');
      assert.equal(result.text, 'half an answer', 'the page never received the text');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.equal(error.reason, 'cut-off');
      assert.match(error.message, /stopped responding mid-answer/);
      assert.match(error.message, /cut off/);
      assert.equal(error.keepText, true, 'the page cannot keep the text without keepText');
      assert.equal(result.events.some((event) => event.type === 'done'), false, 'a cut-off answer must not end as done');
      assert.ok(
        result.ms >= 200 && result.ms <= 1500,
        `the cut-off arrived at ${result.ms}ms, expected about 300ms`
      );
      const log = await status(app);
      assert.equal(log.summary.timeouts.cutOff, 1, 'the cut-off was not counted');
      assert.equal(log.summary.timeouts.idle, 0, 'a cut-off was counted as an empty idle timeout');
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 6. A chain of models that fail fast is bounded by the attempt cap alone:
  //    there is no turn-wide timer that could end the chain early with a wait
  //    the user never asked for.
  await check('a chain of failing models ends at the attempt cap, with no turn timer', async () => {
    const mock = await startMock(['fail/1', 'fail/2', 'fail/3', 'fail/4', 'fail/5', 'fail/6']);
    const app = await startApp(mock.base, { FIRST_BYTE_MS: '1000', STREAM_IDLE_MS: '1000' });
    try {
      const result = await turn(app, 'fail/1');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.doesNotMatch(error.message, /budget|second limit/, 'a turn timer ended the chain');
      assert.ok(result.ms <= 5000, `the chain took ${result.ms}ms for three fast failures`);
      const log = await status(app);
      assert.equal(log.recent.length, 3, 'the chain did not stop at the three-attempt cap');
      assert.deepEqual(log.summary.timeouts, { firstByte: 0, idle: 0, cutOff: 0, total: 0 });
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 7. A local model is loaded from disk before its first token, so the short
  //    hosted wait is wrong for it; its own first-byte allowance must be the one
  //    used. The idle wait is not extended with it, so a turn that sends
  //    headers and then dies is still caught at the hosted 30 seconds.
  await check('a local model gets its own first-byte allowance', async () => {
    const mock = await startMock(['stall/never']);
    const app = await startApp(mock.base, {
      OLLAMA_BASE_URL: mock.base,
      FIRST_BYTE_MS: '200',
      LOCAL_FIRST_BYTE_MS: '900',
      STREAM_IDLE_MS: '300',
    });
    try {
      const result = await turn(app, 'stall/never', 'hello', 'ollama');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.match(error.message, /did not answer within 0\.9 seconds/, 'the hosted limit was used for a local model');
      assert.ok(
        result.ms >= 700 && result.ms <= 3000,
        `the local wait fired at ${result.ms}ms, expected about 900ms`,
      );
    } finally {
      app.stop();
      mock.close();
    }
  });

  await check('a local turn that sends headers and then dies is caught at the idle wait', async () => {
    const mock = await startMock(['stall/headers']);
    const app = await startApp(mock.base, {
      OLLAMA_BASE_URL: mock.base,
      FIRST_BYTE_MS: '200',
      LOCAL_FIRST_BYTE_MS: '900',
      STREAM_IDLE_MS: '300',
      LOCAL_IDLE_MS: '300',
    });
    try {
      const result = await turn(app, 'stall/headers', 'hello', 'ollama');
      const error = errorOf(result);
      assert.ok(error, 'the turn ended without an error event');
      assert.match(error.message, /stopped sending data for 0\.3 seconds/, 'the local idle wait was not used');
      assert.ok(
        result.ms >= 250 && result.ms <= 1500,
        `the idle wait fired at ${result.ms}ms, expected about 300ms`,
      );
    } finally {
      app.stop();
      mock.close();
    }
  });

  // 8. The same app still answers after all that: the guards clean up.
  await check('the app still answers after a stalled turn', async () => {
    // One model only, so the stalled turn has nowhere to fall back to.
    const mock = await startMock(['one/model']);
    const app = await startApp(mock.base, { FIRST_BYTE_MS: '300', STREAM_IDLE_MS: '300' });
    try {
      const stalled = await turn(app, 'one/model');
      assert.ok(errorOf(stalled), 'the first turn should have failed');
      const good = await turn(app, 'one/model', 'please answer');
      assert.equal(good.text, 'hello from good');
      assert.ok(good.events.some((event) => event.type === 'done'), 'the good turn never finished');
    } finally {
      app.stop();
      mock.close();
    }
  });

  const failed = results.filter((result) => !result.ok);
  console.log('');
  console.log(`${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
