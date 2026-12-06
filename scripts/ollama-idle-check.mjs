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
// generation is cancelled, and the next turn must finish quickly. It warms the
// model first and measures a warm short turn as the baseline, so a slow model
// is not held to a small model's post-resume timing.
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
const SHORT_PROMPT = 'Reply with one short sentence about the weather.';
const LONG_PROMPT = 'Write an 800-word essay about the history of the internet.';

// A chunk that carries at least one character of reply text. The role chunk
// (delta.role = "assistant", content = "") does not count, so the proxy can
// forward it and then freeze at the first real token.
const hasContent = (buffer) => /"content"\s*:\s*"[^"\\]/.test(buffer.toString('utf8'));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A proxy in front of Ollama that freezes the first streamed chat response
 * after its first chunk. `pauseNext` is spent on that turn, so the fresh turn
 * after the idle cut streams normally. The paused turn is never resumed: the
 * app aborts it, and that disconnect tears the upstream down.
 */
async function startPausableProxy() {
  const state = { pauseNext: false, paused: false, cancelled: 0, active: null };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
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
        state.cancelled += 1;
        state.paused = false;
        // Closing the socket makes Ollama cancel the generation instead of
        // finishing it into a buffer the next turn would queue behind.
        upstreamRes.destroy();
        upstream.destroy();
        if (state.active === record) state.active = null;
      };
      res.on('close', teardown);
      upstreamRes.on('data', (chunk) => {
        if (state.pauseNext && !state.paused) {
          state.pauseNext = false;
          state.paused = true;
          // Stop reading: backpressure makes Ollama stop generating instead of
          // racing ahead into a buffer. Forward only the role/keep-alive chunk,
          // so no reply text reaches the app and the timeout is "idle", not
          // "cut-off".
          upstreamRes.pause();
          if (!hasContent(chunk)) res.write(chunk);
          return;
        }
        if (!state.paused) res.write(chunk);
      });
      upstreamRes.on('end', () => {
        if (record.done) return;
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
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    pauseNext: () => {
      state.pauseNext = true;
    },
    cancelled: () => state.cancelled,
    close: () =>
      new Promise((resolve) => {
        const record = state.active;
        if (record) {
          record.upstreamRes.destroy();
          record.upstream.destroy();
          state.active = null;
        }
        server.closeAllConnections?.();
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
  let firstDeltaMs = null;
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
          if (event.type === 'delta') {
            text += event.text ?? '';
            if (firstDeltaMs === null && event.text) firstDeltaMs = Date.now() - started;
          }
        } catch {
          /* heartbeat or split frame */
        }
      }
      boundary = buffer.indexOf('\n\n');
    }
  }
  return { ms: Date.now() - started, firstDeltaMs, events, text };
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
    // 1. Warm the model, then measure a warm short turn through the app as the
    //    baseline. A cold 7B loads and evaluates its first prompt in minutes,
    //    so the first turn only warms; the second is the comparable one.
    console.log('  ... warming the model and measuring a warm short turn');
    const warm = await turn(app, model, SHORT_PROMPT);
    const warmError = warm.events.find((event) => event.type === 'error');
    assert.ok(!warmError, `the warm-up turn failed: ${warmError?.message}`);
    const baseline = await turn(app, model, SHORT_PROMPT);
    const baselineError = baseline.events.find((event) => event.type === 'error');
    assert.ok(!baselineError, `the baseline turn failed: ${baselineError?.message}`);
    assert.ok(baseline.text.trim().length > 0, 'the baseline turn produced no text');
    // Scale the windows from the warm baseline instead of assuming 0.5B speed.
    const idleToleranceMs = Math.max(15_000, Math.round(baseline.ms * 2));
    // Ollama cancels asynchronously, so the first turn after the abort can wait
    // for the slot to be released. Scale that grace with the model too; a full
    // uncancelled essay would still blow well past this window.
    const postResumeLimitMs = Math.max(25_000, Math.round(baseline.ms * 3 + 20_000));
    console.log(
      `  warm ${warm.ms}ms · baseline ${baseline.ms}ms (first token ${baseline.firstDeltaMs}ms) · ` +
        `idle tolerance ${idleToleranceMs}ms · post-resume limit ${postResumeLimitMs}ms`,
    );
    proxy.pauseNext();

    // 2. A real generation is paused mid-stream. The prompt is long enough that
    //    Ollama is still generating when the 30-second idle cut fires, so the
    //    abort below really has to cancel an in-flight generation.
    console.log('  ... running a turn and pausing its stream mid-generation');
    const paused = await turn(app, model, LONG_PROMPT);
    const error = paused.events.find((event) => event.type === 'error');
    assert.ok(error, 'the paused turn ended without an error event');
    assert.match(error.message, /stopped sending data for 30 seconds/, `unexpected error: ${error.message}`);
    assert.ok(
      paused.ms >= IDLE_MS - 1000 && paused.ms <= IDLE_MS + idleToleranceMs,
      `the idle cut fired at ${paused.ms}ms, expected about ${IDLE_MS}ms`,
    );
    assert.equal(proxy.cancelled(), 1, 'the abort did not tear down the upstream');
    const log = await status(app);
    assert.equal(log.summary.timeouts.idle, 1, 'the idle timeout was not counted');
    assert.equal(log.recent.at(-1).timeout, 'idle', 'the attempt row did not say which wait fired');
    console.log(`  PASS  idle cut fired at ${paused.ms}ms, reported "idle", and tore down the upstream`);

    // 3. The paused turn was aborted and torn down, not resumed. A fresh turn
    //    now runs through the same proxy and must stream within the scaled
    //    window, proving the upstream was cancelled, not left generating.
    const normal = await turn(app, model, SHORT_PROMPT);
    const normalError = normal.events.find((event) => event.type === 'error');
    assert.ok(!normalError, `a normal turn failed after resume: ${normalError?.message}`);
    assert.ok(normal.text.trim().length > 0, 'a normal turn produced no text after resume');
    assert.ok(
      normal.ms <= postResumeLimitMs,
      `the post-resume turn took ${normal.ms}ms (limit ${postResumeLimitMs}ms, baseline ${baseline.ms}ms); the paused generation is still running server-side`,
    );
    console.log(
      `  PASS  post-resume turn finished in ${normal.ms}ms (first token ${normal.firstDeltaMs}ms, ` +
        `baseline ${baseline.ms}ms, limit ${postResumeLimitMs}ms, ${normal.text.trim().length} chars)`,
    );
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