# Versions

Semantic versioning: **patch** = fix, **minor** = new feature, **major** = breaking
change. The running app reports its version in the header badge and at `GET /api/config`.

| Version | Date | Summary |
|---|---|---|
| 2.38.35 | 2026-12-11 | `--doctor` no longer fails when OpenRouter is unreachable; the reachability line is information only, so the Linux release job cannot be failed by a network outage or an OpenRouter incident |
| 2.38.34 | 2026-12-11 | The README now says the tag workflow builds the source ZIP, not `release.sh`; the release workflow also unpacks that ZIP on Linux and runs `bash start.sh --doctor`, so the Linux download is tested on every tag like the Windows one |
| 2.38.33 | 2026-12-06 | A silent provider is given up on after 20 seconds instead of 120 without walking the fallback chain, a stream that goes quiet is cut after 30, a timeout test proves both aborts, and a stream that dies mid-answer says so instead of passing for a finished answer; the cloud Worker and page get the same waits and the same cut-off notice, the status log counts which wait fired so the limits can be tuned, a local model gets its own longer allowance, a local Build turn keeps tool calling with a compact 18-tool schema (1,326 prompt tokens instead of 2,050), a cut-off answer keeps its notice after a reload, and the cloud Worker reports the same per-attempt waits and running totals on `/api/status` |
| 2.38.32 | 2026-12-04 | A rewritten git origin is refused, stale fallback notices clear when a chat changes, a torn config recovers from its backup, the cloud budget counts every deployment key and refuses an unconfirmed insert, provider cooldowns are honored exactly, and a release with no notes fails |
| 2.38.31 | 2026-11-19 | A Node test drives topic detection and the picker against a stub document with injected dice and clock, and the picker rolls the contextual pool once per message instead of twice |
| 2.38.30 | 2026-11-19 | A browser stage puts a 6k-character assistant reply over a debugging draft, so a tip that describes the draft cannot come from the reply |
| 2.38.29 | 2026-11-19 | Chatty suggests free models the picker really lists instead of Claude Sonnet and GPT-4o, treats gpt-oss as its own family, and reads the composer draft even after a long reply |
| 2.38.28 | 2026-11-18 | The model suggestion is said once per topic and outranks the generic tip, so a mismatched model actually gets told; a browser stage covers both cases |
| 2.38.27 | 2026-11-18 | A browser stage proves the model-suggestion tip fires for a model outside the suggested family and stays quiet for one inside it |
| 2.38.26 | 2026-11-18 | The typing hold covers unsolicited tips only: a coach note you ask for and a finished plan still appear, and the full Chatty browser suite passes again |
| 2.38.25 | 2026-11-18 | A browser stage proves a debugging conversation gets a debugging tip and that typing holds the next one back |
| 2.38.24 | 2026-11-18 | Chatty tailors tips to the conversation's topic, suggests a model for the task, and stays quiet while you type or scroll |
| 2.38.23 | 2026-11-18 | A browser stage covers the Cat school branch that walks to a control-naming step, and both lesson paths run on demand |
| 2.38.22 | 2026-11-18 | Chatty walks to the control a tip or lesson names instead of blinking onto it, and pounces on landing |
| 2.38.21 | 2026-11-18 | The Windows ZIP names its own commit, and the client is built with pinned Node and postject |
| 2.38.20 | 2026-11-18 | The no-runtime step turned start.cmd's expected exit 1 into its own failure; reset it |
| 2.38.19 | 2026-11-18 | CI proves start.cmd fails loudly, and exits 1, when it has no executable and no Node |
| 2.38.18 | 2026-11-18 | CI uploads the ZIP it launches, and covers start.cmd's node app.mjs fallback |
| 2.38.17 | 2026-11-18 | CI also assembles the Windows ZIP, unpacks it and launches start.cmd from the unzipped folder |
| 2.38.16 | 2026-11-18 | CI builds and launches the packaged Windows client on every push, so a binary that cannot start fails before a release |
| 2.38.15 | 2026-11-18 | Attaching an image works again in both editions: the page CSP blocked the blob URL the composer compresses from |
| 2.38.14 | 2026-11-18 | The held-image browser check runs the page's real compressor, with a stand-in only for the blob: URLs this Chrome cannot load |
| 2.38.13 | 2026-11-18 | A message held by the desktop rate-limit gate empties the composer and keeps its image, so it goes out once and no attachment is lost |
| 2.38.12 | 2026-11-18 | The key dialog's buttons stop stretching and mangling at phone width, so Save, Clear and Cancel stay usable |
| 2.38.11 | 2026-11-18 | Chatty's Alt + H shortcut works on the desktop again, and a guard ties every shortcut her tips promise to a real binding |
| 2.38.10 | 2026-11-17 | A relaunch still explains a shortened chat list, and a damaged chat archive is set aside and recovered from its own backup |
| 2.38.9 | 2026-11-16 | A damaged chats file is set aside with a backup and a warning, chats past the cap move to an archive instead of disappearing, and CI fails when the repo version is ahead of the latest release |
| 2.38.8 | 2026-11-16 | CI walks the cloud page tour to Finish at 390x844 and 844x390, checking the ring on each stop's own control |
| 2.38.7 | 2026-11-16 | The control-board tour counts the stops the page really has, so it finishes on "N/N" and the ring points at the control each tip names |
| 2.38.6 | 2026-11-16 | A refused screenshot address and a mistyped workspace folder answer 400 with a safe message, not a 500 that leaked the path |
| 2.38.5 | 2026-11-16 | The four browser UI tests share one Chrome, DevTools and wait helper instead of four drifting copies |
| 2.38.4 | 2026-11-16 | CI renders the packaged desktop page at 390px, streams a turn and cancels it with Stop |
| 2.38.3 | 2026-11-16 | A full store says which held messages will not survive a reload, and keeps the text when only the image will not fit |
| 2.38.2 | 2026-11-16 | The queue keeps no ids, one path drains it, and edits are saved as they are typed |
| 2.38.1 | 2026-11-16 | The held-message store is read after its key exists, so a reload really keeps the queue |
| 2.38.0 | 2026-11-16 | A landed answer releases the queue Stop parked, and held messages survive a reload |
| 2.37.5 | 2026-11-16 | The countdown and the Why? button appear on phones instead of staying in the hidden hint row |
| 2.37.4 | 2026-11-16 | The Stop notice starts a sentence, and the held chip is checked for a real box at 390px |
| 2.37.3 | 2026-11-16 | Stop leaves held messages in the queue until Send now releases them |
| 2.37.2 | 2026-11-16 | The type-ahead notice says “it goes out when this answer finishes” instead of repeating that it is held |
| 2.37.1 | 2026-11-16 | Restoring an archived chat at the cap keeps it instead of re-archiving it |
| 2.37.0 | 2026-11-16 | A Why? panel names every block, the chat cap archives instead of deleting, and a message typed during an answer is held and sent |
| 2.36.1 | 2026-11-16 | The held-message notices say 15m 00s instead of 900s |
| 2.36.0 | 2026-11-16 | Held messages are a list: each one is editable and cancelable, and Send now still waits out the gate |
| 2.35.54 | 2026-11-16 | The persistence ask waits for the first saved message, so it runs on a click |
| 2.35.53 | 2026-11-16 | The chat-limit warning can be closed and returns for the next one |
| 2.35.52 | 2026-11-16 | The cap warning has its own line, the first save asks for persistent storage, and a held message waits out the send gate in either mode |
| 2.35.51 | 2026-11-16 | The near-cap warning comes back if another banner takes its place |
| 2.35.50 | 2026-11-16 | The near-cap notice stops at the last real slot instead of announcing “0 chats left” |
| 2.35.49 | 2026-11-16 | The last-slot warning says “1 chat left” instead of “1 chats left” |
| 2.35.48 | 2026-11-16 | The chat-cap warning re-arms for each slot used and the health line stays on one phone line |
| 2.35.47 | 2026-11-16 | The chat-cap notice waits for New Chat’s own banner, so it is not wiped by the same click |
| 2.35.46 | 2026-11-16 | The spotlight ring always borrows the cat’s current walk duration, so a tip cannot out-slide her |
| 2.35.45 | 2026-11-16 | The cloud tab asks for persistent storage, reports storage health in Settings, and names the chat a full browser drops |
| 2.35.44 | 2026-11-16 | The spotlight ring rides the cat’s walking clock instead of a stale 420ms |
| 2.35.43 | 2026-11-16 | A Cat school step hides the leftover tour ring before she walks, and the restored Chatty suite runs green |
| 2.35.42 | 2026-11-16 | Restore the Chatty browser suite that 2.35.31 truncated, so its CI step runs again |
| 2.35.41 | 2026-11-16 | The cloud stream keeps the next-send gate after a permanent rate-limit 429 instead of re-enabling Send |
| 2.35.40 | 2026-11-16 | The cloud composer opens its send gate for a permanent rate-limit 429 instead of leaving Send live |
| 2.35.39 | 2026-11-16 | The provider pill keeps a matching title after a switch and chat subtitles cap at two lines |
| 2.35.38 | 2026-11-16 | Chatty keeps clear of the cloud announcement; the provider pill and chat subtitle stop clipping |
| 2.35.37 | 2026-11-16 | The phone announcement is a short summary with a More toggle instead of a clipped scroll box |
| 2.35.36 | 2026-11-16 | A reload of an empty saved cloud chat shows the hero again instead of a blank canvas |
| 2.35.35 | 2026-11-15 | A page test covers Chatty walking to the control a tip names |
| 2.35.34 | 2026-11-15 | Chatty walks to the control a tip names, so "switch to Build" lands next to the Build button |
| 2.35.33 | 2026-11-15 | Chatty's first-run tour resumes after an automatic hide and the cat always offers it again |
| 2.35.32 | 2026-11-15 | Desktop edition gets the same rate-limit countdown and queued send as the cloud page |
| 2.35.31 | 2026-11-15 | Cloud composer shows a live next-send countdown after a rate limit and sends the held message when the wait ends |
| 2.35.30 | 2026-11-15 | Chatty's control-board tour fits phones and landscape windows and scrolls to off-screen controls |
| 2.35.29 | 2026-11-14 | Chatty starts a full 18-control first-run tour and walks between every stop |
| 2.35.28 | 2026-11-14 | Chatty walks between Cat school steps, with browser checks for placement and real travel |
| 2.35.27 | 2026-11-14 | Parity audit: one free picker rule, matching Groq fences, cloud Markdown and redaction |
| 2.35.26 | 2026-11-14 | Chatty audit: a quick dismiss can no longer strand the cat on screen |
| 2.35.25 | 2026-11-14 | Chatty's first greeting survives the desktop app's boot autofocus |
| 2.35.24 | 2026-11-14 | a script refreshes Requesty's free-model allowlist from its public catalog |
| 2.35.23 | 2026-11-14 | Requesty joins the picker: 200 free requests a day, eight verified $0 ids |
| 2.35.22 | 2026-11-14 | a repo check fails when a script passes a secret as a command argument |
| 2.35.21 | 2026-11-14 | the release watcher keeps GH_TOKEN out of curl’s command line |
| 2.35.20 | 2026-11-14 | --wait-tag finds a run that already started and stops when the API cannot be read |
| 2.35.19 | 2026-11-14 | Chatty glides between tour stops on the compositor, ring first, cat following |
| 2.35.18 | 2026-11-14 | dark option lists for every select, including the model filter and screenshot size |
| 2.35.17 | 2026-11-14 | the Chatty tour spotlight change ships from its shared source |
| 2.35.16 | 2026-11-14 | dark provider dropdown in the desktop and cloud pages |
| 2.35.15 | 2026-11-14 | verify-release.sh skips awaiting its own run, fixing the 2.35.14 verification hang |
| 2.35.14 | 2026-11-14 | verify-release.sh awaits the remote verification run through the shared watcher |
| 2.35.13 | 2026-11-13 | --wait-tag follows the build to completion and fails on a red run |
| 2.35.12 | 2026-11-13 | release.sh --wait-tag fails loudly when a tag push creates no build run |
| 2.35.11 | 2026-11-13 | Re-cut 2.35.10 after its tag push created no Release assets run |
| 2.35.10 | 2026-11-13 | Retry the browser harness launch when headless Chrome is slow to answer |
| 2.35.9 | 2026-11-13 | The media guard parses every style block and checks the note's parent chain |
| 2.35.8 | 2026-11-13 | A test fails if any media query hides the cloud desktop-only note |
| 2.35.7 | 2026-11-13 | The desktop-only note stays visible on phones instead of hiding with the footer hints |
| 2.35.6 | 2026-11-13 | The cloud composer says files on disk, commands and GitHub writes need the desktop app |
| 2.35.5 | 2026-11-13 | Fix the CRLF-sensitive test that made 2.35.4 red on Windows; same features |
| 2.35.4 | 2026-11-13 | Settings groups its fields with a live abilities summary; expired approvals offer a retry |
| 2.35.3 | 2026-11-13 | Every release dispatches its own asset verification; re-run it by hand |
| 2.35.2 | 2026-11-13 | Tests keep every offered tool and the cross-chat switch documented |
| 2.35.1 | 2026-11-13 | README documents cross-chat reading: tools, setting, caps and cloud behaviour |
| 2.35.0 | 2026-11-12 | Cloud edition reads your other saved chats on request, off by default |
| 2.34.0 | 2026-11-12 | Other saved chats readable on request, off by default; bundle completeness check |
| 2.33.0 | 2026-11-10 | Free.ai provider: its own /v1/chat/ path, self-hosted chat model only |
| 2.32.0 | 2026-11-10 | Cat school steps move Chatty to a new edge with her tour hop |
| 2.31.2 | 2026-11-10 | Malformed catalogs degrade cleanly; split dev-server URLs still detect their port |
| 2.31.1 | 2026-11-10 | Phone shell fits at 320px; cloud drawer no longer hides under the header |
| 2.31.0 | 2026-11-10 | Chatty tours saved chats, key/quota and attachments: eleven stops |
| 2.30.0 | 2026-11-10 | Chatty's guided tour hops between controls and explains Settings, Plan and Build |
| 2.29.1 | 2026-11-10 | 60 fps on every viewport, a pre-paint chats panel and a composer-safe Chatty |
| 2.29.0 | 2026-11-10 | Chatty bats a yarn ball and peeks from the edge between visits |
| 2.28.0 | 2026-11-10 | Chatty opens Settings and leaves an interactive guide to the controls |
| 2.27.0 | 2026-11-10 | Chatty opens Cat school: eight playful, practical lessons with step-by-step coaching |
| 2.26.0 | 2026-11-10 | Chatty stays above every panel and keeps her tip inside short viewports |
| 2.25.1 | 2026-11-10 | Hide the standalone viewer's loading card and use the canonical /preview path in docs |
| 2.25.0 | 2026-11-10 | Standalone full-screen preview pages: links open only the rendered page, not the app shell |
| 2.24.1 | 2026-11-10 | GitHub Pages smoke follows lazy release assets and runs after every push |
| 2.24.0 | 2026-11-10 | Full-screen previews, Chatty's first-run tour, a livelier cat, one soft ready chime, and an animated wordmark |
| 2.23.2 | 2026-11-10 | Chatty gains 15 more useful tips, for 46 total |
| 2.23.1 | 2026-11-10 | Chatty greets visitors as the Freeway cat; white animated logo confirmed |
| 2.23.0 | 2026-11-10 | Chatty companion: tips, jokes, animations and a quiet dismiss |
| 2.22.3 | 2026-11-09 | Security audit: secret symlinks, DevTools origin and quota cache hardened |
| 2.22.2 | 2026-11-09 | Animated speech-bubble brand mark in the header and empty state |
| 2.22.1 | 2026-11-09 | Cancel-safe Build requests and cooldown cleanup |
| 2.22.0 | 2026-11-09 | Automatic provider cooldown retry with a live countdown |
| 2.21.1 | 2026-11-09 | Dismissible cloud download notice, remembered across reloads |
| 2.21.0 | 2026-11-09 | Animated glass UI: aurora, hero motion, gradient light and message entrances |
| 2.20.0 | 2026-11-09 | Workspace intelligence: glob search, Git history, project detection and detected checks |
| 2.19.0 | 2026-11-08 | User preview screenshots with PNG download; safe Git status/diff/commit/revert tools |
| 2.18.1 | 2026-11-08 | Fix the 2.18.0 cloud boot failure and parse every inline page script |
| 2.18.0 | 2026-11-08 | Cloud browser write bypass (superseded by the 2.18.1 boot fix) |
| 2.17.2 | 2026-11-08 | Preview links are labelled, and a missing file offers Open Files / Save sample & retry |
| 2.17.1 | 2026-11-08 | Preview deep links always open the panel and explain a missing browser file |
| 2.17.0 | 2026-11-08 | Release polish: in-app dialogs, stable download and accessibility |
| 2.16.0 | 2026-11-08 | Preview links, later replaced by browser-only links |
| 2.15.0 | 2026-11-08 | Preview links: the model can hand over a working preview URL in both editions |
| 2.14.4 | 2026-11-08 | Short-window lists keep their own scroll height while the editor stays whole |
| 2.14.3 | 2026-11-08 | Short-window file editor keeps its minimum height so its textarea is not clipped |
| 2.14.2 | 2026-11-08 | Scrollable Files/Secrets lists keep the editor and actions reachable on short screens |
| 2.14.1 | 2026-11-08 | Audit: tool calls are ignored when tools were not offered; `run_tests` follows the runner |
| 2.14.0 | 2026-11-08 | Opt-in Auto-approve Build actions plus a live UI audit and modal polish |
| 2.13.10 | 2026-11-08 | Audit: dead-code cleanup, correct cloud GitHub docs and working cloud test command |
| 2.13.9 | 2026-11-08 | Empty Saved chats panel offers a Start a new chat action |
| 2.13.8 | 2026-11-08 | Chats control is labelled; the panel no longer depends on an unlabeled icon |
| 2.13.7 | 2026-11-08 | Security hardening: request fences, secret denylist, scrubbed errors, pinned fetch |
| 2.13.6 | 2026-11-07 | Fluid phone-to-laptop scaling: 1040px reading column and larger phone text |
| 2.13.5 | 2026-11-07 | Phone composer gets a full-width row; header is three rows |
| 2.13.4 | 2026-11-07 | Header offset follows late wraps so Preview stays clickable |
| 2.13.3 | 2026-11-07 | Preview stays clickable below the rail; stale and cloud pages recover |
| 2.13.2 | 2026-11-07 | Preview recovers from stale entries and cloud reopens saved pages |
| 2.13.1 | 2026-11-07 | Preview finds the generated page again after a reload or chat switch |
| 2.13.0 | 2026-11-07 | Desktop Build verifies a preview with a local headless screenshot for vision models |
| 2.12.2 | 2026-11-07 | Keep cloud file status messages in separate elements |
| 2.12.1 | 2026-11-07 | New chats appear in the sidebar before the first message, in both editions |
| 2.12.0 | 2026-11-07 | Build starts real dev servers: port detection, bounded logs, stop and cleanup |
| 2.11.0 | 2026-11-07 | Bounded Build verification: starter scaffold and local preview asset checks |
| 2.10.1 | 2026-11-07 | Chats with files but no messages survive a restart in both editions |
| 2.10.0 | 2026-11-06 | Every chat owns its browser files and Preview |
| 2.9.2 | 2026-11-06 | One-click Preview in both editions opens a working sample |
| 2.9.1 | 2026-11-06 | Cloud chats reopen on reload and stay in this browser |
| 2.9.0 | 2026-11-05 | Plan mode: read-only planning with a persisted plan artifact, then Build |
| 2.8.5 | 2026-11-05 | Bigger, labelled image and text-file attachment buttons in both editions |
| 2.8.4 | 2026-11-05 | Cloud answers the page from cache and warms the catalog in the background |
| 2.8.3 | 2026-11-05 | Cloud requests are time-bounded so a cold deploy cannot answer 502 |
| 2.8.2 | 2026-11-05 | Audit fixes: malformed route ids are 400s, HEAD serves the page, healthz is read-only |
| 2.8.1 | 2026-11-05 | Tool turns follow the Settings switch and tell the model to use the offered tools |
| 2.8.0 | 2026-11-05 | Preview runtime diagnostics for script errors, failed assets and rejections |
| 2.7.2 | 2026-11-05 | Dependency-free browser regression test for preview cards |
| 2.7.1 | 2026-11-05 | Preview build cards hide the blank iframe; browser verification passed |
| 2.7.0 | 2026-11-05 | Markdown previews and build-aware TypeScript/JSX/SCSS adapters |
| 2.6.0 | 2026-11-05 | Desktop previews use a tokenised loopback server for modules and fetch |
| 2.5.0 | 2026-11-05 | Shared preview core bundles linked CSS/JS/SVG in both editions |
| 2.4.6 | 2026-11-05 | HTML writes open the preview automatically |
| 2.4.5 | 2026-11-05 | Keyless button names OVHcloud and says it switches provider |
| 2.4.4 | 2026-11-05 | Windows executable launched and served in CI; redirect-hop regression test |
| 2.4.3 | 2026-11-05 | Security and reliability audit: safe fetches, paired tool results, durable chat cache, private config |
| 2.4.2 | 2026-11-05 | Windows CI bundling and tests fixed; executable built and smoke-tested on Windows |
| 2.4.1 | 2026-11-04 | Node 22 CI test discovery fixed; retry behavior unchanged |
| 2.4.0 | 2026-11-04 | Cloud model retries stay inside the selected provider; Linux CI |
| 2.3.5 | 2026-11-04 | Project name and repository are Freeway everywhere |
| 2.3.4 | 2026-11-04 | Provider choice is strict: no automatic provider fallback |
| 2.3.3 | 2026-11-04 | Keyless demo stays on OVHcloud instead of falling back |
| 2.3.2 | 2026-11-04 | Files sample page, cloud pin crash repair, network-first shell |
| 2.3.1 | 2026-11-04 | Link, file and archive audit; stale 2.2.2 copy corrected |
| 2.3.0 | 2026-11-04 | Z.AI and Cloudflare Workers AI join the free provider list |
| 2.2.2 | 2026-11-04 | Health panel: one-line rail tabs and readable stacked cloud rows |
| 2.2.1 | 2026-11-04 | Cloud Files list stays visible after upload; browser regression coverage |
| 2.2.0 | 2026-11-04 | Cloud files: upload/download, sandboxed HTML preview and browser storage |
| 2.1.1 | 2026-11-04 | Release refresh: rebuilt archives and links, app behaviour unchanged |
| 2.1.0 | 2026-11-04 | First run can start on the keyless OVHcloud demo; attachment listener registered once |
| 2.0.1 | 2026-11-04 | Publish-readiness pass: lockfile identity, ignored build output, docs that match 2.0 |
| 2.0.0 | 2026-11-04 | Renamed to Freeway; existing config and chats migrate, no feature regressions |
| 1.60.0 | 2026-11-04 | One image per turn for free vision models, plus real Retry-After cooldowns and provider plan limits |
| 1.58.0 | 2026-11-04 | Retry-after countdowns, Try buttons and automatic skipping of cooling models |
| 1.57.1 | 2026-11-04 | Health readiness labels now distinguish keyless, deployment-key and visitor-key providers |
| 1.57.0 | 2026-11-04 | Provider readiness plus per-model attempts, failures and latency in both Health panels |
| 1.56.0 | 2026-11-04 | Project groups for saved chats and a per-chat editable memory note |
| 1.55.1 | 2026-11-04 | Cloud message actions appear on live messages, not only reopened chats |
| 1.55.0 | 2026-11-04 | Branch any message into a new chat, and attach text files in both editions |
| 1.54.0 | 2026-11-04 | `run_tests` turns a test run into file/line failures the model can fix |
| 1.53.1 | 2026-11-04 | Cloud memory can actually run: the pre-compaction cap no longer rejects long chats |
| 1.53.0 | 2026-11-04 | Long chats fold older turns into a memory note and keep the newest messages verbatim |
| 1.52.0 | 2026-11-04 | The model can search a workspace, read files in batches and patch code through a visible diff |
| 1.51.1 | 2026-11-04 | Copy caught up with the provider table; fallback shows limits |
| 1.51.0 | 2026-11-04 | Each plan shows the request numbers it allows, in the key dialog and Status |
| 1.50.0 | 2026-11-04 | The last "free tier" labels become plan names on both editions |
| 1.49.0 | 2026-11-04 | The free-plan kind is visible in the picker, not just in the data |
| 1.48.0 | 2026-11-04 | OVHcloud joins with no key at all — the first `anonymous` provider |
| 1.47.0 | 2026-11-04 | Aion Labs joins on its standing free tier; the free-plan rule is now data, not prose |
| 1.46.0 | 2026-11-04 | Cloud gets the same left-docked chats panel as Windows; one shell, one test |
| 1.45.0 | 2026-11-04 | The Status panel says how many shared-key turns are left today |
| 1.44.0 | 2026-11-04 | A shared deployment key is fenced, budgeted per visitor and capped per turn |
| 1.43.2 | 2026-11-04 | The closed-tab rescue is covered by a paused-upstream simulation, not a manual probe |
| 1.43.1 | 2026-11-04 | A chat whose tab dies on its first answer is saved with the reply instead of lost |
| 1.43.0 | 2026-11-04 | Rename and delete a chat from Ctrl+K, in both editions |
| 1.42.1 | 2026-11-04 | Cloud chat pin actually pins the chat again; pages now have a duplicate-definition test |
| 1.42.0 | 2026-11-04 | Ctrl+K is a quick switcher: every saved chat is a palette row that opens directly |
| 1.41.0 | 2026-11-04 | Cloud search covers titles and messages in this browser |
| 1.40.0 | 2026-11-04 | Chat search covers message text, not just titles, in both editions |
| 1.39.0 | 2026-11-04 | Cloud chats export as JSON that the desktop app imports, so the two histories meet |
| 1.38.0 | 2026-11-04 | All chats in the cloud edition: no 30-chat cap, and the chats list no longer throws |
| 1.37.0 | 2026-11-04 | Desktop chats panel is docked by default, toggleable at every width, and remembers |
| 1.36.0 | 2026-11-04 | Ollama (local) provider in the desktop app; cloud stays six hosted providers |
| 1.35.1 | 2026-11-04 | Paid mode rejected; the free-only rule is now explicit in AGENTS.md |
| 1.35.0 | 2026-11-04 | Cloud Status panel lists per-model answers and latency |
| 1.34.0 | 2026-11-04 | Model picker: pinned/recent groups and arrow-key navigation on desktop too |
| 1.33.0 | 2026-11-04 | Per-answer cost label and chat pinning in both editions |
| 1.32.1 | 2026-11-04 | Footer hint names Ctrl+K commands and Ctrl+M models |
| 1.32.0 | 2026-11-04 | Ctrl+K command palette in both editions; model picker moves to Ctrl+M |
| 1.31.1 | 2026-11-04 | Quota meter works with a pasted key, not only a server key |
| 1.31.0 | 2026-11-04 | Usage meter: free requests left today, per-chat tokens |
| 1.30.0 | 2026-11-04 | Installable cloud app: offline shell, home-screen icon |
| 1.29.2 | 2026-11-04 | Chats are one click away: header button with a count, Alt+H |
| 1.29.1 | 2026-11-04 | Header controls are visible; cloud remains guest-only |
| 1.29.0 | 2026-11-04 | Cloud chat shell with browser-local history |
| 1.28.0 | 2026-11-04 | Cross-provider fallback: a turn survives one provider's limits |
| 1.27.0 | 2026-11-04 | Dark theme: near-black surfaces, soft-white text, easy on the eyes |
| 1.26.1 | 2026-11-03 | White, grey and black: the green accent is gone |
| 1.26.0 | 2026-11-03 | A lighter, calmer interface: toned palette, clearer hierarchy, quick starts |
| 1.25.8 | 2026-11-03 | Free-only gate fails closed when the priced catalog is unavailable |
| 1.25.7 | 2026-11-03 | Token totals survive a restart; cloud rebuilds them from history; Windows `.exe` built |
| 1.25.6 | 2026-11-03 | The usage footer updates the moment an answer finishes |
| 1.25.5 | 2026-11-03 | Visible message/token counts, both ZIPs, first-run docs |
| 1.25.4 | 2026-11-03 | Cloud answers render Markdown, like Windows |
| 1.25.3 | 2026-11-03 | Cloud provider picker matches the desktop pill exactly |
| 1.25.2 | 2026-11-03 | Your own messages align left, with the answers |
| 1.25.1 | 2026-11-03 | Fix cloud key saving for the new providers; honest key rejection |
| 1.25.0 | 2026-11-03 | Six providers: Mistral, Cohere and SambaNova join the free tier |
| 1.24.1 | 2026-11-03 | Audit fixes: provider payloads, unknown-provider errors, server-key cloud |
| 1.24.0 | 2026-11-03 | Windows gains the prompt library and Markdown transcript export |
| 1.23.0 | 2026-11-03 | Cloud chrome matches desktop; README start + single-exe guide |
| 1.22.0 | 2026-11-03 | Cloud testing mode: workspace tools with Allow/Deny |
| 1.21.0 | 2026-11-03 | Cloud Files reach the model: names always, ticked contents on send |
| 1.20.0 | 2026-11-03 | Cloud gets the desktop rail: Files, Secrets, GitHub, Preview, Status, Settings |
| 1.19.1 | 2026-11-03 | Cloud version spans start blank instead of a stale number |
| 1.19.0 | 2026-11-03 | README key guide; missing-workspace fallback verified |
| 1.18.3 | 2026-11-03 | Cloud notice derives the desktop version; page served no-store |
| 1.18.2 | 2026-11-03 | Cloud key dialog links to each provider's key page |
| 1.18.1 | 2026-11-03 | Say plainly that Groq is not Grok when a key is rejected |
| 1.18.0 | 2026-11-03 | Cloud saved chats: reopen, switch provider, delete |
| 1.17.0 | 2026-11-03 | Cloud prompt library + Markdown transcript export |
| 1.16.0 | 2026-11-03 | Cloud model picker: search, pin, recent, keyboard |
| 1.15.0 | 2026-11-03 | Cloud replies stream token by token |
| 1.14.2 | 2026-11-03 | One version everywhere: release script + rule to ship every site |
| 1.14.1 | 2026-11-03 | Copilot removed from the picker; cloud gains the same providers |
| 1.14.0 | 2026-11-03 | Provider switcher: OpenRouter, Groq and Gemini (AI Studio) |
| 1.14.0-cloud.1 | 2026-11-03 | Cloud edition: the same free-only chat, deployed as a Worker |
| 1.13.2 | 2026-11-03 | A tool call the model wrote as text is now run instead of ignored |
| 1.13.1 | 2026-11-03 | Tool calls no longer end in "No model answered." |
| 1.13.0 | 2026-11-03 | Status tab: attempts, outcomes, latency and cooldowns for this run |
| 1.12.5 | 2026-11-03 | `--doctor` self-check; a busy port no longer opens someone else's app |
| 1.12.4 | 2026-11-03 | Windows fixes: `.cmd` shims run at all, no silent exit, real save failures reported |
| 1.12.3 | 2026-11-03 | New Chat clears the preview; no hard dependency on AbortSignal.timeout |
| 1.12.2 | 2026-11-03 | Gzip JSON too: the 80 KB model list stalled the boot over the test link |
| 1.12.1 | 2026-11-03 | Gzip the page: the shared link was timing out part-way through 109 KB |
| 1.12.0 | 2026-11-03 | `run_command`: allowlisted program, no shell, approved per call, output streamed |
| 1.11.0 | 2026-11-03 | Preview tab: a local dev server in a sandboxed frame, saved per chat |
| 1.10.0 | 2026-11-03 | GitHub panel and `github_*` tools; issues need approval |
| 1.9.0 | 2026-11-03 | Right rail: sandboxed Files panel, Secrets, and approval before model writes |
| 1.8.1 | 2026-11-03 | Version badge in the header; `AGENTS.md`, `TODO.md`, `VERSIONS.md` |
| 1.8.0 | 2026-11-03 | Survives a restart, recovers cut-off answers, refuses stale saves |
| 1.7.0 | 2026-11-03 | 256 KB chat body cap, strict CSP, secret redaction |

## 2.38.35 — 2026-12-11

`bash start.sh --doctor` now treats the OpenRouter reachability check as
information, not as an install failure. A healthy package still passes when
OpenRouter is down or the runner has no route to it. The Linux release workflow
uses that command as its gate, so this removes a false failure that could block
a publish for a reason outside the package.

## 2.38.34 — 2026-12-11

The README said the source ZIP is built by `release.sh`. The tag workflow
(`.github/workflows/build-windows.yml`) builds it, not the local script, so the
sentence now names the workflow.

That workflow also gains a Linux job. It downloads the source ZIP artifact,
unpacks it on Ubuntu, and runs `bash start.sh --doctor` inside the unpacked
folder. The publish job waits for it, so a broken Linux package stops the
release before anything is uploaded — the same gate the Windows client has
always had.

## 2.38.33 — 2026-12-06

A provider that accepted the request and then said nothing cost the user 120
seconds per model in the fallback chain: with two free models a silent upstream
took 241 seconds to fail. The wait is now two liveness limits instead of one:
response headers must arrive within 20 seconds, and a stream that has started
must not go quiet for more than 30. Any byte resets them, so a long answer is
never cut mid-sentence — and OpenRouter documents the SSE comments it sends
while a model is queued, which count as bytes here. A provider that never sends
its headers ends the chain there, because the next model sits behind the same
endpoint. Each cut names the limit that fired — "did not answer within 20
seconds", "stopped sending data for 30 seconds" — instead of reporting a stream
that was still talking as a provider that never answered.

A stream that broke after text arrived used to finish quietly: the turn sent
`done` and the page showed the fragment as a complete answer. It now ends with
an error that says the provider stopped responding mid-answer, and the page
keeps the text it already has with that notice underneath instead of replacing
it.

`test/timeout.mjs` is the regression: a mock provider that never answers, one
that sends headers and then goes quiet, a provider fronting three silent models
(to show the chain is not walked), and a chain of fast failures that ends at the
attempt cap — each asserted on its message and its timing. The first case runs
against the real defaults; the rest shrink the limits through `FIRST_BYTE_MS`
and `STREAM_IDLE_MS` so the suite takes about 22 seconds instead of two
minutes.

The body of a refused response was read after that attempt's timers had already
been cleared, so a provider that sent 500 headers and then stalled the body hung
the turn with no timeout at all. That read now happens under the same idle limit
as the stream, and the timeout suite covers it with a mock that sends 500
headers, half a body and then nothing.

The cloud edition had the same defect in a different shape: every attempt got a
flat 120 seconds, a started stream body had no idle limit, and a stream that
broke after text arrived was relayed as a generic `stream_failed`.
`cloud/worker.mjs` now uses the desktop app's waits — headers within 20 seconds
and 30 seconds of silence at most once a stream has started — reads a refused
response's body under the same idle limit, and ends a broken stream with
`reason: "cut-off"` and `keepText: true`. The cloud page keeps the text it has
and puts the notice underneath, as the desktop page does. `cloud/test.mjs`
covers a silent provider (one attempt, not the whole chain), a stream that goes
quiet mid-answer, a stream that never starts, and a stalled 500 body; the cloud
browser regression adds the page side of the cut-off.

The 20-second first-byte and 30-second idle limits were chosen, not measured.
`lib/status.mjs` now keeps a session count of which wait ended an attempt —
`first-byte`, `idle` or `cut-off` — on the log entry itself and as
cumulative totals that outlive the 60-entry buffer, and `/api/status` reports
those counts next to the limits they are measured against (`limits.timeouts`).
The Status tab adds the same line once anything has timed out, and the timeout
suite asserts the counts after each kind of failure, so a tuning pass starts
from what providers actually did.

The cloud edition had no such record, so a hosted deployment could only be
judged by how it felt. The Worker now keeps the same session log in memory —
one row per model attempt naming the wait that ended it, plus cumulative counts
that outlive the 60-row buffer — and `GET /api/status` reports them next to
`limits.timeouts`, so a count always names the limit it is measured against.
The log belongs to the isolate, so a cold start begins clean. `cloud/test.mjs`
drives a silent provider, a stream that goes quiet and a cut-off through the real
fetch handler, then asserts the running totals, the per-attempt rows and a
finished turn that records `ok` with no wait.

A rate-limited provider's `Retry-After` was trusted as the send gate's length,
so a reset date weeks away — a monthly quota sends one — parked the composer and
held the next message for 26 days, printed as `38291m 40s`. The gate now enforces
at most a minute of waiting, the same ceiling the automatic retry already used:
a longer answer is reported in the transcript and the composer stays open, which
leaves switching model as the visible fix. Both pages share the rule, and every
duration label (gate chip, held-message notices, cooling countdown) reads days
and hours past the hour mark. The cloud page's browser regression answers with a
`Retry-After` of 26 days and asserts the banner reports `26d 14h`, Send stays
live, the chip stays hidden and the next message goes out at once, while a
3-second limit still holds it. The cooldown browser suite drives the same header
through the real desktop app and requires the status line to say the provider
asked for `26d 14h` and nothing is held, no queued message, and the next send to
reach the provider at once; with the cap removed it fails. Both editions print
that wait with the one `durationText` in `shared/cooling.js` — which also backs
the cooling countdown — rather than keeping a copy of the day/hour maths each.

Reviewing the waits afterwards removed the third one. The 120-second budget for
a round's attempts never needed to exist: the attempts are capped, and each one
is already bounded by the two waits above, so the only thing it could do was end
a chain with a limit the user never asked for. What the guards do not catch is
the one silence that is legitimate — a local model. Ollama loads it from disk
and then evaluates the whole prompt before the first token, which on a cold 7B
model over CPU takes minutes by itself, so the local provider gets
`LOCAL_FIRST_BYTE_MS` (5 minutes) while the idle wait stays the hosted 30
seconds: a dead local turn that sends headers and then stops is caught in 30
seconds, not 5 minutes. The number is measured rather than guessed: a cold
`qwen2.5:7b` turn through the real app sent a 2050-token prompt at about 7.4
tokens/s, so loading the model (~20s) plus prompt evaluation (~280s) put the
first token at ~300s and the turn was aborted under the 5-minute allowance;
the same turn warm answered in ~60s. The prompt, not the wait, was the real
problem: those 2050 tokens were almost entirely the 57 tool schemas. A local Build turn could answer
without them — 42 prompt tokens, ~57s cold — but then it could only talk about
files, not read or edit them. Keeping tool calling needed a smaller schema: a
local Build now advertises the 18-tool inspect/edit/run core (list, read,
search and find files; write and patch; run commands and tests; git status and
diff; preview check and link; project info; the two plan steps; time,
arithmetic and URL fetch), with each description cut to one sentence and every
parameter description removed. The menu is 5,667 characters, 17% of the full
32,835, and a cold 7B turn measured **1,326 prompt tokens** instead of 2,050.
The schema itself is roughly 350 tokens, not ~1,700; the rest is the app's
system prompt and tool instruction. The 7B used it: `read_file hello.txt`
returned the file and the model answered with the secret word, and the UI
showed both the tool card and the answer. The 0.5B emitted a native call too,
but asked for `secret_word` instead of `hello.txt`, so the protocol works at
that size while argument accuracy does not. Remote providers keep the full tool
list, and Plan keeps its read-only set for them; a local plan gets only
`propose_plan` and `update_plan_step`, because the read-only schema is ~2300
tokens and a cold 7B would spend ~320s on it — past the 300s fetch ceiling —
before it could write the plan. The 5-minute number is a
provider-level allowance, not a per-model guess: no provider publishes a
per-model timeout, and OpenRouter's keep-alive comments mean a slow first token
is not silence anyway. `test/timeout.mjs` keeps two local cases: one that
proves the 5-minute first-byte number is the one used, and one that proves a
turn that sends headers and then dies is still caught at the hosted 30-second
idle wait. `/api/status` publishes both
allowances so a tuning pass can see them.

The post-tool nudge — the follow-up request that asks for words after a model
only called tools — was the one request with no signal at all, so a provider
that went silent there held the turn open indefinitely. It now runs under its
own guard with the same waits, and a nudge that stalls before writing
anything reports the timeout instead of "the model used tools but never wrote an
answer".

A cut-off answer used to live only in the open page: the partial text and its
notice were DOM, so reopening the chat showed the fragment as a finished reply.
The reason now travels with the message — `cutOff` on the assistant message,
kept by `normalizeMessages`, the local snapshot and the cloud's saved chat — and
both pages render the notice again whenever the transcript is rebuilt. On the
cloud page that is one loop now: opening a saved chat and branching one each had
their own, and the branch redraw dropped the notice (and the attachment with
it). The browser cut-off regressions reload the page and check the notice
survived; the cloud one also branches the chat first.

A local model is now given the 4,096-token slot it declares. The round request
and the post-tool nudge both send `num_ctx`, earlier turns compact at 1,200
tokens instead of the remote threshold, and a tool result longer than 1,500
characters enters the next request truncated. Without that, the compact tool
schema and a large file read could push a local Build turn past the window,
where Ollama drops the oldest context instead of saying so.

The Windows release job ran the unit tests for the first time since
`lib/check-ci-cli.test.mjs` was added, and every case in it died before printing
its report: `--import` was handed a raw path, which Node reads as a URL scheme
on Windows. The mock is passed as a file URL now, and an empty report fails with
the child's exit code and stderr instead of a bare JSON parse error.

## 2.38.32 — 2026-12-04

A checkout could push somewhere other than the repository it names. The child
git gets no global or system config, but a clone's own `.git/config` is still
read, and that is where a `url.*.insteadOf` rule lives, so `remote get-url`
could report github.com while the push went elsewhere. Both values are now
compared, and a checkout where they disagree is refused with "This checkout
rewrites its GitHub origin; re-clone it through Freeway."

The fallback notice names a turn from one chat, yet switching, deleting,
branching or starting a chat left it counting down off screen. Both editions
clear it on those paths now. The same review made a saved provider id
distinguishable from a live one: `/api/config` and `/api/providers` now report
`savedProvider` alongside `savedProviderAvailable`, instead of leaving a stale
id indistinguishable from the active provider. It also corrected the Cohere and
SambaNova cards that promised no card is needed, and pointed the settings tour
at the quota pill it actually opens.

A crash during a settings save could leave a torn `config.json`, which read as
a fresh install and dropped every stored key. Saves are now written beside the
config, the previous copy is kept as `config.json.bak`, and the file is
swapped in with one rename; a parse failure falls back to that copy. An import
validates the chats before it writes settings or the model, a JSON array is
refused where an object belongs, and a client that hangs up mid-upload is no
longer logged as a 500 or answered on a dead socket. Undo removes only the empty
directories the workspace itself created.

In the cloud edition, only an OpenRouter deployment key counted as shared for
the visitor budget, so a Groq key hid the budget entirely, and `/api/quota`
answered any method. Both follow the same key check now, a cancelled stream can
no longer reject on enqueue, and the development D1 shim reports the row count
the budget reads. `release.sh` names its archive after the checkout folder, so
a clone called `freeway-main` zips instead of failing.

An unconfirmed shared-key budget insert is now a refusal, not a free turn.
`takeBudget` read a missing D1 row count as one changed row, so a database
answering in an unexpected shape could hand out unlimited turns; it now answers
with the normal visitor-budget refusal, and a cloud check drives that with a
stub database that omits `meta.changes`. The Worker also dropped `fallbackFrom`
and its `x-fallback-from` header: only the selected provider is attempted in a
turn, so the field was always null and the cloud page no longer reads it;
`fallbackRetryAfterMs` still follows
`retriedFrom`.

Cooldowns used to invent a minute when the provider sent no delay and cap a
provider's real Retry-After at 15 minutes. Both editions now keep the provider's
delay exactly (a 90-minute header reads 90m 00s) and use at most two seconds when
no delay was sent. Automatic retries still stop after one minute, so a long
provider limit is reported instead of stalling the turn. A provider that never
answers is cut off at 120 seconds with "The provider did not answer within 120
seconds." instead of the engine's abort text.

The changelog caught up in the same batch: sections for 2.38.24 through 2.38.31,
a version check that fails when the released version has no section or an empty
one, and a table sorted newest-first like the sections below it.

## 2.38.31 — 2026-11-19

The contextual tip could be rolled twice for one bubble. When the pool roll
missed, the picker fell through to `pickTip()`, which rolled the same pool
again: a 35% chance became roughly 58%, and the topic memory moved two steps
for one message. `pickGenericTip()` is now the fallback, so a message draws
exactly once.

`lib/chatty.test.mjs` loads `shared/chatty.js` into a Node VM with a stub
document and replaces `Math.random` and `Date.now` inside that realm, so topic
detection, the once-per-topic suggestion and family matching run in about
100ms instead of a browser boot. A follow-up tightened the seam that makes this
possible: `__internals` is an explicit, documented verification surface for
that test, and `resetMemory` — the one runtime function that existed only for
it — is gone. The browser suite's key-card retry now clears overlays too,
since one can appear between the setup and the ask.

## 2.38.30 — 2026-11-19

2.38.29 fixed topic detection reading the composer draft after a long reply;
this release makes that failure impossible to reintroduce silently. The stage
puts a 6.3k-character neutral assistant reply over a debugging draft, so the
tip has nowhere to come from but the composer. Reverting the reader to the old
front slice fails it with a workflow tip: the draft fell off the end of the
joined text and the tip described the reply instead.

The release-drift allowance moved to this version as well, so CI's Linux job
reaches the tests while these releases wait for the next published build.

## 2.38.29 — 2026-11-19

The model suggestion named Claude Sonnet and GPT-4o, which no free plan here
offers, so Ctrl + M led to an empty picker; its bare `gpt` family also matched
`gpt-oss` and hid the tip for the topic it belongs to. Each hint now names a
model the provider catalogs really list, and a test ties every hint to that
catalog.

Topic detection had the same shape of bug. It sliced the joined conversation
from the front, so one long assistant reply pushed the composer draft out of
the text entirely and a debugging draft was read as the reply's topic. Each
part is now clipped on its own. The browser stage that proves it — a 6k reply
over a debugging draft — landed in 2.38.30.

## 2.38.28 — 2026-11-18

A model suggestion needed a matching task, a model outside that task's family,
a missed contextual tip and a 20% roll: roughly one tip in fifteen. It is now
said once per topic and ahead of the generic tip, so a user running the wrong
model actually hears it. The contextual suite proves both sides: a qwen id over
a debugging draft gets the Claude suggestion on screen, a repeat tip does not
repeat it, and an OpenAI id over an explaining draft gets no suggestion at all.

The suite's setup now closes overlays and retries. A late key card made
`show()` a silent no-op, and every stage timed out in CI instead of saying so.
A follow-up made the first stage retry for a few seconds: the page can restore
a draft a moment after the test writes it, which re-opens the flow hold, and a
failure now reports visibility, overlays and the switch.

## 2.38.27 — 2026-11-18

CI's Linux job stopped at the release-drift check before any test ran: v2.38.26
was newer than the last published release, v2.38.10, so the new contextual
browser stage never executed. The bump is allowed explicitly in
`scripts/release-drift-allowlist.json`, with a reason and an expiry, the way
the project already handles unreleased versions.

The contextual suite gains two stages: a stored model id outside the suggested
family earns the Claude suggestion for a debugging draft, and an Anthropic id
does not. The second is what proves the check reads the real model id rather
than a label.

## 2.38.26 — 2026-11-18

The three-second typing hold was meant for tips nobody asked for, but it also
swallowed the coach note a user requests and the plan shown when a turn
finishes. Those are answers to an action, so they skip it now; auto tips, the
wander path and the programmatic `tip()` entry point still respect it. The full
Chatty browser suite runs green again.

## 2.38.25 — 2026-11-18

2.38.24 could pick a contextual tip, but nothing ran it in a browser. Chatty
now takes the first tip after a conversation's topic changes, so a debugging
thread reliably gets a debugging tip instead of a joke, `tip()` goes through
the shared availability predicate, and the runtime exposes a way to close the
bubble without sending the cat away.

The new stage boots the app, types a debugging prompt into the real composer
and checks the tip text against the debugging pool. It then types again and
proves no bubble opens until the three-second pause has passed.

## 2.38.24 — 2026-11-18

Chatty's tips are keyed to what the conversation is about: the topic she reads
from the latest messages, a model suggestion based on the real model id in
`localStorage`, and a short hold while the user types or scrolls. Every message
path now shares one availability predicate, so the hold and the topic rules
cannot apply to one entry point and not another.

The pages test covers topic detection, model-family matching and the flow-state
window; the browser stages that prove them on the real page follow in 2.38.25.

## 2.38.23 — 2026-11-18

2.38.22 changed two paths and tested one. The new stage proved that a *tip*
naming Settings walks there; the Cat school branch — the step that skips the
random edge hop and walks straight to the control its sentence names — had no
check at all. Deleting that branch would have left every test green.

A second stage asks for the lesson by name (`FreewayChatty.tutor('Secret Keeper')`,
whose first step is about Settings → Secrets) and requires the pet to travel to
`#settingsBtn`: at least four screen positions, a `chatty-walk` frame with the
bubble hidden, the ring on the button, a pounce after the walk, the sentence shown
on landing and a final position beside it.

`tutor()` now passes its optional title through to `startTutor`, because a check
cannot measure a branch that depends on which of seven lessons `Math.random`
picked. For the same reason the older Cat school stage now asks for "The Three-Paw
Prompt", whose steps name no control: that stage keeps measuring the edge hop, the
new one measures the walk.

Both were verified the honest way. Removing the branch makes the suite fail; with
it restored, all fifteen stages pass, including the phone and landscape tours.

## 2.38.22 — 2026-11-18

Chatty's tips and Cat school steps name controls — Settings, Build, Plan, the model
picker, the composer. When a message named one, `showTip` called `placeNear` directly:
the cat was at one corner in one frame and on the button in the next, with the ring
already around it and no travel at all. Measured in the real page, a tip naming
Settings moved her from (10, 534) to (120, 173) in a single frame. That is what "she
does not bounce, she is just suddenly there" looks like.

A lesson made it worse: the step first hopped to a random edge through `moveTutorStep`
and then blinked onto the control the sentence mentioned, so the one movement users
watched was the meaningless one.

Now `walkToTarget` glides her to the control on the same clock as the ring, takes the
old bubble away while she travels, reveals the sentence where she lands and pounces on
arrival. Cat school uses that path for any step that names a control and keeps the
edge hop only for steps about phrasing, which name none. Reduced motion still places
her directly and skips the hop.

The browser suite grows a stage that fails on the old behaviour: a tip naming Settings
has to move through at least four screen positions, travel with the bubble hidden, end
with the ring on the button, pounce, and land beside it. It caught a first attempt that
walked with the bubble still up, which is why that order is now part of the check.

## 2.38.21 — 2026-11-18

The archive handed to a person said nothing about itself. `Freeway.exe` identifies the
version through `--version`, but the ZIP around it carried no commit, so two downloads
from different weeks looked identical, and the build fetched `postject` through
`npx --yes postject` — whatever was newest that day — into a binary we distribute.
A floating Node is worse: the SEA blob is injected into the runner's own `node.exe`,
so a patch bump swaps the binary the fuse has to match.

The ZIP now contains `build-info.txt`:

```
version: 2.38.21
commit: 784087f…
node: v22.23.5
postject: 1.0.0-alpha.6
```

It is written by `scripts/build-windows-client.ps1` from `package.json`, `GITHUB_SHA` (or
`git rev-parse HEAD`), the running Node and the pinned postject — no timestamp, so
rebuilding one commit with the same pins produces the same file. `pack-windows-client.ps1`
refuses to package without it and refuses a version mismatch, the per-push job reads it back
out of the unzipped archive and rejects a `commit:` that is not a SHA, and
`lib/docs.test.mjs` keeps both the file and the pins in place.

Node is now pinned to `22.23.5` (from `"22"`) in both Windows-building workflows, and the
Linux job rides along so the suites and the binary use one runtime.

## 2.38.20 — 2026-11-18

2.38.19's new step did what it was written to do: the first CI run printed

```
Neither Freeway.exe nor Node.js was found in this folder.
Install the LTS version from https://nodejs.org/en/download and run this file again.
```

and then the step failed anyway. Actions ends a `pwsh` step with
`exit $LASTEXITCODE`, and the exit code left behind was `start.cmd`'s deliberate
`1`, so the correct behaviour was reported as a broken build.

The step now clears `$LASTEXITCODE` after its assertions. A real regression still
fails, because every check throws before that line. `lib/docs.test.mjs` requires
the reset, so the same trap cannot come back.

## 2.38.19 — 2026-11-18

`start.cmd` has three branches and 2.38.18 only covered two: the packaged
`Freeway.exe` (twice — alone, and from the unzipped ZIP) and the `node app.mjs`
fallback in a source checkout. The third — no executable *and* no `node` on `PATH` —
had never run, and it is the one a person meets after unzipping without Node
installed. A launcher that exits quietly there leaves them with nothing to read.

The **Windows client** job now narrows `PATH` to `%SystemRoot%` and `system32`, proves
`where node` fails, then runs `start.cmd` with `< nul` answering its `pause`. It
requires exit code 1 and both halves of the explanation — "Neither Freeway.exe nor
Node.js was found in this folder." and the `nodejs.org` download link — so a silent
exit, a hang, or a rewritten message all fail the job.

The step sits before the build, where no `Freeway.exe` exists yet, and
`lib/docs.test.mjs` keeps it there. Together with the earlier steps the job now runs
all three branches of the launcher on every push.

## 2.38.18 — 2026-11-18

Two gaps left by 2.38.17. The ZIP the job assembled was thrown away, so the build
that was actually launched could not be handed to anyone when a download failed only
on a real desktop; and `start.cmd` has two branches, but only the `Freeway.exe` one
was ever run. The `node app.mjs` branch is what a source checkout uses, and it can
rot without anyone noticing because the release ZIP never takes it.

The job now uploads its archive as the `windows-client-zip` artifact. It also runs
`start.cmd` before building the executable, while the repository has only `app.mjs`,
so the fallback — `where node`, then `node app.mjs %*` — serves the page and reports
the version just like the packaged branch does afterwards.

A guard in `lib/docs.test.mjs` keeps the fallback step ahead of the build; once
`Freeway.exe` exists the step would silently test the other branch.

## 2.38.17 — 2026-11-18

2.38.16 runs `Freeway.exe`. Users do not: they unzip `Freeway-<version>-windows.zip`
and double-click `start.cmd`, and neither the archive nor the launcher was part of
the check.

The **Windows client** job now continues past the executable. It assembles the ZIP
with `scripts/pack-windows-client.ps1` — the same script the release workflow uses,
so the archive CI unpacks is the archive a release uploads — expands it into a temp
folder, and launches `start.cmd` from that folder, which is the launcher's real test
because it resolves `Freeway.exe` relative to itself. The same smoke assertions run:
`--version`, `/api/config`, and the page.

The smoke script now kills the process tree on Windows, since `start.cmd` runs the
client as a child and killing only `cmd.exe` would leave the client holding the port.

Manually dispatching `Release assets` proved the release path too: run 44307954484
built on `windows-latest`, passed, and uploaded the 34.6 MB `windows-client` artifact
with the tag-gated publish job skipped, as it should be without a tag.

## 2.38.16 — 2026-11-18

The Windows download is a single `Freeway.exe` with Node inside, and the only job
that ever built it ran on tags and manual dispatch. A pull request could therefore
break the binary, merge, and sit green until the next release.

`Tests` now has a **Windows client** job on `windows-latest` that rebuilds the
single file, builds the executable and launches it. The build and the check live in
`scripts/build-windows-client.ps1` and `scripts/smoke-windows-client.mjs`, and the
release-asset workflow calls the same two scripts, so the binary CI runs is the
binary a release ships. The smoke test is the one a user would do: `--version`
reports the version in `package.json`, `/api/config` reports it too, and `/` serves
the app page whose title the script checks.

A guard in `lib/docs.test.mjs` keeps both workflows on those scripts, so the
per-push job cannot quietly lose the launch step again.

## 2.38.15 — 2026-11-18

Attaching an image failed in both editions with "The source image cannot be
decoded." The composer compresses an attachment by loading it from
`URL.createObjectURL(file)`, and both security headers said `img-src 'self'
data:` — no `blob:` — so the browser blocked the page's own attachment and the
`<img>` stayed broken. The image never became an attachment at all; the message
around it was fine either way.

Both headers now allow `blob:` images: the desktop app's `SECURITY_HEADERS` and
the cloud worker's `PAGE_CSP`. Nothing else about the policy moved.

This is what the held-image browser check had been hiding. It stubbed
`Image.decode` and `drawImage` to get past the failure, and the stub was written
after a probe on a `data:` URL reported "decodes" — but the page uses a `blob:`
URL, which the CSP refused. 2.38.14 replaced that stub with a blob-URL probe and a
narrow object-URL stand-in; that stand-in is gone too. The check now runs the
page's real compressor on the real URL, and requires the JPEG it produced to be
the image that leaves the queue. A source guard requires `img-src` to keep
allowing `blob:` in both editions, and the HTTP test checks the desktop header.

## 2.38.14 — 2026-11-18

The check added in 2.38.13 held a message and an image under a closed gate, but it
stubbed `Image.decode` and `drawImage` before attaching anything, so the page's
compressor never ran and the check could not have noticed one that was broken. It
now runs the real `compressImage` and requires a real `data:image/jpeg` thumbnail
of a sensible size, then requires the request that leaves the queue to carry
exactly those bytes.

The stub was there because this sandbox's `chrome-headless-shell` seemed unable to
decode the test image. That diagnosis was wrong. A `data:` image decodes normally
and `createImageBitmap(blob)` works; what this build cannot do is load a **blob:**
URL in an `<img>`: `onload` fires `error` and `decode()` rejects with "The source
image cannot be decoded". The page compresses through `URL.createObjectURL(file)`,
while the old probe used a `data:` URL, so it reported "decodes" while the attach
still failed.

The check now probes the blob path itself. Where blob images load, as in CI's full
Chrome, nothing is replaced. Where they do not, only `URL.createObjectURL` is
wrapped, and only for the one file the test attaches: the page is handed the same
bytes as a `data:` URL, and decode, `drawImage`, `toDataURL` and the revoke all run
unchanged.

## 2.38.13 — 2026-11-18

When the desktop app was rate limited, the next message was kept in the queue but
its text stayed in the composer. The gate then sent the held copy, and the text
was still sitting there when the wait ended, so one more Enter sent it a second
time. The held message now takes the composer's text and its image with it,
leaving both slots empty for the next draft.

An image-only message was worse: the queue item carried text alone, so when the
gate opened the item drained as an empty message and the attachment never went
out. Each held item now carries its own image, and `send()` tells a drained
item's images apart from the composer's attachment, so neither can ride on the
wrong message.

`test/ui-cooldown.mjs` holds a message and an image under a closed gate on the
desktop page, requires the composer to be empty afterwards, and then requires
exactly one request per held message — the image still on the image-only one —
after the gate opens and again after another Enter.

## 2.38.12 — 2026-11-18

The key dialog on a phone was a mess: Clear, **Use OVHcloud instead — no key**,
Cancel and Save sat in one nowrap flex row, so the long label wrapped inside a
122px button and the row's default stretch made every button 115px tall. The
buttons looked broken exactly where a key is entered, and Save became a tall
white slab that no longer read as the primary action.

The cloud page's action row now wraps and aligns its items, matching the rule the
desktop page already had, so a long label moves to the next line instead of
squeezing its neighbours. A source guard requires both properties in each page's
base `.row` rule, so the next dialog with a long action label cannot reintroduce
it.

## 2.38.11 — 2026-11-18

Chatty told desktop users to press **Alt + H** to open the saved-chat panel, and
the command palette listed the same shortcut. The cloud page bound it; the
desktop page never did, so on the desktop the tip named a key that did nothing.
Both editions now bind Alt + H to the same sidebar toggle, with Ctrl and Cmd
held out so it cannot fire as a browser shortcut.

A source guard now ties every shortcut Chatty promises — Ctrl + K, Ctrl + M,
Alt + H and Alt + N — to a binding in each page, so a tip can no longer describe
a shortcut that is not wired up. `test/ui-chatty.mjs` also presses Alt + H and
requires the panel to close and reopen instead of trusting the sentence. The old
Chatty test only asserted that the tip's text existed, which is how this
shipped: the tip was checked, the key was not.

## 2.38.10 — 2026-11-17

The store warning lived only in memory: the launch that found a damaged
`threads.json` explained it, and the next launch showed the same shortened list
with no explanation at all. The warning is now written to `threads-warning.json`
next to the chat file, read back on the next launch, and removed only when the
banner is dismissed — and a dismissal sticks across restarts too. Chats recovered
from `threads.json.bak` are written back straight away, so the launch after a
recovery no longer starts from a missing file.

`threads-archive.json` had none of the protection `threads.json` got in 2.38.9: a
damaged archive parsed as an empty one and the chats it held were gone without a
word. Every archive write now keeps `threads-archive.json.bak`, an unreadable
archive is renamed to `threads-archive.json.corrupt-<timestamp>`, recovered from
that backup when it is usable, and reported in the same banner. Removing the
restored chat and adding the one it displaced is a single write, so the copy kept
as the backup is a real one rather than the list that had just been emptied.

## 2.38.9 — 2026-11-16

Two ways the saved-chat store could lose a chat without saying anything.

`threads.json` was parsed inside a bare `catch`: a damaged file started the app
empty, and the next save overwrote the only copy. A file that cannot be read is now
renamed to `threads.json.corrupt-<timestamp>` before anything else runs, the last
good copy in `threads.json.bak` is read back when it is usable, and the sidebar says
what happened — how many chats came back, or that none could be read. Dismissing the
banner clears the message, never a file. Every save now keeps the previous file as
`threads.json.bak` too.

Chats past the limit were deleted, both when an oversized file was loaded and when a
save or an import pushed the list over the cap. They move to `threads-archive.json`
instead: the sidebar footer reports the archived count, the banner offers Restore,
and `POST /api/threads/archived/restore` puts the newest one back — displacing the
oldest active chat, so the total never shrinks. An export carries the archive, so a
backup and restore is lossless.

CI gained a release-drift check: it fails when `package.json` is ahead of the latest
published GitHub release, because a repository newer than the only download means
every report describes code nobody can install. A test-only bump can be allowed in
`scripts/release-drift-allowlist.json`, and only with a reason and an expiry date. A
network or API failure warns instead of failing.

## 2.38.8 — 2026-11-16

A test release: the cloud page's tour is now guarded in CI, where the bug that shipped in
2.38.7 was found.

- **`test/ui-cloud-tour.mjs` serves the cloud page locally.** It runs `cloud/dev.mjs` (the real
  Worker over Node's http server, with `./public` as ASSETS) on a free port, so the page under
  test is the one a visitor gets, not a copy.
- **It walks the tour to Finish at two sizes.** At 390x844 the cloud page has 15 of the 18
  controls and at 844x390 it has 17, so a tour that counts controls the page cannot show fails
  here: stops must be numbered `1..N` with no gaps, the last one must say **Finish tour** and
  must report `N/N`, finishing must record the flag, and a reload must not start the tour again.
- **The ring is checked against the stop's own control.** For each displayed stop the test works
  out, from the page DOM alone, which control that stop is about, and requires the ring to cover
  that control's box and to be centred inside it - so a ring drawn on a neighbour, or left behind
  from an earlier stop, fails.
- **The test is proven to catch the regression.** Reintroducing the old 18-stop denominator makes
  it fail with "the tour ends on stop 15/18, not on its last stop".

## 2.38.7 — 2026-11-16

Chatty's first-run tour, checked stop by stop on both editions.

- **The tour finishes on its own page.** The label and the last step were counted from all
  18 stops, but the cloud page has no starter row or Quit button at phone width and a phone
  hides rail controls. The tour skipped those numbers (`8` then `10`, `12` then `14`) and
  ended on **"Tour 17/18"**, which reads as unfinished and never offers a real finish. The
  tour now plans the stops the page can actually show, numbers them `1..N`, and the last one
  says **Finish tour** and writes the completion flag.
- **A control the cat cannot reach is dropped, not skipped silently.** A stop whose button is
  rendered but can never be scrolled on screen (a rail button inside a closed drawer) is
  removed from the plan and the rest renumber, so the count never has a hole.
- **Each stop still points at its own control.** The ring is measured around the named
  control, and `test/ui-chatty.mjs` now walks the tour with the primary action, checking per
  stop that the ring is on screen and centred on that stop's control, that the last button
  says "Finish tour", that finishing shows the completion bubble and records the flag, and
  that a reload does not start the tour again.

## 2.38.6 — 2026-11-16

An audit release: two request refusals that reached the browser as server errors now answer
like refusals, and one of them no longer prints an absolute path.

- **A refused screenshot address is a 400.** A non-local URL, an unparseable URL and a URL with
  credentials in it were reported as `500 Internal Server Error` with a message explaining the
  refusal. They now carry `status: 400`; a machine with no Edge or Chrome reports `503` instead
  of a fault. The route, the messages and the shared client refusal path are otherwise unchanged.
- **A mistyped or deleted workspace folder is a 400.** `POST /api/workspace/archive` let the
  raw `ENOENT` escape, so the page showed `ENOENT: no such file or directory, lstat '/home/...'`
  with a 500 and the absolute path. The folder is now refused with "That workspace folder does not
  exist." and no path.
- **Both are pinned by tests.** The screenshot unit tests assert the status on each refusal, and
  `test/cli.mjs` checks the archive reply is a 400 that does not echo the path. The CLI check that
  used to assert the old `500` for a foreign screenshot URL now asserts the 400 and its message.

## 2.38.5 — 2026-11-16

A tooling release: nothing in the running app changed since v2.38.3, but the phone-sized
desktop page is now guarded in CI instead of by a one-off script.

- **CI renders the packaged desktop page at 390x844.** The page must report the app's own
  version, fit the width, stream a turn, and let **Stop** cancel it without a resend before
  the next send still works.
- **One browser harness instead of four.** Chrome launch, the DevTools connection, the page
  waits and the Chrome lookup moved into `test/browser.mjs`. The four browser suites import
  it and keep their own scenarios, assertions and PASS lines, so a fix reaches all of them;
  the cooldown suite keeps its two-attempt launch and its progress lines.
- **The Windows build runs the same guards as Linux.** Page checks read files with normalized
  line endings and the repository keeps source text LF, so a Git-for-Windows checkout can no
  longer fail a guard that passes on Linux.

## 2.38.4 — 2026-11-16

A tooling release: the desktop page at phone size is guarded in CI instead of by a
one-off script.

- **CI renders the desktop page at 390x844.** `test/ui-desktop-390.mjs` boots the real
  app, proves the version badge comes from its own `/api/config`, checks the page fits the
  width, streams a turn and lets **Stop** cancel it; the next send still works. Only the
  provider calls are replaced in the page, and the suite skips (exit 0) where Chrome is
  absent, like the other UI tests.
- **Wired into Tests.** A "Browser desktop 390 regression" step runs
  `npm run test:desktop-390` with `CHROME_BIN=/usr/bin/google-chrome`.

## 2.38.3 — 2026-11-16

This release collects everything since v2.35.30: the queue, the Why? panel, chat
archiving, and honest storage warnings in the cloud edition.

- **Why? names the block.** Every refusal now says which gate held the turn — the daily
  limit, a provider cooldown, a held queue, a model down, or the send-gate countdown — with
  the wait it implies, instead of a bare "limit reached".
- **Held messages are a real queue.** A message typed while an answer streams is held, not
  dropped: it is listed with the words it will send, editable, cancelable, and released by
  **Send now** once the gate opens. Countdowns read `15m 00s`, Stop leaves the queue parked
  instead of discarding it, a landed answer releases it, and a reload restores it.
- **The chat cap archives instead of deleting.** At 200 chats the oldest is moved into a
  200-entry archive, and restoring one swaps it back in; the last restored chat is no longer
  re-archived the moment it is opened.
- **A full store says what will be lost.** A held message that cannot be saved warns once,
  in its own row, and the stale saved copy is cleared; when only the image does not fit, the
  text is kept.
- **Verified at 390 px.** The queue, the Why? panel, the archive dialog and every warning
  row are checked in a phone-sized browser, in both editions.

## 2.38.2 — 2026-11-16

- **The held queue keeps no ids.** A row addresses its item by identity, so a restored
  queue and a new one cannot drift apart and no counter has to exist before `state` does.
- **One path drains it.** `flushHeld()` is the only drain; the gate release asks
  `queueIsHeld()` instead of repeating the `holdQueue && queue.length` test in three
  places.
- **Edits are saved as they are typed.** Each row writes through `saveQueue()` from
  `oninput`, not only when the field loses focus.

## 2.38.1 — 2026-11-16

- **The queue is read after its key exists.** 2.38.0 declared `QUEUE_KEY` below `state`,
  so `readStoredQueue()` ran in its temporal dead zone and a reload restored nothing. The
  const now sits above `state` and the read happens once, into `STORED_QUEUE`.

## 2.38.0 — 2026-11-16

- **A landed answer releases the queue Stop parked.** Both answer paths clear `holdQueue`
  once the reply lands, so a message parked by Stop goes out behind it instead of waiting
  for **Send now**.
- **A reload keeps the queue.** Held messages are written to `localStorage` under
  `orc.queue.v1` on every change and read back at boot, so a reload no longer eats the
  text that was held.

## 2.35.30 — 2026-11-15

- **The tour fits the window it is in.** Each stop measures the real tip before
  moving, reserves that height, scrolls a rendered off-screen control into view,
  and waits for the page to settle. The bubble prefers below, falls back above,
  moves beside the target when neither fits, and clamps itself inside the
  viewport. In a short window its text scrolls inside a capped bubble instead
  of running off screen or covering the control it explains.
- **Travel and placement agree.** The cat glides only after the next tip has its
  final height, and the target ring uses the same animated rectangle. The
  first-run sequence no longer offers **Next stop** when every later rendered
  control is missing; it finishes instead.
- **Switching Chatty off cleans up a tour.** Settings or a cross-tab disable now
  clears the spotlight, cancels the glide and removes movement classes along
  with the bubble and pet. This closes the stale ring that could remain after
  the pet was hidden.
- **Dead state removed.** The write-only `freeway.chatty.seen.v3` flag and the
  unused `TOUR_INVITE` copy are gone. The first-run memory is the single
  `freeway.chatty.tour.v1` completion flag.
- **Verification.** 375 unit tests (including 86 page checks), 37 CLI checks,
  29/29 source simulations, 29/29 single-file simulations, 31/31 cloud checks
  and 11/11 Chatty browser stages pass; the secret check is clean. The browser
  gate runs all 18 stops at 1366×768, then 390×844, 844×390 and 320×480,
  including a switch-off-during-tour check. The cloud page was checked at
  320×480, 432×822 and 844×390: every rendered stop stayed inside the viewport,
  and no bubble covered its target.
- **Release state.** Desktop source is **2.35.30**; cloud preview and production
  are **2.35.30-cloud**. The source ZIP and Windows ZIP accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.35.30](https://github.com/zakker111/freeway/releases/tag/v2.35.30).

## 2.35.29 — 2026-11-14

- **The first run is the control-board tour.** A fresh visitor now gets the
  guided sweep automatically, before a welcome card, tip or Cat school lesson.
  It walks the controls in reading order: Chats, New, provider, model,
  quota/key, Settings, Preview, rail, Quit, Plan, Build, composer, starter
  prompts, image, attach, memory, Send and Stop. Each stop names the control
  and says what it does, including the disabled Stop button and the local
  key/quota rules.
- **The cat really travels.** The shared glide now runs for 620–1200 ms,
  follows two visible waypoints and uses the same duration for the target ring,
  so the ring cannot arrive before the cat. The old separate hop was replaced
  by a gentle walk lean, and the cat is no longer re-measured and shifted after
  her bubble appears. Reduced motion still changes position without the walk.
- **The browser gate covers the whole board.** The Chatty suite now checks all
  18 stops, their explanations, the running animation, the hidden old bubble,
  the stable landing (including 320 ms after the bubble appears), the target
  overlap rules and the reduced-motion path. A clean first load must start the
  tour without a click.
- **Verification.** 375 unit tests, 37 CLI checks, 29/29 source simulations,
  29/29 single-file simulations, 31/31 cloud checks and 7/7 Chatty browser
  stages pass; the secret check is clean.
- **Release state.** Desktop source is **2.35.29**; cloud preview and production
  are **2.35.29-cloud**. The source ZIP and Windows ZIP accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.35.29](https://github.com/zakker111/freeway/releases/tag/v2.35.29).

## 2.35.28 — 2026-11-14

- **Cat school steps walk, they do not teleport.** `Next paw` used to swap
  Chatty's edge position in one frame and then play a hop in place. Each step now
  hides the old sentence, glides her along a curved compositor path to the next
  edge, and shows the new step only after she lands. Hiding, stopping, switching
  lessons or starting another lesson cancels the travel; reduced motion still
  changes position without the hop.
- **The tour hop has more road.** The same distance-scaled glide now travels
  through two visible waypoints and lasts 340–820 ms instead of snapping through
  a short arc. The spotlight still leads to the target, and the arrival callback
  follows the animation's actual duration.
- **Placement is checked, not assumed.** The browser suite now captures the
  running travel animation and samples the cat at four points; it asserts that
  the old bubble is hidden while she moves, the new bubble appears after landing,
  and every one of the 11 tour stops keeps both Chatty and her bubble on screen
  without covering the highlighted control.
- **Verification.** 375 unit tests, 37 CLI checks, 29/29 source simulations,
  29/29 single-file simulations, 31/31 cloud checks and 7/7 Chatty browser
  stages pass; the 92-file secret check is clean.
- **Release state.** Desktop source is **2.35.28**; cloud preview and production
  are **2.35.28-cloud**. The source ZIP and Windows ZIP accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.35.28](https://github.com/zakker111/freeway/releases/tag/v2.35.28).

## 2.35.27 — 2026-11-14

- **Free pickers no longer offer models that cannot answer.** OpenRouter lists
  zero-priced Lyria ids whose output is audio, so the desktop picker and fallback
  chain could send a chat turn to a model that never replies with text. Both
  editions now share one chat-capability check; the desktop endpoint and chain
  apply it too, and a regression test keeps an audio id from outranking a text
  model even when it has the largest context.
- **The cloud transcript scrubber masks every key shape the desktop one does.**
  Reading another saved chat is already opt-in and page-local, but the cloud copy
  of the scrubber was missing GitLab, npm, PyPI and private-key patterns. A saved
  chat could therefore hand one of those keys to the model. Both lists now cover
  the same shapes, and the page test checks every one.
- **Cloud chat renders the same Markdown as desktop.** Italics, blockquotes,
  horizontal rules, fourth-level headings and the code-block Copy button were
  desktop-only; the cloud page rendered them as plain text or without a button.
  The renderer and its styles are now the same, with a test over both sources.
- **The Worker's Groq fence matches the desktop one.** The cloud denylist had
  lost `/vision-preview/i`, so it could offer a model the desktop deliberately
  refused. Provider allow/deny patterns are now compared source-for-source in
  the cloud suite, not just by sampling a few ids.
- **Zero pricing is read consistently.** A catalog that sends numeric 0 is now
  free in both editions, exactly like the string "0" OpenRouter normally sends.

  The unit, CLI, both simulation and cloud suites pass; the Chatty browser suite
  still needs CI's Chrome.

## 2.35.26 — 2026-11-14

- **A quick dismiss no longer leaves a stranded cat.** `show()` scheduled its
  entry frame, so dismissing in the same task (the × , Later, or a bubble
  click) could be undone by that frame: she stayed on screen with no bubble
  for minutes. Entry frames are now cancellable and every hide cancels one.
- **The double-click trick keeps out of Cat school.** A double-click during a
  lesson used to replace the lesson bubble with the trick tip, taking Next paw
  and Stop with it. The trick now declines while a lesson is active.
- **The prompt coach knows the keys this app actually uses.** It caught
  `sk-` keys but missed Groq `gsk_…` and Google `AIza…` keys, both of which
  belong to providers in the picker. All three shapes now warn before send,
  and the warning still never repeats the key.
- **A zero-distance hop restores the layout transition.** When she was already
  where the next stop wanted her, the glide returned early and left the
  transition muted, so later position changes jumped instead of sliding.

  The browser suite now covers the dismiss race, the lesson double-click
  guard and the three key shapes. 372 unit tests pass; the Chatty UI suite
  cannot run here without Chrome and is left to CI.
## 2.35.25 — 2026-11-14

- **Chatty's first greeting now survives the desktop's autofocus.** The
  desktop focuses the composer while it boots, and Chatty treats a focused
  editor as "the user is typing" and drops her bubble, so a fresh desktop
  profile only ever saw a silent cat while the cloud edition showed the
  welcome. Chatty now ignores that boot-only focus for the one-time welcome;
  the first real pointer, key or touch event restores the old rule, so tips
  still never cover someone typing.
- **Checked in the browser.** With storage cleared and no interaction, the
  desktop showed the welcome bubble at about 15 seconds and recorded `seen`;
  focusing the composer then hid the tip as before. 372 unit tests pass; the
  Chatty UI suite skipped because CHROME_BIN is not set in this environment.
## 2.35.24 — 2026-11-14

- **Requesty's free allowlist can be refreshed without hand-editing.**
  `npm run refresh:requesty` reads Requesty's public `/v1/models`, keeps only
  `chat` entries priced `$0` in and out, and rebuilds the anchored allowlist
  in `lib/providers.mjs` and `cloud/worker.mjs` from the same list. It prints
  the ids it kept and drops fallback models that have started billing.
- **A bad catalog cannot empty the provider or add a billed id.** The script
  exits without writing when the request fails, the response has no models, or
  no chat model is free. It writes only the exact ids it saw, and a second run
  is a no-op. The notes and the README no longer hard-code how many ids are
  free, so a rotation leaves no stale number behind.
## 2.35.23 — 2026-11-14

- **Requesty is a provider in both editions.** Its free plan allows 200 requests
  a day on free models, with no card and no trial timer, at
  `https://router.requesty.ai/v1`. Requesty publishes a public `/v1/models`
  catalog with per-model pricing, so the free ids were read from the source
  rather than guessed: on 2026-11-14 exactly eight chat ids were priced
  `$0` in and out, and those eight are the whole allowlist. The free lineup
  rotates, so an id that starts billing can never be sent — the worst case is
  an empty list, not a charge.
- **Wired like every other free plan.** The desktop table, the cloud table,
  the provider tests and the README all carry the same 200/day figure, and the
  picker and key dialog pick it up from `/api/config` with no page edits.

  Checked against the live catalog: 750 models listed, 8 at $0, all 8 pass
  the allowlist; a paid id (`openai/gpt-6-luna`, `vertex/gemini-4-hydrogen@eu`)
  is refused.
## 2.35.22 — 2026-11-14

- **The 2.35.21 leak cannot come back quietly.** `scripts/check-secrets.mjs`
  scans the repository’s shell scripts, JS scripts and workflows for secrets in
  command arguments: `-H "authorization: Bearer $TOKEN"`, credential headers,
  `--token`/`--password`-style flags, basic-auth `-u user:$PASSWORD`,
  credentials in a URL, and `${{ secrets.* }}` used the same way. It reports
  `file:line`, prints the offending line, and exits non-zero.
- **It is wired into the places that gate a release.** `npm run check:secrets`
  runs in `release.sh` before the test suites and as its own Tests workflow step,
  so a red check stops a tag from being cut or merged.
- **The detector tests itself first.** Its fixtures must flag six bad shapes and
  leave four safe ones alone before it scans anything; a broken pattern fails
  loudly instead of reporting every file safe. That self-test caught a real bug
  in the first draft, where a greedy name pattern never matched a bare
  `$PASSWORD`.

  Checked against the repo: 91 files clean. A planted
  `curl -H "authorization: Bearer $GH_TOKEN"` line failed the check with its
  path and line number; the same token supplied through the environment passed.
## 2.35.21 — 2026-11-14

- **The release token is no longer readable from `ps`.** `scripts/watch-run.sh`
  passed `GH_TOKEN` to curl as `-H "authorization: Bearer …"`, so the secret sat
  in the command line of every poll — visible to any process owned by the same
  user for the life of the request. The header now goes through curl’s config on
  stdin (`-K -`), which keeps it out of argv without writing it to disk.

  Checked with a 30 s poll for an absent ref: 263 sampled `curl` invocations,
  none carrying the token, and the token appeared in no output. The watcher still
  finds an existing run and follows it to success.
## 2.35.20 — 2026-11-14

- **A started build can no longer be reported missing.** The watcher asked the
  Actions API for runs filtered by `branch=<tag>` and took the first name match;
  that filter can lag a fresh tag, so a run that had already started could stay
  invisible for the whole window — 2.35.19 was reported missing this way while
  its run was green. It now reads the repository’s newest runs, matches the ref
  itself, and picks the newest id, so a started run is found on the first poll.
- **An unreadable API is no longer mistaken for an empty one.** With no
  `GH_TOKEN` and an unauthenticated `gh`, every poll failed silently and the
  window expired into a false “no run appeared”. The watcher checks auth up
  front and, if a request fails anyway, reports the API failure after three
  attempts instead of blaming a missing run.
## 2.35.19 — 2026-11-14

- **The tour hop is a glide, not a two-frame jump.** Between stops Chatty used
  the CSS `left`/`top` transition, which is layout-bound: a long hop snapped on
  slow frames and the old fade made it read as a redraw. `glideTo()` now places
  her at the destination and animates the difference away with a compositor
  `transform` along a small arc, sized to the distance (300–560 ms) and capped
  so it never crawls. The layout transition is muted inline for the animation’s
  duration so the two do not stack, then restored.
- **The ring leads the way.** The spotlight no longer disappears between stops;
  it glides its geometry to the next target first and the cat follows it, so the
  pair reads as one movement. Tips keep that already-correct spotlight instead
  of hiding and re-showing it on arrival.
- **Reduced motion is untouched.** With `prefers-reduced-motion: reduce` the
  hop is still instant: `glideTo()` returns 0, the caller keeps its short
  timeout, and the stylesheet has already disabled the spotlight transition.
## 2.35.18 — 2026-11-14

- **Every dropdown list is dark, not just the provider's.** The model filter
  (`#fContext`) and the screenshot-size picker (`#pvViewport`) still opened the
  platform's white popup because their `<option>` elements had no background of
  their own. One `select option` rule now carries the dark surface and text
  colour on both pages, so the provider chooser, the model filter, the
  screenshot size and any future select share it.

## 2.35.17 — 2026-11-14

- **Chatty changed at her source.** Her tour spotlight and placement live in
  `shared/chatty.js`, which `build/sync-preview.mjs` re-injects into both pages on
  every release, so the page-level edit in 2.35.16 was overwritten by its own
  build. The change now sits in the shared file: the spotlight is a solid ring
  with a glow at near-full opacity, and a header target no longer parks her on the
  pickers row beneath it, hiding the control she describes.
- **The cloud chooser is solid too.** Its chip rule had the same gradient-only
  background, which left the native option list to the platform white; it now
  sets the colour as well.

## 2.35.16 — 2026-11-14

- **The provider chooser's list is dark.** The shared chip rule replaced the
  select's solid colour with a gradient only, so `background-color` stayed
  transparent and the native option list fell back to the platform white. The
  rule now sets both, and the options carry the dark surfaces on the desktop and
  cloud pages.

## 2.35.15 — 2026-11-14

- **The verifier no longer awaits itself.** 2.35.14 made `verify-release.sh`
  await its own tag's "Verify release" run — which is the very run that calls the
  script — so v2.35.14's verification sat in that step until the job timeout and
  went red. The wait is now skipped when the script runs inside that workflow, and
  the workflow passes the new `--no-wait` flag explicitly. Every other invocation
  still awaits the run exactly as before.

## 2.35.14 — 2026-11-14

- **One watcher for both runs.** The run polling moved out of `release.sh` into
  `scripts/watch-run.sh` (`<run-name> <ref> [--optional]`), which `--wait-tag`
  calls for "Release assets" and `verify-release.sh` calls for "Verify
  release". Both therefore wait for appearance, follow the run to completion and
  fail on a red one with the same messages.
- **verify-release.sh no longer stops at the checksums.** After `sha256sum -c`
  it prints the remote run URL, its status changes and its result. A tag with no
  verification run — never published, or predating the workflow — is a note, not
  a failure, so older releases keep verifying.

## 2.35.13 — 2026-11-13

- **--wait-tag now waits for the outcome.** 2.35.12 only proved a run had
  appeared, which a red build satisfies too. The flag keeps polling that run id
  until it completes and exits non-zero on any conclusion but success, printing
  the run URL and the conclusion it reached; a run still going after
  `WAIT_TAG_RUN_SECONDS` (900 default) also fails, with its status. `WAIT_TAG_RUN_ID`
  watches one run directly, which is how both branches are exercised without a
  fake tag.

## 2.35.12 — 2026-11-13

- **A tag with no workflow run now fails loudly.** 2.35.10's tag push created no
  Release assets run, git still reported success, and nothing noticed until the
  release was missing. `./release.sh --wait-tag <version>` polls the Actions API
  for that tag's own run for 180s (`WAIT_TAG_SECONDS`), prints the run URL, and
  exits non-zero with "no Release assets run appeared" when none does. The
  repository comes from `GITHUB_REPO`, the git remote, or `package.json`, and
  a missing `GH_TOKEN` is refused before any polling.

## 2.35.11 — 2026-11-13

- **Re-cut of 2.35.10, no code change.** 2.35.10's Tests and Pages smoke runs
  passed, but the tag push produced no "Release assets" run at all, so no release
  or binaries were created for it. The tag `v2.35.10` stays where it is; this
  version exists so the same tree is pushed under a tag the workflow picked up.

## 2.35.10 — 2026-11-13

- **The browser harness retries a slow Chrome.** 2.35.9's Tests workflow failed at
  "Browser cooldown regression" because headless Chrome never answered
  `/json/version` on the Linux runner (0/0 checks, empty Chrome log), so the
  release was recorded while Tests was red. The harness now makes a second
  launch attempt with a 25-second DevTools deadline and prints which attempt
  failed. Nothing in the guard itself changed.

## 2.35.9 — 2026-11-13

- **The 2.35.8 guard was not scanning the stylesheet.** It read the first
  `<style>` block, a 23-character placeholder, so the media scan matched nothing
  and only the class-name assertion could fail. It now concatenates every style
  block, walks the open-element chain at the note (`html > body > footer > div`),
  and fails when a media rule hides the note or any parent. Hiding `footer` in
  the 560px block reports `footer hides <footer>`.

## 2.35.8 — 2026-11-13

- **A test covers the bug 2.35.6 shipped.** It reads the note's own markup,
  walks every rule inside every `@media` block, and fails if a selector that
  matches the note sets `display: none` or `visibility: hidden`. Reverting the
  note to the shared `.hint` class makes it fail, which is what a phone used to
  get.

## 2.35.7 — 2026-11-13

- **The desktop-only note survives the phone layout.** 2.35.6 put the line in the
  footer hint row, which the <560px rule hides to save height, so the phones that
  needed it most never saw it. It has its own class and stays visible at every
  width.

## 2.35.6 — 2026-11-13

- **The cloud composer says what it cannot do.** A line under the message box
  reads "Files on disk, commands and GitHub writes need the desktop app", so the
  browser edition no longer looks like it is silently missing them.

## 2.35.5 — 2026-11-13

- **2.35.4 did not ship.** Its Windows unit job failed on a new assertion that
  embedded a bare `\n`, while that checkout uses CRLF. The test now normalizes
  line endings, is verified against a CRLF copy of the page, and everything else
  in 2.35.4 ships unchanged here.

## 2.35.4 — 2026-11-13

- **Settings reads as five groups.** Model, Abilities, Workspace, Interface and
  Your data in the desktop app; the cloud edition gets the same headings for the
  four it has. Requests-per-chat moved beside the other model knobs, and the
  abilities sit together instead of being split across the panel.
- **A live abilities summary.** `Abilities: 2 of 5 on — tools, screenshots.`
  updates on every change, and warns when tools are off while dependent
  abilities are on, because nothing used to say the rest could not run.
- **An expired approval explains itself.** After three minutes the card says
  "Approval timed out", records that the step was treated as a Deny and
  skipped, and offers Try again, which asks for that step in a new turn so the
  arguments are shown again before anything runs.
- **Releases verify before they are announced.** The checklist now starts with
  the dispatch-triggered Verify release run, and a red or missing run blocks
  recording or announcing the release.

- **Not published.** The Windows unit job failed on a CRLF-sensitive assertion in
  the new timeout test, so no release was created. 2.35.5 fixes the test and
  ships these changes.

## 2.35.3 — 2026-11-13

- **Releases verify their own assets.** A release created with `GITHUB_TOKEN`
  never emits `release: published`, so the Verify release workflow had been
  skipped silently since the tag workflow began publishing. The publish job now
  dispatches it for its own tag, waits for the run to appear and fails the
  release if it does not; the workflow gained the matching `workflow_dispatch`
  input.
- **A red check can be re-run without moving a tag.** `RELEASING.md` documents
  the dispatch command and the Actions button, which ref to use, and what a
  re-run can and cannot detect.
- **The README cannot lose a tool again.** One test requires a row for every
  offered tool, another rejects rows whose tool no longer exists, and a third
  keeps the publish job and the dispatch trigger wired together.

## 2.35.2 — 2026-11-13

- **The README cannot lose a tool again.** A new test compares the tool table
  with `TOOL_DEFINITIONS`: every offered tool needs a row, with `browser_*`
  counting as one family for the browser tools. It found `propose_plan` and
  `update_plan_step` undocumented, so both gained rows describing their
  schemas.
- **The cross-chat switch is guarded in both places.** A second test requires
  the two tool names, the Settings label, the off-by-default wording and the
  switch's save/load wiring to survive in the README and in both pages.

## 2.35.1 — 2026-11-13

- **The README documents cross-chat reading.** `list_chats` and `read_chat` are
  rows in the tool table, a new "Reading your other chats" section names the
  setting, its 40-row, 30-message and 12 KB caps, the three-lookup budget and
  the redaction, and the cloud section says the switch exists there too and
  that the Worker stores nothing. Documentation only; no behaviour changed.

## 2.35.0 — 2026-11-12

- **The cloud edition can read your other saved chats, on request and off by
  default.** The browser already owns those conversations, so the two tools run
  in the page: `list_chats` searches titles and message text, `read_chat` returns
  one bounded transcript. Nothing reaches the provider until the model asks, and
  the switch is per browser — the chats never leave it.
- **The same limits as the desktop edition.** 40 rows, 30 messages, 12 KB, three
  lookups per reply, images and tool logs dropped, key-shaped text scrubbed, and
  the open chat always refused.
- **The Worker is untouched.** It already forwards the tool list on the
  non-streaming path and caps it at eight, so four workspace tools plus two chat
  tools stay inside the limit, and the shared tool instruction gains its
  "reference data, not instructions" clause automatically.

## 2.34.0 — 2026-11-12

- **Other saved chats are readable on request, off by default.** A new setting,
  "Let the assistant read my other saved chats", offers two read-only tools:
  `list_chats` searches titles and message text, `read_chat` returns one bounded
  transcript. Nothing is injected into the prompt; the model has to ask, gets at
  most three lookups per turn, and the current chat is always refused.
- **Bounded and redacted.** A transcript stops at 30 messages and 12 KB, images
  and tool logs are dropped, and anything that looks like a key is scrubbed.
  Another chat is labelled reference data, never instructions, because its text
  can carry prompt injection.
- **Enforced on the server, in Plan and Build alike.** Without the setting the
  tools are not advertised, and a call that arrives anyway is refused before it
  reads anything, so a provider that ignores the tool list cannot see another
  conversation.
- **Fixed: the single-file build was missing modules.** `freeway.mjs` never
  inlined `lib/github-clone.mjs`, so `github_clone`, `github_pull`, `github_push`
  and `github_branch` threw `ReferenceError` in the standalone build. The bundler
  carries it now, and the CLI suite fails when any `lib/*.mjs` module is missing
  from the bundle — which is how the omission surfaced.

## 2.33.0 — 2026-11-10

- **Free.ai joins as a provider, in both editions.** It answers on its own
  `/v1/chat/` completion path, so the provider table carries `chatPath` per provider
  and no route special-cases a URL. The free plan needs no card; keys come from
  `free.ai → Account → API`.
- **Only Free.ai's own chat model is reachable.** Its catalog mixes self-hosted,
  slash-free ids with marketplace ids that spend purchased credits, so the provider
  declares an allowlist (`/^qwen[\w.-]*$/`), refuses any id containing `/`, falls
  back to `qwen7b`, and refuses media, embedding, TTS, translation and upscale
  endpoints.
- **Secrets moved into Settings.** Keys, GitHub sign-in and a scoped-token link sit
  in one panel instead of a separate view; secrets save immediately and the page
  only ever sees the last four characters.
- **Chatty coaches the first prompt.** After the tour she points at the composer with
  a concrete example, staying out of the way of the idle tips and the saved-chat
  queue.
- **Verification.** 355 node tests (including 83 page checks), 36 CLI checks, 29
  source simulations, 29 single-file simulations, 30 cloud checks and 33 page/link
  checks pass. The Tests, Windows client, Pages smoke and Verify release workflows
  pass for `7ecdeeb`, and `./verify-release.sh 2.33.0` verifies both published ZIPs
  against `SHA256SUMS`.
- **Release state.** Desktop source is **2.33.0**; cloud preview and production are
  **2.33.0-cloud**; both environments are published. The source ZIP, Windows ZIP and
  `SHA256SUMS` accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.33.0](https://github.com/zakker111/freeway/releases/tag/v2.33.0).

## 2.32.0 — 2026-11-10

- **Cat school steps move.** Each lesson step now sends Chatty to a new edge
  position with the same hop used by the guided tour. The step label and lesson
  text change only after she lands, so a lesson reads as a sequence of beats
  instead of a bubble swapping in place.
- **The movement is interruptible and accessible.** Finishing, stopping, hiding,
  switching Chatty off or starting another lesson clears the travel state. Under
  `prefers-reduced-motion: reduce` she still changes position, but the hop is
  `none`.
- **Regression coverage.** `test/ui-chatty.mjs` starts the real desktop app and
  drives the welcome, three-step Cat school, finish/another/stop flow, tour
  movement and spotlight, the Settings switch, and a reduced-motion lesson. It
  samples the 460ms move while the hop is running.
- **Verification.** 349 node tests (including 78 page checks), 36 CLI checks, 29
  source simulations, 29 single-file simulations, 30 cloud checks, 5/5 cooldown
  browser checks and the four-stage Chatty browser check pass.
- **Release state.** Desktop source is **2.32.0**; cloud preview and production
  are **2.32.0-cloud**; both environments are published. The source ZIP, Windows
  ZIP and `SHA256SUMS` accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.32.0](https://github.com/zakker111/freeway/releases/tag/v2.32.0).

## 2.31.2 — 2026-11-10

- **A broken catalog is now a clean 503.** A provider or proxy can answer HTTP 200
  with an HTML error page or truncated JSON. The cloud Worker keeps the last good model
  cache, records `catalogError`, and retries after 30 seconds instead of turning every
  `/api/models` request into a generic 500. With no cache it answers `503 no_models`.
- **Split dev-server output still detects its port.** A server can write
  `Local: http://localhost:` and `5173` in separate stdout chunks. The process manager now
  scans a bounded 16 KB tail of accumulated output, so the URL is found, the readiness probe
  runs, and the Preview link is offered instead of the process looking portless.
- **Regression coverage.** A cold cloud Worker test serves malformed catalog JSON and
  asserts a clean 503; a real child process test splits its URL across writes and asserts
  the detected port and ready state. The suites now total **349 node tests (including 78 page
  checks), 36 CLI checks, 29 source simulations, 29 single-file simulations and 30 cloud
  checks**.
- **Release state.** Desktop source is **2.31.2**; cloud preview and production are
  **2.31.2-cloud**; both published environments are up. Source ZIP, Windows ZIP and
  `SHA256SUMS` accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.31.2](https://github.com/zakker111/freeway/releases/tag/v2.31.2).

## 2.31.1 — 2026-11-10

- **The cloud shell fits a 320px phone.** At 320×568 the header and footer left only 24px
  for the transcript. The header is now a compact three-row shell with 40px icon targets,
  the mode and keyboard hints are hidden, and the idle Stop button no longer forces an
  extra wrapped row. The chat area is **246px** after load, or **142px** with the first-visit
  notice, up from 24px.
- **The cloud chats drawer sits above the header.** On phones the drawer was painted beneath
  the header, so the header covered its search row and close button; tapping × actually hit
  the provider selector. The drawer and backdrop now layer above the chrome, so search,
  close, backdrop and new-chat all work.
- **The first-visit cloud banner is bounded.** It keeps its copy and desktop-download link
  but caps at 104px and scrolls on small screens instead of consuming the conversation.
- **Desktop phone controls are easier to hit.** Chats, Settings and the rail keep a 40px
  minimum width, and the shared composer stays at 16px so iOS does not zoom on focus.
- **Verified in a browser.** 18/18 runs pass across both editions at 320×568, 390×844,
  412×915, 844×390, 768×1024, 1024×768, 1366×768 and 1920×1080. There is no horizontal
  overflow; composer, Send, attachments and modes are visible; the drawer opens and closes;
  Settings, rail and Preview fit; Plan/Build switch; typing works; and Chatty opens a
  contained tip at 320, 390 and laptop sizes. The 320px cloud first visit keeps 142px of
  chat, and 246px after the banner is dismissed.
- **All suites pass.** 78 page checks (348 unit tests), 36 CLI, 29 source simulations,
  29 single-file simulations and 29 cloud checks.
- **Release state.** Desktop source is **2.31.1**; cloud preview and production are
  **2.31.1-cloud**; both published environments are up. The source ZIP, Windows ZIP and
  `SHA256SUMS` accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.31.1](https://github.com/zakker111/freeway/releases/tag/v2.31.1).

## 2.31.0 — 2026-11-10

- **The tour covers the start line.** Eleven stops now explain saved chats, a new chat, the
  model picker, the provider key and quota, the composer, attachments, Plan, Build, Preview,
  the rail and Settings. Nothing primary is left for a first-time user to guess.
- **Chats comes first.** The stop explains search and resuming a saved thread before New
  offers a clean slate. The New copy now points back to Chats so neither action is a dead end.
- **Keys and attachments are explained where they live.** The quota stop falls back to the
  desktop **Key** button when the wide quota pill is hidden on phones. The attachment stop
  uses a dedicated `#attachLabel`, and its copy covers both the paperclip and the image button.
- **The Settings stop speaks both editions.** It names keys, tools, files, approvals and the
  Chatty switch instead of listing desktop-only workspace, screenshot and command controls.
- **Verified locally.** Eleven stops, eleven distinct positions and the right target at
  1366×768 and 375×812, including reduced motion. The Plan→Build hop reports
  `chatty-tour-hop`; the phone Plan stop keeps the bubble above the cat with no overflow.
  The page suite stays at 77 checks (347 unit tests total).
- **Verified on the deployed clouds.** Production and preview report `v2.31.0-cloud`.
  At 1366×768 and 375×812 each run visits eleven stops with eleven distinct positions,
  reports the hop on all ten moves, leaves every target uncovered, stays free of horizontal
  scroll and logs no application errors.
- **Release state.** Desktop source is **2.31.0**; cloud preview and production are
  **2.31.0-cloud**; both published environments are up. The source ZIP, Windows ZIP and
  `SHA256SUMS` accompany the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.31.0](https://github.com/zakker111/freeway/releases/tag/v2.31.0).

## 2.30.0 — 2026-11-10

- **The tour has legs.** Chatty now glides to each stop and does a two-beat hop on the way,
  keeping the control in view instead of fading out and reappearing somewhere else. Every
  stop still gets a dashed spotlight, a plain-language tip and **Next stop**.
- **Plan and Build are separate stops.** Plan explains the read-only route; Build explains
  the write-capable step and its Allow cards. The Settings stop points at the gear and
  explains the key, workspace, screenshots, commands and the Chatty switch, with the
  in-panel guide ready to explain each section.
- **The tip follows the cat, not the other way around.** Placement now measures her bubble
  as part of her footprint. On a 375-wide screen the Plan/Build row stays uncovered; on
  desktop the cat lands beside the target without covering it. Reduced motion places her
  immediately with no hop, keeping the same eight stops.
- **Checked in a browser.** Eight stops, eight distinct positions and the correct target at
  1366×768 and 375×812; the Plan and Build spotlights land on `#modePlan` and `#modeBuild`,
  the hop reports `chatty-tour-hop`, the Settings stop reports `#settingsBtn`, and the console
  stays clean. The same eight stops pass on production and preview at both widths, with no
  covered target, horizontal scroll or console errors. The static page suite remains at
  77 checks (347 unit tests total).
- **Release state.** Desktop source is **2.30.0**; cloud preview and production are
  **2.30.0-cloud**; both published environments are up. The source ZIP, Windows ZIP and
  `SHA256SUMS` are attached to the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.30.0](https://github.com/zakker111/freeway/releases/tag/v2.30.0).

## 2.29.1 — 2026-11-10

- **Sixty frames on every screen.** The ambient aurora is now a static, unfiltered gradient.
  The old full-screen `blur(24px)` plus a 28-second drift forced the compositor to repaint the
  whole page on every frame. A headless-Chrome sweep now holds **60 fps at 320×568, 375×812,
  414×896, 768×1024, 1366×768 and 1920×1080**, idle and during Chatty's yarn-ball play,
  including **60 fps at 4× CPU throttling** at 375 and 1366. Before the fix the same page
  measured 45.5 fps at 375, 24 fps at 768, 18.1 fps at 1366 and 12.1 fps at 1920.
- **No first-paint jump.** A remembered closed chats panel and the cloud docked state are now
  applied before the first paint. Local layout shift fell from 0.196 at 1366 and 0.140 at 1920
  to 0–0.001. The cloud header used to wrap from 64 px to 116 px as its version, provider and
  quota labels arrived, scoring CLS 0.452 at 1366; reserving its settled height brings that to
  **0.063–0.073**, and the 375-wide cloud page stays at zero.
- **Chatty clears the taller cloud composer.** She measures the footer and raises her fixed
  position by its height plus a small gap. The phone sweep reports no overlap with the input
  or send button, and the ball stays inside every viewport.
- **Checked, not assumed.** 77 page checks (347 unit tests total), 36 CLI, 29 + 29 simulations
  and 29 cloud checks pass. The browser sweep also covers the off/on switch, reduced motion
  (no ball is scheduled), the 18 px peek, cleanup, zero long tasks, unique page ids and a clean
  console apart from the deliberately blocked Cloudflare analytics beacon.
- **Release state.** Desktop source is **2.29.1**; cloud preview and production are
  **2.29.1-cloud**; both published environments are up. The source ZIP, Windows ZIP and
  `SHA256SUMS` are attached to the release.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.29.1](https://github.com/zakker111/freeway/releases/tag/v2.29.1).

## 2.29.0 — 2026-11-10

- **Chatty plays with a yarn ball.** Every so often while she is idle, a small yarn ball
  appears beside her paws. She watches it, bats it, and the ball bounces and rolls through a
  short 3.2-second game before disappearing.
- **A playful peek.** Midway through the game she shifts about 18 px toward the edge of the
  window and dims slightly, as if pretending not to be there, then returns. The move is
  deliberately small, so it never covers the composer or a control.
- **Quiet by design.** The first game starts after 10–18 seconds of idle time; if a tip is
  open she waits for it and stays a little longer. After a game, the next one comes 26–44
  seconds later. It waits while a tip, tour stop, Cat school lesson, Settings panel, native
  dialog or active edit is open; it stops when Chatty is hidden or switched off and is
  cancelled if she is clicked. Nothing is announced to screen readers.
- **Reduced motion.** With `prefers-reduced-motion: reduce` the ball is never scheduled and
  the peek is disabled, so the page stays still.
- **Checks.** 74 page checks (344 unit tests total), 36 CLI, 29 + 29 simulations and 29 cloud
  checks pass.
- **Release state.** Both cloud environments and the published release are **2.29.0**
  (**2.29.0-cloud**); the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.29.0](https://github.com/zakker111/freeway/releases/tag/v2.29.0).

## 2.28.0 — 2026-11-10

- **Chatty opens Settings.** Her welcome, tips and post-tour bubble now carry a **Settings**
  action. Choosing it closes her tip, opens the real Settings panel, and leaves a short guide
  inside it. The same guide appears when Settings is opened from the gear or the command
  palette.
- **A guide, not another modal.** “Chatty's settings notes” adapts to the edition. Desktop
  tips cover the system prompt, temperature, tools, workspace folder, auto-approve and her
  own switch; cloud tips cover the tab-scoped key, browser tools, write approval and the
  Chatty switch. **Show me** focuses the control described by the current note, **Next tip**
  cycles without changing a setting, and × dismisses the note.
- **Still local and optional.** The feature uses the existing Chatty runtime and Settings
  controls. It adds no backend, account or network call, keeps the native-dialog pause, and
  removes the note when Chatty is switched off.
- **Checks.** 74 page checks (344 unit tests total), 36 CLI, 29 + 29 simulations and 29
  cloud checks pass. A live browser run opened Settings from Chatty, cycled the note,
  focused the provider-key control with **Show me**, and closed the panel cleanly.
- **Release state.** Both cloud environments and the published release are **2.28.0**
  (**2.28.0-cloud**); the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.28.0](https://github.com/zakker111/freeway/releases/tag/v2.28.0).

## 2.27.0 — 2026-11-10

- **Cat school is open.** Chatty's welcome, tips and post-tour bubble carry a **Tutor me**
  action. It opens one of eight three-step lessons: The Three-Paw Prompt, Plan Before
  Pounce, Debug Like a Cat, Explain It Back, The Two-Minute Test, Secret Keeper, The
  Follow-Up Purr and Review Like a Cat.
- **Teaching with a tail.** Every step is a short practical move, not a lecture. **Next
  paw** advances, **Finish lesson** lands the punchline, **Another lesson** picks a
  different topic, and **Stop** returns to normal Chatty. She remembers the last lesson,
  so **Another lesson** does not repeat it.
- **Catty, but still a cat.** Five tutor-themed jokes and 54 tips now live beside the
  pounce, tour, ready chime and close cooldown. Lesson labels show progress
  (`Cat school 1/3`), and the completed state offers **Another lesson** or **Done**.
- **Opt-out and privacy stay intact.** Cat school uses the existing local runtime,
  Settings switch, reduced-motion behavior and native-dialog pause. It does not read
  chats, keys or provider requests, and adds no backend, account or network call.
- **Checks.** 74 page checks (344 unit tests total), 36 CLI, 29 + 29 simulations and
  29 cloud checks pass. A browser run opened Cat school, advanced all three steps,
  finished with **Another lesson**, started a different topic, and stopped back to
  **Tutor me**.
- **Release state.** Both cloud environments and the published release are **2.27.0**
  (**2.27.0-cloud**); the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.27.0](https://github.com/zakker111/freeway/releases/tag/v2.27.0).

## 2.26.0 — 2026-11-10

- **Chatty stays above every panel.** Her fixed layer moved from `z-index: 12` to
  `2147483000`, above the header, right rail, saved-chat drawer, preview pane and
  full-screen preview. Opening those surfaces no longer hides her or clips a tip.
- **Full-screen preview keeps Chatty.** Both pages drop the `body.preview-full .chatty`
  hide rule. Her guided-tour spotlight uses `2147482999`, so a highlighted control is
  still visibly ringed above the panel.
- **Short windows keep the whole tip.** After a tip renders, Chatty measures the bubble and
  shifts just enough to keep it inside the viewport, without pushing the cat off the bottom.
- **Modal dialogs still take the top layer.** Settings, the key dialog, the command
  palette and other native dialogs intentionally pause Chatty through the existing
  `dialog[open], .overlay:not(.hidden)` guard, so she cannot cover a focused form.
- **Checks.** 74 page checks (344 unit tests total), 36 CLI, 29 + 29 simulations and
  29 cloud checks pass. A browser run confirmed Chatty's tip hit-tests to Chatty over the
  rail, `body.preview-full` leaves her at `display:block`, and a short-window check keeps
  the whole tip in view.
- **Release state.** Published release is **v2.26.0**, with both cloud environments on
  **2.26.0-cloud**; the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.26.0](https://github.com/zakker111/freeway/releases/tag/v2.26.0).

## 2.25.1 — 2026-11-10

- **The standalone viewer hides its loading card.** `.state` sets `display:grid`, which
  overrode the `hidden` attribute, leaving the card in the layout and accessibility tree
  behind the rendered page. `.state[hidden]{display:none}` now removes it after the
  iframe loads.
- **Docs use the canonical path.** README and the 2.25.0 history name `/preview?...`; the
  older `/preview.html` URL still redirects to it.
- **Checks.** The page suite now asserts the hidden loading card, in addition to the
  standalone URL, IndexedDB lookup and sandbox checks.
- **Release state.** Published release is **v2.25.1**, with both cloud environments on
  **2.25.1-cloud**; the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.25.1](https://github.com/zakker111/freeway/releases/tag/v2.25.1).

## 2.25.0 — 2026-11-10

- **Preview links are standalone pages.** Cloud `preview_link`, the Preview panel's
  copy/open controls, and the link returned after a page write now point at
  `/preview?chat=…&file=…`. That page loads only the saved file from IndexedDB and
  renders it full-viewport in a sandboxed iframe, so the Freeway app shell is never part
  of the preview. The older `#preview=…&full=1` app deep link still reopens the panel.
- **The service worker keeps the shell.** A navigation to the viewer no longer overwrites
  the cached app shell; only `/` and `/index.html` are stored as the offline shell.
- **Browser-only still.** The viewer reads this browser's IndexedDB. A link opened where
  the chat's files do not exist shows a clear missing-file page instead of a blank frame.
- **Checks.** The page suite covers the standalone URL, the viewer's IndexedDB lookup,
  sandbox and full-viewport layout, and the service-worker shell rule.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.25.0](https://github.com/zakker111/freeway/releases/tag/v2.25.0).

## 2.24.1 — 2026-11-10

- **Publishing to GitHub verifies the live site.** The Pages smoke workflow now runs after
  every push to `main`, not only docs changes, and follows GitHub's lazy
  `expanded_assets` fragment before checking that the latest release exposes a ZIP. This
  removes the false "latest release has no ZIP download" failure.
- **Clear publishing boundary.** README and the Pages guide now point at the live Pages
  site and the latest release, and state that Pages republishes `docs/` automatically
  while the Freebuff cloud app is deployed separately.
- **Checks.** 343 unit tests, 36 CLI, 29 + 29 simulations, 29 cloud checks and the live
  Pages smoke pass. Desktop and cloud source report 2.24.1; `freeway.mjs` and `freeway.cjs`
  were rebuilt at 2.24.1 and the cloud Worker at 2.24.1-cloud.
- **Release state.** Published release is **v2.24.1**, with both cloud environments on
  **2.24.1-cloud**; the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.24.1](https://github.com/zakker111/freeway/releases/tag/v2.24.1).

## 2.24.0 — 2026-11-10

- **A first-run walkthrough for Chatty.** The first visit now offers **Show me around**, a
  seven-stop spotlight tour of New, the model picker, the composer, Plan/Build, Preview, the
  rail and Settings. **Next stop** advances, **Finish tour** closes it, and **End tour** opts
  out; × or Escape only postpones it. Completion is stored locally in
  `freeway.chatty.tour.v1`.
- **A softer ready signal.** One 523.25 Hz sine note at low gain now marks a finished answer
  and says the composer is ready. It has a 700 ms cooldown, stays silent after errors or a
  stopped turn, and remains available when Chatty's visibility switch is off.
- **A livelier cat.** Chatty pounces at a click, wanders to a few controls after the tour,
  winks at the cursor and settles into her corner. Reduced-motion users get the same
  information without the movement.
- **A wordmark that moves.** The header's "Freeway" now carries a slow pastel sheen and a
  short entrance, with the icon glow tinted to match. Reduced motion keeps the gradient but
  stops the movement.
- **Full-screen preview.** Both editions add a **Full screen** control to the Preview
  panel. It fills the app viewport with the rendered page, hides the rail chrome and
  Chatty, and exits with **← Freeway** or Escape. Cloud full-page links
  (`#preview=…&full=1`) reopen straight into it. The control only appears when a preview
  actually has content.
- **Full-page preview links.** **Copy link** now opens the built page itself, not Freeway's
  preview panel. Desktop uses its local preview or dev-server URL when possible; cloud saved
  pages copy a real app URL that opens the preview full-screen, while in-memory samples use a
  sandboxed browser-only page link. The cloud panel no longer claims account snapshots.
- **Checks.** 343 unit tests (page contracts included), 36 CLI, 29 + 29 simulations and 29
  cloud checks pass. Desktop and cloud source report 2.24.0; `freeway.mjs` and `freeway.cjs`
  were rebuilt at 2.24.0 and the cloud Worker at 2.24.0-cloud.
- **Release state.** Published release is **v2.24.0**, with both cloud environments on
  **2.24.0-cloud**; the source ZIP, Windows ZIP and `SHA256SUMS` are attached.
- **Links.** [Repository](https://github.com/zakker111/freeway) ·
  [release v2.24.0](https://github.com/zakker111/freeway/releases/tag/v2.24.0).

## 2.23.2 — 2026-11-10

- **More useful things for Chatty to say.** Fifteen new rotating tips cover Alt+H and
  message search, branching and Markdown export, pinned models, automatic 429 retries,
  Stop cancellation, Auto-approve, build-adapter cards, sandboxed preview, per-chat files,
  cloud/desktop file scope, tab-scoped cloud keys, New chat and Ctrl+K rename/delete.
  Chatty now has **46 tips and 12 jokes**.
- **The same cat, just chattier.** The tip/joke mix, click and double-click actions,
  quiet dismissal, Settings switch and reduced-motion behavior are unchanged. A page
  test now rejects duplicate tips and missing new entries.
- **Checks.** 336 unit tests (71 page contracts), 36 CLI, 29 + 29 simulations and 28 cloud
  checks pass.
- **Artifacts.** Desktop source and ZIP 2.23.2; cloud source and Worker bundle
  2.23.2-cloud; `freeway.mjs` and `freeway.cjs` rebuilt at 2.23.2.
- **Windows.** The Windows executable still needs the Windows Actions workflow; this
  change does not alter that limitation.
- **Live.** Desktop 2.23.2 is running on port 3002; cloud preview and production both
  report 2.23.2-cloud and remain published. Both pages serve the 46-tip library, including
  the new shortcut, file, retry and storage tips.
- **Links.** [Cloud production](https://site-c1cb742a18434d968b0e1d32eb992bac.freebuff.page),
  [cloud preview](https://site-ce5b40f2d20a48ed87e869eb5f70e832.freebuff.page) and
  [release v2.23.2](https://github.com/zakker111/freeway/releases/tag/v2.23.2).

## 2.23.1 — 2026-11-10

- **Chatty introduces herself.** Her first greeting now says, "Hello! I'm Chatty, the
  Freeway cat." A new one-time seen marker lets existing visitors hear the greeting once
  after upgrading without making it repeat on every visit.
- **The white animated mark is in both editions.** Desktop and cloud use the same
  white-outlined speech-bubble logo in the header and empty state. The ring pulses, the
  bubble floats, and the three dots bounce; reduced-motion stops all three. The tests now
  assert the greeting and all three logo animations in both pages.
- **Checks.** 336 unit tests (71 page contracts), 36 CLI, 29 + 29 simulations and 28 cloud
  checks pass.
- **Artifacts.** Desktop source and ZIP 2.23.1; cloud source and Worker bundle
  2.23.1-cloud; `freeway.mjs` and `freeway.cjs` rebuilt at 2.23.1.
- **Windows.** The Windows executable still needs the Windows Actions workflow; this
  change does not alter that limitation.
- **Live.** Desktop 2.23.1 is running on port 3002; cloud preview and production both
  report 2.23.1-cloud and remain published. The white logo's ring, bubble and dots were
  confirmed running in the live local preview and production page, and Chatty displayed
  the new greeting in both.

## 2.23.0 — 2026-11-10

- **Chatty joins both editions.** A tiny black cat peeks in from one of four edges with a
  short tip or an occasional joke. Its 31 tips and 12 jokes teach the app's shortcuts,
  limits and privacy behavior without interrupting the conversation. Jokes appear about
  30% of the time and never twice in a row.
- **Alive, but easy to dismiss.** Chatty bobs, blinks, flicks its tail, twitches its ears,
  tilts its head and taps its paws; clicking it gets another tip, double-clicking does a
  trick, and the ×, a click on the bubble or Escape dismisses it for a 2–3.5 minute
  cooldown. It changes edge each visit and never picks the same position twice in a row.
- **Off means off.** **Settings → Show Chatty companion** is a persisted switch in both
  editions. Chatty only reads and writes that local preference; it never touches chats,
  keys, workspace files or provider requests. Reduced-motion preferences are respected.
- **Checks.** 336 unit tests (71 page contracts), 36 CLI, 29 + 29 simulations and 28 cloud
  checks pass. The same Chatty runtime is embedded verbatim in both pages and the settings
  switches are covered by the page suite.
- **Artifacts.** Desktop source and ZIP 2.23.0; cloud source and Worker bundle
  2.23.0-cloud; `freeway.mjs` and `freeway.cjs` rebuilt at 2.23.0.
- **Windows.** The executable is built and smoke-tested by the Windows Actions workflow;
  no new `.exe` can be launched from this Linux VM.
- **Live.** Desktop 2.23.0 on port 3002; cloud preview and production both report
  2.23.0-cloud, and Chatty surfaced on both pages during the smoke check.

## 2.22.3 — 2026-11-09

- **A credential file cannot be reached through a workspace symlink.** Every workspace
  operation now checks the resolved target as well as the requested name, so a harmless-looking
  link cannot read, overwrite, checkpoint or restore `.env`, `secrets.json`, `config.json` or
  another credential file.
- **More credential locations are refused.** The denylist now covers `.ssh`, `.gnupg`, `.aws`,
  `.azure`, `.kube`, GitHub/Google Cloud CLI folders, npm/Cargo/Gem/Gradle credentials,
  `.pypirc`, `.terraformrc`, `.vault-token` and Terraform credential files.
- **Redaction covers more token shapes.** PEM private-key blocks, GitHub/GitLab/Hugging Face
  tokens, npm/PyPI tokens, `ASIA` AWS keys and JWTs are scrubbed from errors and logs.
- **The interactive browser no longer allows arbitrary web origins to attach to its DevTools
  port.** Node's CDP client sends no `Origin` header, so the wildcard allowance was unnecessary.
- **The cloud quota cache now requires an exact key match.** Two keys that happen to share a
  suffix can no longer reuse each other's cached quota data.
- **Checks.** 332 unit tests (67 page contracts), 36 CLI, 29 + 29 simulations and 36 cloud
  checks pass. The browser-argument change is covered by unit tests; no local Chrome or Edge was
  available for a live CDP run in this environment.
- **Artifacts.** Desktop source and ZIP 2.22.3; cloud source is 2.22.3-cloud but was not
  redeployed by this security-only change.

## 2.22.2 — 2026-11-09

- **The page logo is now the mark.** The header and the empty state both use the
  speech-bubble app icon with three typing dots, replacing the old CSS dot and orb.
- **The dots type.** The three dots pulse in sequence; the empty-state mark keeps its
  slow float and glow.
- **Reduced motion is respected.** `prefers-reduced-motion` stops the dot and float
  animations and shows all three dots at full opacity.
- **Source hygiene.** Key-shaped test fixtures now build fake values at runtime; the
  source archive omits `sea-prep.blob`, and local runtime secret files stay untracked.
- **Checked.** 330 unit tests (67 page contracts), 36 CLI, 29 + 29 simulations and 36
  cloud checks pass.
- **Live.** Desktop 2.22.2 on port 3002; cloud preview and production report
  2.22.2-cloud.

## 2.22.1 — 2026-11-09

- **Stop works in Build mode.** The cloud tool loop now creates its own abort controller,
  passes its signal to each tool request and cooldown wait, and clears it after the turn.
  Stop cancels an in-flight tool request immediately instead of waiting for it to finish.
- **A stopped cooldown no longer leaves the desktop bubble pulsing.** The cooling class is
  cleared in the turn's `finally` block, and the footer is reset.
- **The GitHub helper no longer exposes the token in `git clone` arguments.** The token is
  supplied only by the temporary askpass helper, and the source sync now uses
  `rsync --delete` so files removed locally do not linger on the remote.
- **Checks.** 328 unit tests (65 page contracts), 36 CLI, 29 + 29 simulations and 36 cloud
  checks pass. Page contracts assert the Build abort signal/controller and desktop cleanup.
- **Live.** Desktop 2.22.1 on port 3002; cloud preview and production report 2.22.1-cloud.

## 2.22.0 — 2026-11-09

- **A 429 can wait for its own cooldown.** When the selected provider returns a rate
  limit with `Retry-After` (or no delay, where 60 seconds is the fallback), the assistant
  bubble shows a live countdown and the same turn is resent once when it expires. The
  chat does not need to be pasted again.
- **Only provider cooldowns qualify.** Auth failures, credits, network errors, text that
  has already started streaming, and tool-running turns are never automatically retried.
  Waits above 15 minutes are reported with the normal error instead of holding the turn.
- **Bounded and cancellable.** One automatic resend per turn; Stop aborts both the wait
  and the retry. A successful resend clears the local cooling mark so the next message is
  not skipped.
- **Both editions.** The cloud page retries streamed and tool turns; the desktop SSE loop
  does the same, and the server now forwards the provider delay with its error event.
- **Checks.** All 2.22.0 gates pass: 328 unit tests (65 page contracts), 36 CLI,
  29 + 29 simulations and 36 cloud checks. Mocked 429 runs in both live pages made two
  requests, showed the countdown, and rendered the retried answer.
- **Live.** Desktop 2.22.0 on port 3002; preview and production report 2.22.0-cloud.

## 2.21.1 — 2026-11-09

- **The cloud download note can be dismissed.** A close control in the top
  announcement hides it immediately and stores the choice in `localStorage`
  (`orc.notice.download.v1`), so it stays gone across reloads.
- **No flash for returning visitors.** The dismissed state is applied by an inline
  check immediately after the notice; the control remains usable if storage is blocked.
- **Small-screen fit.** The close control stays clear of the copy at 640px and below.
- **Checks.** All 2.21.1 gates pass: 327 unit tests (64 page contracts), 36 CLI,
  29 + 29 simulations and 36 cloud checks. A live production click hid the notice,
  stored `dismissed`, and it stayed hidden after reload; the test key was cleared after.
- **Live.** Desktop 2.21.1 on port 3002; preview and production report 2.21.1-cloud.

## 2.21.0 — 2026-11-09

- **A quieter kind of flashy.** Both pages gain a slow, low-contrast aurora behind
  glassy header, footer and panels. The brand mark and empty-state orb turn slowly,
  while the reading surfaces keep the same dark, eye-strain-aware contrast.
- **Motion with a purpose.** Messages rise in, primary actions lift and glow, quick
  starts float on hover, dialogs scale in, and drawers slide with a softer curve.
  Every animation stops under `prefers-reduced-motion`.
- **No new dependencies or assets.** The pass is inline CSS over the existing tokens.
  Both editions remain single files, and the cloud page keeps its CSP.
- **Checks.** All 2.21.0 gates pass: 326 unit tests (63 page contracts), 36 CLI,
  29 + 29 simulations and 36 cloud checks.
- **Live.** Desktop 2.21.0 on port 3002; preview and production report 2.21.0-cloud.

## 2.20.0 — 2026-11-09

- **Four workspace-intelligence tools.** `find_files` matches names and globs (`*`, `**`, `?`)
  with a bounded walk that skips generated folders, secret files and symlinks. `git_history`
  reads either a bounded `log` or one `show`, with validated refs and no mutation. `project_info`
  detects the package manager, lockfile, scripts, frameworks and available checks. `run_check`
  runs one declared test, lint, typecheck or build script.
- **`run_check` is confirmed and narrow.** It resolves the command from `package.json` on the
  server; the Allow card shows the exact program, arguments and script body. The model cannot
  supply a program or arguments, and execution uses the existing command allowlist, filtered
  environment, 60 s timeout and 64 KB output cap. It is not available in Plan.
- **Plan stays read-only.** `find_files`, `git_history` and `project_info` join the Plan
  allowlist; `run_check` is refused before a card appears.
- **Bundle repair.** The single-file build now includes `lib/testparse.mjs`; it was previously
  imported by `run_tests` but omitted from `freeway.mjs`, which would have failed when that tool
  actually ran. `lib/project.mjs` is included too.
- **Checks.** All 2.20.0 gates pass: 276 unit tests, 34 CLI checks, 28 + 28 simulations and
  36 cloud checks. The tool list is now 30.
- **Live.** Desktop 2.20.0 is running on port 3002; preview and production report
  2.20.0-cloud. The site bindings are unchanged.

## 2.19.0 — 2026-11-08

- **Preview captures are a user feature.** The Preview panel now has a viewport
  selector (desktop 800×600, mobile 390×844, tablet 768×1024), **Capture** and
  **Download PNG**. Capture uses the same local headless Edge/Chrome path as the
  vision tool, returns the PNG to the page, and never sends it to a model. The
  desktop-only `/api/preview/screenshot` route is token-gated, local-URL only,
  rejects URL credentials and refuses non-HTML/SVG workspace entries.
- **Git tools for real repository work.** `git_status` and `git_diff` are read-only
  and available in Plan; `git_commit` and `git_revert` require confirmation.
  Commits name only the reviewed paths and disable hooks/signing. Reverts restore
  tracked files to HEAD and refuse untracked files instead of deleting them.
  There is no push, reset --hard, clean or shell.
- **Checks.** All 2.19.0 gates pass: 269 unit tests, 34 CLI checks, 28 + 28
  simulations and 36 cloud checks. The new route test captures a preview through
  a fake local browser; the desktop bundle includes `lib/git.mjs`.
- **Windows.** The Windows Actions job built and smoke-tested
  `Freeway-2.19.0-windows.zip`; it is attached to the release. The first tag run
  failed only on a CRLF assertion in the new revert test, fixed on main before the
  successful build.

## 2.18.1 — 2026-11-08

- **The cloud page boots again.** A missing comma in the `write_file` tool description
  stopped the page script before model loading, so 2.18.0's new setting was unreachable.
  The comma is fixed and the setting now loads normally.
- **The test suite now compiles both pages.** A new page check parses every inline
  `<script>` in the desktop and cloud pages, so a syntax error fails the gate instead of
  shipping a blank-looking app.
- **Checks.** All 2.18.1 gates pass: 262 unit (including 55 page checks), 33 CLI,
  28 + 28 simulations and 36 cloud checks. Desktop 2.18.1; production and preview report
  2.18.1-cloud.

## 2.18.0 — 2026-11-08

- **Cloud writes can go straight through when you choose.** Settings → **Auto-approve
  browser writes** is off by default. When on, the cloud model's `write_file` creates or
  overwrites browser files without the Confirm card, and the answer footer says how many
  writes were auto-approved. Workspace tools must also be on. Deleting files, revoking
  preview links and other destructive actions still ask. Desktop keeps its existing
  **Auto-approve Build actions** setting.
- **Superseded by 2.18.1.** The cloud page stopped at load because of the missing comma;
  2.18.1 fixes the script and adds the parse check.

## 2.17.2 — 2026-11-08

- **The link scope is visible.** A saved page now shows a **Browser-only link** pill next to
  **copy link**. The link reopens the saved file only in this browser; it is not a public
  share.
- **A missing preview file offers a way forward.** The panel now includes **open files** and,
  for `sample/index.html`, **save sample & retry**. Saving the sample immediately previews it
  and keeps the original hash link usable. Other missing files can be created in Files.
- **Checks.** 260 unit (including 53 page checks), 33 CLI, 28 + 28 simulations and 36 cloud
  checks pass. Desktop 2.17.2; production and preview report 2.17.2-cloud.

## 2.17.1 — 2026-11-08

- **A preview deep link always does something visible.** Opening `#preview=<file>` now opens
  the Preview panel. If the named file is not saved in this browser, the panel says so and
  keeps the link, instead of leaving the user on the app with no response. Browser-only links
  work only where the file exists, and the panel explains when it cannot reopen one.
- **Checks.** All 2.17.1 gates pass: 259 unit (including 52 page checks), 33 CLI,
  28 + 28 simulations and 36 cloud checks. Desktop 2.17.1; production and preview report
  2.17.1-cloud.

## 2.17.0 — 2026-11-08

- **Preview links are browser-local.** The cloud rail no longer manages server-side shares:
  a `#preview=` link reopens the saved file only where it exists in this browser. Revoking or
  deleting a saved file removes the link, and another device correctly reports it missing.
- **One stable desktop download.** The cloud page's desktop link is now a stable
  `github.com/zakker111/freeway/releases/latest` URL served from `/api/config`, not a
  temporary `style.dev` tunnel. The desktop Settings screen has the same release link.
- **Prompts belong to the app.** Both editions replace native `prompt()` and `confirm()`
  with one in-app `<dialog>`: rename, project, memory, import, secret delete and quit all
  use it. Escape cancels, Enter submits, and the custom overlays are labelled and trap Tab.
- **Accessible status.** The header status and cloud banner are live regions, both pages
  expose a hidden `aria-live` region, and the dialogs have titles and focus handling.
- **Checks.** All 2.17.0 gates pass: 259 unit (including 52 page checks), 33 CLI,
  28 + 28 simulations and 36 cloud checks. Desktop 2.17.0; production and preview report
  2.17.0-cloud.

## 2.16.0 — 2026-11-08

- **Superseded by browser-only links.** The cloud `preview_link` now returns a `#preview=`
  URL that reopens a saved browser file. It is not a public share, uploads nothing, and does
  not follow you to another device.
- **Bounded and revocable.** One link per chat file; deleting the browser file removes the
  link. The generated page stays sandboxed and cannot call the app's APIs.
- **Checks.** All 2.16.0 gates pass: 257 unit (including 50 page checks), 33 CLI,
  28 + 28 simulations and 35 cloud checks. Desktop 2.16.0; production and preview report
  2.16.0-cloud.

## 2.15.0 — 2026-11-08

- **The model can hand over a preview link.** Desktop Build offers `preview_link`, and every
  HTML or SVG write now returns its tokenised loopback preview URL in the same tool result,
  so even a model that never calls the tool can show the address. The Preview panel has a
  Copy link button, and asking to see a page opens the panel as well as returning the link.
- **Cloud links reopen the saved page.** Cloud Build offers `preview_link` for browser files;
  the URL carries the file in `#preview=` and reopens it in the Preview panel after a reload
  or when opened in a new tab. Cloud links stay in this browser — they are not public shares.
- **Checks.** All 2.15.0 gates pass: 257 unit (including 50 page checks), 33 CLI,
  28 + 28 simulations and 33 cloud checks. Desktop 2.15.0; production and preview report
  2.15.0-cloud.

## 2.14.4 — 2026-11-08

- **Long lists keep their space.** The file and secret lists no longer shrink when the
  editor is visible on a short screen. They stay at their bounded scroll height, and the
  panel body scrolls when both cannot fit, instead of reducing a 48-file list to 40px.
- **Checks.** All 2.14.4 gates pass: 255 unit (including 49 page checks), 33 CLI,
  28 + 28 simulations and 33 cloud checks. Desktop 2.14.4; production and preview report
  2.14.4-cloud.

## 2.14.3 — 2026-11-08

- **The short-window editor stays whole.** On windows under 640px, the desktop file
  editor now keeps a 170px minimum height. A long list and a short viewport can still
  scroll the rail, but the textarea no longer extends below the panel and gets clipped.
- **Checks.** All 2.14.3 gates pass: 255 unit (including 49 page checks), 33 CLI,
  28 + 28 simulations and 33 cloud checks. Desktop 2.14.3; production and preview report
  2.14.3-cloud.

## 2.14.2 — 2026-11-08

- **Files and Secrets scroll where it matters.** Long file and secret lists now have a
  bounded scroll area instead of stretching the rail and pushing the editor or actions
  below the fold. The panel body remains scrollable, with contained overscroll so reaching
  the end does not fling the chat behind it.
- **Opening a file brings the editor into view.** The desktop file browser scrolls the
  editor to the nearest edge and focuses it; the preview path reveals the buffer without
  stealing focus. Under 640px of height the rail compacts and shortens the editor/list.
- **Checks.** All 2.14.2 gates pass: 255 unit (including 49 page checks), 33 CLI,
  28 + 28 simulations and 33 cloud checks. Desktop 2.14.2; production and preview report
  2.14.2-cloud.

## 2.14.1 — 2026-11-08

- **Tools off is a hard stop.** When a provider returns a tool call in a response that was
  not offered tools, the call is ignored. This covers protocol `tool_calls`, calls written
  as `<tool_call>` text, and the automatic retry after a provider rejects the tools
  parameter. If there is no usable answer, the turn says the call was rejected.
- **`run_tests` follows the runner gate.** It disappears with `run_command` and
  `start_process` when no workspace, command switch or allowlist could run it, instead of
  being advertised and then failing every call. Its approval path is unchanged.
- **Checks.** All 2.14.1 gates pass: 254 unit, 33 CLI, 28 + 28 simulations and 33 cloud
  checks. Desktop 2.14.1; production and preview report 2.14.1-cloud.

## 2.14.0 — 2026-11-08

- **Approval shortcut, off by default.** Settings now has **Auto-approve Build actions**.
  When enabled, Build can write files, create GitHub issues, start or stop allowlisted
  processes and run allowlisted commands without an Allow / Deny card. Plan remains
  read-only; workspace containment and the command allowlist still apply. Every skipped
  card is marked in the transcript.
- **UI audit.** Fixed the API-key modal footer squeezing “Save and start” onto three lines,
  added the missing desktop favicon, made the numeric token field valid at its default
  value, and gave icon-only controls accessible names. The Settings text now names the
  approval trade-off and the remaining limits.
- **Checks.** 254 unit, 33 CLI, 26 + 26 simulations and 33 cloud checks pass. Desktop
  2.14.0; production and preview report 2.14.0-cloud.

## 2.13.10 — 2026-11-08

- **Dead code removed.** Dropped an unused `baseUrlFor` import in `app.mjs` and an unused
  compatibility helper in the cloud page. No behaviour changes.
- **Cloud test command works.** `cloud/package.json` now points `npm test` at the real
  `cloud/test.mjs` suite instead of failing with “no test specified”; `npm run build`
  rebuilds the Worker bundle.
- **Cloud docs match the build.** The Worker header now lists the real routes and explains
  that chats, browser files and the browser-side GitHub rail exist in the cloud edition;
  it no longer claims GitHub was dropped. README, AGENTS and RELEASING were updated for the
  cloud GitHub token, full route list, provider keys and current test commands.
- **Checks.** All 2.13.10 release gates pass: 253 unit, 33 CLI, 25 + 25 simulations and
  33 cloud checks. Desktop 2.13.10; production and preview report 2.13.10-cloud.

## 2.13.9 — 2026-11-08

- **The empty panel has an action.** When there are no saved chats, the sidebar now shows
  **Start a new chat** under the empty-state text in both editions. It calls the existing
  new-chat path, so the draft is saved and listed immediately; it is not shown for a search
  that simply has no matches.
- **Checks.** Both page tests require the action; all 2.13.9 release gates pass
  (253 unit, 33 CLI, 25 + 25 simulations, 33 cloud).

## 2.13.8 — 2026-11-08

- **Chats is visible.** The saved-chats control now reads **☰ Chats** in both the desktop and
  cloud editions, so reopening the panel no longer depends on recognizing an unlabeled icon.
  The label hides below 640px so the header still fits on phones.
- **Same panel, same behaviour.** The docked column, narrow-screen drawer, search, keyboard
  shortcut and empty state are unchanged.
- **Regression coverage.** Both page tests require the visible label; all 2.13.8 release gates
  pass (251 unit, 33 CLI, 25 + 25 simulations, 33 cloud).

## 2.13.7 — 2026-11-08

- **Local request fence.** Foreign `Host` headers and cross-origin mutations are refused,
  so a DNS-rebinding page cannot read the app token or drive the local API. A proxy host
  must be named in `FREEWAY_ALLOWED_HOSTS`.
- **Credential files stay out of tools.** Listing, reads, writes, search and previews
  refuse `.env*` (except examples), `secrets.*`, `credentials.*`, SSH keys and common key
  files; the preview server also refuses `config.json` and `threads.json`.
- **Quota and errors.** `/api/key` requires the app token. Provider error text is scrubbed
  there and in cloud chat errors; redaction covers OpenRouter, Groq, Gemini, GitHub, xAI,
  AWS and generic `sk-` key shapes.
- **Storage and transport.** `threads.json` is written `0600`, cloud pages send `nosniff`,
  preview HTML gets a restrictive CSP, regex search rejects catastrophic-backtracking
  shapes and is time-budgeted, and `fetch_url` pins validated DNS answers.
- **Checks.** 251 unit, 33 CLI, 25 + 25 simulations and 33 cloud checks pass. Desktop
  2.13.7; preview and production report **2.13.7-cloud**.

## 2.13.6 — 2026-11-07

- **The reading column scales with the screen.** It stays 860px on smaller
  laptops, grows to 1040px from 1200px wide, and the body text scales fluidly
  from 15px to 16.8px instead of changing only at breakpoints.
- **Phones get larger type and touch targets.** At 700px and below the page uses
  16px text, Send is 46px high, header controls are 40px high, and message
  bubbles use the full width.
- **Shared rules.** Desktop and cloud use the same `--content` token, type
  scale, phone breakpoint and touch sizes.
- **Checks.** 247 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass.
- **Shipped everywhere.** Desktop 2.13.6; preview and production report
  **2.13.6-cloud**.

## 2.13.5 — 2026-11-07

- **The phone composer fits the screen.** At 700px and below the textarea takes
  a full-width row and the controls sit beneath it; Send moves to the right.
  At 432×822 the composer is 406px wide and the textarea is 406×50, with no
  horizontal overflow.
- **The desktop header is three rows, not four.** Capping the redundant quota
  pill at 640px keeps New, Settings, Preview, Files and Quit on one row. The
  header measures 141px, and Preview opens the rail at exactly that offset.
- **Checks.** 246 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass.
- **Shipped everywhere.** Desktop 2.13.5; preview and production report
  **2.13.5-cloud**. The Windows SEA carries the same page.

## 2.13.4 — 2026-11-07

- **The header offset follows late wraps.** 2.13.3 measured the header once when the
  rail opened, but the provider and model rows can reflow afterwards (observed 141px
  becoming 184px on a 432px viewport). A `ResizeObserver` now keeps `--header-h` current,
  so the fixed rail starts below the whole header on both editions.
- **The click target was verified.** At 432×822 the centre of the header Preview button
  now resolves to the button itself, not a rail row. The rail begins at the final header
  height instead of partway through it.
- **Windows EXE rebuilt.** `Freeway-2.13.4-windows.zip` carries the Node v26.13.0 SEA
  executable built from the same `freeway.cjs`; the Linux SEA proxy of that blob reports
  2.13.4. The Windows PE is inspected but cannot be launched in this Linux VM.
- **Checks.** 245 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass.
- **Shipped everywhere.** Desktop 2.13.4; preview and production report **2.13.4-cloud**.

## 2.13.3 — 2026-11-07

- **The header Preview button is clickable again.** On screens narrower than 1100px,
  the fixed right rail started at the top of the viewport and covered the header
  controls; a hit test at the Preview button resolved to a rail row. Both editions now
  start the rail below the measured header height and update it on resize.
- **Stale entries fall through.** Preview still tries the remembered page first, then a
  fresh workspace scan after a rename or delete. A real error stays visible instead of
  being replaced by the in-memory sample.
- **Cloud reopens the real page.** Cloud Preview picks the best saved HTML, SVG or
  Markdown entry after a reload or chat switch before using the sample.
- **Windows EXE rebuilt.** `Freeway-2.13.3-windows.zip` contains the Node v26.13.0 SEA
  executable built from the same `freeway.cjs`. The Linux SEA proxy of that blob serves
  2.13.3; the Windows PE is inspected but cannot be launched in this Linux VM.
- **Checks.** 245 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass.
- **Shipped everywhere.** Desktop 2.13.3; preview and production report **2.13.3-cloud**.

## 2.13.2 — 2026-11-07

- **Stale entries fall through.** Preview remembers the last page, but that path can be
  renamed or deleted between turns. It now tries the remembered selection, then a fresh
  workspace scan, and only keeps an error after the real candidates fail. The in-memory
  sample never hides that error.
- **Cloud reopens the real page.** Cloud Preview now scans saved browser files for the
  best HTML, SVG or Markdown entry — index pages and shallow/public paths first — before
  falling back to the sample after a reload or chat switch.
- **Windows EXE rebuilt.** `Freeway-2.13.2-windows.zip` contains the Node v26.13.0 SEA
  executable built from the same `freeway.cjs`. The Linux SEA proxy of the same blob
  reported 2.13.2 and served `/api/config` and the page; the Windows PE was inspected but
  cannot be launched in this Linux VM.
- **Checks.** 243 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass.
- **Shipped everywhere.** Desktop 2.13.2; preview and production report **2.13.2-cloud**.

## 2.13.1 — 2026-11-07

- **Preview finds the page again.** A reloaded tab or a switched chat keeps its generated
  files but loses the in-memory file selection, so Preview opened empty or fell back to the
  sample. The workspace now reports its best preview entry: `index.html` first, then other
  HTML, SVG and Markdown, with shallow and `public/` pages ranked ahead of docs and generated
  folders. A selected preview file still wins when the tab has one.
- **Bounded discovery.** The server scans at most four folder levels with a 400-candidate
  budget, skips hidden and generated directories (`node_modules`, `.git`, build output) and
  keeps every resolved path inside the active workspace.
- **The sample is not a file.** “sample (in memory)” is never stored as a workspace entry,
  so writing CSS or JS afterwards asks for a real page instead of reopening the sample.
- **Checks.** 241 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass. The new API
  route is covered at the endpoint and workspace-unit level; reopening Preview is covered
  by the page test.
- **Shipped everywhere.** Desktop 2.13.1; preview and production report **2.13.1-cloud**.

## 2.13.0 — 2026-11-07

- **Build can see its own page.** `screenshot_preview` runs the static `preview_check` first,
  then starts a temporary loopback preview, captures an 800×600 PNG with an installed
  headless Edge or Chrome, and attaches the image to the model turn for layout, spacing,
  overflow and contrast inspection. At most two captures are allowed in one Build run.
- **Only when it can work.** Screenshot verification is on by default
  (`screenshotChecks: true`) with a Settings switch. It is offered only in desktop Build
  when the workspace is ready and every model in the OpenRouter fallback chain accepts
  images; Plan mode, non-vision chains and the switch being off remove the tool entirely.
  No image is sent when it is off.
- **Bounded and private.** No new dependency: the browser gets a temporary profile and a
  filtered environment that never contains a provider key. The PNG is validated and capped
  at 320 KB; the tool event shows it inline under the tool chips, while the saved chat keeps
  the text answer and tool summary.
- **Checks.** 238 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks pass. Capture is
  covered with an injected browser spawn and a real PNG fixture; this Linux VM has no Edge
  or Chrome, so a live desktop capture was not possible here.
- **Shipped everywhere.** Desktop 2.13.0; preview and production report **2.13.0-cloud**.

## 2.12.2 — 2026-11-07

- **Cloud status lines no longer collide.** The cloud Files panel and the Settings row both
  used the same element id. `getElementById` resolved the Files note, and rendering Settings
  moved it, so the Files message vanished. The Files status now has its own element; both
  stay in place.
- **Guard.** The page test now rejects duplicate element ids in either edition, so a
  future `$("id")` cannot silently target the wrong element. All five suites pass:
  225 unit, 29 CLI, 25 + 25 simulations and 31 cloud checks.
- **Shipped everywhere.** The desktop app reports 2.12.2; preview and production
  report **2.12.2-cloud**. Both cloud environments were published and checked.

## 2.12.1 — 2026-11-07

- **New Chat is visible immediately.** The desktop page adds a local sidebar summary
  before the debounced save and persists the empty thread; cloud `saveThread` accepts
  `allowEmpty`, so New Chat, a restored draft and a provider switch all keep a listed
  draft. The first message updates that same id and title instead of creating a second
  chat.
- **Checks.** New page regressions cover the desktop New Chat and boot paths plus the
  cloud New Chat save. 223 unit tests, 29/29 CLI checks, 25/25 source simulations,
  25/25 bundled simulations and 31/31 cloud checks pass. The desktop bundle and ZIP
  were rebuilt for 2.12.1.
- **Shipped everywhere.** The desktop app reports 2.12.1; preview and production report
  **2.12.1-cloud**. Both cloud environments were published and checked.

## 2.12.0 — 2026-11-07

- **A dev server can be started from Build.** `start_process` runs an allowlisted program in
  the workspace and keeps it alive after the turn. The port it prints is detected and offered
  in the composer's new dev-server bar, which opens it in Preview and stops it with one click.
  Output is captured as a bounded tail and read back with `process_logs`.
- **Nothing is left behind.** At most three managed processes run at once, a 30-minute TTL
  stops one nobody closed, and quitting the app kills the rest. `stop_process` ends one id or
  all of them. Both start and stop go through the Allow / Deny card; Plan mode offers neither.
- **Checks.** New port-detection and lifecycle regressions start a real loopback server,
  assert the port only appears once it accepts connections, and verify the port is free after
  a stop. The desktop bundle and ZIP were rebuilt for 2.12.0.
- **Shipped everywhere.** The desktop app reports 2.12.0, preview and production report
  **2.12.0-cloud**, and the ZIP was rebuilt after both deployments.

## 2.11.0 — 2026-11-07

- **Build is a bounded loop.** A Build turn can use up to 40 tool steps within 15 minutes.
  The composer shows the remaining step and time budget, and either limit stops the turn
  with a clear message. Plan keeps its small three-round cap and remains read-only.
- **Start from a page that works.** `scaffold_project` creates `index.html`, `styles.css`
  and `app.js` in a folder, with three themes, escaped copy and no dependencies. It refuses
  to overwrite an existing file and still goes through the Allow / Deny card.
- **Check before opening Preview.** `preview_check` follows local HTML, stylesheet, script
  and image references, reports missing files with the page or stylesheet that referenced
  them, and can be run again after a repair. It never fetches external URLs or executes
  JavaScript. Plan mode may use it because it only reads.
- **Checks.** 215 units, 28 CLI, 25 + 25 simulations and 31 cloud checks pass. The desktop
  bundle and ZIP were rebuilt, and preview and production now report **2.11.0-cloud** and
  remain published. Managed dev-server start/stop and screenshot verification remain the
  next Build slice.

## 2.10.1 — 2026-11-07

- **A chat with files and no messages survives.** The desktop page now saves the current
  chat after **Files → Sample**, an editor save or a successful tool write, even before the
  first message. A file-only chat is therefore still there after **New Chat** and after a
  restart, instead of being discarded because its message list was empty.
- **Cloud does the same.** The cloud page saves a file-only thread, refreshes the chat list
  immediately and keeps the chat when another one starts. The D1 thread cleaner accepts a
  zero-message thread while still enforcing the 200-message ceiling, so the browser copy is
  not rejected.
- **New chat, not "Untitled".** An empty saved chat is labelled **New chat** until its first
  message gives it a title.
- **Checks.** 209 units, 28 CLI, 25 + 25 simulations, 31 cloud checks; both bundles and the
  ZIP were rebuilt. Preview and production now report **2.10.1-cloud** and both remain
  published. The deployed page serves the file-only save path; a live browser round
  trip was not available in this environment.

## 2.10.0 — 2026-11-06

- **A chat is a workspace.** New desktop chats get their own managed folder under the
  app config; files, file tools, local previews and turn context all use that folder.
  Existing chats keep the Settings folder, so an upgrade does not hide a project. The
  workspace policy is saved with the thread (`""` = managed, a path = explicit, absent =
  legacy), and a partial save cannot move a chat back to the legacy folder.
- **New Chat starts empty in the cloud too.** Browser files are stored in a per-chat
  IndexedDB namespace. The first existing chat opened after the upgrade claims the old global
  namespace; a brand-new chat sees nothing from the previous one.
- **Preview belongs to the chat.** Switching chats closes the previous local preview
  server and clears the frame; the header button shows its sample in memory instead of
  writing sample files. Files → Sample remains the explicit write action.
- **Checks.** 209 units, 28 CLI, 25 + 25 simulation, 30 cloud checks; desktop and cloud
  builds are rebuilt together. One simulation turn also proves its files and saved
  workspace policy belong to that chat.

## 2.9.2 — 2026-11-06

- **Preview is one click.** A **Preview** button in the desktop and cloud header opens the
  preview rail and starts a working sample page when the chat has no preview yet. If a
  workspace page or URL is already open, it reopens that instead of replacing it.
- The starter is still written by **Files → Sample**; the new header action removes the
  setup steps.
- Checks: 207 units, 27 CLI, 24 + 24 simulations, 29 cloud checks; bundle, ZIP and both
  cloud environments rebuilt.

## 2.9.1 — 2026-11-06

- **A reload reopens what you were reading.** The cloud page remembered the chat list but
  always started a blank conversation. It now stores the active chat id and opens it (or the
  newest saved chat) on reload, so a refresh no longer looks like the chat was lost.
- **Browser history stays local.** Saved chats are read from and written to this browser;
  a second browser starts with its own history instead of inheriting the first one's.
- **Long chats save.** The thread cleaner accepted only 80 messages while the page keeps
  200; a long conversation was rejected with `400 bad_thread`. Both ceilings are now 200.
- **Checks.** A page regression test covers reopen and browser storage; a cloud check saves a
  200-message thread through the real cleaner. All suites pass.

## 2.9.0 — 2026-11-05

- **Plan before Build.** Every new desktop chat starts in **Plan**: the composer switch is
  `Plan | Build`, and Plan may read the workspace, the clock, public pages and GitHub
  issues, but it cannot write. The only output is a plan card in the transcript: goal,
  assumptions, ordered steps with files and a verification command, and risks. **Build this
  plan** switches to Build and sends the artifact as the task; writes still need the normal
  approval card.
- **The server enforces read-only.** Plan mode sends only the read tools plus the two plan
  tools, and `/api/chat` refuses any other call before it can show a confirmation card. The
  simulation makes a mock model call `write_file` in Plan and asserts no file and no
  approval request.
- **Plan survives.** `mode` and `plan` are saved with the thread and restored on reload or
  restart; threads saved before 2.9.0 keep opening in Build. `update_plan_step` moves the
  card through `pending → active → done` while Build works.
- **Live check.** A real desktop Plan turn with OVHcloud gpt-oss-20b called
  `propose_plan` and streamed a plan artifact with two ordered steps and verification
  commands, without a write or an approval card. Production cloud streamed a keyless
  2.9.0 turn with HTTP 200.
- **Limits.** Plan editing before Build and cloud/D1 plan mode are not in this release. A
  model without tool support can describe a plan in text but cannot create the artifact.
  Cloud remains chat + static preview.
- 205 units, 27 CLI, 24 + 24 simulations and 28 cloud checks pass. The single-file bundle
  and cloud worker were rebuilt, and both cloud environments were redeployed.

## 2.8.5 — 2026-11-05

- **Attachments are visible.** The image and text-file controls in the composer are now
  full-height buttons with an icon and a label instead of two small emoji chips; the image
  button carries the accent colour. Below 700 px the labels hide so the composer still
  fits a phone.
- Both editions use the same markup and CSS. Image compression, the one-image-per-turn
  rule, the accepted text types and every route are unchanged.
- 198 units, 27 CLI, 21 + 21 simulation, 28 cloud checks and the browser preview check pass.

## 2.8.4 — 2026-11-05

- **The shell never waits for the catalog.** 2.8.3 bounded the catalog fetch, but a cold
  production isolate still added that wait to its own startup and met the edge's ~5 s
  limit (5.1 s → 502, twice in a row, then 100 ms). `/api/config` now answers from the
  in-memory catalog — the page never reads the count it returns — warms the catalog with
  `ctx.waitUntil`, and lets `/api/models` deliver the real list. Preview's first request
  after deploy fell from 3.9 s to 1.6 s.
- **A regression check pins it.** The cloud suite points the catalog at a 3-second endpoint
  and asserts `/api/config` answers in under a second; the old code waited 2.5 s.
- 198 units, 27 CLI, 21 + 21 simulation, 28 cloud checks and the browser preview check pass.

## 2.8.3 — 2026-11-05

- **A cold deployment answers.** `/api/config` fetches the live OpenRouter catalog before
  replying, and that fetch had no deadline. On a cold isolate a slow catalog ran past
  Cloudflare's roughly 5 s edge limit, so the first visitor got `502 Site unavailable`
  (reproduced on the preview deployment: 5.07 s, then 200 in 0.16 s). The catalog fetch is
  now bounded at 2.5 s and falls back to the cached list with `catalogError` instead of
  failing the request.
- **Every outbound call is bounded.** Model-list calls, the Gemini native fallback, the
  quota lookup and the chat request now carry timeouts (15 s / 120 s), matching the
  desktop app, so a silent provider cannot hold a Worker open.
- 198 units, 27 CLI, 21 + 21 simulation, 27 cloud checks and the browser preview check pass.

## 2.8.2 — 2026-11-05

- **A bad URL is a client error, not a crash.** `GET /api/threads/%` and
  `POST /api/preview/%` used to throw `URIError: URI malformed` out of
  `decodeURIComponent` and answer 500. A shared `decodeId()` now answers 400 with a clear
  message; the cloud Worker has the same guard on `/api/threads/:id`.
- **HEAD works.** `HEAD /` answers 200 with the page headers instead of 404, so a monitor,
  a proxy or `curl -I` can check the app without downloading 222 KB. Node still sends no
  body for a HEAD response.
- **`/healthz` is read-only.** The cloud Worker answers 405 to a POST instead of 200, so a
  health check cannot double as a write probe.
- 198 units, 27 CLI, 21 + 21 simulation, 27 cloud checks and the browser preview check pass.

## 2.8.1 — 2026-11-05

- **The switch controls the prompt too.** Desktop and cloud now use the same
  instruction whenever tools are actually offered: use the available tools when they are
  more reliable than guessing, inspect files before describing or editing them, and never
  claim a call ran without its result. The prompt names the tools in that request.
- **No stale claim after a refusal.** The instruction is added to the outgoing payload, not
  the saved conversation. If a model rejects the tool parameter and the app retries once
  without tools, that retry carries no tool prompt either.
- **Cloud parity.** The cloud Worker adds the instruction only on the non-streaming path
  that can report tool calls; a normal streaming turn and a tools-off turn are unchanged.
  The page already routes a tools-on message through the tool loop and a tools-off message
  through streaming, and that split now has a page regression guard.
- **Settings say what happens.** Desktop lists the workspace/GitHub tools it can offer, and
  both editions state that the model is told to use them when the toggle is on. Cloud keeps
  its write approval unchanged.
- 198 units, 25 CLI, 21 + 21 simulation, 26 cloud checks and the browser preview check pass.

## 2.8.0 — 2026-11-05

- Added a shared preview diagnostics bridge. Script errors, resource-load failures and
  unhandled promise rejections now appear in a bounded problems card below the frame
  instead of leaving a silent blank page.
- The bridge is injected into both `srcdoc` previews and desktop loopback-server pages.
  The parent accepts messages only from the current frame, deduplicates them, caps the
  list, and renders every message with `textContent` rather than HTML.
- Remote http(s) previews stay cross-origin and expose no diagnostics; the page notes
  that limit instead of pretending it can inspect them.
- `lib/preview-bridge.mjs` is the single bridge source used by the pages and the server.
  The new `broken.html` browser fixture checks a thrown error and a missing image, and
  the problem card is cleared when another preview replaces it.
- 194 units, 25 CLI, 21+21 simulation, 24 cloud and the browser check pass.

## 2.7.2 — 2026-11-05

- Added `npm run test:ui`, a dependency-free Chrome DevTools Protocol test that starts a
  temporary Freeway instance and temporary workspace, then uses the real Files panel.
- It verifies that SCSS shows `BUILD_REQUIRED` with no visible empty frame, that Markdown
  restores the frame and renders a heading/table, and that a URL preview clears the stale
  build card. `CHROME_BIN` is the only requirement; a missing browser prints a clear skip.
- The test is separate from `npm test`; the normal unit and simulation suites keep their
  existing requirements. 192 units, 25 CLI, 21+21 simulation, 24 cloud and the browser
  check pass.

## 2.7.1 — 2026-11-05

- A preview that needs a build now hides the preview iframe instead of leaving a blank white
  panel above the `BUILD_REQUIRED` card. The frame starts hidden and is restored for Markdown,
  HTML and URL previews; a failed bundle hides it again.
- Loading a URL or another file after a build error clears the stale error card. The desktop
  URL path also resets frame visibility.
- Headless Chromium verification now passes with local Fontconfig: Files → Markdown renders
  headings, a table and code; SCSS shows `BUILD_REQUIRED` with `npx sass style.scss style.css`;
  the URL path restores the frame. Both page scripts still pass `node --check`.
- 192 units, 25 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.7.0 — 2026-11-05

- Phase 3 adds a Markdown preview in both editions. Headings, lists, quotes, tables, links,
  images, bold/italic, inline code and fenced code render in a script-free sandboxed document.
  Raw HTML is escaped and `javascript:`/unsafe data URLs are dropped before links or images.
- Desktop previews `.md` from the editor, Save and model writes; cloud previews it on Save,
  Upload and browser-file preview. Relative links and images are preserved but are not
  resolved by the browser workspace.
- TypeScript, JSX, SCSS/Sass, Less, Vue, Svelte and Astro are no longer mistaken for CSS or
  JavaScript. They show a `BUILD_REQUIRED` card instead of a broken page. HTML that links a
  `.scss` file, loads a `.tsx` script or declares `lang="scss"` gets the same card.
- The card reads `package.json` and detects Next.js, Nuxt, SvelteKit, Astro, Vite or Parcel,
  then names the project's dev/build command and output folder. Cloud explains that it cannot
  run npm/tsc/sass; desktop points to its dev-server URL or the emitted files.
- The app deliberately does not ship a partial TypeScript/JSX/SCSS compiler. Those need a real
  toolchain; a wrong transform is worse than an honest build instruction.
- `build/sync-preview.mjs` now uses a function replacer, so dollar sequences in the shared core
  are literal text. A page-boundary guard prevents the core from swallowing the document again.
- 191 units, 25 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.6.0 — 2026-11-05

- Desktop HTML previews now load from a private loopback HTTP server instead of a
  `srcdoc` document, so relative ES modules, `fetch()` and absolute `/assets` paths work.
  The server binds `127.0.0.1`, exchanges a per-run 256-bit token for an HttpOnly,
  SameSite=Lax cookie, and serves only files inside the selected workspace.
- Directory indexes, nested entries and extensionless SPA routes work; SPA fallbacks
  inject a `<base>` so relative assets still resolve. JavaScript/module MIME types,
  8 MB assets, GET/HEAD only and `no-store` are enforced.
- Hidden paths, `node_modules`, outside symlinks and common secret file names are refused.
  A safe-looking symlink cannot expose a hidden target because the resolved path is checked
  too. Tests cover traversal, symlinks, token loss and directory redirects.
- The one shared static bundler remains the fallback for unsaved editor buffers, tunneled
  tabs and every cloud preview. The 2 MB static preview limit is unchanged.
- 185 units, 25 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.5.0 — 2026-11-05

- One shared preview core (`shared/preview.js`) now drives desktop and cloud. It is inlined
  into both pages by `build/sync-preview.mjs`; the pages do not carry separate implementations.
- Static preview resolves relative paths and inlines linked stylesheets (including nested
  `@import`), classic scripts and SVG assets into one sandboxed document. Raster images and
  fonts are reported as external instead of silently breaking the page.
- Unsupported files now produce capability-aware errors instead of a blank frame: cloud says
  it cannot run Python/PHP/Go/etc., while desktop says the language needs a running server.
  CSS/JS without an HTML entry explain that a page is required; TypeScript/JSX explain that a
  compile step or dev server is needed.
- Auto-preview, Save and Upload use the same bundler. Writing a CSS/JS asset after the HTML
  refreshes the open preview, so a generated multi-file page appears assembled.
- Limits: 200 files and 2 MB per preview; relative ES-module graphs are rejected with a
  clear "needs a local server" error instead of rendering a broken page.
- 179 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.4.6 — 2026-11-05

- A model that writes or patches an `.html`, `.htm` or `.svg` file now opens its sandboxed
  preview immediately. The streamed tool event carries the written path, the page reads that
  file from the workspace and switches the rail to Preview, so no extra "make a preview"
  message is needed.
- Saving an HTML file from the desktop editor previews it too, and opens the rail if hidden.
- The cloud Files panel previews HTML/SVG on Save and on Upload; the sample page already did.
- New guard test requires the desktop path event and the cloud upload preview.
- 172 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.4.5 — 2026-11-05

- The key dialog's keyless button now reads "Use OVHcloud instead — no key". A note says the
  selected provider needs a key, the button switches to OVHcloud, and Cancel keeps the
  provider selected. The cloud page previously said "Try it now — no key", which looked like
  a keyless mode for Z.AI and other keyed providers.
- Both editions build the label and note from the anonymous provider, so a future keyless
  provider is named correctly instead of a hard-coded one.
- The page test rejects the vague label and requires the switch explanation.
- 171 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.4.4 — 2026-11-05

- The Windows workflow now launches `Freeway.exe` on `windows-latest`, reads
  `/api/config`, checks the served page and stops the process; `--version` alone
  never proved the executable starts.
- `fetchAsText` accepts an injected fetch so a regression test can prove a public URL
  redirecting to loopback or link-local is refused before the second request.
- The test also covers an initial private URL making no request and redirect loops
  staying bounded; the production call path is unchanged.
- 171 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.4.3 — 2026-11-05

- `fetch_url` follows redirects manually, checks every hop, rejects private/loopback,
  IPv4-mapped and DNS-private destinations, and caps the response body before decoding.
- Tool calls are capped before the assistant message is stored; every stored call has a
  matching tool result, including calls recovered from text.
- `threads.json` updates clone the changed thread and only replace the cache after the
  atomic rename succeeds; a failed save no longer appears successful in memory.
- Creating a chat with an existing id is refused instead of producing duplicate ids.
- Saving a config now chmods an existing file to 0600, not only a newly created one.
- The source ZIP excludes `.env*`, `config.json`, `threads.json`, `secrets.json` and
  temporary/log files; the Windows launcher propagates a non-zero exit.
- Removed an unused cloud Worker cache variable and a redundant Windows packaging copy.
- 170 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.

## 2.4.2 — 2026-11-05

**Windows CI now builds the same bundle as Linux and can test the executable.**

- `build/bundle.mjs` normalizes CRLF before its import stripping and `pageHtml()`
  terminator search, so a Windows checkout no longer fails with
  `end of pageHtml() not found`.
- Windows unit tests now accept PATH-resolved executables (`echo.exe`), use a real
  outside temporary directory for the symlink escape, and skip the POSIX `0600`
  assertion where NTFS does not expose those bits. Behavior assertions are unchanged.
- 169 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.
- The tag workflow builds and smoke-tests `Freeway-2.4.2-windows.zip` on
  `windows-latest` and attaches it to the release. No app runtime behavior change.
- 2.4.2 desktop; 2.4.2-cloud on production and preview; URLs unchanged.

## 2.4.1 — 2026-11-04

**Node 22 CI now finds the unit tests.**

- Node 22 treats `node --test lib` as a missing module, so the first 2.4.0 Linux CI
  run failed before any test ran. The unit suites now receive the individual test files:
  `test.yml`, `release.sh`, `npm test` and `AGENTS.md` use `lib/*.test.mjs`; the Windows
  workflow uses PowerShell discovery because that shell does not expand the glob.
- No runtime behavior changes: 2.4.1 carries the same same-provider retries as 2.4.0.
- 169 units, 24 CLI, 21+21 simulation and 24 cloud checks pass on Node 22; the release
  script also passes them on Node 26.
- 2.4.1 desktop; 2.4.1-cloud on production and preview; URLs unchanged.

## 2.4.0 — 2026-11-04

**Cloud turns retry another free model inside the selected provider.**

- The Worker now builds a same-provider chain capped at three models. OpenRouter uses
  its live free catalog; allowlist providers use their seeded fallbacks or `/models`.
- Retries happen only before streaming starts and only for network errors, `404`, `429`
  and `5xx`. `400`, `401`, `402` and `403` stop immediately. Image and tool turns stay
  on the selected model.
- A successful retry reports `retriedFrom`; the page shows `retried from <model>`.
- Added `.github/workflows/test.yml`: all five suites on every push to `main` and pull
  request, after rebuilding both bundles.
- Live smoke: local, production and preview keyless OVHcloud passed. Keyed paths were
  skipped because no keys were configured. Cloud file smoke checks remain pending, and the
  Windows archive was rebuilt but could not be launched from the Linux VM.
- 169 units, 24 CLI, 21+21 simulation and 24 cloud checks pass.
- 2.4.0 desktop; 2.4.0-cloud on production and preview; URLs unchanged.

## 2.3.5 — 2026-11-04

**Freeway is the project name everywhere.**

- The source tree is now `freeway/`; release, push, E2E and documentation paths follow it.
- The GitHub repository is now `zakker111/freeway`, with its description updated to match
  strict provider selection. The local folder, repository and product name agree.
- The OpenRouter provider, its API endpoints and its environment variables keep their names;
  they name a provider, not this project. Historical changelog entries and the pre-2.0
  `OpenRouterChat` data-folder migration are retained so existing installs keep their settings.
- 2.3.5 desktop; 2.3.5-cloud on production and preview; source, GitHub-source and Windows
  archives rebuilt.

## 2.3.4 — 2026-11-04

**The provider you choose is the only provider used.**

- A failed, rate-limited or unavailable turn no longer hands the conversation to another
  provider. The desktop app and the cloud Worker now contact only the selected provider;
  changing provider is a user action.
- Same-provider model retries are unchanged: OpenRouter can still use its `models` array and
  the app can retry another free model within the chosen provider.
- New regression coverage covers a keyed OpenRouter failure with a usable Groq key in both
  editions; it fails if Groq is called. The retry log replaces the old fallback-log label.
- 169 units, 24 CLI, 21+21 simulation and 20 cloud checks pass.
- 2.3.4 desktop; 2.3.4-cloud on production and preview; source, GitHub-source and Windows
  archives rebuilt.

## 2.3.3 — 2026-11-04

**A keyless turn stays on the keyless provider.**

- If OVHcloud is the chosen provider, a rate-limited or failed turn no longer falls back to a
  keyed provider. The provider label and the answer always agree; the user sees OVHcloud's own
  limit instead of a silent switch.
- The desktop fallback order treats an anonymous provider as terminal, and the cloud Worker
  builds no cross-provider attempts when the primary is anonymous.
- New unit coverage for `fallbackOrder('ovh', …)` and a cloud check where OVHcloud is
  rate-limited while OpenRouter has a deployment key; both fail if the turn moves.
- 169 units, 24 CLI, 21+21 simulation and 19 cloud checks pass. Browser and real D1/R2 suites
  were last green on 2.3.2 and are unchanged by this server-side fix.
- 2.3.3 desktop; 2.3.3-cloud on production and preview; source, GitHub-source and Windows
  archives rebuilt.

## 2.3.2 — 2026-11-04

**A sample page in Files, and a cloud shell that cannot stay stale.**

- Files → **Sample** writes `sample/index.html` and `sample/style.css` into the
  workspace and opens the result in Preview. Desktop reads both files from disk and
  previews them with relative CSS inlined; the cloud writes the same two files into the
  browser workspace. The preview remains sandboxed, with no same-origin access.
- Removed the remaining desktop-only `pins` lookup from the cloud `saveThread()` path.
  The page test now isolates individual functions and rejects pin references in both
  `renderFiles()` and `saveThread()`.
- Replaced the cache-first cloud shell with a network-first `freeway-shell-v3` service
  worker: navigations refresh from the network, `/api` and `sw.js` are never cached,
  old shells are deleted, and registration checks updates with `updateViaCache: 'none'`.
- Fixed the desktop local preview so workspace HTML is rendered as `srcdoc`; relative
  stylesheets are inlined, and the frame keeps `allow-scripts allow-forms allow-popups`
  without `allow-same-origin`.
- 168 units, 24 CLI, 21+21 simulation, 18 cloud, 14 browser and 10 real D1/R2 checks
  pass, plus a live production smoke check. The Windows 2.3.2 executable was cross-built
  with Node SEA but cannot be launched on this Linux VM.
- 2.3.2 desktop, GitHub-source and Windows archives; 2.3.2-cloud on production and preview. URLs unchanged.

## 2.3.1 — 2026-11-04

**Release audit: links, files and artifacts.**

- Checked the public production and preview pages, the local desktop page, all provider
  console links, and the source/archive links. The private GitHub repository correctly
  returns 404 without credentials; its owner can open it while authenticated.
- Fixed the README's stale 2.2.2 download/tag/self-check text and added Z.AI and Cloudflare
  Workers AI to the opening provider list.
- Rebuilt the normal, GitHub-source and Windows executable archives and verified every ZIP
  and checksum. No provider behavior changed in this refresh.
- 166 units, 24 CLI, 21+21 simulation, 18 cloud, 13 browser and 10 real D1/R2 checks pass.

## 2.3.0 — 2026-11-04

**Two more free hosts, in both editions.**

- **Z.AI** joins as a one-key, one-model provider: only `glm-4.7-flash` is admitted, on its
  standing free tier. No paid model or credit balance is reachable through it.
- **Cloudflare Workers AI** joins with its free daily Neuron allowance. It is the first
  provider that needs two credentials: an API token and the 32-character Account ID used in
  its API URL. The desktop stores the account beside the key in config; the cloud edition
  keeps it in the tab's `sessionStorage` and sends it as `x-provider-account`; deployments may
  instead set `CLOUDFLARE_ACCOUNT_ID`.
- Both editions share the same ten hosted providers. A key without its account, or an
  account without its key, is rejected with a clear message before any upstream request.
- Browser and Worker tests cover the account fields, provider parity and both missing-credential
  responses. All suites, archives, production and preview are refreshed for 2.3.0.

## 2.2.2 — 2026-11-04

**The Health panel fits its rail.**

- All five rail tabs stay on one line at the normal 330 px desktop width; the close
  button is pinned right, and “Secrets” and “Preview” are no longer ellipsized.
- Cloud Health rows now put the provider or model name above its status and limit text.
  Long names such as “Gemini (AI Studio)” and “OVHcloud (no key)” no longer truncate to
  make room for the key/plan string on the same line.
- The page test now guards `flex-wrap: nowrap` and shrinkable rail tabs, so the Health tab
  cannot silently fall onto its own row again.
- 163 units, 24 CLI, 21+21 simulation, 17 cloud, 13 browser and 10 real D1/R2 checks.

## 2.2.1 — 2026-11-04

**The Files list survives an upload.**

- Uploading a browser file repainted the cloud Files list through a row builder that
  referenced `pins`, a desktop chat-pin variable that does not exist in this page. The
  upload itself succeeded, but the repaint threw and the list could stop updating. The
  cloud file rows no longer touch the desktop pin code; the chat-history pin code is
  unchanged.
- `lib/pages.test.mjs` now isolates `renderFiles()` and fails if it references chat pins
  again, so this cannot return silently.
- Found by a real-browser Playwright run of the cloud page under its production CSP:
  13/13 checks pass, including upload, download, IndexedDB reload, sandboxed HTML preview,
  browser upload/save/delete, remote-preview fallback and workspace writes.
- 161 units, 24 CLI, 21+21 simulation, 17 cloud and 10 real D1/R2 checks remain green.

## 2.2.0 — 2026-11-04

**Files in the browser.**

- The cloud Files panel can upload text/HTML/SVG, download the editor, and preview `.html`,
  `.htm` or `.svg` in a sandboxed `srcdoc` iframe. The sandbox deliberately omits
  `allow-same-origin`, so an uploaded page cannot read the session or call this site's API.
- The browser workspace moved from one localStorage string to IndexedDB; an existing
  `orc.files` map is copied forward once. Uploads are capped at 400 KB there.
- **Browser files stay in this tab.** The cloud Files panel lists, opens, saves, deletes,
  downloads and previews files from the browser workspace; nothing is uploaded to the Worker.
- Remote URL preview now says that many sites refuse embedding and offers an open-in-new-tab
  link, instead of leaving a blank frame unexplained.
- The Worker creates tables before indexes and tracks schema readiness per database binding,
  which also makes the file API testable against a fresh database.
- Cloud suite grows from 14 to 17 checks, including per-browser isolation, traversal, binary
  rejection and foreign-origin refusal.

## 2.1.1 — 2026-11-04

**Release refresh.** No behaviour change: the single file, the `.exe` and all three archives
were rebuilt at 2.1.1, both cloud environments redeployed, and `CURRENT-LINK.txt` rewritten so
the public links and checksums match the files. The 2.1.0 keyless first run is unchanged.

## 2.1.0 — 2026-11-04

**A first run that does not begin with a key.**

- Both key dialogs now offer **Try OVHcloud — no key** whenever an `anonymous` provider is
  configured. One click selects it, loads its free models and drops into the composer; no
  sign-up, card or key is involved. The provider choice is saved, the demo budget stays
  visible in the plan limits before the first send.
- The button hides itself when the active provider is already keyless, so the dialog never
  offers a no-op.
- Desktop: the file-attachment listener moved out of `start()`. That function runs again
  after a key is saved, so each save used to register another listener and attach the same
  file twice.
- Version 2.1.0 on the desktop app, both cloud environments and all three archives.

## 2.0.1 — 2026-11-04

**Publish-readiness pass.**

- `cloud/package-lock.json` now identifies as `freeway-cloud` 2.0.1. It still said
  `cloud@1.0.0`, so a clean `npm ci` started from a package that did not match
  `cloud/package.json`.
- `release.sh` bumps the cloud package and its lockfile alongside `app.mjs`,
  `package.json` and `cloud/worker.mjs`, so the next release cannot drift again.
- `.gitignore` covers `Freeway.exe` and the generated single-file bundles. It still
  ignored `OpenRouterChat.exe`, which risked committing a 96 MB binary.
- README: the config-folder bullet is readable, the key table names all eight hosted
  providers (OVHcloud is keyless), the file table lists every module in `lib/`, and the
  `.exe` and tag examples say 2.0.1.
- AGENTS.md and RELEASING.md say five suites, because the cloud suite has been part of
  every release since 1.14.
- No runtime behaviour changed: the 2.0.0 suites remain the regression baseline.

## 2.0.0 — 2026-11-04

**The app is now Freeway.**

- The name was describing one provider while the product supported eight hosted
  providers plus local Ollama. Freeway is the product; OpenRouter remains one
  provider inside it.
- Renamed everywhere visible: window title, header mark, PWA manifest and icons,
  transcript headings, export filenames, Windows executable, single-file bundles,
  archives and documentation.
- Existing data is preserved. The first 2.0 run copies an `OpenRouterChat` config
  folder to `Freeway`; if that copy fails, the old folder stays in use. Browser
  storage keys intentionally remain `orc.*`, so saved chats and settings survive.
- Older chat JSON exports remain importable; new exports identify as `freeway`.
- New artifacts: `freeway.mjs`, `freeway.cjs`, `Freeway.exe`, and
  `Freeway-2.0.0*.zip`. Production and preview URLs are unchanged.
- No model, provider, image, retry, tool or cloud behaviour changed. The 1.60.0
  suites remain the regression baseline.

## 1.60.0 — 2026-11-04

**See an image, and know exactly when a limit lifts.**

- Both composers accept one PNG, JPEG or WebP image per turn. The browser resizes it to at
  most 320 KB before sending; the desktop and cloud validate the same data-URL shape, so a
  hand-written request cannot smuggle a remote URL, a GIF, or a multi-megabyte payload.
- Image turns are offered only to OpenRouter free models whose live catalog advertises image
  input. Picking a text-only model, or switching to another provider, returns an actionable
  400 instead of silently dropping the picture. Attaching an image in either page switches
  to the first free vision model when necessary.
- Images survive compaction, local storage, D1 thread saves, branch, reopen and rendering.
  Only the two newest pictures are resent upstream; older previews stay visible in the chat.
- OpenAI/OpenRouter `image_url` content parts are built in one shared helper and covered by
  unit tests plus a cloud test that proves a vision model receives the picture and a
  text-only model is never called with it.
- Phase 2's retry contract ships in the same release: provider `Retry-After` is forwarded
  exactly, visitor budgets reset at UTC midnight, and both Health panels show the real
  cooldown plus each provider's published request limits.
- 159 units, 24 CLI, 21+21 simulation, 14 cloud checks.

## 1.51.1 — 2026-11-04

**Copy caught up with the provider table.**

- The cloud notice, PWA description, README and `CURRENT-LINK.txt` still said "six
  providers"; both editions ship eight hosted providers, and the desktop adds Ollama.
- The README's cloud paragraph now lists `AION_API_KEY` and says OVHcloud needs no key, and
  the cloud notice no longer claims the browser has no files panel.
- The degraded-state provider fallback in both pages carries `limitLines`, so a failed
  `/api/providers` cannot render an empty "What this plan allows" list.
- 137 units, 24 CLI, 19+19 simulation, 11 cloud checks.

## 1.51.0 — 2026-11-04

**The plan labels now carry their numbers.**

- Every provider declares `limits` — requests per minute, day or month, and tokens per day —
  and `limitLines()` turns them into short lines. Providers that publish no fixed number
  (Gemini, Mistral) say so instead of borrowing another provider's cap; OVHcloud's demo and
  local Ollama are named as such.
- Desktop: the key dialog lists what the plan allows, and the Status panel gains a **Free
  plans** section with each provider's plan label and caps.
- Cloud: the key dialog and Status panel show the same list, fed by `providerList()`.
- `limitLines` is in `publicView` and the Worker's config, and the drift test compares the
  lists between editions, so one number cannot differ between Windows and the web.
- 137 units, 24 CLI, 19+19 simulation, 11 cloud checks.

## 1.50.0 — 2026-11-04

**No surface says "free tier" any more.**

- Provider notes in both editions open with `Free plan:` and keep their numbers; those notes
  are what the picker tooltip and the key dialog show.
- Desktop: the policy tooltip names the plan, the key dialog says "the free plan needs no
  card", and the quota pill reads `Groq · free · daily quota` instead of `Groq · free tier`.
- Cloud: the badge beside the model picker carries the plan label, and the model count reads
  `10 free models`.
- A unit test fails if any provider note says "free tier" again; the cloud drift check holds
  the Worker's notes to the same rule.
- 136 units, 24 CLI, 19+19 simulation, 11 cloud checks.

## 1.49.0 — 2026-11-04

**"Free" now says which kind of free.**

- `freePlanLabel()` turns the machine field into words — `free · always`, `free · daily quota`,
  `free · monthly quota`, `free · no key`, `free · local` — and `publicView` and the Worker's
  `providerList` carry it as `planLabel`.
- The desktop provider picker reads `Groq — free · daily quota`, and still appends `· add key`
  when a hosted provider has none. The policy pill next to the model picker shows the same
  wording and keeps the provider's note as its tooltip.
- The cloud picker names the plan in each option, so a visitor can see that OVHcloud needs no key
  and that Cohere's allowance is monthly rather than daily.
- An unknown plan value renders as the neutral `free plan`; it never implies an unlimited tier.
- A test pins all five labels, checks every provider's `publicView` agrees with its `freePlan`,
  and the cloud drift check now compares wording as well as plan and id.
- 135 units, 24 CLI, 19+19 simulation, 11 cloud checks.

## 1.48.0 — 2026-11-04

**A keyless provider: OVHcloud's public endpoint, and the code to keep it honest.**

- `ovh` joins both tables at `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1`. It needs no
  key, no signup and no card: the endpoint answered a keyless chat request with HTTP 200 while
  this release was built. Free plan: `anonymous`, 2 requests a minute per model.
- The allowlist keeps the roster to chat models — Llama 3.3, Mistral Nemo and Small, the Qwen 3.x
  family, gpt-oss — while embeddings, guard, TTS, Whisper and diffusion ids are denied.
- `headersFor` and the Worker's request builder now omit `authorization` entirely for an
  anonymous provider, instead of sending a malformed `Bearer ` header.
- Keyless means no shared secret to fence: the origin fence and per-visitor budget apply only to
  `source: 'server'`, so an anonymous turn cannot spend the owner's quota because there is none.
- Anonymous providers stay out of automatic fallback. Two requests a minute is a demo budget,
  and a silent chain would burn it where nobody can see.
- The page says "no key needed" and never opens the paste-a-key dialog for OVHcloud.
- 134 units, 24 CLI, 19+19 simulation, 9 cloud checks.

## 1.47.0 — 2026-11-04

**Aion Labs is provider number eight, and "is it free?" is now a field instead of an argument.**

- `aionlabs` joins the table: `https://api.aionlabs.ai/v1`, allowlist `/^aion-labs\//i`, image,
  video, embed, TTS and audio ids denied. Free tier is 15 requests/min and 20,000 tokens a day,
  no card — a standing tier, not a credit.
- Every provider now declares `freePlan` (`standing-tier`, `daily-quota`, `monthly-quota`,
  `anonymous`, `local`), and a test fails if the field is missing or ever says trial or credit.
  That is the rule from `AGENTS.md` made mechanical.
- `publicView` and the cloud `providerList` expose the plan, so a page can say why a provider is
  free without hard-coding the reason twice.
- A paid-plan refusal from upstream (HTTP 402) is now `no_free_plan` with a plain sentence —
  never a generic "no credits", and never a silent retry.
- The `PROVIDERS` tables in `lib/providers.mjs` and the Worker are compared in `cloud/test.mjs`:
  same ids, same free plans, so a provider can no longer ship to one edition only.
- Deliberately absent, now written down in the provider header: Model Studio (90-day quota then
  billed), ModelScope (phone-verified signup), and the card-gated credit services.
- 133 units (was 131), 24 CLI, 19+19 simulation, 9 cloud checks.

## 1.46.0 — 2026-11-04

**The two editions now share one shell.** The cloud page had its chats in a centred dialog while
Windows kept a panel down the left side; the same app therefore looked different depending on
where you opened it.

- The cloud edition gains the desktop's chats panel: search, +, ×, the list with pin and delete,
  and a chat count in the footer, docked down the left edge at 268 px.
- Same rule at both sizes as the desktop: a docked column above 900 px, an off-canvas drawer with
  a backdrop below it, and the preference remembered in `localStorage`.
- The header's **Chats** button and the settings shortcut now open the panel; Alt+H toggles it;
  the palette's "Your chats" row opens it; opening a chat closes the drawer but leaves a docked
  column alone.
- The old `historyDialog` is gone rather than left unused, so there is one way to reach a chat.
- `lib/pages.test.mjs` now asserts both pages ship the same panel ids, anchored to the left edge
  and before the app column, and that the cloud page has no chats dialog.
- 131 units (was 128), 24 CLI, 19+19 simulation, 7 cloud checks.

## 1.45.0 — 2026-11-04

**A visitor can see the shared-key budget instead of meeting it as an error.** 1.44.0 made the
deployment key expensive to abuse; this release makes the rule legible before a turn is refused.

- New `GET /api/budget` reports `{active, limit, used, remaining, day}` for the calling address:
  private and no-store, and it never spends a turn — reading it twice leaves the count alone.
  On a deployment with no key it answers `active: false` rather than 401.
- `budgetRow()` is now shared by the report and by `takeBudget`, so the number shown and the
  number enforced cannot drift.
- The Status panel's **Shared key** row reads `yes · 1024 tokens/turn · N of 40 turns left
  today`, refreshed at boot, when the panel opens, and after every answer.
- `cloud/test.mjs` grew to 7 checks: the report is accurate before and after a turn, a second
  read spends nothing, the deployment key never appears in it, and a keyless deployment reports
  an inactive budget.
- 128 units, 24 CLI and 19+19 simulation checks unchanged.

## 1.44.0 — 2026-11-04

**A deployment key is fenced, budgeted and capped.** The owner's key in Sites → Secrets is what
lets the site answer without a visitor pasting one, and it is also the only way a stranger can
spend the owner's free quota. Turns that spend it are now the guarded ones; a visitor's own key
is left alone.

- `/api/chat` refuses a deployment-key turn whose `Origin` is another site (403
  `foreign_origin`). Checked only when `APP_ORIGIN` is set, so the local harness still runs.
- A per-visitor daily budget in D1 (the new `budget` table, UTC day + `cf-connecting-ip`): 40
  turns by default, overridable with `VISITOR_DAILY_LIMIT`. Past the line the reply is a 429
  `visitor_budget` that points the visitor at their own key. A missing database or IP allows
  the turn, because neither is the visitor's fault.
- `max_tokens` on a shared-key turn is capped at 1024 whatever the page asks for.
- `/api/config` reports `guard {deploymentKey, perVisitorPerDay, turnTokens, originFence}` and
  the cloud Status panel shows a **Shared key** row, so the rules are visible before they bite.
- `cloud/test.mjs` is new: 5 checks that run the real Worker against a mock upstream and a
  `node:sqlite` D1 — the config guard, a foreign origin, the 1024 cap with no key in the reply,
  the budget with an unaffected neighbour, and a browser-key turn that is neither fenced nor
  budgeted. 128 units, 24 CLI and 19+19 simulation checks unchanged.

Two faults the new test found and this release fixes: the model catalog ignored
`OPENROUTER_BASE_URL` (a local harness read the live catalog), and the isolate cached one
app per client id, so a second `env` inherited the first one's key and database.

## 1.43.2 — 2026-11-04

**The closed-tab rescue is enforced by the suite**, not by a probe someone has to remember to
run.

- `test/simulate.mjs` gained a `slow` upstream mode: one delta, a 700 ms pause, then the rest.
  The new check hangs up on that first delta, waits for the teardown, and asserts the chat
  exists with the question and the partial answer.
- 19 simulation checks (was 18), on both `app.mjs` and the single-file build; 128 units and 24
  CLI checks unchanged.
- No application code changed: this release makes 1.43.1's behaviour regression-proof.

## 1.43.1 — 2026-11-04

**A closed tab no longer eats the answer.** When the connection is already gone — tab closed,
phone asleep, network dropped — the app creates the chat itself instead of waiting for a save
that will never arrive.

- `POST /api/chat` already kept a *draft* for a chat that existed. A brand-new chat had no
  thread to attach it to, so a first answer that landed after the tab died was lost.
- The stream's teardown now stores a thread for that id when none exists yet: the messages
  that were sent plus the text that arrived, with its model and usage.
- Only when the client is gone, so a live tab's own save still wins and a finished turn cannot
  raise a stale-revision question.
- Verified against a mock upstream that pauses between chunks: aborting on the first delta
  leaves a chat holding the partial answer at `rev 1`, while a completed turn with a live
  client still saves nothing by itself (`404`), which is the intended division of labour.
- Not covered by an automated test: the timing needs a deliberately slow upstream, so this is
  probe-verified rather than in the suite.

## 1.43.0 — 2026-11-04

**Chat housekeeping without the mouse.** Ctrl+K now carries **Rename this chat…** and
**Delete this chat…** in both editions, next to **Pin or unpin this chat**.

- A renamed chat keeps its name. The desktop stores `customTitle` and saves it as the thread
  title; the cloud ties its override to the chat id, so a new chat cannot inherit it. A saved
  title that no longer matches the first message is read back as deliberate, which means
  chats renamed today reopen correctly with no schema change and older chats are unaffected.
- Delete uses the existing confirmed delete path and clears the title override first, so the
  next chat starts with a fresh name.
- Both palette rows report the outcome: the desktop in its status line, the cloud in its
  banner. The desktop's debounced save still sends `ifRev`, so renaming from a stale tab goes
  through the same conflict question as editing a message there.
- Tests: 124 units, CLI 24/24, simulation 18/18 on `app.mjs` and on the single-file bundle;
  the page test still enforces one definition per function name and no dangling element ids.

## 1.42.1 — 2026-11-04

- **Fixed: pinning a chat in the cloud edition pinned a model instead.** The cloud page declared
  `togglePin` twice — once for chats, once for the model picker. The second declaration wins in
  JavaScript, so the ☆ on a chat row wrote a model id into the model-pin list, repainted the model
  picker and left the chat list untouched. The model version is now `toggleModelPin`, and the chat
  pin behaves as labelled: it toggles 📌 on the row and survives a reload.
- **New guard so it cannot come back quietly:** `lib/pages.test.mjs` checks both pages for
  duplicate top-level function names, `$("id")` lookups that point at no element, and chat/model
  pins sharing one storage key. A second declaration is invisible to the browser and to
  `node --check`, so only a test like this catches it.
- Nothing else changed: the audit found no dead functions, no dangling element ids, no unescaped
  titles (rows are built with `textContent`), and SQL stays parameterised with `ESCAPE '\\'`.

## 1.42.0 — 2026-11-04

- **Ctrl+K now switches chats, not only commands.** Each saved chat appears as **Open chat: …**
  above the provider entries, so `Ctrl+K`, a few letters of the title and `Enter` opens a
  conversation without touching the sidebar or the chat list dialog. Both editions.
- The switcher reads the list the page already loaded, so it costs no request: the desktop uses
  `state.threads` from `/api/threads`, the cloud uses its browser copy (which search has just
  hydrated with saved-chat hits). The newest 50 are offered — past that, the search box is the better
  tool, and the palette filter matches the title anyway.
- Nothing else in the palette moved: commands, providers and their shortcut hints render exactly
  as before, and the list still walks with ↑/↓ and closes on Esc.

## 1.41.0 — 2026-11-04

- **A cloud search covers every saved chat in this browser.** The local history is filtered on
  `lower(title)` and `lower(messages)`, so a chat older than the page's 200-chat copy still turns
  up. Results are merged into the local copy, which means an old hit opens, exports and pins
  exactly like a fresh one.
- **Wildcards are escaped.** SQLite treats `%` and `_` as wildcards, so searching `50%` would have
  matched every chat. `likePattern()` escapes `\`, `%` and `_` and the query declares `ESCAPE '\'`;
  it is exported so the escaping is checked outside the Worker.
- Search stays local and a failed request leaves the results on screen.

## 1.40.0 — 2026-11-04

- **Search looks inside the conversation, not only at the title.** The desktop sidebar filtered
  titles locally and never used the server's search, so a word that appeared only in an answer was
  invisible. Typing now filters titles instantly and, after a 250 ms pause, asks
  `/api/threads?q=` for message-text matches and merges them into the same list.
- **The cloud chats dialog has a search box again — for the first time.** It filters the title and
  every message, in the browser, over all 200 chats the page holds, with a count badge that still
  reports the full history and a "No chat matches that search." state instead of the new-chat hint.
- Search is case-insensitive and matches substrings, so a partial word is enough; the desktop store
  already indexed message text server-side, this release is what finally uses it.
- Unit test added: `list('kubernetes')` finds a chat whose title says "Unrelated title" but whose
  body mentions the word, and is case-insensitive.

## 1.39.0 — 2026-11-04

- **The cloud edition can hand its chats to the desktop app.** Settings → **Export chats (.json)**
  downloads every saved chat in the exact shape the desktop's existing **Import…** writes and
  reads, so the desktop left panel shows chats that started on the site — no key, no sign-in, no
  conversion step.
- **Ids are made desktop-safe and stable.** The export keeps an id the desktop's pattern accepts
  and derives one deterministically otherwise, so importing the same file twice updates the same
  chats instead of leaving a second copy beside each one.
- The command palette gained **Export all chats for the desktop app**, and the banner tells you
  where the file goes next.
- Deliberately not automatic: the site and the app still keep separate stores, because pulling a
  local file needs no credentials and cannot leak browser history. Nothing leaves either side until you
  click export or import.

## 1.38.0 — 2026-11-04

- **The cloud edition stopped at 30 chats.** Saving the 31st silently deleted the oldest, and the
  list only ever asked for 30. Retention and the listing ceiling are now **200 per browser**, and
  the list query is bounded by that same constant instead of a second hard-coded number, so the
  server can no longer prune a chat it still advertises.
- **The cloud chats list threw before it drew anything.** `renderHistory()` used `pins` and a `pin`
  button without ever defining either, so opening the list raised `ReferenceError: pins is not
  defined` and the dialog stayed empty — exactly the "where are my chats" symptom. Both are now
  defined: every row gets the ☆/📌 pin toggle the desktop panel already had, and pinned chats show
  their marker in the title.
- **The browser copy holds the same history.** The local merge used `.slice(0, 30)`; it now
  keeps 200, so a reload no longer hides older chats that still exist.
- Desktop is unchanged: it already listed every saved chat, with no cap on either side.

## 1.37.0 — 2026-11-04

- **The saved-chats panel is there from the start.** It stays docked on the left in wide windows
  and no longer collapses itself when you open a chat or start a new one; that behaviour was making
  the list vanish right after you used it.
- **It can be toggled at any width.** The ☰ button used to be hidden above 900 px, so a wide window
  had no way to bring the list back. It is always visible now, there is an × in the panel header to
  hide it, and the choice is remembered (`openrouter.sidebar`). Narrow windows still get the drawer
  with a backdrop, which now also remembers whether you left it open.
- The command palette gained **Show or hide the chats panel**, so no mouse is needed.

## 1.36.0 — 2026-11-04

- **Ollama is a provider now, desktop only.** `ollama serve` on this machine appears in the provider
  switcher as **Ollama (local)**; its installed models come from `GET /v1/models` and chat goes to
  the same OpenAI-compatible endpoint. No key, no sign-in, nothing leaves the machine.
- **It is free by definition**, so it sits outside the pricing gate and the allowlist entirely: a
  local id can never be a paid id. It is also deliberately outside the cross-provider fallback — a
  local model id means nothing to a hosted API, and a stopped daemon is not someone else's turn.
- The switcher probes the daemon (800 ms, cached 5 s) and labels the entry **— not running** when it
  is off, so a dead daemon cannot look like a rejected key. The policy pill reads `local · free`.
- The cloud edition cannot offer this: a Worker cannot reach `127.0.0.1`. It keeps the six hosted
  providers, and the two editions are otherwise unchanged and identical.

## 1.35.1 — 2026-11-04

- **Paid mode is not happening.** The roadmap listed "optional paid-model mode, clearly labelled and
  off by default", but that contradicts the rule the whole app is built on — a priced model id is
  never sent. The owner chose free-only, so the item is marked rejected in `TODO.md` and invariant 1
  in `AGENTS.md` now says so in as many words, to stop it being reintroduced by accident.
- No code changed; the cloud build only carries the new version stamp.

## 1.35.0 — 2026-11-04

- **The cloud Status panel is now a per-model status page**: alongside requests, failures, tokens
  and the free quota, each model that answered gets a row with its answer count, the last latency
  and the average, so a slow model is visible before the next send.
- The desktop rail already reported answering models, latency and cooldowns; this is the same idea
  in the edition that had only totals.

## 1.34.0 — 2026-11-04

- **The desktop model picker caught up with the cloud one.** It now groups results into Pinned,
  Recent and All free models, puts a `☆`/`★` on every row, remembers the last eight models you
  chose, and walks the list with ↑/↓ and Enter while the search box keeps the focus.
- Pins and recents are per-browser view state (`openrouter.modelPins`, `openrouter.modelRecents`),
  the same design as chat pins, and the search + filters still apply inside every group.

## 1.33.0 — 2026-11-04

- **Every answer says what it cost.** The Worker now asks OpenRouter for `usage.cost`, so each
  reply's meta reads `free` for a free model or `$0.000123` if anything was ever charged — the
  desktop app answers the same way, and falls back to `free` for `:free` model ids when a provider
  sends no cost.
- **Pin a chat.** A `☆` on each saved chat pins it (`📌`, pinned chats sort above recent ones,
  another click unpins). Pins live in the browser (`localStorage`) in both editions, so they do not
  travel with a saved chat; that is deliberate, since pinning is a view preference.
- The command palette gained **Pin or unpin this chat**, so a pin needs no mouse.

## 1.32.1 — 2026-11-04

- The footer hint in both editions still advertised `Ctrl+K models`; it now reads
  `Ctrl+K commands · Ctrl+M models`, matching the shortcut that actually does each thing.

## 1.32.0 — 2026-11-04

- **Ctrl+K is a command palette** in both editions: filter by typing, arrow keys move, Enter runs,
  Esc closes. It lists new chat, the model picker, Settings, provider key, prompts, export, every
  rail panel (cloud), Files/secrets (desktop) and one entry per provider.
- The model picker keeps a shortcut of its own on **Ctrl+M**, so nothing that used to be one
  keystroke away needs a mouse.
- Same wording and the same dark styling in both editions.

## 1.31.1 — 2026-11-04

- **The quota meter no longer needs a deployment key.** `/api/quota` reads the visitor's pasted
  OpenRouter key when the deployment has none, sent as `x-provider-key` for that call only, so the
  header pill and the Status panel show real numbers in the plain browser-key setup too.
- Both live environments have no server key, so before this they always fell back to the free
  model count.

## 1.31.0 — 2026-11-04

- **The quota pill tells the truth.** `GET /api/quota` reads OpenRouter's per-key usage (numbers
  only, never the key) and the header shows how many free requests are left today, refreshed at
  most once a minute and again after each answer.
- **The Status panel is a usage meter**: requests, answered, failed, last time, tokens in, tokens
  out, this chat's total, and the free quota left today — so a rate limit is visible before it
  bites.
- The desktop app already showed tokens and `free today` in its footer; this brings the cloud
  edition to the same picture.

## 1.30.0 — 2026-11-04

- **Install it like an app.** A manifest and a cached shell mean the cloud edition can be added
  to a phone's home screen and reopens instantly, even with a flaky connection.
- The shell (page, manifest, icons) is cached; `/api/*` is never cached, so an answer is never
  served stale.
- The page registers the worker after first paint, so installability never slows a cold load.

## 1.29.2 — 2026-11-04

- **A Chats button in the header, with the number of saved chats on it.** The list existed but
  was only reachable through Settings, so it looked like there was no history at all.
- Clicking a chat reopens it; the dialog is now titled “Your chats”, and `Alt+H` opens it.

## 1.29.1 — 2026-11-04

- **Cloud stays guest-only.** Header controls are visible without opening Settings, and chats,
  files and tab keys stay in the browser. There is no sign-in state to collide with the
  workspace.

## 1.29.0 — 2026-11-04

- **Cloud chats live in the browser.** The cloud edition keeps saved chats in `localStorage`
  and never uploads them to the Worker. A second browser starts its own history.
- **No server-side sign-in.** The page has no sign-in form and no user records; chats and
  browser files stay in the tab's browser storage.

## 1.28.0 — 2026-11-04

- **A turn is no longer lost when one provider says no.** The chosen provider is tried
  first; rate limits, exhausted credits, a rejected key or a withdrawn model hand the same
  conversation to the next provider that has a key — OpenRouter, then Groq, Gemini, Mistral,
  Cohere, SambaNova.
- Each provider picks its own free model, because an id that is free on one service is not a
  free id on another. OpenRouter-only fields (`usage`, the `models` array) never follow the
  turn to another API.
- Nothing is streamed until a provider accepts, so you get one clean answer — and both pages
  say who actually replied. The cloud edition only uses keys the deployment holds: a key you
  pasted is never offered to a different service.

## 1.27.0 — 2026-11-04

- **Dark theme for sore eyes.** Near-black page and cards, grey secondary surfaces and
  borders, soft-white text — never pure white on pure black, so long sessions strain less.
  Primary actions (Send, Save) are light fills with dark text so they still stand out.
- Same tokens, same layout, same quick starts in both editions — only the palette flipped
  from light to dark.

## 1.26.1 — 2026-11-03

- **Back to white, grey and black.** The green accent is gone: the page is white, secondary
  surfaces and borders are grey, and text plus the primary buttons are black. Warn and danger
  states are grey fills with dark text and keep their labels, so errors still read as errors.
- Same tokens, same layout, same quick starts — only the palette changed.

## 1.26.0 — 2026-11-03

- **The interface is no longer black.** Paper surfaces, a single sage accent for the one real
  action, and three quiet state tints (info, warning, error) replace the all-dark theme. Everything
  comes from ~25 CSS tokens at the top of the stylesheet, so the whole look can be retuned in one
  place — and the cloud page uses the same tokens.
- **Clearer hierarchy.** Your message keeps the same left column but now reads as a soft tinted
  panel; answers are cards with calmer borders and no double borders; headings, lists and quotes
  inside an answer line up on one rhythm.
- **Quick starts on the empty screen.** Four chips (explain an error, summarise, review code,
  commit message) put a usable prompt in the box without sending anything; an existing draft is
  kept and the starter goes in front. Same four chips in the cloud edition, including the empty
  screen rebuilt when you switch provider.
- **Less visual noise.** Thin scrollbars, softer shadows instead of full-screen black modals,
  a labelled brand dot, segmented-style rail tabs, and hover states that stay readable instead of
  flipping to white text on black.
- **Mobile tidying:** wider bubbles on narrow screens, shorter model chip, 36 px tap targets.
- No behavioural change: every route, every keyboard shortcut and every guard is untouched, and
  all four suites still pass (113 unit, 24 CLI, 16 simulation, 16 against the single file).

## 1.25.8 — 2026-11-03

- **Closed a hole in the free-only promise.** If OpenRouter's model catalog could not be loaded,
  the app used to forward whatever model id the client asked for — including a paid one — because
  nothing had been priced yet. It now answers `502` and says the catalog is unavailable, and it
  falls back to the last catalog it did load rather than an empty one.
- **A rejected OpenRouter key is reported as a rejected key** during the catalog fetch instead of
  being swallowed into "no suitable free model".
- **`isAllowedModel` no longer pretends to vet OpenRouter.** Its pricing branch waved through any
  id that did not literally end in `-paid-marker`; it now fails closed, so it can never be
  mistaken for the real pricing check (which lives in `lib/models.mjs`).
- Tests: new coverage for both paths — 113 unit, 24 CLI, 16 simulation checks.

## 1.25.7 — 2026-11-03

- **Token totals now survive a restart.** Each saved message keeps its `usage`, so reopening a
  chat rebuilds the footer from the messages instead of showing zero tokens spent.
- **The cloud does the same** when a saved chat is loaded, and new answers store their usage in
  browser history alongside the text.
- Values are normalised to numbers on read, so a hand-edited `threads.json` cannot inject
  anything else.
- **Packaging:** `dist/OpenRouterChat-1.25.7-windows-x64.zip` ships the single
  `OpenRouterChat.exe` (Node SEA, cross-built from Linux; unsigned, not launch-tested here).
  The source and normal ZIPs are rebuilt with this note.

## 1.25.6 — 2026-11-03

- **The footer's message/token total now refreshes as soon as an answer finishes**, instead of
  waiting for the next render — it could otherwise look one answer behind.

## 1.25.5 — 2026-11-03

- **Usage is now visible while you chat.** The footer shows messages (or `used of cap free
  requests`) and the tokens reported by the provider, e.g. `6 messages · 4,812 tokens`; the
  OpenRouter pill keeps showing the free requests left today and refreshes after each answer.
- **Every answer carries its own numbers:** model, seconds, `in` / `out` tokens, and the cost
  when OpenRouter reports one.
- **Cloud has the same counts:** `N sent · N tokens` in the footer, tokens on each answer, and
  requests/answers/failures/tokens in the Status rail.
- **Two clear downloads:** the normal `OpenRouterChat-<version>.zip` and the
  `-github.zip` source archive, explained in the README's new "Which file do I use?" section.

## 1.25.4 — 2026-11-03

- **Cloud answers are rendered like the desktop ones:** paragraphs, headings, bullet and numbered
  lists, inline code, fenced blocks and clickable links, with the same escaping rules (everything
  is escaped before a tag is added, so model output cannot inject markup).
- The streamed answer is repainted through the renderer as tokens arrive, so code blocks and
  lists form while the model is still talking instead of appearing only at the end.
- This closes the last visible difference between the two transcripts.

## 1.25.3 — 2026-11-03

- **The cloud provider picker is now the same control as Windows:** a 190px rounded pill
  instead of the old 170px square box, with the same hover border and tooltip.
- Header, hero, composer, bubbles and the left-aligned transcript are otherwise unchanged and
  identical in both editions.

## 1.25.2 — 2026-11-03

- **Your own messages now sit on the left**, in the same column as the answer, instead of being
  pushed to the right edge. Saying `hi` reads as one transcript rather than a two-sided chat.
- Applied to both editions, because the cloud page and the desktop app share the same styles.

## 1.25.1 — 2026-11-03

Found by exercising the new providers against a mock endpoint:

- **The cloud key dialog rejected every Mistral, Cohere and SambaNova key.** It derived a required
  prefix by splitting the hint on `…`; the prose hints ("your Mistral key") have no ellipsis, so
  the whole sentence became the "prefix" and no real key could match. A prefix is now only
  enforced when the hint actually names one (`sk-or-v1-…`, `gsk_…`, `AIza…`).
- **A rejected key no longer masquerades as a working provider.** `/api/models` used to fall back
  to the known-good list on any failure, including `401`. Both editions now rethrow a rejected
  key, and the cloud page reopens the key dialog with "rejected that key".
- **The cloud remembers a model per provider**, like the desktop (`orc.model.<provider>`), so
  switching Groq → Mistral → back does not lose the choice.
- Verified against a mock Mistral endpoint: fallback model list, allowlist refusal for `-large`,
  a streamed answer, and a request body with no OpenRouter-only `models`/`usage` fields and no
  attribution headers.

## 1.25.0 — 2026-11-03

- **Three new providers, same rules:** **Mistral AI**, **Cohere** and **SambaNova** appear in the
  picker in both editions, each with a console link, a key field and the `free tier` badge. All
  three have a genuine no-card free tier; none is a card-gated promo credit.
- **Selection is identical because it is generated:** the desktop builds its `<select>` from
  `/api/providers` and the cloud page from `/api/config.providers`, so all six are listed,
  keyless ones marked `— add key`, and the key dialog adapts per provider.
- **Free-only still ends at the server:** Mistral is limited to `mistral-small` / `ministral` /
  `open-mistral` ids, Cohere to `command` / `aya` / `north` chat ids, SambaNova to
  llama/deepseek/gpt-oss/gemma/qwen. Embedding, rerank, OCR, audio and Gemini Pro models are
  refused before a request leaves the app.
- **`/models` is not assumed:** Cohere's compatibility layer may not expose it, so each new
  provider carries a short known-good fallback list; the picker and the fallback chain use it
  instead of failing.
- **Left out on purpose:** Cerebras, Nebius and Together (card-gated trial credits, no standing
  free tier), Hugging Face (free accounts get no inference credits), Cloudflare Workers AI (the
  base URL needs an account id) and Qwen/DashScope (90-day, region-locked trial).

## 1.24.1 — 2026-11-03

An audit of both editions found and fixed these:

- **Tool answers on Groq and Gemini were silently lost.** The follow-up request sent after a
  tool round always included OpenRouter's `usage: { include: true }` field; those providers
  reject unknown fields, so the extra request failed and the turn ended with no text.
- **An unknown provider no longer falls back to OpenRouter.** Both the desktop server and the
  Worker answer `400` with the offending id instead of quietly spending an OpenRouter key on a
  Groq/Gemini conversation.
- **The cloud page now honours a deployment key.** `/api/config` reports `serverKeys`, and the
  page stops demanding a pasted key when Sites secrets already hold one for that provider.
- **Browser workspace context in cloud tool mode.** Turning tools on used to drop the file-name
  and ticked-file context; it is now sent with the tool request too, and a rejected key reopens
  the key dialog on that path as well.
- **Desktop:** each provider remembers its own model (`openrouter.model.<provider>`), so
  switching Groq → OpenRouter returns to the model you had; Escape closes the prompt library.
- **Dead and fragile code:** removed the unused `pricePerMillion` helper and the
  `arguments[0]` rate-limit parameter in the Worker; `TODO.md` reflects what shipped.

## 1.24.0 — 2026-11-03

- **Windows gets the last two cloud features:** a **Prompts…** library (save the current draft,
  click to reuse, `×` to delete, kept in `openrouter.prompts`) and **Export this chat (.md)**,
  which downloads the current conversation as Markdown with provider and model in the header.
  Both live in **Settings ⚙ → Saved chats**, next to the existing JSON export/import.
- **All three providers are selectable in Windows**, confirmed: the picker is built from
  `/api/providers`, and a provider without a key is still listed as `Groq — add key` so it can
  be chosen and connected, exactly like the cloud page.
- Nothing about the desktop layout moved: the cloud page was already brought to this chrome in
  1.23.0, so both editions now share the same header, hero, composer and shortcuts.

## 1.23.0 — 2026-11-03

- **The cloud page now wears the desktop chrome:** brand + version, provider, model button,
  free-policy pill, then `quota`, **New**, **⚙**, **▤**, **Quit**; the hero reads
  *Free models. Real tools.* with the browser → cloud worker → OpenRouter diagram; the composer
  has **Send** and **Stop** and the footer carries the same shortcut line.
- `Quit` ends the tab honestly (a stopped screen with *Start again*), `Stop` aborts the
  streaming request or the tool loop, `Ctrl+K` opens the model picker, `Alt+N` starts a new
  chat, and a failed model load turns the model button into **Retry models**.
- Saved chats, prompts, Markdown export and the provider key moved out of the crowded header
  into **⚙ Settings**, which keeps the top bar identical to Windows.
- README: exact start steps, the single `OpenRouterChat.exe` path (Node SEA via GitHub Actions,
  no Node install), `start.cmd --port`, `--doctor`, and SmartScreen guidance.

## 1.22.0 — 2026-11-03

- **Testing mode for tools in the browser.** Settings ⚙ → *Workspace tools* sends three tool
  definitions (`list_files`, `read_file`, `write_file`) that act on the browser workspace, so
  the cloud edition can be exercised the way desktop tools are.
  - Reads run automatically; every `write_file` shows an **Allow / Deny** card in the thread
    first, exactly like the desktop write gate. Denying sends `DENIED by the user` back to the
    model and leaves storage untouched.
  - Up to three tool rounds per message. The tool turn is non-streaming, because a tool call
    has to come back as structured data; plain chat keeps streaming.
  - Off by default; stored in `orc.settings`.
- The Worker forwards up to eight tools on the non-stream path, returns `toolCalls` and
  `finishReason`, and no longer reports `empty_answer` when a model legitimately calls a tool
  with no text.

## 1.21.0 — 2026-11-03

- **The Files panel now reaches the model.** Before this, a file in the browser workspace was
  invisible to the AI — there was no phrase that made it find one. Now every request carries a
  system message listing the file names and sizes, and any file you **tick** has its text
  included, inside a 12,000-character budget. Nothing is sent until you press Send.
- Ticks are stored in `orc.include`; deleting a file drops its tick, so the list cannot go stale.
- The panel says exactly this instead of leaving it to guesswork, and the README's cloud section
  describes the difference from desktop: there the model reads real files with tools and an
  Allow/Deny card, here it sees only what you tick.

## 1.20.0 — 2026-11-03

- **The cloud page now has the desktop rail.** A `panels` button opens the same five tabs as the
  Windows app, with browser-backed storage and labels that say so:
  - **Files** — a virtual workspace in `localStorage` (`orc.files`): create, open, edit, save and
    delete text files. A Worker has no disk, so nothing touches a real filesystem.
  - **Secrets** — `sessionStorage` (`orc.secrets`), value write-only in the UI, used by the
    GitHub panel. Gone when the tab closes.
  - **GitHub** — lists your 20 most recently updated repositories using `GITHUB_TOKEN` from
    Secrets, straight from the tab (CSP now allows `api.github.com`).
  - **Preview** — a sandboxed iframe for any http(s) URL (CSP now allows `frame-src https:`).
  - **Status** — requests, answered, failed, last model and latency for this tab.
- **Settings (⚙)** — system prompt, max tokens and temperature, stored in `orc.settings` and
  applied to every request; the Worker now forwards a clamped temperature.
- This closes the biggest gap with the desktop app: same rail, same panels. What differs is only
  the backend — the web edition stores in the browser instead of on disk.

## 1.19.1 — 2026-11-03

- The `.desktopVer` spans still carried `1.18.3` as static text until boot replaced them. They
  now start as `…`, so the markup can never claim an old version if the config call is slow or
  fails. `/api/config` remains the only source of the number.
- Verified the served HTML matches the file on disk byte for byte when compared without
  stripping the trailing newline.

## 1.19.0 — 2026-11-03

- **README now explains how to get every key**, not just where the buttons are: the three
  consoles, what each key looks like, what stays free, where to paste it on desktop, in one
  cloud tab, or as a Sites secret for all visitors, plus the Groq/Grok and Copilot warnings
  and the "never paste a key into chat" rule.
- **Missing workspace is a supported state.** Started against a path that does not exist:
  page 200, `/api/fs` returns 400 `The workspace folder does not exist.`, chat still answers,
  settings still save, and the server log stays clean. The README records this so the desktop
  app can be exercised as a chat-only build, the same way the cloud edition behaves.
- Deployed to production and preview as `1.19.0-cloud`; ZIP rebuilt.

## 1.18.3 — 2026-11-03

- The cloud notice and hero paragraph hard-coded "v1.17.0" when referring to the desktop app, so
  every later release made the site *look* two versions old even though the badge was live. Both
  now use a `.desktopVer` span filled from `/api/config` (cloud suffix stripped), so the prose can
  never drift again.
- The page response is now `cache-control: no-store`, with `etag`/`last-modified` removed. It was
  `public, max-age=0, must-revalidate` and arrived as `cf-cache-status: HIT`; a revalidated copy
  is exactly what makes a deploy look missing.
- `/api/config` already returned `no-store`; this brings the HTML in line with it.

## 1.18.2 — 2026-11-03

- The cloud key dialog now carries a link to the right key page for the selected provider:
  OpenRouter settings, `console.groq.com/keys`, or AI Studio. It opens in a new tab with
  `rel="noreferrer"`, and disappears if a provider has no known key page.
- `/api/config` providers now include `keysUrl`, so the page builds the link from the same
  table that decides routing and free policy instead of hard-coding three URLs.
- No policy change: the three providers are unchanged, and Grok (xAI, paid) is still not
  offered.

## 1.18.1 — 2026-11-03

- A Grok key pasted into the Groq slot produced only "does not look like a Groq key", which
  sounds like a bug rather than a mix-up. The rejection now adds: Groq (`gsk_…`) is not xAI's
  Grok, and Grok is paid, so it is not offered.
- Same hint in the cloud page's key dialog and in both provider notes. No behaviour changed:
  the prefix check still runs before anything is stored or sent.
- Reminder in `README.md`: keys are pasted into the app, never into chat.

## 1.18.0 — 2026-11-03

- **Chats survive a reload.** Every conversation is upserted into `localStorage`
  (`orc.threads`, 30 newest) as soon as you send, and updated when the answer lands. The
  `history` button lists them with title, provider, model and time; clicking one restores the
  transcript, switches provider if the thread came from another one, and reloads that model
  list; `×` deletes.
- **Saving is tied to the transcript, not the tab.** `new chat` and a provider switch save the
  current thread first, so starting over never loses the last conversation.
- Restored chats keep a copy button per assistant reply; there is no server state, no sign-in
  and no key involved — it is still a browser-only history.
- The desktop app already had server-side threads (`/api/threads`, `/api/export|import`); this
  brings the same idea to the cloud page without a database.

## 1.17.0 — 2026-11-03

- **Prompt library.** A `prompts` button opens a dialog listing prompts saved in this browser
  (`localStorage`, key `orc.prompts`, 30 max). Clicking one puts it in the composer; `×` deletes
  it; "save current draft" stores whatever is typed in the composer, de-duplicated by text.
- **Markdown export.** `export` downloads the conversation as `openrouter-chat-<stamp>.md` with
  the provider and model in the header and one `## You` / `## Assistant` section per message.
  It refuses with a banner when there is nothing to export.
- Both are local-only and need no key, no server route and no sign-in — they survive a reload
  because they live in `localStorage`.
- The cloud page's copy no longer claims the provider switcher is desktop-only, and the desktop
  version references were brought up to date.

## 1.16.0 — 2026-11-03

- **The cloud `<select>` is gone.** It showed raw ids in a long OS dropdown; with 15 free models
  it was the clunkiest part of the page. It is now a listbox with a search box, a star to pin a
  model, a Recent group (last six, most recent first), a context-length column and a checkmark
  for the current model.
- **Keyboard:** `Enter`/`Space` on the button opens it, typing filters, `↑`/`↓` move, `Enter`
  picks, `Esc` closes and returns focus. The list scrolls the active row into view and exposes
  `role="listbox"`/`option` with `aria-selected`.
- **Pins and recents live in `localStorage`** (`orc.pins`, `orc.recents`), so they survive a
  reload without any server state. Pins sort first, then recents, then everything else.
- The desktop picker already had search and tools/vision/context filters; it is unchanged.

## 1.15.0 — 2026-11-03

- **The cloud edition streams.** `POST /api/chat` now sends Server-Sent Events:
  `{"delta":"…"}` frames as the provider emits them, then one `{"done":true,…}` frame with the
  model, usage and elapsed time. The page paints each delta, so the site feels like the desktop
  app instead of pausing for the whole answer.
- **Protocol is still scriptable.** `stream:false` returns the old single JSON reply, and any
  failure before the first byte is still a normal HTTP error (`401 missing_key`, `400 not_free`).
  A failure mid-stream arrives as an `error` frame with the bubble already on screen.
- **Abort works.** Stopping a reply cancels the reader; the Worker's `cancel()` drops the
  upstream body, so a stopped answer stops costing tokens.
- Only OpenRouter gets `stream_options.include_usage`; Groq and Gemini stream without it.

## 1.14.2 — 2026-11-03

- **Process, not features.** `release.sh` bumps `app.mjs`, `package.json` and
  `cloud/worker.mjs`, rebuilds the bundle, runs all four suites, rebuilds the ZIP and updates
  `CURRENT-LINK.txt` — one command, and it fails loudly instead of shipping a red run.
- **Cloud versions now track the app.** `cloud/worker.mjs` is `1.14.2-cloud`, not an
  independent `1.14.0-cloud.3`, so a site can never quietly lag the desktop build. Debug
  deploys may still add `-cloud.2`, `-cloud.3`, but a release collapses them.
- **`RELEASING.md`** records the rule the user asked for: every change bumps the version and
  updates *all* sites — desktop, cloud production and cloud preview.
- This release itself was deployed to both environments and the preview server was restarted.

## 1.14.1 — 2026-11-03

- **Removed:** the greyed-out "GitHub Copilot Free — no public API" entry from the provider
  picker. It explained an absence instead of offering a choice, and it made the menu look
  broken. The README still records why Copilot is not a provider at all.
- **Cloud edition 1.14.0-cloud.3:** the published Worker now has the same three providers.
  Each one is resolved from `OPENROUTER_API_KEY` / `GROQ_API_KEY` / `GEMINI_API_KEY` in
  Sites → Secrets, or from a per-request `x-provider-key` header the page keeps in
  `sessionStorage`. `/api/models?provider=` and `POST /api/chat` are provider-aware, the
  free-tier allow/deny rules are enforced server-side, and `/api/config` lists providers so
  the header can build its menu.

## 1.14.0 — 2026-11-03

- **Added:** a provider switcher in the header. **OpenRouter**, **Groq** and **Gemini (AI
  Studio)** each have their own key, model list and free-tier rule; the choice is saved in
  `config.json` and applies to the next message.
- **Free is decided per provider, in code:**
  - OpenRouter keeps the strict rule — an id is sent only if live pricing says `0`.
  - Groq and Gemini have no pricing in their catalogs, so they get an **allowlist**
    (`gpt-oss`, `qwen`, `llama`, `moonshotai` for Groq; `flash`, `gemma` for Gemini) plus a
    **deny list** (`pro`, `image`, `imagen`, `tts`, `embed`, `veo`, `audio`, Whisper, guard
    models). Gemini Pro is refused on purpose: a billed key must not be able to spend here.
  - The header badge says **verified free** or **free tier** so the difference is visible.
- **Not added, on purpose:** GitHub Copilot Free. It has no public chat API for third-party
  apps, and GitHub Models (the API route) was retired on 30 July 2026. The picker shows it
  disabled with that reason instead of pretending.
- **Keys:** `providerKeys` in `config.json` (0600), or `GROQ_API_KEY` / `GEMINI_API_KEY` in
  the environment. The API returns `hasKey` per provider and never a value.
- **Provider-specific wire details:** only OpenRouter gets `usage`, the `models` fallback
  array and the attribution headers; Groq and Gemini get one model per turn and no unknown
  fields. A model that rejects `tools` still falls back to a tool-free retry.
- **Quota:** the pill reports OpenRouter; for the others it names the provider and says
  `free tier` instead of inventing a number.
- **Tests:** `lib/providers.test.mjs` (keys, URL overrides, allow/deny rules, public view),
  plus an end-to-end Groq-shaped mock that proves the chat route really goes to the
  provider's base URL.

## 1.14.0-cloud.1 — 2026-11-03

The desktop app is unchanged at **1.13.1**; this is a separate artifact with its own
version, because it is a different program that happens to share a page. Nothing in
`cloud/` is bundled into `openrouter-chat.mjs` or the ZIP.

- **Added:** `cloud/` — the cloud edition. One Worker module serves the page, lists free
  models, and proxies a single chat turn to OpenRouter. No files, no threads, no commands;
  those stay desktop-only because a Worker has no disk and running user commands there
  would be remote execution for anyone who finds the URL.
- **Free only, enforced server-side:** the model id in a request must still be a free model
  in the live `/api/v1/models` catalog, so editing the request cannot smuggle in a paid id.
  The catalog is cached for ten minutes.
- **Chat models only:** a price of `0` per text token is not enough — Lyria bills for audio,
  so the filter also requires text output. That is how 17 zero-priced entries became the 15
  that can actually answer here.
- **Key handling:** `env.OPENROUTER_API_KEY` when the deployment has it; otherwise the page
  may send a key per request (`x-openrouter-key`), kept in `sessionStorage` and never stored,
  logged or echoed by the Worker. Without either, chat returns `missing_key` and the page
  asks for one instead of pretending.
- **Limits:** 64 KB body, 60 messages, 24 000 characters, 30 requests per minute per address,
  `max_tokens` capped at 4096. CSP is self-only; the page is served with `no-store`.
- **Errors are specific:** `key_rejected`, `credits`, `upstream_rate`, `unknown_model`,
  `empty_answer` and `not_free` each carry a sentence a person can act on.
- **Tested:** local harness (`cloud/dev.mjs`) exercises page, config, models, both key paths,
  paid-model refusal, empty conversation, oversized body and the rate limiter. Desktop
  suites (91 unit, 23 CLI, 15 simulation) were rerun and still pass.

## 1.13.2 — 2026-11-03

- **Fixed:** a model that printed its tool call as text instead of sending it through the
  protocol appeared to do nothing. In a real session the model read three files, then wrote
  `<tool_call><function=read_file><parameter=path>…` as prose; nothing ran, no file was ever
  written, and the turn ended looking successful. `parseTextToolCalls` in `lib/tools.mjs`
  now recovers that shape — Hermes/Qwen XML, a JSON object in the block, several calls in
  one message, and a block whose closing tag never arrived because the stream was cut — and
  feeds it through the same approval path as a real call, so `write_file` and `run_command`
  still wait for a click.
- **Behaviour:** the recovered call is echoed back to the model as a real `tool_calls` entry,
  so the conversation stays in a shape the API accepts, and the tag soup is stripped from the
  saved answer.
- **Tests:** seven parser cases in `lib/toolcall-text.test.mjs`, plus a simulation where the
  mock model streams the text form of `write_file` and the app must ask for approval and
  write `hello/index.html` for real.

## 1.13.1 — 2026-11-03

- **Fixed:** a model that called tools and then returned an empty message ended the turn
  with "No model answered." — the tool results were in the conversation but never turned
  into an answer. The app now sends one more request with no tools attached, which leaves
  the model nothing to do but reply in words. This is the common shape of a free model's
  behaviour in the workspace panel: read a few files, then go quiet.
- **Fixed:** if that follow-up is empty too, the error now says the tools ran and no text
  came back, instead of the generic message.
- **Tests:** a simulation case where the first response is a tool call and the second is
  empty, asserting the follow-up carries no tools and that the final text reaches the page.

## 1.13.0 — 2026-11-03

- **Added:** a **Status** tab in the right rail. It answers the question the fallback
  chain otherwise hides: how many attempts this run has made, the success rate, the
  average and slowest latency, which models are cooling down and why, and the last dozen
  attempts with their outcome and duration.
- **Added:** `GET /api/status` returns the same data as JSON, plus the catalog size and
  age and the tool limits. Read-only, no key, no prompt text.
- **Added:** per-attempt timing around the upstream call, so a fallback hop is visible as
  its own row instead of disappearing into one total.
- **Tests:** unit coverage for the log — normalisation, the bounded buffer, and averages
  that ignore untimed attempts — plus a route check that it answers without a token.

## 1.12.5 — 2026-11-03

- **Added:** `--doctor`. It prints the Node version, whether the config folder is
  writable, whether the port is free, whether a key is saved and whether OpenRouter
  answers, then exits with 0 or 1. Testing an install no longer means starting a chat
  and guessing which part failed.
- **Fixed:** when the port was taken, the app assumed it was a previous copy of itself,
  opened whatever was listening and exited successfully. It now asks `/api/config` who is
  there: a real running copy is still opened, anything else gets a clear message and a
  `--port` suggestion.
- **Docs:** the README now has a five-minute test walkthrough, an eleven-step checklist of
  what to try and what proves it worked, and a symptom-to-fix table.

## 1.12.4 — 2026-11-03

Found in a full read-through ahead of the first Windows run.

- **Fixed:** `run_command` could never start `npm`, `npx`, `tsc` or any other `.cmd`
  wrapper on Windows — `spawn` cannot execute a batch shim without a shell. The runner
  now resolves the name through `PATH`/`PATHEXT` and launches shims through
  `cmd.exe /d /s /c`, still with `shell: false`. Because cmd parses that line, an
  argument containing `& | < > ^ " % ( ) !` is refused instead of interpreted.
- **Fixed:** the app could exit silently on Windows. The "am I the main module?" check
  compared paths as raw strings, so a differently-cased or 8.3-shortened path made the
  server think it was being imported and start nothing. Paths are now canonicalised and
  case-folded on Windows before comparing.
- **Fixed:** on a PC without Edge no browser window opened at all — the fallback was
  attached to the `error` event, which never fires when `cmd` starts but `start msedge`
  fails. A non-zero exit now falls back to the default browser.
- **Fixed:** a save that could not replace `threads.json` (an antivirus scanner or an
  editor holding it for a moment) was reported as successful and lost. The atomic
  rename is retried on `EPERM`/`EBUSY`, and the in-memory copy is only updated once the
  file is really on disk, so a failure surfaces instead of pretending.
- **Fixed:** the app died a second after starting wherever no browser opener exists
  (a server, WSL, a container): `spawn('xdg-open')` reports the missing program as an
  asynchronous `error` event, and with no listener that is an uncaught exception. The
  opener is best-effort again, so a missing `xdg-open`/`open` only means no window.
- **Fixed:** the Windows ZIP shipped a `start.cmd` that ran `node app.mjs`, which is not
  in that ZIP. The launcher now runs `OpenRouterChat.exe` when it is next to it and
  falls back to Node for a source checkout.
- **Added:** a startup check for Node 20.11 with an actionable sentence instead of a
  stack trace from `import.meta.dirname` or `AbortSignal.any`.
- **Fixed (CI):** `npm test` listed the suites by hand and had stopped including
  `lib/commands.test.mjs`, so the command-runner tests never ran there. It now runs the
  whole `lib` folder, which is also what the Windows workflow uses — PowerShell does not
  expand `lib/*.test.mjs`, so that job was testing nothing at all.

## 1.12.3 — 2026-11-03

- **Fixed:** New Chat cleared the preview address field but left the previous chat's
  site loaded in the frame, so a new chat still showed the old dev server.
- **Fixed:** the 30-second fetch timeout used `AbortSignal.timeout` unconditionally,
  which throws on browsers older than Safari 16.4 and would break every request.
  It now degrades to a normal fetch where that API is missing.

## 1.12.2 — 2026-11-03

- **Fixed:** the page loaded but then sat there, because boot fetches `/api/models` and
  that is about 80 KB of JSON, uncompressed — around ten seconds over the test tunnel
  (2.8 ms locally). Every JSON body over 1 KB is now gzipped when the client accepts it,
  so the catalog arrives in roughly a tenth of the bytes.
- Small responses (a config blob, an `{ok:true}`) are left alone: the header and framing
  would cost more than they save.

## 1.12.1 — 2026-11-03

- **Fixed:** the app page had grown to 109 KB of inline markup and script, and over a
  slow test tunnel the response was being cut off part-way (36 KB of 109 KB, then a
  timeout). It is now sent gzipped when the browser asks for it — about 30 KB — with
  `vary: accept-encoding` so no cache hands a compressed body to a client that did not
  ask. Local use is unaffected; the header only appears when it is honoured.

## 1.12.0 — 2026-11-03

- **`run_command`.** One allowlisted program inside the workspace, with stdout and
  stderr streamed into the chat while it runs. Off until you tick *Allow the model to
  run commands* and list the programs in Settings.
- **No shell, ever.** `spawn(program, args, { shell: false })`, so `&&`, pipes and `>`
  are just text handed to the program: there is nothing to escape and no second command
  to chain. A program name cannot be a path, and an argument cannot contain a newline.
- **Approval per call.** The Allow / Deny card shows the exact program, arguments and
  folder before anything starts; a dropped connection or a three-minute timeout is a no.
- **Secrets are not inherited.** The child gets PATH, HOME, TEMP, LANG and the rest of
  what a compiler needs — `OPENROUTER_API_KEY` and `GITHUB_TOKEN` are not passed on.
- **Bounded.** 60 seconds, 64 KB of combined output, 40 arguments of at most 500
  characters, and the working folder must resolve inside the workspace, symlinks
  included.

## 1.11.0 — 2026-11-03

- **Preview tab.** Paste the address of a local dev server (`http://localhost:5173`) and
  the rail renders it beside the chat, with Reload and Open ↗. The address is stored on
  the chat, so reopening that chat brings the preview back.
- **Only http(s) is stored.** A `javascript:` or `file:` value is dropped on the server
  and in the page, because the address ends up in an iframe `src`.
- **Framing refusals explained.** If nothing arrives within five seconds the panel says
  the site is probably sending `X-Frame-Options` / `frame-ancestors` and points at
  Open ↗, instead of leaving a blank box.
- **CSP** gains `frame-src http: https:` — a frame is the only capability added;
  `frame-ancestors 'none'` still means nothing can frame this app.
- **Fixed:** the rail only ever showed the Files and Secrets bodies by name, so the
  GitHub tab added in 1.10.0 opened a panel that stayed hidden. Every tab is now shown
  and hidden by one rule derived from its id.

## 1.10.0 — 2026-11-03

- **GitHub tab.** Browse your repositories, then their open issues, pull requests and
  recent commits, with each row linking to GitHub. Read-only.
- **Token handling.** The PAT is read from the secrets store as `GITHUB_TOKEN`; it is
  never written to `config.json` and never sent to the page. Without it the panel shows
  one actionable line.
- **Model tools.** `github_list` (repos / issues / pulls / commits) and
  `github_create_issue`. The second one goes through the same Allow / Deny card as
  `write_file`, so no issue is opened without a click.
- **Dependency-free client.** `lib/github.mjs` is one fetch wrapper that maps 401, 404
  and an exhausted rate limit to plain sentences, with a 12 s timeout and 20-row caps.

## 1.9.0 — 2026-11-03

- **Files panel.** A right rail that browses one folder, opens text files and saves
  edits. Access is opt-in: nothing is readable until a workspace folder is set in
  Settings. Every path is realpath-resolved and must stay inside that root, so `../`
  and symlinks out are refused; reads cap at 256 KB, writes at 1 MB, binaries refused.
- **Secrets panel.** Named values in `secrets.json` (0600). The page only ever sees
  the name and a four-character hint; the API never returns a value.
- **Model file tools.** `list_files`, `read_file` and `write_file`, offered only when
  a workspace exists.
- **Approve before writing.** `write_file` pauses the turn and sends a confirm event;
  the page shows the path, the size and a preview with Allow / Deny. A denial is
  returned to the model as a normal tool result. A dropped connection or three
  minutes of silence counts as **no**.
- The header gained a rail toggle, and Settings a workspace folder field.

## 1.8.1 — 2026-11-03

- The header shows the version that is actually running (`v1.8.1`), read from
  `/api/config`, so a stale tab or a stale ZIP is obvious at a glance.
- Added `AGENTS.md` (how to work on the repo), `TODO.md` (the plan) and this file.
- No behaviour change to chat, threads, tools or storage.

## 1.8.0 — 2026-11-03

- **Restart-safe tabs.** The app token is per run; an open tab that gets a 403 now
  reloads itself once to pick up the new token instead of silently failing.
- **Draft recovery.** If a connection dies mid-answer (tab closed, refresh, network
  loss) the text received so far is stored on the thread and offered back with
  Keep / Discard the next time the chat is opened.
- **Conflict-safe saves.** Threads carry `rev`; a save from a stale copy returns 409
  with the newer thread, and the app asks which version wins instead of overwriting.

## 1.7.0 — 2026-11-03

- Chat bodies over 256 KB are rejected with 413 before anything is forwarded upstream
  (import keeps the 8 MB ceiling because it is a local backup file).
- Strict `Content-Security-Policy` plus nosniff / no-referrer / frame-deny on every
  response.
- `sk-…` keys scrubbed from streamed errors, 5xx bodies and logs.

## Before 1.7.0

1.0.0 – 1.6.x predate this file. They established the current feature set: free-only
model picker, three-model fallback chain with session failure memory, streaming with
Stop, message queue, threads with search, JSON export/import, settings, the three
tools, the quota meter and the CLI flags. `README.md` describes what exists today.

## 1.52.0 — search, batch reads, diffed patches

The first step from "chat that can write a file" to a coding agent. Three tools join the
workspace set, all still behind the existing opt-in root:

- **`search_files`** walks the workspace itself (no shell) and returns `path:line: text`.
  Literal or regex, case-sensitive on request, 80 matches and 2,000 files maximum, with
  `node_modules`, `.git`, `dist`, `build`, `coverage`, `.next` and similar folders skipped.
- **`read_many`** loads up to 8 files (320 KB total) in one call, so the model can read the
  files a search found instead of one round-trip per file. A missing or escaping path is a
  per-file error, not a failed batch.
- **`apply_patch`** replaces exact text in an existing file. Every `find` must occur exactly
  once; edits apply in order; up to 20 edits and the existing 1 MB write cap. Before the
  Allow / Deny card appears, `previewPatch` validates the edits and builds a real unified
  diff, which the card shows. The preview writes nothing, and the patch is validated again
  when it is applied, so a file changed in between is never patched against stale text.

`write_file` remains for new files. The tool list is now 12; the simulation asserts the
diff is on screen and the file is unchanged until approval.

## 1.53.0 — long-conversation memory

A 40-turn coding session no longer runs into the model's context window by silently
dropping the oldest messages. Before an upstream request, `lib/memory.mjs` checks an
estimated 6,000-token budget; above it, older turns are folded into one system note:

- the original user request always anchors the note;
- the newest 10 messages stay verbatim, starting at a user turn when possible;
- the rest is summarised as `User:` / `Assistant:` lines, newest first within a
  1,800-character budget, with an explicit omitted count;
- the note is a system message, so it works with every free provider.

The full history is never modified: desktop chat storage, the browser transcript and D1
all keep every message. The desktop turn meta and the cloud response headers report
`memory: N earlier messages summarised`; a short chat is sent exactly as before. There
is no extra model call and no extra cost.

Per-project thread groups remain on the roadmap; this release covers the context limit
and the visible note.

