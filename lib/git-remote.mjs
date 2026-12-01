// One implementation of clone, pull and push for every host: the token never
// reaches the URL, the command line, or the cloned repository's git config.
//
// lib/github-clone.mjs and lib/gitlab-clone.mjs are host descriptors on top of
// this module, so the security-critical parts — the process-only credential
// helper, the filtered child environment, bounded output, timeouts and token
// redaction — exist once instead of once per host.
//
// The child gets no global or system git config, so a local url.*.insteadOf
// rule cannot redirect the credential to another host.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const GIT_REMOTE_TIMEOUT_MS = 180_000;
const GIT_REMOTE_MAX_OUTPUT = 64 * 1024;
const GIT_REMOTE_MAX_FOLDER = 120;
const GIT_REMOTE_MAX_TOKEN = 1024;
const GIT_REMOTE_MAX_ERROR = 1200;

const GIT_REMOTE_ENV_KEEP = [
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

/**
 * Build the clone/pull/push helpers for one host.
 *
 * `host` is `{ name, domain, username, tokenEnv, tokenSetting, notConnected,
 * normalizePath }`: the display name, the HTTPS origin, the username a personal
 * access token is sent as, the child-only variable holding the token, the
 * setting the user saves it under, the message for a missing token, and the
 * project-path validator (which throws on anything malformed).
 */
export function createGitRemote(host) {
  const { name, domain, username, tokenEnv, tokenSetting, notConnected, normalizePath } = host;
  const origin = `https://${domain}/`;
  const originPattern = new RegExp(`^https://${domain.replace(/\./g, '\\.')}/`, 'i');

  function bad(message, status = 400) {
    return Object.assign(new Error(message), { status });
  }

  /** git output as one short, uncoloured line block. */
  function output(value) {
    return String(value ?? '')
      .replace(/\u001b\[[0-9;]*m/g, '')
      .replace(/\r/g, '')
      .trim()
      .slice(0, GIT_REMOTE_MAX_ERROR);
  }

  function credential(value) {
    const token = typeof value === 'string' ? value.trim() : '';
    if (!token) throw bad(notConnected);
    if (token.length > GIT_REMOTE_MAX_TOKEN || !/^[A-Za-z0-9_.-]+$/.test(token)) {
      throw bad(`That ${name} token has an unexpected format. Save a new ${tokenSetting} and try again.`);
    }
    return token;
  }

  function workspaceRoot(value) {
    const root = typeof value === 'string' ? value.trim() : '';
    if (!root) throw bad('No workspace folder is set. Ask the user to choose one in Settings.');
    let real;
    try {
      real = fs.realpathSync(root);
    } catch {
      throw bad('The workspace folder does not exist.');
    }
    if (!fs.statSync(real).isDirectory()) throw bad('The workspace path is not a folder.');
    return real;
  }

  function exists(target) {
    try {
      fs.lstatSync(target);
      return true;
    } catch (error) {
      if (error?.code === 'ENOENT') return false;
      throw bad('That destination folder could not be checked.');
    }
  }

  /** Reject separators, control characters and anything Windows cannot use. */
  function folderName(value) {
    return (
      !value ||
      value.length > GIT_REMOTE_MAX_FOLDER ||
      value === '.' ||
      value === '..' ||
      value === '.git' ||
      /[/\\<>:"|?*\u0000-\u001f]/.test(value) ||
      /^\s|[. ]$/.test(value)
    );
  }

  /**
   * Validate the repository and destination before touching the disk. A clone
   * is always one new folder directly inside the workspace, never an existing
   * one, and the default folder is the last path segment.
   */
  function resolveTarget(rootInput, repoInput, folderInput) {
    const root = workspaceRoot(rootInput);
    const repo = normalizePath(repoInput);
    const requested = folderInput === undefined || folderInput === null ? '' : String(folderInput).trim();
    const folder = requested || repo.slice(repo.lastIndexOf('/') + 1);

    if (folderName(folder)) throw bad('Choose one folder name with no slashes or special characters.');

    const target = path.resolve(root, folder);
    if (path.dirname(target) !== root) throw bad('The clone folder must be directly inside the workspace.');
    if (exists(target)) throw bad(`A folder named "${folder}" already exists. Choose another name.`);
    return { root, repo, folder, target };
  }

  /** Git arguments, kept separate from the environment that holds the token. */
  function cloneArgs(repo, target) {
    return [...credentialArgs(), 'clone', '--depth=1', '--single-branch', '--', `${origin}${repo}.git`, target];
  }

  /**
   * The token reaches git through a process-only credential helper and an
   * inherited-environment allowlist; global and system config are devNull so
   * nothing on the machine can rewrite the remote or the credential.
   */
  function childEnv(token) {
    const env = {
      GIT_PAGER: 'cat',
      GIT_TERMINAL_PROMPT: '0',
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_CONFIG_SYSTEM: os.devNull,
      GIT_CONFIG_GLOBAL: os.devNull,
      [tokenEnv]: token,
    };
    for (const key of GIT_REMOTE_ENV_KEEP) {
      if (typeof process.env[key] === 'string') env[key] = process.env[key];
    }
    return env;
  }

  function runGit({ git, args, cwd, env, timeoutMs }) {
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
        if (Buffer.byteLength(text) > GIT_REMOTE_MAX_OUTPUT) {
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

  function removeFolder(target) {
    try {
      fs.rmSync(target, { recursive: true, force: true, maxRetries: 2 });
    } catch {
      /* best effort: a failed clone must not turn into a second error */
    }
  }

  /** Output of a finished command, or the error that stopped it. */
  function detail(result, token) {
    let text = output(result?.output);
    if (token) text = text.replaceAll(token, '[redacted]');
    if (result?.timedOut) throw bad('The git operation took too long and was stopped.', 504);
    if (result?.truncated) throw bad('Git produced too much output, so the operation was stopped.', 502);
    if (result?.code !== 0) {
      throw bad(text || `Git exited with code ${result?.code ?? 'unknown'}.`, 502);
    }
    return text;
  }

  /** Branch names travel into a refspec, so they are validated, not trusted. */
  function branchName(value) {
    const branch = String(value ?? '').trim();
    if (branch === 'HEAD') throw bad('Check out a branch before pushing.');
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
      throw bad('Use a valid branch name with letters, numbers, dot, underscore, slash or dash.');
    }
    return branch;
  }

  /** Resolve an existing clone directly inside the workspace. */
  function localFolder(rootInput, folderInput) {
    const root = workspaceRoot(rootInput);
    const folder = String(folderInput ?? '').trim();
    if (folderName(folder)) throw bad('Choose one existing clone folder directly inside the workspace.');

    const target = path.resolve(root, folder);
    if (path.dirname(target) !== root || !exists(target)) {
      throw bad(`No clone named "${folder}" was found directly inside the workspace.`);
    }
    const real = fs.realpathSync(target);
    if (!real.startsWith(root + path.sep) || !fs.statSync(real).isDirectory()) {
      throw bad('That clone folder is not safely inside the workspace.');
    }
    if (!fs.existsSync(path.join(real, '.git'))) {
      throw bad(`/${folder} is not a git checkout. Clone the repository first.`);
    }
    return { folder, target: real };
  }

  function credentialArgs() {
    const helper = `!f() { test "$1" = get && printf "username=${username}\\npassword=%s\\n" "$${tokenEnv}"; }; f`;
    return ['-c', 'credential.helper=', '-c', `credential.helper=${helper}`];
  }

  /** The origin must be this host over plain HTTPS, and it must be the repo asked for. */
  async function remoteRepo(target, repoInput, run, git) {
    const result = await run({
      git,
      args: ['remote', 'get-url', 'origin'],
      cwd: target,
      env: childEnv(''),
      timeoutMs: 15_000,
    });
    const url = detail(result, '').split(/\r?\n/).filter(Boolean).pop()?.trim() ?? '';
    if (!originPattern.test(url) || url.includes('@')) {
      throw bad(`This checkout does not use a plain HTTPS ${domain} origin. Re-clone it through Freeway.`);
    }
    let pathPart = url.slice(origin.length).replace(/\/+$/, '');
    if (pathPart.toLowerCase().endsWith('.git')) pathPart = pathPart.slice(0, -4);
    const repo = normalizePath(pathPart);
    if (repoInput) {
      const expected = normalizePath(repoInput);
      if (expected !== repo) throw bad(`This checkout belongs to ${repo}, not ${expected}.`);
    }
    return repo;
  }

  /** Clone the latest commit of one repository. `run` is injectable for tests. */
  async function clone(options = {}) {
    const {
      root,
      token,
      repo,
      folder,
      run = runGit,
      git = 'git',
      timeoutMs = GIT_REMOTE_TIMEOUT_MS,
    } = options;

    const secret = credential(token);
    const subject = resolveTarget(root, repo, folder);
    // Every failure after this point leaves a partial folder behind.
    const discard = (error) => {
      removeFolder(subject.target);
      return error;
    };

    let result;
    try {
      result = await run({
        git,
        args: cloneArgs(subject.repo, subject.target),
        cwd: subject.root,
        env: childEnv(secret),
        timeoutMs,
      });
    } catch (error) {
      throw discard(
        bad(`Could not start git to clone ${subject.repo}: ${output(error?.message ?? error) || 'unknown error'}`, 502),
      );
    }

    const text = output(result?.output).replaceAll(secret, '[redacted]');
    if (result?.timedOut) throw discard(bad(`Cloning ${subject.repo} took too long and was stopped.`, 504));
    if (result?.truncated) {
      throw discard(
        bad(`Git produced too much output while cloning ${subject.repo}, so the clone was stopped.`, 502),
      );
    }
    if (result?.code !== 0) {
      throw discard(
        bad(
          `Git could not clone ${subject.repo}${text ? `: ${text}` : ` (exit code ${result?.code ?? 'unknown'}).`}`,
          502,
        ),
      );
    }
    if (!fs.existsSync(path.join(subject.target, '.git'))) {
      throw discard(bad(`Git finished but ${subject.repo} is not a usable repository.`, 502));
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
  async function syncTarget(options = {}) {
    const { root, token, repo, folder, run = runGit, git = 'git', timeoutMs = GIT_REMOTE_TIMEOUT_MS } = options;
    const secret = credential(token);
    const local = localFolder(root, folder);
    const remote = await remoteRepo(local.target, repo, run, git);
    return { secret, local, remote, run, git, timeoutMs };
  }

  /** Pull the current branch with fast-forward only. */
  async function pull(options = {}) {
    const { secret, local, remote, run, git, timeoutMs } = await syncTarget(options);
    const result = await run({
      git,
      args: [...credentialArgs(), 'pull', '--ff-only'],
      cwd: local.target,
      env: childEnv(secret),
      timeoutMs,
    });
    return { repo: remote, folder: local.folder, output: detail(result, secret).slice(0, 800) };
  }

  /** Push the current branch without force, tags or other refs. */
  async function push(options = {}) {
    const { secret, local, remote, run, git, timeoutMs } = await syncTarget(options);
    const branchResult = await run({
      git,
      args: ['rev-parse', '--abbrev-ref', 'HEAD'],
      cwd: local.target,
      env: childEnv(''),
      timeoutMs: 15_000,
    });
    const branch = branchName(detail(branchResult, '').split(/\r?\n/).filter(Boolean).pop());

    const result = await run({
      git,
      args: [...credentialArgs(), 'push', '--porcelain', 'origin', `HEAD:refs/heads/${branch}`],
      cwd: local.target,
      env: childEnv(secret),
      timeoutMs,
    });
    return { repo: remote, folder: local.folder, branch, output: detail(result, secret).slice(0, 800) };
  }

  /** Create or switch a local branch. Nothing is sent to the remote. */
  async function switchBranch(options = {}) {
    const { root, folder, name: value, create = true, run = runGit, git = 'git', timeoutMs = 30_000 } = options;
    const local = localFolder(root, folder);
    const branch = branchName(value);
    const result = await run({
      git,
      args: ['switch', ...(create !== false ? ['-c'] : []), branch],
      cwd: local.target,
      env: childEnv(''),
      timeoutMs,
    });
    return { folder: local.folder, branch, created: create !== false, output: detail(result, '').slice(0, 500) };
  }

  return { resolveTarget, clone, pull, push, switchBranch };
}
