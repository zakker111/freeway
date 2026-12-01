// A tiny GitLab REST client. Same shape as lib/github.mjs on purpose: one fetch
// wrapper, a curated set of read endpoints for the panel, and no SDK.
// Mutations stay in git itself (clone/pull/push in lib/gitlab-clone.mjs), so
// this file only reads: who the token belongs to, which projects it can see,
// and one project's details. Writes (issues, MRs) are deliberately out of v1.

const GITLAB_API = 'https://gitlab.com/api/v4';
const GITLAB_TIMEOUT_MS = 12_000;
const GITLAB_MAX_ITEMS = 20;

function badGitlab(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

/** A GitLab path: `group/project` or nested `group/sub/project`. */
export function normalizeGitlabPath(value) {
  const text = String(value ?? '').trim().replace(/\/+$/, '');
  const parts = text.split('/');
  if (
    parts.length < 2 ||
    parts.length > 8 ||
    text.length > 200 ||
    parts.some(
      (part) =>
        !part ||
        part.length > 120 ||
        part === '.' ||
        part === '..' ||
        !/^[A-Za-z0-9_.-]+$/.test(part),
    )
  ) {
    throw badGitlab('A GitLab project is "group/project", for example mygroup/myapp.');
  }
  return parts.join('/');
}

export function createGitlab(tokenInput, options = {}) {
  const token = typeof tokenInput === 'string' ? tokenInput.trim() : '';
  const request = options.fetch ?? fetch;
  const api = options.api ?? GITLAB_API;

  async function call(pathname, init = {}) {
    if (!token) {
      throw badGitlab('GitLab is not connected. Save a GITLAB_TOKEN in Secrets first.');
    }
    let response;
    try {
      response = await request(`${api}${pathname}`, {
        ...init,
        headers: {
          'PRIVATE-TOKEN': token,
          accept: 'application/json',
          'user-agent': 'Freeway (local app)',
          'content-type': 'application/json',
          ...(init.headers ?? {}),
        },
        signal: AbortSignal.timeout(GITLAB_TIMEOUT_MS),
      });
    } catch (error) {
      throw badGitlab(`GitLab did not answer: ${error?.message ?? error}`, 502);
    }
    if (response.ok) return response.json().catch(() => ({}));
    if (response.status === 401) {
      throw badGitlab('GitLab rejected the token. Save a new GITLAB_TOKEN in Secrets.', 401);
    }
    if (response.status === 404) {
      throw badGitlab('That GitLab project was not found, or the token cannot see it.', 404);
    }
    const detail = await response.json().catch(() => ({}));
    const message = Array.isArray(detail?.message)
      ? detail.message.join('; ')
      : detail?.message ?? detail?.error ?? `GitLab returned HTTP ${response.status}`;
    throw badGitlab(String(message).slice(0, 300), response.status === 403 ? 403 : 502);
  }

  const pick = (list, map) => (Array.isArray(list) ? list : []).slice(0, GITLAB_MAX_ITEMS).map(map);
  const shape = (item) => ({
    fullName: item.path_with_namespace ?? item.fullName ?? null,
    private: (item.visibility ?? 'private') !== 'public',
    description: String(item.description ?? '').slice(0, 120),
    updatedAt: item.last_activity_at ?? null,
    defaultBranch: item.default_branch ?? null,
    htmlUrl: item.web_url ?? null,
  });

  async function viewer() {
    const me = await call('/user');
    return { login: me.username ?? 'unknown', name: me.name ?? null };
  }

  async function projects() {
    const list = await call('/projects?membership=true&order_by=last_activity_at&sort=desc&per_page=20&simple=true');
    return pick(list, shape);
  }

  async function project(pathInput) {
    const item = await call(`/projects/${encodeURIComponent(normalizeGitlabPath(pathInput))}`);
    return { ...shape(item), owner: String(item.path_with_namespace ?? '').split('/')[0] ?? null };
  }

  return { hasToken: Boolean(token), viewer, projects, project };
}
