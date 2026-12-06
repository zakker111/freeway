#!/usr/bin/env node
// Live check that Freeway's 30-second idle cut fires against real Ollama.
//
// It puts a pausable proxy in front of a running Ollama, points the app at the
// proxy through OLLAMA_BASE_URL, and freezes the response body at the first
// generated token: the role chunk is forwarded so the stream has visibly
// started, then the first content delta is held back. With no text on the wire
// the app's 30-second idle wait must fire and report timeout kind "idle" (the
// "cut-off" kind is only for text that already reached the page). When the app
// aborts that turn, the proxy tears down its connection to Ollama so the
// generation is cancelled, and the next turn must finish quickly.
//
// Usage:
//   node scripts/ollama-idle-check.mjs [model]
//
// Env:
//   OLLAMA_UPSTREAM   real Ollama base (default http://127.0.0.1:11434)
//   OLLAMA_MODEL      model to use (default: the first model Ollama lists)
//
// Requires `ollama serve` and a pulled model. It leaves Ollama untouched and
// stops its own proxy and app on exit.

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
const UPSTREAM = new URL(process.env.OLLAMA_UPSTREAM || 'http://127.0.0.1:11434');
const IDLE_MS = 30_000; // the real default, deliberately not overridden

// A chunk that carries at least one character of reply text. The role chunk
// (delta.role = "assistant", content = "") does not count, so the proxy can
// forward it and then freeze at the first real token.
const hasContent = (buffer) => /"content"\s*:\s*"[^"\\]/.test(buffer.toString('utf8'));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A proxy in front of Ollama whose response body can be frozen on demand. */
async function startPausableProxy() {
  const state = {
    paused: false,
    autoPause: true,
    forwarded: 0,
    active: null,
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (url.pathname === '/__pause') {
      state.paused = true;
      res.end('paused');
      return;
    }
    if (url.pathname === '/__resume') {
      state.paused = false;
      state.active?.upstreamRes.resume();
      res.end('resumed');
      return;
    }
    if (url.pathname === '/__autopause') {
      state.autoPause = url.searchParams.get('on') === '1';
      res.end(String(state.autoPause));
      return;
    }
    if (url.pathname === '/__status') {
      res.setHeader('content-type', 'application/json');
      res.end(
        JSON.stringify({
          paused: state.paused,
          autoPause: state.autoPause,
          forwarded: state.forwarded,
        }),
      );
      return;
    }

    const target = new URL(url.pathname + url.search, UPSTREAM);
    const headers = { ...req.headers, host: target.host };
    // agent: false gives each turn its own connection, so destroying it really
    // closes the socket instead of leaving a pooled one Ollama still serves.
    const upstream = http.request(target, { method: req.method, headers, agent: false }, (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers);
      res.flushHeaders?.();

      if (!url.pathname.endsWith('/chat/completions')) {
        upstreamRes.pipe(res);
        return;
      }

      const record = { res, upstream, upstreamRes, done: false };
      state.active = record;
      const teardown = () => {
        if (record.done) return;
        record.done = true;
        // The app aborted this turn (idle cut). Destroying the response and the
        // request closes the socket, so Ollama cancels the generation instead
        // of finishing it into a buffer that the next turn would queue behind.
        upstreamRes.destroy();
        upstream.destroy();
        if (state.active === record) state.active = null;
      };
      res.on('close', teardown);
      upstreamRes.on('data', (chunk) => {
        state.forwarded += 1;
        if (state.autoPause && !state.paused) {
          if (!hasContent(chunk)) {
            // The role/keep-alive chunk: forward it so the stream has started,
            // then stop reading. Pausing applies backpressure, so Ollama stops
            // generating rather than racing ahead into a buffer.
            res.write(chunk);
            state.paused = true;
            upstreamRes.pause();
            return;
          }
          // A provider that put text in its very first chunk is frozen before
          // that text is forwarded, so the reply is still empty.
          state.paused = true;
          upstreamRes.pause();
          return;
        }
        if (!state.paused) res.write(chunk);
      });
      upstreamRes.on('end', () => {
        record.done = true;
        res.end();
        if (state.active === record) state.active = null;
      });
      upstreamRes.on('error', teardown);
    });
    upstream.on('error', () => {
      try {
        res.destroy();
      } catch {
        /* nothing to close */
      }
    });
    req.pipe(upstream);
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    state,
    resume: () => {
      state.paused = false;
      state.active?.upstreamRes.resume();
    },
    close: () =>
      new Promise((resolve) => {
        const record = state.active;
        if (record) {
          try {
            record.upstreamRes.destroy();
          } catch {
            /* already gone */
          }
          try {
            record.upstream.destroy();
          } catch {
            /* already gone */
          }
          state.active = null;
        }
        server.close(() => resolve());
      }),
  };
}

async function ollamaModels() {
  const response = await fetch(new URL('/api/tags', UPSTREAM), { signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw new Error(`Ollama /api/tags answered ${response.status}`);
  const data = await response.json();
  return (data.models ?? []).map((entry) => entry.name);
}

async function startApp(proxyBase, model) {
  const configDir = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-ollama-idle-'));
  const configPath = path.join(configDir, 'config.json');
  fs.writeFileSync(configPath, JSON.stringify({ provider: 'ollama', model }));
  const port = 3600 + Math.floor(Math.random() * 300);
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [APP], {
    env: {
      ...process.env,
      PORT: String(port),
      OLLAMA_BASE_URL: `${proxyBase}/v1`,
      OPENROUTER_CONFIG: configPath,
      NO_OPEN: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', (chunk) => (logs += chunk));
  child.stderr.on('data', (chunk) => (logs += chunk));

  let html = null;
  for (let attempt = 0; attempt < 200 && html === null; attempt += 1) {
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
  return {
    base,
    token,
    stop: () => child.kill('SIGKILL'),
    logs: () => logs,
    configDir,
  };
}

async function turn(app, model, content) {
  const started = Date.now();
  const response = await fetch(`${app.base}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-app-token': app.token },
    body: JSON.stringify({
      messages: [{ role: 'user', content }],
      provider: 'ollama',
      model,
    }),
  });
  assert.equal(response.status, 200, `chat endpoint refused the turn (${response.status})`);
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
          /* heartbeat or split frame */
        }
      }
      boundary = buffer.indexOf('\n\n');
    }
  }
  return { ms: Date.now() - started, events, text };
}

async function status(app) {
  const response = await fetch(`${app.base}/api/status`);
  assert.equal(response.status, 200, 'the status route refused to answer');
  return response.json();
}

async function main() {
  let available;
  try {
    available = await ollamaModels();
  } catch (error) {
    throw new Error(`Ollama is not reachable at ${UPSTREAM.origin}: ${error.message}`);
  }
  if (available.length === 0) throw new Error('Ollama has no models; pull one first');
  const model = process.argv[2] || process.env.OLLAMA_MODEL || available[0];
  if (!available.includes(model)) {
    throw new Error(`model "${model}" is not in Ollama (have: ${available.join(', ')})`);
  }

  console.log(`Ollama: ${UPSTREAM.origin} · model: ${model} · freezing at the first token`);
  const proxy = await startPausableProxy();
  const app = await startApp(proxy.base, model);
  try {
    // 1. A real generation is paused mid-stream. The chunk count is capped by
    //    the proxy, so the pause is deterministic rather than a race.
    console.log('  ... running a turn and pausing its stream mid-generation');
    const paused = await turn(app, model, 'Write a 200-word essay about the history of the internet.');
    const error = paused.events.find((event) => event.type === 'error');
    assert.ok(error, 'the paused turn ended without an error event');
    assert.match(error.message, /stopped sending data for 30 seconds/, `unexpected error: ${error.message}`);
    assert.ok(
      paused.ms >= IDLE_MS - 1000 && paused.ms <= IDLE_MS + 15000,
      `the idle cut fired at ${paused.ms}ms, expected about ${IDLE_MS}ms`,
    );
    const log = await status(app);
    assert.equal(log.summary.timeouts.idle, 1, 'the idle timeout was not counted');
    assert.equal(log.recent.at(-1).timeout, 'idle', 'the attempt row did not say which wait fired');
    console.log(`  PASS  idle cut fired at ${paused.ms}ms and reported timeout kind "idle"`);

    // 2. Restore normal behavior: stop pausing, resume the stream, and prove a
    //    fresh turn streams to completion through the same path.
    await fetch(`${proxy.base}/__autopause?on=0`);
    proxy.resume();
    const normal = await turn(app, model, 'Reply with one short sentence about the weather.');
    const normalError = normal.events.find((event) => event.type === 'error');
    assert.ok(!normalError, `a normal turn failed after resume: ${normalError?.message}`);
    assert.ok(normal.text.trim().length > 0, 'a normal turn produced no text after resume');
    // A clean restore means the cancelled generation is gone, not queued behind
    // the next one: a warm short turn should finish in a couple of seconds.
    assert.ok(
      normal.ms < 10_000,
      `the post-resume turn took ${normal.ms}ms; the paused generation is still running server-side`,
    );
    console.log(`  PASS  normal turn finished quickly after teardown (${normal.ms}ms, ${normal.text.trim().length} chars)`);
  } finally {
    app.stop();
    await proxy.close();
    fs.rmSync(app.configDir, { recursive: true, force: true });
  }
}

try {
  await main();
  console.log('All Ollama idle checks passed.');
} catch (error) {
  console.error('FAIL  ' + String(error.message).split('\n').join('\n      '));
  process.exitCode = 1;
}