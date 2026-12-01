// GitLab's clone, pull and push, on top of the shared lib/git-remote.mjs.
//
// GitLab over HTTPS accepts any username with a personal access token; `oauth2`
// is the documented one. Nested groups mean a project path can have more than
// two segments, so the last segment is the default folder.

import { normalizeGitlabPath } from './gitlab.mjs';
import { createGitRemote } from './git-remote.mjs';

const gitlabRemote = createGitRemote({
  name: 'GitLab',
  domain: 'gitlab.com',
  username: 'oauth2',
  tokenEnv: 'FREEWAY_GITLAB_TOKEN',
  tokenSetting: 'GITLAB_TOKEN',
  notConnected: 'Connect GitLab first: save a GITLAB_TOKEN in Secrets.',
  normalizePath: normalizeGitlabPath,
});

export function resolveGitlabCloneTarget(root, repo, folder) {
  return gitlabRemote.resolveTarget(root, repo, folder);
}

export function gitlabCloneArgs(repo, target) {
  return gitlabRemote.cloneArgs(repo, target);
}

export const cloneGitlabRepo = (options = {}) => gitlabRemote.clone(options);

export const pullGitlabRepo = (options = {}) => gitlabRemote.pull(options);

export const pushGitlabRepo = (options = {}) => gitlabRemote.push(options);
