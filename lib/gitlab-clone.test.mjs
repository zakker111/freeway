import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  resolveGitlabCloneTarget,
  gitlabCloneArgs,
  cloneGitlabRepo,
  pullGitlabRepo,
  pushGitlabRepo,
} from './gitlab-clone.mjs';

test('clone destinations stay directly inside the workspace', () => {
  assert.throws(() => resolveGitlabCloneTarget('', 'g/app', ''), /workspace folder/);
  assert.throws(() => resolveGitlabCloneTarget('/tmp', 'bad path!', ''), /group\/project/);
  assert.throws(() => resolveGitlabCloneTarget('/tmp', 'g/app', '../out'), /slashes/);
});

test('clone args use gitlab.com with the token only in the environment', () => {
  const args = gitlabCloneArgs('mygroup/myapp', '/tmp/ws/myapp');
  const joined = args.join(' ');
  assert.match(joined, /https:\/\/gitlab\.com\/mygroup\/myapp\.git/);
  assert.match(joined, /FREEWAY_GITLAB_TOKEN/);
  assert.ok(!joined.includes('glpat-'), 'the token must never be in the command');
});

test('clone refuses an empty token before touching git', async () => {
  let called = false;
  await assert.rejects(
    cloneGitlabRepo({
      root: '/tmp',
      token: '',
      repo: 'g/app',
      run: async () => {
        called = true;
        return { code: 0, output: '' };
      },
    }),
    /GITLAB_TOKEN/,
  );
  assert.equal(called, false);
});

test('pull and push refuse non-gitlab origins', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-'));
  try {
    const target = join(dir, 'app');
    mkdirSync(join(target, '.git'), { recursive: true });
    const run = async ({ args }) => {
      if (args[0] === 'remote') return { code: 0, output: 'https://github.com/other/app.git\n' };
      return { code: 0, output: '' };
    };
    await assert.rejects(pullGitlabRepo({ root: dir, token: 'glpat-x', folder: 'app', run }), /gitlab\.com origin/);
    await assert.rejects(pushGitlabRepo({ root: dir, token: 'glpat-x', folder: 'app', run }), /gitlab\.com origin/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
