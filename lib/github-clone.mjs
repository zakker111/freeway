// GitHub's clone, pull, push and branch switching. The token never reaches the
// URL, the command line, or the cloned repository's git config: it travels to
// git through a process-only gitCredential helper and an inherited-environment
// allowlist, while git's output is bounded, timed out and redacted.
//
// The child gets no global or system git config, but a clone's own config is
// still read, and that is where a url.*.insteadOf rule lives. The origin is
// therefore checked twice: the raw configured url and the effective
// `remote get-url`, which must agree before anything is pushed.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { normalizeRepo } from './github.mjs';

const GIT_CLONE_ORIGIN = 'https://github.com/';
const GIT_CLONE_ORIGIN_PATTERN = /^https:\/\/github\.com\//i;
const GIT_CLONE_TOKEN_ENV = 'FREEWAY_GITHUB_TOKEN';
const GIT_CLONE_NOT_CONNECTED = 'Connect GitHub in the GitHub panel before cloning.';

const GIT_CLONE_TIMEOUT_MS = 180_000;
const GIT_CLONE_MAX_OUTPUT = 64 * 1024;
const GIT_CLONE_MAX_FOLDER = 120;
const GIT_CLONE_MAX_TOKEN = 1024;
const GIT_CLONE_MAX_ERROR = 1200;

const GIT_CLONE_ENV_KEEP = [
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

function gitBad(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

/** git output as one short, uncoloured line block. */
function gitOutput(value) {
  return String(value ?? '')
    .replace(/\u001b\[[0-9;]*m/g, '')
    .replace(/\r/g, '')
    .trim()
    .slice(0, GIT_CLONE_MAX_ERROR);
}

function gitCredential(value) {
  const token = typeof value === 'string' ? value.trim() : '';
  if (!token) throw gitBad(GIT_CLONE_NOT_CONNECTED);
  if (token.length > GIT_CLONE_MAX_TOKEN || !/^[A-Za-z0-9_.-]+$/.test(token)) {
    throw gitBad('That GitHub token has an unexpected format. Save a new GITHUB_TOKEN and try again.');
  }
  return token;
}

function gitWorkspaceRoot(value) {
  const root = typeof value === 'string' ? value.trim() : '';
  if (!root) throw gitBad('No workspace folder is set. Ask the user to choose one in Settings.');
  let real;
  try {
    real = fs.realpathSync(root);
  } catch {
    throw gitBad('The workspace folder does not exist.');
  }
  if (!fs.statSync(real).isDirectory()) throw gitBad('The workspace path is not a folder.');
  return real;
}

function gitExists(target) {
  try {
    fs.lstatSync(target);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw gitBad('That destination folder could not be checked.');
  }
}

/** Reject separators, control characters and anything Windows cannot use. */
function gitFolderName(value) {
  return (
    !value ||
    value.length > GIT_CLONE_MAX_FOLDER ||
    value === '.' ||
    value === '..' ||
    value === '.git' ||
    /[/\\<>:"|?*\u0000-\u001f]/.test(value) ||
    /^\s|[. ]$/.test(value)
  );
}

/**
 * Validate the repository and destination before touching the disk. A clone is
 * always one new folder directly inside the workspace, never an existing one,
 * and the default folder is the last path segment.
 */
export function resolveGithubCloneTarget(rootInput, repoInput, folderInput) {
  const root = gitWorkspaceRoot(rootInput);
  const repo = normalizeRepo(repoInput);
  const requested = folderInput === undefined || folderInput === null ? '' : String(folderInput).trim();
  const folder = requested || repo.slice(repo.lastIndexOf('/') + 1);

  if (gitFolderName(folder)) throw gitBad('Choose one folder name with no slashes or special characters.');

  const target = path.resolve(root, folder);
  if (path.dirname(target) !== root) throw gitBad('The clone folder must be directly inside the workspace.');
  if (gitExists(target)) throw gitBad(`A folder named "${folder}" already exists. Choose another name.`);
  return { root, repo, folder, target };
}

/** Git arguments, kept separate from the environment that holds the token. */
function gitCloneArgs(repo, target) {
  return [...gitCredentialArgs(), 'clone', '--depth=1', '--single-branch', '--', `${GIT_CLONE_ORIGIN}${repo}.git`, target];
}

/**
 * The token reaches git through a process-only gitCredential helper and an
 * inherited-environment allowlist; global and system config are devNull so
 * nothing on the machine can rewrite the remote or the credential.
 */
function gitChildEnv(token) {
  const env = {
    GIT_PAGER: 'cat',
    GIT_TERMINAL_PROMPT: '0',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_SYSTEM: os.devNull,
    GIT_CONFIG_GLOBAL: os.devNull,
    [GIT_CLONE_TOKEN_ENV]: token,
  };
  for (const key of GIT_CLONE_ENV_KEEP) {
    if (typeof process.env[key] === 'string') env[key] = process.env[key];
  }
  return env;
}

function gitRun({ git, args, cwd, env, timeoutMs }) {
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

    let text = '';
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
    const fail = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    };
    const stop = () => {
      try {
        child.kill('SIGKILL');
      } catch {
        /* already gone */
      }
    };
    const append = (chunk) => {
      if (truncated) return;
      text += chunk.toString('utf8');
      if (Buffer.byteLength(text) > GIT_CLONE_MAX_OUTPUT) {
        truncated = true;
        stop();
      }
    };

    timer = setTimeout(() => {
      timedOut = true;
      stop();
    }, timeoutMs);

    child.stdout?.on('data', append);
    child.stderr?.on('data', append);
    child.on('error', fail);
    child.on('close', (code) => finish({ code, output: text, truncated, timedOut }));
  });
}

function gitRemoveFolder(target) {
  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 2 });
  } catch {
    /* best effort: a failed clone must not turn into a second error */
  }
}

/** Output of a finished command, or the error that stopped it. */
function gitDetail(result, token) {
  let text = gitOutput(result?.output);
  if (token) text = text.replaceAll(token, '[redacted]');
  if (result?.timedOut) throw gitBad('The git operation took too long and was stopped.', 504);
  if (result?.truncated) throw gitBad('Git produced too much output, so the operation was stopped.', 502);
  if (result?.code !== 0) {
    throw gitBad(text || `Git exited with code ${result?.code ?? 'unknown'}.`, 502);
  }
  return text;
}

/** Branch names travel into a refspec, so they are validated, not trusted. */
function gitBranchName(value) {
  const branch = String(value ?? '').trim();
  if (branch === 'HEAD') throw gitBad('Check out a branch before pushing.');
  if (
    !branch ||
    branch.length > 200 ||
    !/^[A-Za-z0-9._/-]+$/.test(branch) ||
    branch.startsWith('-') ||
    branch.startsWith('/') ||
    branch.endsWith('/') ||
    branch.includes('//') ||
    branch.includes('..')
  ) {
    throw gitBad('Use a valid branch name with letters, numbers, dot, underscore, slash or dash.');
  }
  return branch;
}

/** Resolve an existing clone directly inside the workspace. */
function gitLocalFolder(rootInput, folderInput) {
  const root = gitWorkspaceRoot(rootInput);
  const folder = String(folderInput ?? '').trim();
  if (gitFolderName(folder)) throw gitBad('Choose one existing clone folder directly inside the workspace.');

  const target = path.resolve(root, folder);
  if (path.dirname(target) !== root || !gitExists(target)) {
    throw gitBad(`No clone named "${folder}" was found directly inside the workspace.`);
  }
  const real = fs.realpathSync(target);
  if (!real.startsWith(root + path.sep) || !fs.statSync(real).isDirectory()) {
    throw gitBad('That clone folder is not safely inside the workspace.');
  }
  if (!fs.existsSync(path.join(real, '.git'))) {
    throw gitBad(`/${folder} is not a git checkout. Clone the repository first.`);
  }
  return { folder, target: real };
}

function gitCredentialArgs() {
  const helper = '!f() { test "$1" = get && printf "username=x-access-token\\npassword=%s\\n" "$FREEWAY_GITHUB_TOKEN"; }; f';
  return ['-c', 'credential.helper=', '-c', `credential.helper=${helper}`];
}

/** The origin must be GitHub over plain HTTPS, and it must be the repo asked for. */
async function gitRemoteRepo(target, repoInput, run, git) {
  const result = await run({
    git,
    args: ['remote', 'get-url', 'origin'],
    cwd: target,
    env: gitChildEnv(''),
    timeoutMs: 15_000,
  });
  const url = gitDetail(result, '').split(/\r?\n/).filter(Boolean).pop()?.trim() ?? '';
  // `get-url` applies url.*.insteadOf from the checkout's own .git/config, so
  // it can name github.com while the push actually goes somewhere else. Read
  // the configured value too and refuse any checkout where the two disagree.
  const rawResult = await run({
    git,
    args: ['config', '--get', 'remote.origin.url'],
    cwd: target,
    env: gitChildEnv(''),
    timeoutMs: 15_000,
  });
  const rawUrl = gitDetail(rawResult, '').split(/\r?\n/).filter(Boolean).pop()?.trim() ?? '';
  if (rawUrl !== url) {
    throw gitBad('This checkout rewrites its GitHub origin; re-clone it through Freeway.');
  }
  if (!GIT_CLONE_ORIGIN_PATTERN.test(url) || url.includes('@')) {
    throw gitBad('This checkout does not use a plain HTTPS github.com origin. Re-clone it through Freeway.');
  }
  let pathPart = url.slice(GIT_CLONE_ORIGIN.length).replace(/\/+$/, '');
  if (pathPart.toLowerCase().endsWith('.git')) pathPart = pathPart.slice(0, -4);
  const repo = normalizeRepo(pathPart);
  if (repoInput) {
    const expected = normalizeRepo(repoInput);
    if (expected !== repo) throw gitBad(`This checkout belongs to ${repo}, not ${expected}.`);
  }
  return repo;
}

/** Clone the latest commit of one repository. `run` is injectable for tests. */
export async function cloneGithubRepo(options = {}) {
  const {
    root,
    token,
    repo,
    folder,
    run = gitRun,
    git = 'git',
    timeoutMs = GIT_CLONE_TIMEOUT_MS,
  } = options;

  const secret = gitCredential(token);
  const subject = resolveGithubCloneTarget(root, repo, folder);
  // Every failure after this point leaves a partial folder behind.
  const discard = (error) => {
    gitRemoveFolder(subject.target);
    return error;
  };

  let result;
  try {
    result = await run({
      git,
      args: gitCloneArgs(subject.repo, subject.target),
      cwd: subject.root,
      env: gitChildEnv(secret),
      timeoutMs,
    });
  } catch (error) {
    throw discard(
      gitBad(`Could not start git to clone ${subject.repo}: ${gitOutput(error?.message ?? error) || 'unknown error'}`, 502),
    );
  }

  const text = gitOutput(result?.output).replaceAll(secret, '[redacted]');
  if (result?.timedOut) throw discard(gitBad(`Cloning ${subject.repo} took too long and was stopped.`, 504));
  if (result?.truncated) {
    throw discard(
      gitBad(`Git produced too much output while cloning ${subject.repo}, so the clone was stopped.`, 502),
    );
  }
  if (result?.code !== 0) {
    throw discard(
      gitBad(
        `Git could not clone ${subject.repo}${text ? `: ${text}` : ` (exit code ${result?.code ?? 'unknown'}).`}`,
        502,
      ),
    );
  }
  if (!fs.existsSync(path.join(subject.target, '.git'))) {
    throw discard(gitBad(`Git finished but ${subject.repo} is not a usable repository.`, 502));
  }

  let files = 0;
  try {
    files = fs.readdirSync(subject.target).filter((entry) => entry !== '.git').length;
  } catch {
    /* the clone is valid; the count is only informational */
  }
  return { repo: subject.repo, folder: subject.folder, files };
}

/** The token, the existing clone directly inside the workspace, and its origin. */
async function gitSyncTarget(options = {}) {
  const { root, token, repo, folder, run = gitRun, git = 'git', timeoutMs = GIT_CLONE_TIMEOUT_MS } = options;
  const secret = gitCredential(token);
  const local = gitLocalFolder(root, folder);
  const remote = await gitRemoteRepo(local.target, repo, run, git);
  return { secret, local, remote, run, git, timeoutMs };
}

/** Pull the current branch with fast-forward only. */
export async function pullGithubRepo(options = {}) {
  const { secret, local, remote, run, git, timeoutMs } = await gitSyncTarget(options);
  const result = await run({
    git,
    args: [...gitCredentialArgs(), 'pull', '--ff-only'],
    cwd: local.target,
    env: gitChildEnv(secret),
    timeoutMs,
  });
  return { repo: remote, folder: local.folder, output: gitDetail(result, secret).slice(0, 800) };
}

/** Push the current branch without force, tags or other refs. */
export async function pushGithubRepo(options = {}) {
  const { secret, local, remote, run, git, timeoutMs } = await gitSyncTarget(options);
  const branchResult = await run({
    git,
    args: ['rev-parse', '--abbrev-ref', 'HEAD'],
    cwd: local.target,
    env: gitChildEnv(''),
    timeoutMs: 15_000,
  });
  const branch = gitBranchName(gitDetail(branchResult, '').split(/\r?\n/).filter(Boolean).pop());

  const result = await run({
    git,
    args: [...gitCredentialArgs(), 'push', '--porcelain', 'origin', `HEAD:refs/heads/${branch}`],
    cwd: local.target,
    env: gitChildEnv(secret),
    timeoutMs,
  });
  return { repo: remote, folder: local.folder, branch, output: gitDetail(result, secret).slice(0, 800) };
}

/** Create or switch a local branch. Nothing is sent to the remote. */
export async function switchGithubBranch(options = {}) {
  const { root, folder, name: value, create = true, run = gitRun, git = 'git', timeoutMs = 30_000 } = options;
  const local = gitLocalFolder(root, folder);
  const branch = gitBranchName(value);
  const result = await run({
    git,
    args: ['switch', ...(create !== false ? ['-c'] : []), branch],
    cwd: local.target,
    env: gitChildEnv(''),
    timeoutMs,
  });
  return { folder: local.folder, branch, created: create !== false, output: gitDetail(result, '').slice(0, 500) };
}
