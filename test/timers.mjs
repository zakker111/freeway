// Live multi-turn cooldown-timer check (no browser).
// Boots the real app against a mock upstream where the first model 429s once
// with `retry-after: 2`, then walks three chat turns:
//   1. the 429 falls back and still streams, and the model cools for ~2s
//   2. the next turn skips the cooling model, with no upstream call to it
//   3. past the provider delay the model is tried again
// This is the check that caught the cooldown that never expired (coolingIds
// returned every cooled id with no expiry check), so the third turn is the
// point of the whole file.

import http from 'node:http';
import { spawn } from 'node:child_process';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const root = path.resolve(import.meta.dirname, '..');
const children = new Set();
const KEY = ['sk-or-v1-', 's'.repeat(32)].join('');

const models = [
  {
    id: 'mock/alpha-free',
    name: 'Alpha (free)',
    pricing: { prompt: '0', completion: '0' },
    context_length: 128_000,
    supported_parameters: ['max_tokens'],
    architecture: { input_modalities: ['text'] },
  },
  {
    id: 'mock/beta-free',
    name: 'Beta (free)',
    pricing: { prompt: '0', completion: '0' },
    context_length: 200_000,
    supported_parameters: ['max_tokens'],
    architecture: { input_modalities: ['text'] },
  },
];

// The first upstream call to alpha rate-limits; everything after answers.
let alphaFails = 1;
const upstreamCalls = [];

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        resolve({});
      }
    });
  });
}

function sse(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function startMock() {
  return new Promise((resolve) => {
    const mock = http.createServer(async (req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (url.pathname === '/api/v1/models') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ data: models }));
        return;
      }
      if (url.pathname === '/api/v1/key') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ data: { label: 'timers', limit: null, usage: 0, is_free_tier: true } }));
        return;
      }
      if (url.pathname === '/api/v1/chat/completions') {
        const body = await readBody(req);
        const chain = Array.isArray(body.models) && body.models.length ? body.models : [body.model];
        upstreamCalls.push(chain[0]);
        if (chain[0] === 'mock/alpha-free' && alphaFails > 0) {
          alphaFails -= 1;
          res.writeHead(429, { 'content-type': 'application/json', 'retry-after': '2' });
          res.end(JSON.stringify({ error: { code: 429, message: 'Alpha rate limited' } }));
          return;
        }
        res.writeHead(200, { 'content-type': 'text/event-stream' });
        sse(res, { id: 'x', model: chain[0], choices: [{ delta: { role: 'assistant', content: '' } }] });
        for (const piece of ['Free ', 'chat ', `via ${chain[0]}!`]) {
          sse(res, { id: 'x', model: chain[0], choices: [{ delta: { content: piece } }] });
        }
        sse(res, {
          id: 'x',
          model: chain[0],
          choices: [{ delta: {}, finish_reason: 'stop' }],
          usage: { prompt_tokens: 5, completion_tokens: 4, total_tokens: 9 },
        });
        res.write('data: [DONE]\n\n');
        res.end();
        return;
      }
      res.writeHead(404);
      res.end('nope');
    });
    mock.listen(0, '127.0.0.1', () => resolve(mock));
  });
}

/** Ask the OS for a free port instead of guessing one and colliding. */
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

async function waitFor(url, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${url}/api/config`);
      if (response.ok) return;
    } catch {
      /* not listening yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`server at ${url} did not start`);
}

function collectSse(text) {
  const events = [];
  for (const block of text.split('\n\n')) {
    for (const line of block.split('\n')) {
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        events.push(JSON.parse(payload));
      } catch {
        /* not an app event */
      }
    }
  }
  return events;
}

const results = [];
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
  } catch (error) {
    results.push({ name, ok: false, error });
  }
}

async function main() {
  const mock = await startMock();
  children.add({ kill: () => mock.close() });
  const upstream = `http://127.0.0.1:${mock.address().port}/api/v1`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-timers-'));
  const port = await freePort();

  const proc = spawn(process.execPath, ['app.mjs', '--port', String(port), '--host', '127.0.0.1'], {
    cwd: root,
    env: {
      ...process.env,
      NO_OPEN: '1',
      OPENROUTER_BASE_URL: upstream,
      OPENROUTER_API_KEY: KEY,
      OPENROUTER_CONFIG: path.join(dir, 'config.json'),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  children.add(proc);

  const base = `http://127.0.0.1:${port}`;
  await waitFor(base);
  const page = await (await fetch(`${base}/`)).text();
  const token = page.match(/const APP_TOKEN = "([A-Za-z0-9]+)"/)?.[1];
  assert.ok(token, 'the app token was not found in the page');
  const headers = { 'content-type': 'application/json', 'x-app-token': token };

  async function chat(text) {
    const response = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model: 'mock/alpha-free', messages: [{ role: 'user', content: text }] }),
    });
    const events = collectSse(await response.text());
    return {
      status: response.status,
      text: events
        .filter((event) => event.type === 'delta')
        .map((event) => event.text)
        .join(''),
      meta: events.find((event) => event.type === 'meta'),
      done: events.find((event) => event.type === 'done'),
      retry: events.some((event) => event.type === 'retry'),
    };
  }

  async function coolingEntry() {
    const status = await (await fetch(`${base}/api/status`)).json();
    return (status.cooling || []).find((entry) => entry.model === 'mock/alpha-free');
  }

  const first = await chat('hello in free chat mode');

  await check('turn 1 streams an answer in free chat', async () => {
    assert.equal(first.status, 200);
    assert.ok(first.text, 'nothing streamed');
  });

  await check('turn 1 fell back past the 429', async () => {
    assert.equal(first.retry, true, 'no retry event on the first turn');
    assert.equal(first.done?.model, 'mock/beta-free', `answered via ${first.done?.model}, not the fallback`);
    const entry = await coolingEntry();
    assert.ok(entry, 'alpha is not cooling after its provider 429');
  });

  await check('the cooldown matches the provider retry-after', async () => {
    const entry = await coolingEntry();
    assert.ok(entry, 'alpha is not cooling');
    assert.ok(
      entry.retryAfterMs > 0 && entry.retryAfterMs <= 2000,
      `retryAfterMs is ${entry.retryAfterMs}, not the provider delay of ~2s`,
    );
  });

  const callsBeforeSecond = upstreamCalls.length;
  let second;
  await check('turn 2 answers while alpha cools', async () => {
    second = await chat('second message while alpha cools');
    assert.equal(second.status, 200);
    assert.ok(second.text, 'nothing streamed');
  });

  await check('turn 2 skips the cooling model without calling it', async () => {
    assert.ok(second.meta, 'no meta event on the second turn');
    assert.equal(second.meta.chain.includes('mock/alpha-free'), false, `chain is ${JSON.stringify(second.meta.chain)}`);
    assert.equal(
      upstreamCalls.slice(callsBeforeSecond).includes('mock/alpha-free'),
      false,
      'alpha was called upstream while cooling',
    );
  });

  // Past the provider's 2s delay the model must be a candidate again.
  await new Promise((resolve) => setTimeout(resolve, 2600));
  const callsBeforeThird = upstreamCalls.length;
  let third;
  await check('turn 3 answers after the cooldown expires', async () => {
    third = await chat('third message after cooldown expires');
    assert.equal(third.status, 200);
    assert.ok(third.text, 'nothing streamed');
  });

  await check('alpha is tried again once its timer expired', async () => {
    const tried =
      (third.meta?.chain || []).includes('mock/alpha-free') ||
      upstreamCalls.slice(callsBeforeThird).includes('mock/alpha-free');
    assert.ok(tried, `alpha was not tried again: chain is ${JSON.stringify(third.meta?.chain)}`);
  });

  proc.kill('SIGTERM');
  mock.close();

  let failed = 0;
  for (const result of results) {
    if (result.ok) {
      console.log(`  PASS  ${result.name}`);
    } else {
      failed += 1;
      console.log(`  FAIL  ${result.name}`);
      console.log(`        ${result.error?.message ?? result.error}`);
    }
  }
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  for (const child of children) {
    try {
      child.kill('SIGKILL');
    } catch {
      /* already gone */
    }
  }
  console.error('timers test crashed:', error);
  process.exit(1);
});
