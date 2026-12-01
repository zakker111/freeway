import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cloneGithubRepo, resolveGithubCloneTarget } from './github-clone.mjs';

function tempRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-remote-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

// The point of lib/git-remote.mjs: one credential helper, one filtered
// environment and one timeout, with only the origin and the token variable
// coming from the host descriptor.
test('a clone gets one credential helper, a filtered environment and a timeout', async (t) => {
  const root = tempRoot(t);
  let seen;
  const run = async (call) => {
    seen = call;
    const target = call.args[call.args.length - 1];
    fs.mkdirSync(path.join(target, '.git'), { recursive: true });
    return { code: 0, output: '', truncated: false, timedOut: false };
  };
  await cloneGithubRepo({ root, token: 'ghp_test_secret', repo: 'zakker111/freeway', run });

  const command = seen.args.join(' ');
  assert.equal(seen.timeoutMs, 180_000);
  assert.ok(seen.args.includes('--depth=1'));
  assert.ok(seen.args.includes('--single-branch'));
  assert.ok(seen.args.includes('https://github.com/zakker111/freeway.git'));
  assert.match(command, /username=x-access-token/);
  assert.match(command, /FREEWAY_GITHUB_TOKEN/);
  assert.equal(command.includes('ghp_test_secret'), false, 'the token must not be an argument');
  assert.equal(seen.env.FREEWAY_GITHUB_TOKEN, 'ghp_test_secret');
  assert.equal(seen.env.GITHUB_TOKEN, undefined, 'an ambient token must not be inherited');
  assert.equal(seen.env.GIT_TERMINAL_PROMPT, '0');
  assert.equal(seen.env.GIT_CONFIG_NOSYSTEM, '1');
});

test('a nested owner path falls back to its last segment', (t) => {
  const root = tempRoot(t);
  assert.equal(resolveGithubCloneTarget(root, 'zakker111/.github', '').folder, '.github');
  assert.throws(() => resolveGithubCloneTarget(root, 'zakker111/freeway', '../out'), /slashes/);
});

test('a failed clone is redacted and cleaned up', async (t) => {
  const root = tempRoot(t);
  let target;
  const run = async ({ args }) => {
    target = args[args.length - 1];
    fs.mkdirSync(target);
    return { code: 128, output: 'fatal: auth failed for ghp_test_secret', truncated: false, timedOut: false };
  };
  await assert.rejects(
    () => cloneGithubRepo({ root, token: 'ghp_test_secret', repo: 'zakker111/freeway', run }),
    (error) => {
      assert.equal(error.status, 502);
      assert.match(error.message, /\[redacted\]/);
      assert.equal(error.message.includes('ghp_test_secret'), false);
      return true;
    },
  );
  assert.equal(fs.existsSync(target), false);
});
