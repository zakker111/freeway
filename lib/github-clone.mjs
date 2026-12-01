// GitHub's clone, pull, push and branch switching, on top of the shared
// lib/git-remote.mjs. This file only says what is GitHub-specific: the origin,
// the HTTPS username, the token variable and how a project path is shaped.

import { normalizeRepo } from './github.mjs';
import { createGitRemote } from './git-remote.mjs';

const githubRemote = createGitRemote({
  name: 'GitHub',
  domain: 'github.com',
  username: 'x-access-token',
  tokenEnv: 'FREEWAY_GITHUB_TOKEN',
  tokenSetting: 'GITHUB_TOKEN',
  notConnected: 'Connect GitHub in the GitHub panel before cloning.',
  normalizePath: normalizeRepo,
});

export function resolveGithubCloneTarget(root, repo, folder) {
  return githubRemote.resolveTarget(root, repo, folder);
}

export const cloneGithubRepo = (options = {}) => githubRemote.clone(options);

export const pullGithubRepo = (options = {}) => githubRemote.pull(options);

export const pushGithubRepo = (options = {}) => githubRemote.push(options);

/** Local only: creates or switches a branch in an existing clone. */
export const switchGithubBranch = (options = {}) => githubRemote.switchBranch(options);
