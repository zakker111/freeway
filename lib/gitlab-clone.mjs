// Clone, pull and push GitLab repositories without ever putting the token in
// the URL, the command line, or the cloned repository's git config.
//
// Same safety shape as lib/github-clone.mjs on purpose: one new folder
// directly inside the workspace, plain HTTPS gitlab.com origins only, the
// token passed to git through a process-only credential helper, filtered env,
// bounded output and timeouts. GitLab HTTPS takes any username with a PAT;
// `oauth2` is the documented one.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { normalizeGitlabPath } from './gitlab.mjs';

const GITLAB_CLONE_TIMEOUT_MS = 180_000;
const GITLAB_CLONE_MAX_OUTPUT = 64 * 1024;
const GITLAB_CLONE_MAX_FOLDER = 120;
const GITLAB_CLONE_MAX_TOKEN = 1024;
const GITLAB_CLONE_MAX_ERROR = 1200;

const GITLAB_CLONE_ENV_KEEP = [
  'PATH',
  'Path',
  'PATHEXT',
  'HOME',
  'USERPROFILE',
  'SystemRoot',
  'windir',
  'COMSPEC',
  'LANG',
  'LC_ALL',
  'TZ',
  'TEMP',
  'TMP',
  'TMPDIR',
  'APPDATA',
  'LOCALAPPDATA',
  'HTTP_PROXY',
  'HTTPS_PROXY',
  'NO_PROXY',
  'http_proxy',
  'https_proxy',
  'no_proxy',
  'SSL_CERT_FILE',
  'SSL_CERT_DIR',
  'GIT_SSL_CAINFO',
];

function gitlabCloneBad(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function gitlabCloneOutput(value) {
  return String(value ?? '')
    .replace(/\[[0-9;]*m/g, '')
    .replace(/\r/g, '')
    .trim()
    .slice(0, GITLAB_CLONE_MAX_ERROR);
}

function gitlabCloneToken(value) {
  const token = typeof value === 'string' ? value.trim() : '';
  if (!token) {
    throw gitlabCloneBad('Connect GitLab first: save a GITLAB_TOKEN in Secrets.');
  }
  if (token.length > GITLAB_CLONE_MAX_TOKEN || !/^[A-Za-z0-9_.-]+$/.test(token)) {
    throw gitlabCloneBad('That GitLab token has an unexpected format. Save a new GITLAB_TOKEN and try again.');
  }
  return token;
}

function gitlabCloneRoot(value) {
  const root = typeof value === 'string' ? value.trim() : '';
  if (!root) {
    throw gitlabCloneBad('No workspace folder is set. Ask the user to choose one in Settings.');
  }
  let real;
  try {
    real = fs.realpathSync(root);
  } catch {
    throw gitlabCloneBad('The workspace folder does not exist.');
  }
  if (!fs.statSync(real).isDirectory()) {
    throw gitlabCloneBad('The workspace path is not a folder.');
  }
  return real;
}

function gitlabCloneExists(target) {
  try {
    fs.lstatSync(target);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw gitlabCloneBad('That destination folder could not be checked.');
  }
}

/**
 * Validate the repository and destination before touching the disk. A clone is
 * always one new folder directly inside the workspace, never an existing one.
 * The default folder is the last path segment (`group/sub/app` -> `app`).
 */
export function resolveGitlabCloneTarget(rootInput, repoInput, folderInput) {
  const root = gitlabCloneRoot(rootInput);
  const repo = normalizeGitlabPath(repoInput);
  const repoName = repo.slice(repo.lastIndexOf('/') + 1);
  const requested = folderInput === undefined || folderInput === null ? '' : String(folderInput).trim();
  const folder = requested || repoName;

  if (folder.length > GITLAB_CLONE_MAX_FOLDER) {
    throw gitlabCloneBad(`That folder name is too long (${GITLAB_CLONE_MAX_FOLDER} characters maximum).`);
  }
  if (folder === '.' || folder === '..' || folder === '.git') {
    throw gitlabCloneBad('Choose a normal folder name inside the workspace.');
  }
  if (/[/\\<>:"|?*\u0000-\u001f]/.test(folder) || /^\s|[. ]$/.test(folder)) {
    throw gitlabCloneBad('Choose one folder name with no slashes or special characters.');
  }

  const target = path.resolve(root, folder);
  if (path.dirname(target) !== root) {
    throw gitlabCloneBad('The clone folder must be directly inside the workspace.');
  }
  if (gitlabCloneExists(target)) {
    throw gitlabCloneBad(`A folder named "${folder}" already exists. Choose another name.`);
  }
  return { root, repo, folder, target };
}

/** Git arguments, kept separate from the environment that holds the token. */
export function gitlabCloneArgs(repo, target) {
  const helper =
    '!f() { test "$1" = get && printf "username=oauth2\\npassword=%s\\n" "$FREEWAY_GITLAB_TOKEN"; }; f';
  return [
    '-c',
    'credential.helper=',
    '-c',
    `credential.helper=${helper}`,
    'clone',
    '--depth=1',
    '--single-branch',
    '--',
    `https://gitlab.com/${repo}.git`,
    target,
  ];
}

function gitlabCloneEnv(token, source = process.env) {
  const env = {
    GIT_PAGER: 'cat',
    GIT_TERMINAL_PROMPT: '0',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_SYSTEM: os.devNull,
    GIT_CONFIG_GLOBAL: os.devNull,
    FREEWAY_GITLAB_TOKEN: token,
  };
  for (const key of GITLAB_CLONE_ENV_KEEP) {
    if (typeof source?.[key] === 'string') env[key] = source[key];
  }
  return env;
}

function gitlabCloneRun({ git, args, cwd, env, timeoutMs }) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(git, args, {
        cwd,
        env,
        shell: false,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      reject(error);
      return;
    }

    let output = '';
    let truncated = false;
    let timedOut = false;
    let settled = false;
    let timer = null;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const append = (chunk) => {
      if (truncated) return;
      output += chunk.toString('utf8');
      if (Buffer.byteLength(output) > GITLAB_CLONE_MAX_OUTPUT) {
        truncated = true;
        try {
          child.kill('SIGKILL');
        } catch {
          /* already gone */
        }
      }
    };

    timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGKILL');
      } catch {
        /* already gone */
      }
    }, timeoutMs);

    child.stdout?.on('data', append);
    child.stderr?.on('data', append);
    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => finish({ code, output, truncated, timedOut }));
  });
}

function gitlabCloneRemove(target) {
  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 2 });
  } catch {
    /* best effort: a failed clone must not turn into a second error */
  }
}

/** Clone the latest commit of one repository. `run` is injectable for tests. */
export async function cloneGitlabRepo(options = {}) {
  const {
    root,
    token,
    repo,
    folder,
    run = gitlabCloneRun,
    git = 'git',
    timeoutMs = GITLAB_CLONE_TIMEOUT_MS,
  } = options;

  const credential = gitlabCloneToken(token);
  const subject = resolveGitlabCloneTarget(root, repo, folder);
  const args = gitlabCloneArgs(subject.repo, subject.target);

  let result;
  try {
    result = await run({
      git,
      args,
      cwd: subject.root,
      env: gitlabCloneEnv(credential),
      timeoutMs,
    });
  } catch (error) {
    gitlabCloneRemove(subject.target);
    throw gitlabCloneBad(
      `Could not start git to clone ${subject.repo}: ${gitlabCloneOutput(error?.message ?? error) || 'unknown error'}`,
      502,
    );
  }

  const detail = gitlabCloneOutput(result?.output).replaceAll(credential, '[redacted]');
  if (result?.timedOut) {
    gitlabCloneRemove(subject.target);
    throw gitlabCloneBad(`Cloning ${subject.repo} took too long and was stopped.`, 504);
  }
  if (result?.truncated) {
    gitlabCloneRemove(subject.target);
    throw gitlabCloneBad(`Git produced too much output while cloning ${subject.repo}, so the clone was stopped.`, 502);
  }
  if (result?.code !== 0) {
    gitlabCloneRemove(subject.target);
    throw gitlabCloneBad(
      `Git could not clone ${subject.repo}${detail ? `: ${detail}` : ` (exit code ${result?.code ?? 'unknown'}).`}`,
      502,
    );
  }
  if (!fs.existsSync(path.join(subject.target, '.git'))) {
    gitlabCloneRemove(subject.target);
    throw gitlabCloneBad(`Git finished but ${subject.repo} is not a usable repository.`, 502);
  }

  let files = 0;
  try {
    files = fs.readdirSync(subject.target).filter((name) => name !== '.git').length;
  } catch {
    /* the clone is valid; the count is only informational */
  }
  return {
    repo: subject.repo,
    folder: subject.folder,
    path: subject.folder,
    files,
    shallow: true,
  };
}

function gitlabCredentialArgs() {
  const helper =
    '!f() { test "$1" = get && printf "username=oauth2\\npassword=%s\\n" "$FREEWAY_GITLAB_TOKEN"; }; f';
  return ['-c', 'credential.helper=', '-c', `credential.helper=${helper}`];
}

/** Branch names travel into a refspec, so they get the same strict shape as folder names. */
function gitlabBranchName(value) {
  const branch = String(value ?? '').trim();
  if (
    !branch ||
    branch.length > 200 ||
    branch === 'HEAD' ||
    !/^[A-Za-z0-9._/-]+$/.test(branch) ||
    branch.startsWith('-') ||
    branch.startsWith('/') ||
    branch.endsWith('/') ||
    branch.includes('//') ||
    branch.includes('..') ||
    branch.includes('@{')
  ) {
    throw gitlabCloneBad('Check out a branch before pushing.');
  }
  return branch;
}

/** Resolve an existing clone directly inside the workspace. */
function gitlabLocalFolder(rootInput, folderInput) {
  const root = gitlabCloneRoot(rootInput);
  const folder = String(folderInput ?? '').trim();
  if (
    !folder ||
    folder.length > GITLAB_CLONE_MAX_FOLDER ||
    folder === '.' ||
    folder === '..' ||
    folder === '.git' ||
    /[/\\<>:"|?*\u0000-\u001f]/.test(folder) ||
    /^\s|[. ]$/.test(folder)
  ) {
    throw gitlabCloneBad('Choose one existing clone folder directly inside the workspace.');
  }
  const target = path.resolve(root, folder);
  if (path.dirname(target) !== root || !gitlabCloneExists(target)) {
    throw gitlabCloneBad(`No clone named "${folder}" was found directly inside the workspace.`);
  }
  const real = fs.realpathSync(target);
  if (!real.startsWith(root + path.sep) || !fs.statSync(real).isDirectory()) {
    throw gitlabCloneBad('That clone folder is not safely inside the workspace.');
  }
  if (!fs.existsSync(path.join(real, '.git'))) {
    throw gitlabCloneBad(`/${folder} is not a git checkout. Clone the repository first.`);
  }
  return { root, folder, target: real };
}

function gitlabRunDetail(result, token) {
  let detail = gitlabCloneOutput(result?.output);
  if (token) detail = detail.replaceAll(token, '[redacted]');
  if (result?.timedOut) throw gitlabCloneBad('The git operation took too long and was stopped.', 504);
  if (result?.truncated) throw gitlabCloneBad('Git produced too much output, so the operation was stopped.', 502);
  if (result?.code !== 0) {
    throw gitlabCloneBad(detail || `Git exited with code ${result?.code ?? 'unknown'}.`, 502);
  }
  return detail;
}

async function gitlabRemoteRepo(target, repoInput, run, git) {
  const result = await run({
    git,
    args: ['remote', 'get-url', 'origin'],
    cwd: target,
    env: gitlabCloneEnv(''),
    timeoutMs: 15_000,
  });
  const detail = gitlabRunDetail(result, '');
  const url = detail.split(/\r?\n/).filter(Boolean).pop()?.trim() ?? '';
  if (!/^https:\/\/gitlab\.com\//i.test(url) || url.includes('@')) {
    throw gitlabCloneBad('This checkout does not use a plain HTTPS gitlab.com origin. Re-clone it through Freeway.');
  }
  let pathPart = url.slice('https://gitlab.com/'.length).replace(/\/+$/, '');
  if (pathPart.toLowerCase().endsWith('.git')) pathPart = pathPart.slice(0, -4);
  const repo = normalizeGitlabPath(pathPart);
  if (repoInput) {
    const expected = normalizeGitlabPath(repoInput);
    if (expected !== repo) {
      throw gitlabCloneBad(`This checkout belongs to ${repo}, not ${expected}.`);
    }
  }
  return repo;
}

/** Pull the current branch with fast-forward only. */
export async function pullGitlabRepo(options = {}) {
  const { root, token, repo, folder, run = gitlabCloneRun, git = 'git', timeoutMs = GITLAB_CLONE_TIMEOUT_MS } = options;
  const credential = gitlabCloneToken(token);
  const local = gitlabLocalFolder(root, folder);
  const remote = await gitlabRemoteRepo(local.target, repo, run, git);
  const result = await run({
    git,
    args: [...gitlabCredentialArgs(), 'pull', '--ff-only'],
    cwd: local.target,
    env: gitlabCloneEnv(credential),
    timeoutMs,
  });
  const detail = gitlabRunDetail(result, credential);
  return { repo: remote, folder: local.folder, output: detail.slice(0, 800) };
}

/** Push the current branch without force, tags or other refs. */
export async function pushGitlabRepo(options = {}) {
  const { root, token, repo, folder, run = gitlabCloneRun, git = 'git', timeoutMs = GITLAB_CLONE_TIMEOUT_MS } = options;
  const credential = gitlabCloneToken(token);
  const local = gitlabLocalFolder(root, folder);
  const remote = await gitlabRemoteRepo(local.target, repo, run, git);

  const branchResult = await run({
    git,
    args: ['rev-parse', '--abbrev-ref', 'HEAD'],
    cwd: local.target,
    env: gitlabCloneEnv(''),
    timeoutMs: 15_000,
  });
  const branch = gitlabBranchName(gitlabRunDetail(branchResult, '').split(/\r?\n/).filter(Boolean).pop());

  const result = await run({
    git,
    args: [
      ...gitlabCredentialArgs(),
      'push',
      '--porcelain',
      'origin',
      `HEAD:refs/heads/${branch}`,
    ],
    cwd: local.target,
    env: gitlabCloneEnv(credential),
    timeoutMs,
  });
  const detail = gitlabRunDetail(result, credential);
  return { repo: remote, folder: local.folder, branch, output: detail.slice(0, 800) };
}
