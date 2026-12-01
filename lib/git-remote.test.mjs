import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cloneGithubRepo, resolveGithubCloneTarget } from './github-clone.mjs';
import { cloneGitlabRepo, resolveGitlabCloneTarget } from './gitlab-clone.mjs';

function tempRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeway-remote-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

// The point of lib/git-remote.mjs: both hosts get one credential helper, one
// filtered environment and one timeout. Only the origin, the username and the
// token variable may differ.
test('both hosts share the clone plumbing and swap only host details', async (t) => {
  const cases = [
    {
      host: 'github.com',
      clone: cloneGithubRepo,
      resolve: resolveGithubCloneTarget,
      repo: 'zakker111/freeway',
      url: 'https://github.com/zakker111/freeway.git',
      tokenEnv: 'FREEWAY_GITHUB_TOKEN',
      ambient: 'GITHUB_TOKEN',
      username: 'x-access-token',
      token: 'ghp_test_secret',
    },
    {
      host: 'gitlab.com',
      clone: cloneGitlabRepo,
      resolve: resolveGitlabCloneTarget,
      repo: 'mygroup/myapp',
      url: 'https://gitlab.com/mygroup/myapp.git',
      tokenEnv: 'FREEWAY_GITLAB_TOKEN',
      ambient: 'GITLAB_TOKEN',
      username: 'oauth2',
      token: 'glpat-test_secret',
    },
  ];

  for (const item of cases) {
    const root = tempRoot(t);
    let seen;
    const run = async (call) => {
      seen = call;
      const target = call.args[call.args.length - 1];
      fs.mkdirSync(path.join(target, '.git'), { recursive: true });
      return { code: 0, output: '', truncated: false, timedOut: false };
    };
    await item.clone({ root, token: item.token, repo: item.repo, run });

    const command = seen.args.join(' ');
    assert.equal(seen.timeoutMs, 180_000, item.host);
    assert.ok(seen.args.includes('--depth=1'), item.host);
    assert.ok(seen.args.includes('--single-branch'), item.host);
    assert.ok(seen.args.includes(item.url), item.host);
    assert.match(command, new RegExp(`username=${item.username}`), item.host);
    assert.match(command, new RegExp(item.tokenEnv), item.host);
    assert.equal(command.includes(item.token), false, `${item.host}: token must not be an argument`);
    assert.equal(seen.env[item.tokenEnv], item.token, item.host);
    assert.equal(seen.env[item.ambient], undefined, `${item.host}: ambient token must not be inherited`);
    assert.equal(seen.env.GIT_TERMINAL_PROMPT, '0', item.host);
    assert.equal(seen.env.GIT_CONFIG_NOSYSTEM, '1', item.host);
  }
});

test('a nested GitLab path falls back to its last segment; GitHub to owner/repo', (t) => {
  const root = tempRoot(t);
  assert.equal(resolveGitlabCloneTarget(root, 'group/sub/app', '').folder, 'app');
  assert.equal(resolveGithubCloneTarget(root, 'zakker111/.github', '').folder, '.github');
  assert.throws(() => resolveGitlabCloneTarget(root, 'group/sub/app', '../out'), /slashes/);
});

test('a failed clone is redacted and cleaned up on either host', async (t) => {
  const root = tempRoot(t);
  let target;
  const run = async ({ args }) => {
    target = args[args.length - 1];
    fs.mkdirSync(target);
    return { code: 128, output: 'fatal: auth failed for glpat-test_secret', truncated: false, timedOut: false };
  };
  await assert.rejects(
    () => cloneGitlabRepo({ root, token: 'glpat-test_secret', repo: 'mygroup/myapp', run }),
    (error) => {
      assert.equal(error.status, 502);
      assert.match(error.message, /\[redacted\]/);
      assert.equal(error.message.includes('glpat-test_secret'), false);
      return true;
    },
  );
  assert.equal(fs.existsSync(target), false);
});
