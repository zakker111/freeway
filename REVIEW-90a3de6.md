# Review — the pushed `2.38.31` batch (`e62cc7a..90a3de6`)

**Reviewed at:** `90a3de682e820888f90bec6e392d7722bbb8c035` (the tip pushed on 2 December 2026).
**Scope:** `git diff e62cc7a..90a3de6` — 28 commits, 37 files, +3810 −878: the GitLab→GitHub rail collapse, the shared cooling and fallback-notice cores, the provider-table consolidation with Mistral removed, the 12px type pass, the Requesty/free-claims automation, and the new browser suites.
**Method:** the diff plus the surrounding code, read in three independent passes (cloud Worker, desktop server and `lib/`, pages and tests). Every finding below was re-checked by hand at the quoted line before it was written down.

**No test suite was run.** `node` is not installed on the machine that did this review, and none of these suites run under Bun's runner. Everything here comes from reading code; nothing below is a claim about a passing or failing suite.

## Findings

### 1. HIGH — the Requesty refresh workflow can never start

`.github/workflows/refresh-requesty.yml:39`

```yaml
      - uses: actions/checkout@11d5960a326750d5838078e36cf38baf677262 # v4
```

That SHA is **38 characters**. Every other pin in the repository is the 40-character `11d5960a326750d5838078e36cf38b85af677262` — the two missing characters are `85` before `af677262` (`build-windows.yml:24,50,100`, `free-claims.yml:27`, `pages-smoke.yml:27`, `test.yml:22,164`, `verify-release.yml:31`).

**Consequence:** GitHub cannot resolve the ref, so the job dies during setup on every trigger. The daily Requesty `$0` allowlist refresh has therefore never run, and its only symptom is a red scheduled run; the weekly free-claims check then goes red later, for a reason that is not its own.

**Fix:** use the same 40-character pin as the other workflows.

### 2. MEDIUM — the cloud banner counts twelve providers that no longer exist

`cloud/public/index.html:2542`

```
All twelve hosted providers work here; OVHcloud needs no key and the rest take one,
```

This batch removed Mistral from the shared table (`lib/providers.mjs` has no `id: 'mistral'`), leaving **eleven** hosted providers — which is what `README.md:329` and `README.md:801` already say. The page was edited in this batch and still states the old number.

**Fix:** say eleven, or render `config.providers.length` so the sentence cannot drift again.

### 3. MEDIUM — the clone origin guard trusts a URL git can be told to rewrite

`lib/github-clone.mjs:6-7` (comment), `:291` (guard), `lib/tools.mjs:419-421` (schema)

```js
// The child gets no global or system git config, so a local url.*.insteadOf
// rule cannot redirect the gitCredential to another host.
```

That is backwards. `gitChildEnv` masks **global and system** config; a clone's **local** config is exactly what remains in force, and it is the local config that carries `url.*.insteadOf`. The guard then asks git for the effective URL (`git remote get-url origin`, `:283`), which honours the rewrite:

```js
  if (!GIT_CLONE_ORIGIN_PATTERN.test(url) || url.includes('@')) {
```

So a rewrite such as `url.https://github.com/<attacker>/copy.git.insteadOf https://github.com/<user>/repo.git` in the clone's own `.git/config` produces a `get-url` result that passes this test, and the identity check that would catch it is skipped whenever the caller supplies no `repo` — which is allowed, because `github_push` requires only `folder`.

**Consequence:** an approved `github_push` (whose card says "push … to its GitHub origin") sends the branch, and the token through the credential helper, to a different repository. The redirect was reproduced in a scratch repo; the full tool path was not exercised end to end.

**Fix:** compare the raw `git config --get remote.origin.url` against the expected `https://github.com/<repo>.git`, require both to agree, and derive `repo` server-side instead of trusting an optional argument. Correct the comment either way.

### 4. MEDIUM — the only `serverKeys` assertion asserts nothing, and the keyless config is untested

`cloud/test.mjs:712`

```js
    assert.equal(config.serverKeys.includes('MISTRAL_API_KEY'), false);
```

`serverKeys` is built as `.map((provider) => provider.id)` (`cloud/worker.mjs:954-960`), so it holds provider ids such as `openrouter` — never an environment-variable name. The assertion is true by construction and would stay true if a deployment secret were misreported.

The same suite never asserts the shape a **keyless** deployment returns. `cloud/test.mjs:281-282` checks `hasKey: true` and `guard.deploymentKey: true` on the keyed fixture only. Nothing asserts `hasKey: false`, `acceptsBrowserKey: true`, `serverKeys: []` or `deploymentKey: false` — yet that is exactly what both hosted sites serve, and the page branches its key dialog and budget pill on those fields.

**Fix:** assert the provider ids actually expected (`['openrouter']` under `envWith()`), and add one `check()` with `OPENROUTER_API_KEY: ''` for the keyless shape.

### 5. MEDIUM-LOW — the fallback notice outlives the turn it describes

`public/index.html:6707`, `cloud/public/index.html:3713` and `:4554`; `clearFallbackNote()` is defined at `public/index.html:5005` / `cloud/public/index.html:5820`

The notice is cleared only when a new turn starts. Nothing clears it in `openThread` (`public/index.html:3638`) or `startNewChat` (`cloud/public/index.html:7430`).

**Consequence:** after a fallback answer, "Answered via X instead of Y — Y cooling, retry in Ns" stays in the composer through **New chat** and through opening another saved chat, while the one-second ticker keeps counting it down: state about a turn that is no longer on screen, presented as live. The new browser suites only assert within a single turn, so nothing catches it.

**Fix:** clear the notice in both thread-switch and new-chat paths.

### 6. LOW — the shared-cooling page assertion cannot fail for the reason it names

`lib/pages.test.mjs:631`

```js
    assert.ok(html.includes('FreewayCooling.'), page + ': nothing reads the shared cooling core');
```

The inlined fallback-notice core also contains `FreewayCooling.retryLabel(...)` (`public/index.html:100`), so this passes even if the page's own cooling code stops using the core. The test one line above already proves the embedded core is current, so this assertion adds coverage only in name.

**Fix:** run the check against the page's own script with the shared `<script id="…-core">` blocks stripped (the neighbouring test already computes that text), and require one of `isCooling` / `cooldownUntil` / `retryLabel` there.

### 7. LOW — the README promises "no card" where the picker's own notes say otherwise

`README.md:345`, `README.md:654` — "Each new provider has a real free tier with no card" and "none of the supported providers needs a card for the models this app will send".

The notes this batch ships say something narrower: OpenRouter "zero-purchase access is unverified" (`lib/providers.mjs:44`), Cohere "does not confirm no card is needed" (`:114`), SambaNova "the plans page asks for a payment method first, so new-account access is unverified" (`:129`), Aion's free use is "a courtesy that may change or withdraw" (`:144`).

**Fix:** soften those two README sentences to match the notes; the notes are the honest version.

### 8. LOW — `/api/config` can name one provider and describe another

`app.mjs:2436`, used at `:2441-2448` and `:2472`

```js
    return { savedId, provider: (savedId && getProvider(savedId)) ?? getProvider('openrouter') };
```

`/api/config` reports `provider: savedId ?? provider.id` while `hasKey`, `requiresAccount` and `hasAccount` are computed from the resolved provider. When a saved id no longer resolves — precisely the case this batch creates by removing Mistral — the payload returns `provider: "mistral"` next to flags computed for OpenRouter.

**Fix:** expose `savedProviderAvailable: false`, or compute the flags from `savedId` only when it resolves.

### 9. LOW — the desktop tour still targets a control that no longer exists

`test/ui-chatty.mjs:59`, `:645` (the selector list), `public/index.html:10096`

`#keyBtn` was removed from the desktop page by the 12px/quota-pill commit (`ebdb1d5`); the only remaining occurrence is a Chatty tip's `focus: '#keyBtn'` string. The tour stop is therefore satisfied by `#quota` alone, and the test cannot tell whether the key stop still lands anywhere. `test/ui-cloud-tour.mjs:40` is correct to keep it — the cloud page still has `#keyBtn` (`cloud/public/index.html:2860`).

**Fix:** drop `#keyBtn` from the desktop list and repoint the tip at `#quota`.

## Test gaps worth closing alongside the above

- `fallbackRetryAfterMs` is asserted only when present (`cloud/test.mjs:343`); nothing asserts it is absent on a direct answer, although the page's "a direct answer stays quiet" behaviour depends on that.
- The 429-without-`Retry-After` default (`retryAfterMsFrom(headers, fallbackMs = 60_000)`, `cloud/worker.mjs:93`) is never exercised: the mocks always send an explicit `retry-after`.

## Checked and found sound

- The shared-table migration is behaviour-preserving: `providerList()` is unchanged apart from formatting, and `isAllowed` still means pricing→true, deny-then-allow for allowlists (`lib/providers.mjs:243-253`). Every field the Worker's adapter reads (`keyEnv`, `base`, `policy`, `fallback`, `keysUrl`, `accountEnv`, `chatPath`, `nativeBase`, `requiresAccount`) survives.
- The inlined shared cores are genuinely guarded: `lib/pages.test.mjs` derives the expected text with `toClassic()` and compares it byte-for-byte against the embedded `cooling-core` and `fallback-note-core` blocks in both pages, so drift fails the build.
- Both pages' `:root` token blocks are byte-identical after the 12px pass; the remaining sub-12px text is decorative only (`.ver`, `.chatty-label`, `.ascii`).
- All GitHub routes go through `requireToken`, including the new connection and clone routes; `GITHUB_VIEWS` is gated with `Object.hasOwn`, closing the prototype-name lookup.
- Clone/pull/push keep `shell: false`, the filtered environment, `--depth=1`, `--ff-only`, `HEAD:refs/heads/<branch>`, validated branch names, one folder directly inside the realpath'd workspace, and 64 KB / 180 s output bounds.
- `scripts/check-free-claims.mjs` and `scripts/refresh-requesty.mjs` fail closed on a dead catalog and exit non-zero on drift; the one `|| true` in `refresh-requesty.yml` is on the informational re-check, as its comment says.

## Not verified here

- No suite, linter or browser run (no Node on the review machine), so every commit message's "N/N passed" claim is taken on trust.
- Whether `role="status" aria-live="polite"` on `#fallbackNote` (`public/index.html:2669`) is announced when `hidden` is cleared after the text is written — needs a real screen reader.
- Whether `test/timers.mjs:256`'s 2600 ms wait against a 2000 ms `retry-after` is flaky on a loaded runner.
- The `url.*.insteadOf` redirect in finding 3 was reproduced with git directly, not through the `github_push` tool path.

## Suggested order

1. Fix the 38-character pin (finding 1) — it is the only one that silently disables a scheduled job today.
2. Findings 2, 3 and 4 — one wrong sentence, one security-relevant guard, one test that cannot fail.
3. Findings 5-9 are cosmetic or one-line, and can ride along with the next version bump.
