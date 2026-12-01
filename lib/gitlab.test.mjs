import test from 'node:test';
import assert from 'node:assert/strict';
import { createGitlab, normalizeGitlabPath } from './gitlab.mjs';

function fakeFetch(responses) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({ url, init });
    const next = responses.shift();
    if (!next) throw new Error(`unexpected request: ${url}`);
    return {
      ok: next.status >= 200 && next.status < 300,
      status: next.status,
      headers: new Map(Object.entries(next.headers ?? {})),
      json: async () => next.body ?? {},
    };
  };
  fn.calls = calls;
  return fn;
}

test('without a token nothing is requested', async () => {
  const client = createGitlab('', { fetch: fakeFetch([]) });
  assert.equal(client.hasToken, false);
  await assert.rejects(() => client.projects(), /GITLAB_TOKEN/);
});

test('project paths allow nested groups but nothing else', () => {
  assert.equal(normalizeGitlabPath('mygroup/myapp'), 'mygroup/myapp');
  assert.equal(normalizeGitlabPath('group/sub/app'), 'group/sub/app');
  assert.throws(() => normalizeGitlabPath('justone'), /group\/project/);
  assert.throws(() => normalizeGitlabPath('a/b/c/d/e/f/g/h/i'), /group\/project/);
  assert.throws(() => normalizeGitlabPath('a/../b'), /group\/project/);
});

test('lists projects with only the fields the tools need', async () => {
  const fetchImpl = fakeFetch([
    {
      status: 200,
      body: [
        {
          path_with_namespace: 'mygroup/myapp',
          visibility: 'private',
          description: 'test app',
          last_activity_at: '2026-11-29T10:00:00Z',
          default_branch: 'main',
          web_url: 'https://gitlab.com/mygroup/myapp',
        },
      ],
    },
  ]);
  const client = createGitlab('glpat-test', { fetch: fetchImpl });
  const projects = await client.projects();

  assert.deepEqual(projects, [
    {
      fullName: 'mygroup/myapp',
      private: true,
      description: 'test app',
      updatedAt: '2026-11-29T10:00:00Z',
      defaultBranch: 'main',
      htmlUrl: 'https://gitlab.com/mygroup/myapp',
    },
  ]);

  const { url, init } = fetchImpl.calls[0];
  assert.match(url, /gitlab\.com\/api\/v4\/projects/);
  assert.equal(init.headers['PRIVATE-TOKEN'], 'glpat-test');
});

test('a rejected token names Secrets, not the token', async () => {
  const client = createGitlab('glpat-bad', { fetch: fakeFetch([{ status: 401, body: {} }]) });
  await assert.rejects(() => client.viewer(), /GITLAB_TOKEN/);
});
