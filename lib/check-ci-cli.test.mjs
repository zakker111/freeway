// The machine contract of check-ci.mjs: with --json, stdout is one report
// object and the exit code says what kind of answer it is — 0 green, 1 a CI
// verdict, 2 nothing checked. That contract only exists once the script runs as
// a process, so each case here spawns the real script with a fetch mock that
// `--import` installs, and pins the whole report and the code together. The
// pure decisions are pinned in check-ci.test.mjs; this is the wire shape a push
// or release script reads, including the two answers a caller must not confuse
// with a green build: a workflow that never started, and a --wait that ran out
// of time. A rate limit on the commit lookup is here too, because believing it
// would turn a check of CI into exit 2, one on the branch list behind a
// cancellation must not turn a red run into a superseded one, and a workflow
// the parent only ran by hand must not be expected of the push.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// --import resolves its argument as a module specifier, and on Windows a raw
// `C:\\...` path is read as a URL scheme and rejected, so the mock is passed as
// a file URL on every platform.
const MOCK = pathToFileURL(join(ROOT, 'test', 'check-ci-fetch.mjs')).href;
const SCRIPT = join(ROOT, 'scripts', 'check-ci.mjs');
const REPO = 'zakker111/freeway';
const RUN = 'https://github.com/zakker111/freeway/actions/runs';

const env = { ...process.env };
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8', env }).trim();

/**
 * An unreachable commit on top of HEAD with HEAD's tree: nothing points at it,
 * so `git branch --remotes --contains` cannot find it. Two tests need one — the
 * unpushed verdict, and the coverage rule, which compares a commit against its
 * parent (HEAD here) and so works in CI's depth-1 clone, where HEAD has none.
 */
const scratchCommit = (message) =>
  execFileSync('git', ['commit-tree', `${sha}^{tree}`, '-p', sha, '-m', message], {
    cwd: ROOT,
    encoding: 'utf8',
    env: {
      ...env,
      GIT_AUTHOR_NAME: 'check-ci test',
      GIT_AUTHOR_EMAIL: 'check-ci@example.com',
      GIT_COMMITTER_NAME: 'check-ci test',
      GIT_COMMITTER_EMAIL: 'check-ci@example.com',
    },
  }).trim();

const neverPushed = scratchCommit('check-ci test: never pushed');
/** HEAD moved one commit forward, so its parent is HEAD and has no remote run. */
const child = scratchCommit('check-ci test: child of HEAD');

/**
 * Runs check-ci.mjs as a child for one scenario and returns its report, code
 * and stderr. GH_TOKEN is a fake so a request the mock missed cannot reach
 * GitHub, and the repository comes from the environment rather than a remote.
 */
function check(scenario, ref = sha, args = []) {
  const child = spawnSync(process.execPath, ['--import', MOCK, SCRIPT, ref, '--json', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    env: {
      ...env,
      GH_TOKEN: 'ghp_test',
      GITHUB_REPOSITORY: REPO,
      MOCK_SCENARIO: scenario,
      MOCK_SHA: ref,
      MOCK_REPO: REPO,
    },
  });
  assert.equal(child.error, undefined);
  // A child that dies before printing would otherwise be blamed on its JSON;
  // say what the process actually did.
  assert.ok(child.stdout, `check-ci printed no report (exit ${child.status}): ${child.stderr}`);
  // stdout is the report and nothing else, whatever the verdict; the prose
  // goes to stderr so a caller can parse stdout unconditionally.
  return { status: child.status, report: JSON.parse(child.stdout), stderr: child.stderr };
}

test('green: exit 0 and a green report on stdout', () => {
  const { status, report, stderr } = check('green');

  assert.equal(status, 0);
  assert.deepEqual(report, {
    ok: true,
    state: 'green',
    repo: REPO,
    ref: sha,
    sha,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 1, superseded: 0, red: 0 },
    runs: [
      {
        id: 100,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        url: `${RUN}/100`,
        verdict: 'green',
      },
    ],
    missing: [],
  });
  assert.match(stderr, /OK all 1 run\(s\)/);
});

test('fallback: a commit the runs API ignores head_sha for is still checked', () => {
  // The exact query answers total_count 0 — GitHub does this for some commits —
  // so the runs have to come from the recent list, where another commit's run
  // sits next to this one.
  const { status, report, stderr } = check('fallback');

  assert.equal(status, 0);
  assert.deepEqual(report, {
    ok: true,
    state: 'green',
    repo: REPO,
    ref: sha,
    sha,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 1, superseded: 0, red: 0 },
    runs: [
      {
        id: 100,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        url: `${RUN}/100`,
        verdict: 'green',
      },
    ],
    missing: [],
  });
  assert.match(stderr, /OK all 1 run\(s\)/);
  // The other commit's run is in the same list and must not be reported.
  assert.doesNotMatch(stderr, /runs\/900/);
});

test('red: exit 1 with the failing run and its jobs', () => {
  const { status, report, stderr } = check('red');

  assert.equal(status, 1);
  assert.deepEqual(report, {
    ok: false,
    state: 'red',
    repo: REPO,
    ref: sha,
    sha,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 0, superseded: 0, red: 1 },
    runs: [
      {
        id: 101,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'failure',
        url: `${RUN}/101`,
        verdict: 'red',
        jobs: [
          {
            name: 'Linux',
            status: 'completed',
            conclusion: 'failure',
            url: `${RUN}/101/job/9`,
          },
        ],
      },
    ],
    missing: [],
  });
  assert.match(stderr, /FAIL 1 of 1 run\(s\)/);
});

test('superseded: exit 0 when a newer run replaced the cancellation', () => {
  const { status, report, stderr } = check('superseded');

  assert.equal(status, 0);
  assert.deepEqual(report, {
    ok: true,
    state: 'green',
    repo: REPO,
    ref: sha,
    sha,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 0, superseded: 1, red: 0 },
    runs: [
      {
        id: 102,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'cancelled',
        url: `${RUN}/102`,
        verdict: 'superseded',
        supersededBy: `${RUN}/103`,
      },
    ],
    missing: [],
  });
  assert.match(stderr, /superseded by a newer push/);
});

test('superseded: a branch list that cannot answer leaves the cancellation red', () => {
  const { status, report, stderr } = check('cancelled-throttled');

  assert.equal(status, 1);
  // Not knowing whether a newer run replaced the cancellation is not proof
  // that one did, so the run is reported red with its jobs like any other —
  // the failed lookup is a warning, never an excuse for a green build.
  assert.deepEqual(report, {
    ok: false,
    state: 'red',
    repo: REPO,
    ref: sha,
    sha,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 0, superseded: 0, red: 1 },
    runs: [
      {
        id: 102,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'cancelled',
        url: `${RUN}/102`,
        verdict: 'red',
        jobs: [
          {
            name: 'Linux',
            status: 'completed',
            conclusion: 'failure',
            url: `${RUN}/102/job/9`,
          },
        ],
      },
    ],
    missing: [],
  });
  assert.match(stderr, /warning: could not look for a newer Tests run: GitHub API replied 403/);
  assert.doesNotMatch(stderr, /SUPERSEDED|replaced by/);
  assert.match(stderr, /FAIL 1 of 1 run\(s\)/);
});

test('unpushed: exit 1 for a commit no remote branch contains', () => {
  const { status, report, stderr } = check('unpushed', neverPushed);

  assert.equal(status, 1);
  assert.deepEqual(report, {
    ok: false,
    state: 'unpushed',
    repo: REPO,
    ref: neverPushed,
    sha: neverPushed,
    waited: false,
    timedOut: false,
    counts: { total: 0, green: 0, superseded: 0, red: 0 },
    runs: [],
    missing: [],
  });
  assert.match(stderr, /is not on any remote branch/);
});

test('missing: exit 1 naming the workflow the previous commit ran', () => {
  // The commit under test is one past HEAD, so its parent — the commit the
  // mock answers a run for — is HEAD, which a depth-1 CI clone does have.
  const { status, report, stderr } = check('missing', child);

  assert.equal(status, 1);
  // The runs are green; the commit is red for the workflow that never started,
  // which is reported by name and path rather than as another failed run. The
  // counts and runs still describe the run that did pass, so a caller reading
  // them is not told that nothing ran.
  assert.deepEqual(report, {
    ok: false,
    state: 'red',
    repo: REPO,
    ref: child,
    sha: child,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 1, superseded: 0, red: 0 },
    runs: [
      {
        id: 100,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        url: `${RUN}/100`,
        verdict: 'green',
      },
    ],
    missing: [{ name: 'Pages smoke', path: '.github/workflows/pages-smoke.yml' }],
  });
  // What passed is still reported, before the workflow that stayed away.
  assert.match(stderr, /PASS Tests \(push\) completed\/success/);
  assert.match(
    stderr,
    new RegExp(`FAIL 1 workflow\\(s\\) that ran for ${sha.slice(0, 7)} started no run for ${child}:`),
  );
  assert.match(stderr, /Pages smoke \(\.github\/workflows\/pages-smoke\.yml\)/);
});

test('missing: a workflow the parent only ran by hand is not expected of a push', () => {
  // The parent has a workflow_dispatch run of Verify release. A push cannot
  // start that workflow, so expecting it would make every push false red.
  const { status, report, stderr } = check('parent-dispatch', child);

  assert.equal(status, 0);
  assert.deepEqual(report, {
    ok: true,
    state: 'green',
    repo: REPO,
    ref: child,
    sha: child,
    waited: false,
    timedOut: false,
    counts: { total: 1, green: 1, superseded: 0, red: 0 },
    runs: [
      {
        id: 100,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        url: `${RUN}/100`,
        verdict: 'green',
      },
    ],
    missing: [],
  });
  assert.match(stderr, /OK all 1 run\(s\)/);
  assert.doesNotMatch(stderr, /started no run/);
});

test('missing: --wait gives a workflow that starts late a grace, then waits for it', () => {
  // Every run seen on the first poll has finished, but Pages smoke (which ran
  // for the parent) starts only on the second. The wait holds its green verdict
  // for the grace instead of letting the coverage check call it missing.
  const { status, report, stderr } = check('late-workflow', child, [
    '--wait',
    '--timeout',
    '20',
    '--interval',
    '1',
  ]);

  assert.equal(status, 0);
  assert.deepEqual(report, {
    ok: true,
    state: 'green',
    repo: REPO,
    ref: child,
    sha: child,
    waited: true,
    timedOut: false,
    counts: { total: 2, green: 2, superseded: 0, red: 0 },
    runs: [
      {
        id: 100,
        name: 'Tests',
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        url: `${RUN}/100`,
        verdict: 'green',
      },
      {
        id: 110,
        name: 'Pages smoke',
        event: 'push',
        status: 'completed',
        conclusion: 'success',
        url: `${RUN}/110`,
        verdict: 'green',
      },
    ],
    missing: [],
  });
  assert.match(stderr, /waiting: 1 run\(s\) finished; Pages smoke not started yet/);
  assert.match(stderr, /OK all 2 run\(s\)/);
  assert.doesNotMatch(stderr, /started no run/);
});

test('timeout: exit 1 for a --wait whose run never finished', () => {
  const { status, report, stderr } = check('waiting', sha, ['--wait', '--timeout', '1', '--interval', '1']);

  assert.equal(status, 1);
  // A wait that runs out of time is a verdict about CI, not a broken check: the
  // unfinished run is still red, and timedOut says why it stayed that way.
  assert.deepEqual(report, {
    ok: false,
    state: 'red',
    repo: REPO,
    ref: sha,
    sha,
    waited: true,
    timedOut: true,
    counts: { total: 1, green: 0, superseded: 0, red: 1 },
    runs: [
      {
        id: 104,
        name: 'Tests',
        event: 'push',
        status: 'in_progress',
        conclusion: null,
        url: `${RUN}/104`,
        verdict: 'red',
        jobs: [
          {
            name: 'Linux',
            status: 'in_progress',
            conclusion: null,
            url: `${RUN}/104/job/9`,
          },
        ],
      },
    ],
    missing: [],
  });
  assert.match(stderr, /Still not finished after 1s/);
});

test('throttled reach: the commit lookup waits out the window instead of exit 2', () => {
  const { status, report, stderr } = check('throttled-reach', neverPushed);

  // The first lookup is rejected with retry-after 1; the answer after that is
  // 404, so the commit is reported as never pushed — a verdict, not the exit 2
  // a throttle used to produce.
  assert.equal(status, 1);
  assert.equal(report.state, 'unpushed');
  assert.equal(report.ref, neverPushed);
  assert.match(stderr, /rate limited: GitHub API replied 403/);
  assert.match(stderr, /sleeping 1s for the rate limit \(not the 30s interval\)/);
});

test('throttled reach: a window past --timeout is an error that names it', () => {
  const { status, report, stderr } = check('throttled-outlasts', neverPushed);

  assert.equal(status, 2);
  assert.equal(report.state, 'error');
  assert.match(
    report.error,
    /rate limited: GitHub asks to wait 25m, which outlasts the --timeout of 20m/,
  );
  assert.match(stderr, /try again later or raise --timeout/);
});

test('token: a missing token is exit 2 with an error report, not a red build', () => {
  // A copy of the script two directories inside an empty temp tree, so neither
  // `.env` it reads can exist. GIT_DIR makes the checkout usable from there,
  // which is all the copy needs before the token check decides.
  const dir = mkdtempSync(join(tmpdir(), 'check-ci-no-token-'));
  const nested = join(dir, 'nested');
  mkdirSync(nested);
  const script = join(nested, 'check-ci.mjs');
  copyFileSync(SCRIPT, script);

  const child = spawnSync(process.execPath, ['--import', MOCK, script, sha, '--json'], {
    cwd: nested,
    encoding: 'utf8',
    env: {
      ...env,
      GH_TOKEN: '',
      GITHUB_TOKEN: '',
      GITHUBFREEBUF: '',
      GITHUB_REPOSITORY: REPO,
      GIT_DIR: join(ROOT, '.git'),
      GIT_WORK_TREE: ROOT,
      MOCK_SCENARIO: 'green',
      MOCK_SHA: sha,
    },
  });

  assert.equal(child.error, undefined);
  assert.equal(child.status, 2);
  assert.deepEqual(JSON.parse(child.stdout), {
    ok: false,
    state: 'error',
    error:
      'no GitHub token: set GH_TOKEN, GITHUB_TOKEN or GITHUBFREEBUF, ' +
      'or put one in .env here or one directory up',
  });
  assert.match(child.stderr, /check-ci failed: no GitHub token/);
});

test('error: exit 2 with a report of nothing checked', () => {
  const { status, report, stderr } = check('error');

  assert.equal(status, 2);
  // The error report is deliberately minimal: a failed check has no verdict to
  // report, so a caller reads the code and this message rather than runs.
  assert.deepEqual(Object.keys(report).sort(), ['error', 'ok', 'state']);
  assert.equal(report.ok, false);
  assert.equal(report.state, 'error');
  assert.match(report.error, /GitHub API replied 401/);
  assert.match(stderr, /check-ci failed: GitHub API replied 401/);
});
