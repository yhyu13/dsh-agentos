# Spec 003 evidence register

## Baseline / 2026-12-14

Repository `C:\Git-repo-AI\DSH_Plugin\dsh-agentos`, branch `docs/dsh-v1-v5-alignment`, HEAD `7480400`. At intake `HANDOFF.md` was modified and `BUILD_GUIDE.md` was untracked. This register does not convert either document into runtime proof.

| Command | Observed | Scope |
|---|---|---|
| `node --version`; `npm.cmd --version`; `dsh.cmd --version` | `v24.22.3`; `11.19.1`; `0.2.2-rc.5` | Installed CLI version, not plugin mount |
| `npm.cmd ci --ignore-scripts --no-audit --no-fund` | Exit 0, 6 packages installed | Locked package dependencies |
| `npm.cmd run build`; `npm.cmd test` | Exit 0 each; 8 passed, 0 failed | Historical demo and unit baseline, not A1 |
| Compiled legacy L1: `auditEvidenceGate('测试已通过', [{name:'test', exitCode:1, output:'FAILED'}])` | `accept` reproduced | Known false-success behavior of demo; not acceptance |
| `npm.cmd pack --dry-run --ignore-scripts --json` (baseline package scope) | Local-only scan reported 6 non-runtime memory and pasted-text entries | Restrict the install artifact; no tarball was uploaded |
| `python specs/003-native-delegation/check-workbench.py` | Exit 0; W01 keyboard filters, desktop/mobile layout, status count | Separate read-only engineering artifact |
| `python specs/003-native-delegation/check-workbench.py --expect-total 9` | Exit 1; expected 9 rows, found 8 | Negative control for W01 |
| `python specs/003-native-delegation/check-record.py` against a deliberately stale snapshot | Exit 1; T06 blocked in HTML but pending in spec ledger | Negative control for source/view drift |

R1 input Git blob IDs, obtained with `git hash-object`, in spec/plan/tasks order: `165fbe60a2440d7eb89e9e7efbff3201a4a30135`, `c43a0ae660b76cc4e53b7c2b0e8837e62adaf101`, `e97b44041966bde9d04d7b7cb037309ec6f854be`.

Engineering snapshot 1: no prior Spec 003 task ledger; normalized 0/8 → 1/8 (`T01`). Live A1 0/5 → 0/5. All five acceptance checks still require real host evidence; no usage charges or live-provider calls were made by the DSH harness. Council reviews use Kilo, not the product's L3/L4 runtime.

## Offline implementation snapshot

Repository command: `npm.cmd run build` then `npm.cmd run check:dsh-native -- '<installed @deepseek-ai/dsh directory>'`. Observed DSH package directory: `C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh`. The check used the package's declared patch, actual DSH boot/Cordis and the native executor. It used an isolated in-memory host, no provider and no standard Web preset.

Host local file SHA-256: `package.json` `2a694f0180a778c1c083fdc0369500d3638fa72457aee882e0aeedf14581f2ff`; `lib/bin.js` `36f86742e0c3cc1c3b2dbaa6582ee00b0c37bc4f5a190f7531b5303bf3eebf6d9`. These are observed file digests, not a full installation integrity audit. The injected wrong native invocation expectation (`--bad-expectation`) exited 1, actual 1 versus expected 2.

| ID | Observed | Boundary |
|---|---|---|
| T03 | Allow body count 1; pre-denied, guard-denied after upstream allow, downstream refusal, missing host Agent, other Agent, pre-abort, abort-during-policy and after-detach count 0. Eight actual `tools/result` events; the pre-aborted call never reached the event-emitting pipeline. | Safe counter probe, not enforcement across arbitrary tool configurations. |
| T04 | Local admission and the pinned verifier: missing/other Agent denied, stop and deadline terminal, baseline and wrong-key source fail with real exit 1, fixed source exits 0 on both cases, missing/stale/altered evidence rejected. | Fixture input/golden/verifier are pinned embedded bytes, not executor-editable files. Same-process trusted caller; not OS sandboxing. |
| T05 partial | Deliberately pre-attached offline root: native `/agentos-status` returned `BLOCKED` exit 1, `INCOMPLETE` after edit, and `VERIFIED` exit 0 with source diff after check. Native `/agentos-stop` latched `STOPPED`; follow-up native dispatch was rejected and digest unchanged. Other root could not access the fixture or command. | No profile/human approval/start seam, no model turn, no active browser stop, no browser approval/status rendering proof. Explicit attachment by the probe does not implement A1-P. |
| C05 | Final package allowlists only `dist`, `cordis.patch.yml` and `package.json`; the historical `orgos.yaml` is not part of the install. | No release or upload. |

Historical engineering snapshot 2 (superseded below): 1/8 → 4/8 (T01–T04). A1 0/5 → 0/5. T05 was partial, T06 was blocked, T07 and T08 were outstanding.

### Counters to R2 findings

- The verifier now starts an asynchronous child with bounded output/time and an abort signal. `npm.cmd test`: 16 pass, 0 fail. In the actual native offline dispatch probe, status observed `inFlight=check`, then `/agentos-stop` interrupted that child, no post-stop call reached `tools/execute`, and the digest was unchanged. This is not a human stopping a DSH Web model turn.
- `npm.cmd run check:dsh-packed -- '<installed @deepseek-ai/dsh directory>'`: exit 0. It compiles to a fresh staging directory, packs and locally installs offline, then reruns both native checks against the installed bundle. The final tarball had 26 entries, 21,226 bytes and npm integrity `sha512-mn62VjfRMRVMHE/H5cttIqFi7YWdR31lgnb0t9t2XLvFaR+DW0Ct9nIsubcyZtOf4r/LefjZ6C4s2xv9Z1yi6g==`. This is not CLI Web-profile installation. No tarball was published.
- The native harness now rejects an Agent lookalike, an ownerless session, null input and added fields such as `path` or a claimed exit code. Malformed requests do not change the baseline candidate. Receipts include contract revision; a real failed verification of the same digest continues to block a later green rerun. Current status omits invalidated successful receipts and retains attempt history.
- Host authority is still external to the fixture module. Embedded pins defend against accidental drift and against the fixture tool interface, not arbitrary changes to the trusted package or verifier code. A1 requires integrity of the candidate actually used in the isolated profile.
- The historical manual's reproduced command uses `applyLegacyDemo`, not the native default. The command exited 0 and reproduced the historical five empty-vote approvals, plus the lone `REJECT` approval. Both unsupported verdicts remain explicitly demo behavior.

R2 input identity (Git blob prefixes, before the async/packed follow-up): `spec.md` `5d36875`, `plan.md` `ff20795`, `tasks.md` `b1a84e2`, native `index.ts` `ee37111`, `v1-fixture-session.ts` `edce3b4`, `v1-admission.ts` `2c9c871`, `v1-fixture.ts` `7744cc6`, `check-dsh-native.mjs` `9fd162a`, `package.json` `bd807c3`. Review outputs are not approval of changes made after these inputs.

Final tested code blobs (Git prefixes): native `index.ts` `f3aa5da`, fixture session `2fe11ea`, admission `2c9c871`, verifier `f374b88`, native check `aebab9d`, packed check `591651d`, package `b28b725`. Older artifact confirmed by the focused S4 R2 follow-up: 27 entries, 21,125 bytes; not the current artifact.

Engineering snapshot 3: 4/8 → 5/8 (T01–T04, T08). Live A1 remains 0/5 → 0/5. Three review rounds are recorded; the final round reached three offline approvals and three V1 CHANGES. T07 is the acceptance/closure decision, not a count of review sessions; it remains blocked. Next dependency order is T05 real-root integration → T06 A1 → T07 closure. No default profile, paid DSH run, Git publication, or V2 work in this checkpoint.

Session execution: S0 coordinated the current conversation; S1 inspected the host, S2–S4 were distinct-model reviewer roles, S5 owned the offline host, and S6 owned the initial fixture. Kilo Agent Manager local-session creation was rejected by its `baseBranch` input validation. The executed parallel work used Kilo's internal Task sessions, not Agent Manager worktrees and not AgentOS child sessions.

Workbench verification: Python 3.15.2 / Playwright 1.65.2 / Chromium; keyboard and mouse exercised all four filters, live row count, DOM and viewport width at 390 CSS px. [Full screenshot](workbench.png) 1440 × 1720 pixels, 176,833 bytes; [architecture](architecture.png) 1014 × 247 pixels, 23,531 bytes. `check-record.py` checks UTF-8, bytes, lines, required keys, file links, native gate count and the Mermaid DAG. Deliberately incorrect expected counts exited 1 in both the record and browser check. This browser test was on the engineering artifact, not DSH Web.

## Live acceptance ledger

`Not run` is not `Fail` or `Pass`. Each run should record the pinned host and plugin digests, disposable profile identity with secrets redacted, fixture and candidate digests, independent check outputs, and a minimal DSH transcript. Store no credentials or raw private prompts alongside the repository.

| Version | Gate | Expected | Observed | Evidence | Remaining gap | Next owner |
|---|---|---|---|---|---|---|
| V1 | A1.1 | Native mount and real human root goal | Not run | Offline package mount only | Isolated Web profile and authorized natural-language entry | S0 |
| V1 | A1.2 | Allowed handler once; denied handler never | Not run | T03 native offline counter passed | Confirm the actual DSH Web model sees only the frozen allowlist | S0 |
| V1 | A1.3 | Fixed verifier binds actual artifact and outcome | Not run | T04/T05 offline red, green and stale checks | Verify receipt and effect in a real root run | S0 |
| V1 | A1.4 | Human stop prevents new dispatch | Not run | T05 native command registry and guard passed offline | Exercise active stop in Web and record actual effects | S0 |
| V1 | A1.5 | DSH shows scope, status, diff and evidence | Not run | T05 native command result exists offline | Real root transcript and native visible evidence; no contradictory model success | S0 |

## Session 2: actual CLI installation checkpoint

The prior in-process packed check was not a plugin-manager installation. On the pinned native Windows host, S1 ran official `dsh.cmd plugin --profile agentos-v1 add <local .tgz> --offline --ignore-scripts`, `dsh.cmd plugin --profile agentos-v1 list --depth 0 --json`, and `dsh.cmd --profile agentos-v1 --dump-config`. These exited 0 and the profile retained the `@vibe-x/agentos-dsh@1.0.0` bundle. The official Web launch bound `127.0.0.1` with an OS-assigned port. HTTP observed raw GET 401, launch exchange 303, authenticated native HTML 200 (40,725 bytes), and a non-loopback Host authority rejected with 403. This also verifies the Web host was not a stand-alone AgentOS server. Exact retained run: `C:\Users\User\AppData\Local\Temp\kilo\agentos-v1-install-oY2mxY`. The launch token is not evidence and must not be copied to the repository. Default DSH Web profile metadata sampled before/after was unchanged.

This first probe verified install and Web startup only. The integrated fresh installation below supersedes it as the user-facing checkpoint.

| Session 2 check | Observed | Evidence boundary |
|---|---|---|
| T05a · `npm.cmd run check:dsh-web` stages package, invokes official CLI and opens actual Web | Installed in `C:\Users\User\AppData\Local\Temp\kilo\agentos-v1-install-x1svcL\home\profiles\agentos-v1`. Official add/list exit 0; AgentOS, native executor and command service all `active`. Tarball SHA-256 `21a2225019ce4c1e0adc9c47a75cef3669060e2ec8122315f4cbef7463922a1c`; 29 installed entries matched the staging build. | [Install receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-x1svcL/installed-evidence.json). Actual isolated installer, not the default DSH profile. The Web probe is shut down after verification; launch again via manual. |
| T05b/c · Interactive installed browser | Browser check exited 0. Actual menu and keyboard submission: wrong scope, missing offer, bad code and repeat refused; genuine local exporter diff, verifier exit 1 → 0 and recorded SHA-256 displayed. Fresh `/agentos-status` returned the same task and digest; post-completion `/agentos-stop` did not rewrite verification. | [Receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-x1svcL/browser-check.stdout) · [Screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-x1svcL/browser-check.png), 1440 × 1080 px, 69,856 bytes. Commands are native DSH; the approved edit is deterministic and provider-free. |
| Negative browser verification | `AGENTOS_DSH_WEB_NEGATIVE=1` with `--check-web <retained run directory>` returned 1 because the intentionally wrong `0 → 0` assertion was absent and `1 → 0` was shown. | [Negative log](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-x1svcL/browser-negative.stderr). Verifier output is not inferred from the screenshot. |
| Retained install and native negatives | An older retained run was rejected with exit 1 at the changed profile-patch digest before Web boot. `check:dsh-native -- <installed host> --bad-expectation` exited 1 after observing 1 rather than 2 allowed handler calls. | No destructive tampering of the validated install was necessary. |
| Build and older native gates | `npm.cmd run build`, `npm.cmd test`, `check:dsh-native`, `check:dsh-packed` all exited 0; 20 tests passed, 0 failed. Packed check: 29 entries, 25,848 bytes and same installed npm integrity. Active **offline** check stopped with `aborted` and no subsequent dispatch. | Core admission and packaging regression, not regular natural-language or active Web stop. |
| Default-state observation | Selected default DSH profile metadata unchanged before/after; isolated Web workspace was configured under the scratch run. | [Metadata sample](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-x1svcL/default-profile-metadata.json), not a full OS or profile audit. |

Root-cause finding: browser input did reach `command/run` and `command/done` while the blank DSH conversation hid the result. The final bundle adds a classic DSH browser module that reflects the host's native command acknowledgement into the native composer; this is unrelated to LLM prose and does not change host authority. The negative error toast may remain briefly visible alongside a newer success, so the new browser check requires a fresh specific result plus matching task/digest on the next status.

Session 2 progress: engineering ledger 5/8 → 5/8, T05 observable subdivisions 0/4 → 3/4, live A1 0/5 → 0/5. T05d remains open: regular model input, provider admission and control limits, active Web stop, and full host surface audit for live execution. Two-round review checks the bounded install/command checkpoint without accepting T05d/T06/T07. The scratch home and its native session records are retained locally; launch URLs, cookie-signing material and offer IDs are not collected into the repo.

Session 2 engineering workbench: `check-workbench.py` and `check-record.py` exited 0; both dependency graphs are DAGs and the rendered task statuses match the Markdown ledger. This snapshot's [full workbench](workbench.png) is 1440 × 1778 px, 188,969 bytes; [architecture](architecture.png) is 1014 × 247 px, 24,114 bytes.

Session 2 source Git blob prefixes: `package.json` `7d0cd59`, `client/agentos.js` `723c98e`, `install-dsh-v1.mjs` `9e42e79` at council intake and `7a5f647` after the receipt follow-up, `dsh-v1-web.patch.yml` `d3dbfc0`, `check-dsh-web.py` `c4c2ffc` at council intake and `541aea0` after the screenshot follow-up, Web entry `a1f1551`, fixture session `23e1213`, admission `2f4b596`, verifier `7e0154a`. The installer/browser changes are not part of the installed tarball.

Coordinator spec self-review: the installed-profile assertion is satisfied for the no-model path. Neither the composer message nor the successful claim says a model ran. The guard and fixture are narrow but not an OS sandbox, and not a full audit of stock DSH host services. Browser Stop after completion preserves the terminal receipt; it does not prove an operator can interrupt a live model and observe its admitted work. No assumption of implicit spending consent was used.

Read-only aggregate of archived `session.v4.jsonl.zstd` in this run after the checks: 24 AgentOS command starts, 24 matched completions marked native user origin, 6 red/green evidence displays (includes status rereads and multiple test attempts), 0 `request/header` and 0 `assistant/message`. Printed only counts; did not dump offer text, token, or credentials. This corroborates both real human-command transport and the absence of model use.

Clean positive rerun of `npm.cmd run check:dsh-web` from a new retained directory passed end to end without reuse: `C:\Users\User\AppData\Local\Temp\kilo\agentos-v1-install-JCrxR4`. A follow-up test-only edit checks the quoted scope, no-push limit and stop instruction, and waits for the earlier rejection notification to clear before the [clean delivery screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JCrxR4/browser-check.png) (1440 × 1080 px, 64,676 bytes); that retained run also exited 0. The operator-facing launch continues to reference `x1svcL`, the artifact separately reviewed by the council. Both launches used authenticated loopback and no model provider.

Compared both independent staged installation receipts: same tarball SHA-256 `21a2225019ce4c1e0adc9c47a75cef3669060e2ec8122315f4cbef7463922a1c` and 29 entries. This proves two reproducible local runs on the pinned host, not reproducibility on every platform.

The older negative test had overwritten `x1svcL`'s HTTP boot receipt (different port from its positive browser receipt), although the package digest and positive browser evidence remained intact. After separating positive and negative log names, `RECEIPT-ISOLATION` passed on `JCrxR4`: negative verification exited 1 at the intended assertion, wrote `web-negative-evidence.json`, and the prior `web-evidence.json` SHA-256 stayed unchanged.

S2 independent reproduction: `node.exe scripts/install-dsh-v1.mjs --check-web` exited 0 in [YAvl8b](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-YAvl8b/browser-check.stdout), with no provider. S2's source inspection found why same-composer active stop is not ready: the installed DSH `dsh-client-ui-conversation/src/client/input/machine.ts:138–169,185–203` blocks composer submission while an argument-bearing command is pending, and the current AgentOS approval handler awaits the entire fixture run. Stock DSH Stop cancels only the turn and keeps its inbox, per `dsh-api-session-controller/src/commands.ts:521–539`; it cannot replace the AgentOS task latch. This diagnosis is source-based; the new active-stop journey has not run. Also, native `command/run.source.kind='user'` is not independent proof of a human principal: it is written for in-process execution too. The browser test proves browser transport; authorization for a model-backed profile must be established by a host-owned channel, not inferred from these logs.

## Independent prompt smoke test

An independent Task session ran the [DSH test-agent prompt](dsh-test-agent-prompt.md) with a fresh CLI install and zero providers. `DSH-U01`, `DSH-H01`, `DSH-W01`, `DSH-W02`, `DSH-N01` passed (`20` unit tests, `0` failures, `0` skipped; positive browser exit 0; intentional negative exit 1 at the incorrect `0 → 0` assertion; positive receipts unchanged). `DSH-W03`, `DSH-W04`, `DSH-A1` were `NOT_RUN`; the first missing browser scenario is same-composer active stop, not stop after completion. `DSH-W04` also lacks per-cause fixture triggers. Neither the project gate nor T05d advanced.

Evidence: [fresh install receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JL8yJc/installed-evidence.json), [browser result](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JL8yJc/browser-check.stdout), [screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JL8yJc/browser-check.png) (1440 × 1080 px, 64,595 bytes), [positive/negative crosscheck](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JL8yJc/independent-negative-crosscheck.json), [native output](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-spec003-offline-ca1858e259b64a9684f5447072b61dda/native.log). The agent checked that its two Web listeners closed. Its feedback has been folded into the prompt: external build staging, exact positive receipt to hash, and distinguishing evidence for the four terminal cases.

## FEEDBACK-001 follow-up: same-composer active stop

[FEEDBACK-001](alignment-feedback/FEEDBACK-001.md) and [REPLY-001](alignment-feedback/REPLY-001.md) are immutable baseline correspondence. Desktop package/bundle/dependency checks were false on disk and no desktop profile was modified. The earlier disposable-profile result remains valid for its artifact only.

| Gate | Command and exit | New evidence |
|---|---|---|
| DSH-U01 | `npm.cmd run build`; `npm.cmd test`, both `0` | 21 passed, 0 failed. New admission test distinguishes operational block from operator stop and prevents expiry overwrite. |
| DSH-H01 | `npm.cmd run check:dsh-native -- <pinned host>`, exit `0` | Allowed counter 1, eight rejected handler counts 0. Native fixture interrupted an in-flight check, and post-stop dispatch had no handler entry. |
| DSH-W02 | `npm.cmd run check:dsh-web`, fresh isolated install, exit `0` | [Browser receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-irYg0A/browser-check.stdout); `ACCEPTED`, fresh `VERIFIED`, exits `1 → 0`, candidate/verifier digests; stop after completion preserves the result. |
| DSH-W03 | `$env:AGENTOS_DSH_WEB_ACTIVE_STOP='1'; npm.cmd run check:dsh-web`, separate fresh install, exit `0` | [Active browser receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-m9afNe/browser-active-stop.stdout) and [screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-m9afNe/browser-active-stop.png), 1440 × 1080 px, 65,851 bytes. `ACCEPTED → CHECKING → STOPPED`, `aborted` retained, physical entries stayed at 2 after native probe refused `STOPPED` and the original approval was rejected. Different command IDs identify fresh results. The independent test owner separately reproduced W03 in [1Vkttv](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-1Vkttv/browser-active-stop.stdout). |
| DSH-N01 | Wrong-exit expectation on `irYg0A`, inner runner exit `1`, checking wrapper `0` | [Negative log](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-irYg0A/browser-negative.stderr) failed at `0 → 0`, showed actual `1 → 0`; positive `web-evidence.json` SHA-256 unchanged. |
| DSH-W04 | NOT_RUN as a matrix | User stop is observed by W03. Browser triggers and observed receipts for expiry, verifier terminal failure and native refusal remain outstanding. |
| DSH-A1 | NOT_RUN | Zero enabled providers; no paid/live-model scopes or limits granted. Not V1. |

Final integrated blob prefixes: Web entry `f905b5d`, fixture session `7b1f64d`, admission `b499179`, launcher `ce88e4a`, browser `2e88509`. Review before final integration flagged deadline display, terminal-cause overwrite and cancellation hidden by process exit; implementation now starts the deadline at acceptance, latches the Web terminal cause, and shows cancellation even with a simultaneous exit code. W03's deterministic pause is inside the admitted native handler **before** its verifier subprocess starts; this is not a claim that this Web test measured child-process interruption. Overall engineering tasks remain 5/8; T05d is partial, real A1 remains 0/5.

## W04 — terminal-cause browser matrix

2026-12-14 21:31 +08:00 (Asia/Shanghai). An independent browser worker performed three fresh official DSH CLI installations with no enabled providers, completing the provider-free matrix together with the existing W03 operator-stop run. Neither desktop/default profile was an install target. Each case verified two distinct native status command IDs for the same root/task before calling it complete.

| Cause | Command or run | Browser result and evidence |
|---|---|---|
| Operator stop | `AGENTOS_DSH_WEB_ACTIVE_STOP=1`; `npm.cmd run check:dsh-web`, exit `0` | [W03 receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-m9afNe/browser-active-stop.stdout): `STOPPED`, `aborted`, 2 existing handler entries, no later entry. |
| Deadline expiry | `AGENTOS_DSH_WEB_TERMINAL=timeout`; `npm.cmd run check:dsh-web`, exit `0` | [Receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-qSojQw/browser-terminal-timeout.stdout), [PNG](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-qSojQw/browser-terminal-timeout.png): `EXPIRED`, `execution deadline exceeded`, `1 → aborted`, 2 handler entries; no false operator stop. |
| Terminal verifier failure | `AGENTOS_DSH_WEB_TERMINAL=verifier-failure`; same npm command, exit `0` | [Receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-7m7Fi7/browser-terminal-verifier-failure.stdout), [PNG](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-7m7Fi7/browser-terminal-verifier-failure.png): `BLOCKED`, real fixed verifier exits `1 → 1`, changed `date_amount` candidate, no `VERIFIED`. |
| Native refusal | `AGENTOS_DSH_WEB_TERMINAL=native-refusal`; same npm command, exit `0` | [Receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-lShGz7/browser-terminal-native-refusal.stdout), [PNG](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-lShGz7/browser-terminal-native-refusal.png): `BLOCKED`, genuine native guard denial, 0 handler entries, only the baseline verifier exit `1`. No invented exit for refused edit. |

Read back the three browser receipts; dimensions are 1440 × 1080 px each (65,291 / 72,315 / 66,046 bytes respectively). Core `npm.cmd run build`, `npm.cmd test` (21 passed), and `check:dsh-packed` passed. Source Git blobs for this browser run: Web entry `8557305`, fixture session `1498c47`, installer `8d3968e`, browser `488aac6`. W03/W04 attest only the installed provider-free harness. A1 remains 0/5, engineering tasks 5/8, and desktop installation and V1 approval are not implied.

Independent static review found the Web and native admission started separate deadline clocks, the provider-free gate needed a final check before fixture creation, and native guard denial needed its own structured code rather than treating any tool error as a refusal. Hardened follow-up shares the acceptance deadline, preserves operator stop provenance, rechecks provider absence before fixture I/O, and differentiates the native guard receipt. The verifier-failure assertion additionally recomputes SHA-256 of the expected wrong CSV bytes and matches `7c4e2d777376110ac576939042d2c7e9c2f66cf54d4f9e63f58459048dd95bde`, so a child crash with the same exit code is not a pass.

Final revision recheck: build and `npm.cmd test` exit `0`, 22 passed / 0 failed. Fresh terminal browser cases exit `0` again: [expiry `I1DqJA`](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-I1DqJA/browser-terminal-timeout.stdout), [verifier failure `Lrmdna`](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-Lrmdna/browser-terminal-verifier-failure.stdout), [native refusal `U1M9qs`](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-U1M9qs/browser-terminal-native-refusal.stdout). Fresh [W02 `5RVnh2`](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-5RVnh2/browser-check.stdout) and [W03 `jyoQNo`](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-jyoQNo/browser-active-stop.stdout) also exit `0`. Final blobs: Web `e98eb6f`, fixture session `e376c34`, admission `fd37123`, installer `8d3968e`, browser `804e0bf`. Workbench screenshot 1440 × 1778 px, 187,241 bytes; diagram 1014 × 247 px, 23,598 bytes.

## Live preflight policy — local unit boundary, not DSH egress

Added `src/task/v1-live-preflight.ts`, an unmounted policy with no provider or network implementation. It denies before host approval, binds one immutable grant to the exact root object, insists on the fixed route and exact three fixture tools, and synchronously reserves one call plus output and worst-case cost for each admissible request. `test/v1-live-preflight.test.ts` confirms rebind/route/input/output/cost/scope denials, zero reservations after malformed/refused attempts, atomic cap accounting and monotonic expiry/stop. Build exits `0`; isolated policy suite: 4 passed. Neither the package entrypoint nor the running browser fixture imports this policy.

The unit boundary **assumes** a trusted ingress/egress adapter; it cannot prove who approved, calculate production billing from untrusted claims, or ensure every physical provider attempt passes through it. Keep native/live gates unbound until those seams, actual per-request output limits, billable upper bounds and exact tool identity can be demonstrated. Current: engineering 5/8; model-backed A1 0/5, unrun; no desktop/default profile or provider change.

Local dual-stage policy follow-up: `prepare` counts one attempt before **local-only** preparation; `consume` requires the one-shot permit at final validation, with no refund if preparation or the final check fails. Independent static review found a wrong-route permit remained reusable and that grant/accounting accessors could return different data during validation and storage. The policy now consumes an approved root's matching permit before validating its final route, snapshots grant and billing scalars, validates indexed tool names, and rechecks stop/deadline before committing. `npm.cmd run build` and `node --import tsx/esm --test test/v1-live-preflight.test.ts` exited `0`; nine local tests passed, including a getter-backed cap, route mismatch with replay denial, and expiry on the exact boundary. These checks are not a substitute for H02 host integration or transport evidence.

H02 observed on the installed DSH libraries (in-process, synthetic no-network adapter): unapproved and new-root/same-session-ID boots had `0` prepares and `0` sink entries. Two allowed requests in two turns prepared and entered the local sink, both capped at `64` output tokens with three inert fixture schemas. An adapter failure triggered a real loop retry; it reused the turn signal but was refused `CALL_CAP` before preparation. An unmarked direct call, replayed marked request and a later turn did not enter the sink. Local tripwires recorded zero network attempts, not proof of an OS firewall.

Final commands from the repository root (build first): `node.exe scripts/check-dsh-live-preflight.mjs 'C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh'` exited `0`; the same command with `--bad-expectation` exited `1` specifically at `Total observed synthetic adapter stream entries` (`2 !== 3`). The first attempted negative failed for the wrong reason (`EPERM` deleting the CLI Loader's locked optional native addon) and did not count. The final probe mounts the same pinned stock services directly in Cordis, not the CLI profile loader. It proves scoped native hooks and the final in-process request, not serialized production provider traffic or a Web approval origin. Full `npm.cmd test`: 32 passed, 0 failed (10 local preflight cases). No new browser run was needed; W03/W04 remain prior installed-Web evidence. T05/T06/T07 and real-model A1 remain open.

Maintained prompt's out-of-checkout variant was re-executed with TypeScript `--outDir` and the copied probe at `C:\Users\User\AppData\Local\Temp\agentos-h02-stage-3e0105e5070b43b9bef6fa0d52cc0779\scripts\check-dsh-live-preflight.mjs`; build and positive probe exited `0`. No Web interface changed in this H02 slice; Playwright is not applicable to this in-process hook check.

## W05 — native owner question implementation checkpoint

Added a separate test-only branch for the authenticated owner question under the disposable provider-free Web profile. It opens a single native blocking `userQuestions.ask` request without blocking the composer command. No fixture attaches unless the same live root still owns that pending question, the timeout and cancellation signals remain live, the tool/provider surface is unchanged, and the returned answer is exactly the matching question ID with a single `Approve once` choice. This mode does not accept the ordinary `/agentos-approve` code. Build and `npm.cmd test`: exit `0`, 33 passed; `check:dsh-packed` exited `0` for the unchanged default mount. These commands do not prove the native question rendered or that a browser answer reached the adapter. Real-model A1 remains NOT_RUN.

Independent browser run: `$env:AGENTOS_DSH_WEB_NATIVE_APPROVAL='1'; npm.cmd run check:dsh-web` (fresh official installations; two separate homes; exit `0`). Both decisions were selected and submitted in the stock DSH question card, with the resulting fresh terminal status observed in the original session.

| Case | Observed | Evidence |
|---|---|---|
| Approve once | `VERIFIED`; verifier exits `1 → 0`; two handler entries; fixture directory count `0 → 1`. | [Fresh receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-l7Rwym/browser-native-approval-allow.stdout) · [native card](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-l7Rwym/browser-native-approval-allow-question.png) · [terminal screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-l7Rwym/browser-native-approval-allow-receipt.png). |
| Deny | `BLOCKED`; zero handler entries and zero visible fixture tools; no verifier exits; fixture directory count `0 → 0`. | [Fresh receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JoOpSn/browser-native-approval-deny.stdout) · [native card](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JoOpSn/browser-native-approval-deny-question.png) · [terminal screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-JoOpSn/browser-native-approval-deny-receipt.png). |

The card replaces the composer in the pinned client. While it was shown, the same authenticated browser's command endpoint (not the composer UI) provided the two pending status receipts and the rejection of `/agentos-approve`. The initial acknowledgement also existed only as command RPC evidence, not a separate visible notice. Pending requests had zero visible fixture tools and no fixture directory. The decisions themselves were performed in the native UI, not injected through that endpoint. This passes the scoped provider-free approval/denial check only: timeout, competing owner clients, unauthenticated approval, and live model integration were not exercised by these two runs. No credential/token was written to the evidence table; desktop/default settings were not changed. A1 remains 0/5.

W05 expiry uses a monotonic approval deadline and a separate `EXPIRED` receipt. A timed-out pending slot cannot be rewritten by late answer settlement or the old slash code. Build and full unit suite exited `0`, 34 tests passed; the new unit case checks the exact deadline and late `Approve once`.

Independent targeted expiry run: [browser receipt](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-gt5A9U/browser-native-approval-expire.stdout), [unanswered card](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-gt5A9U/browser-native-approval-expire-question.png) (1440 × 1080 px, 41,559 bytes), [terminal screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-gt5A9U/browser-native-approval-expire-receipt.png) (1440 × 1080 px, 51,595 bytes). Real question card closed in 6.055 seconds with 0 answer RPCs and became non-actionable. The host displayed `EXPIRED`, with 0 visible tools, 0 handler entries, 0 fixture directories before and after, and no verifier result. Status reread used a new command ID and remained identical after the legacy slash approval was rejected. No late native submission was simulated to make this claim.

Coordinator repeated the full matrix with `$env:AGENTOS_DSH_WEB_NATIVE_APPROVAL='1'; npm.cmd run check:dsh-web`. All three official installs had active plugin/native executor and no providers; browser exit `0` for [allow BEX0KO](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-BEX0KO/browser-native-approval-allow.stdout), [deny 8MM4Ia](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-8MM4Ia/browser-native-approval-deny.stdout), and [expire zUHP9i](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-zUHP9i/browser-native-approval-expire.stdout). The official launcher re-observed no change to the sampled default Web profile metadata. This closes the no-answer W05 case, not A1.

## Readiness inventory — pinned serializer only

Ran a direct module probe with `node --import tsx/esm --input-type=module`, resolving `@deepseek-ai/dsh-llm-deepseek/src/serialize.ts` and `src/request-extensions.ts` from the installed `@deepseek-ai/dsh@0.2.2-rc.5` manifest at `C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh\package.json`. Only synthetic text and inert fixture schemas were passed as data; there was no adapter instantiation, auth, profile boot, or provider call. The process-local `fetch` tripwire recorded 0 attempts (not an OS isolation claim). Both checks exited `0`:

- `SERIALIZE-LOCAL`: request `maxTokens:64`, model default `256`, connection default `8192`, reasoning `off`, all three H02 fixture tool schemas → JSON `max_tokens:64`, thinking disabled, all three names and `input_schema` objects intact, 752 bytes for this synthetic input.
- `SERIALIZE-NEGATIVE`: a synthetic extension returning `fields: { max_tokens: 999 }` was rejected with `REQUEST_EXTENSION` and the `collides with the base request` diagnostic before obtaining a payload. This checks only the documented field collision guard, not general extension provenance or on-wire enforcement.

Serializer SHA-256 `b79c87ff2977805f5de1dec65fca6dd16414909bd5a0e9e7bb6e7ddbc8fa3406`; request-extension helper SHA-256 `4ec4c58efb30f6666d5eccad44d0319f7bdac1065140140b4ad85492fcde0d4e`. Key reproducer (module imports as above; `tools` is the inert H02 fixture schema list):

```js
const body = serialize(
  { model: 'local-text-test', maxTokens: 64, reasoningEffort: 'off', tools },
  { models: [{ id: 'local-text-test', maxTokens: 256 }], defaults: { thinking: 'disabled' }, maxTokens: 8192 },
  [{ role: 'user', content: [{ type: 'text', text: 'Synthetic CSV request (never sent).' }] }],
  new Map(), () => { throw new Error('Attachment access forbidden'); }
);
const { payload } = await prepareRequestExtensions(body, {}, async () => ({ fields: {}, accept: async () => {} }), () => {}, () => {});
assert.equal(JSON.parse(payload).max_tokens, 64);
```

Source readback, same installed DSH dependency tree: `dsh-llm-deepseek-api-key/src/index.ts:55–59,80–110` can consult a listing in `connect` and independently in discovery; absence of listing removes that specific path but is not a verified real config. `dsh-llm-deepseek/src/adapter.ts:91–162` prepares attachments, obtains auth, applies request extensions, then sends the final `extensions.payload` using `fetch`; file recovery can loop. Therefore a live readiness claim needs an exact route, all ancillary network paths deliberately excluded or separately counted, and a permit bound to each physical send of the *final* request. H02/W05 and this serializer probe do not establish those guarantees or the same-host approval-to-request link. No Web UI was edited or exercised by this inventory. A1 remains `0/5`, NOT_RUN.

## W06 — same-host owner decision to one local request

Independent Playwright run and a coordinator rerun after review both passed the explicit, fresh-only `AGENTOS_DSH_WEB_APPROVAL_ADMISSION=1` mode. Coordinator command `$env:AGENTOS_DSH_WEB_APPROVAL_ADMISSION='1'; npm.cmd run check:dsh-web` completed with exit `0`. Three isolated official CLI installs loaded DSH `0.2.2-rc.5`, with an empty provider registry. W06 is distinct from W05: its native question authorizes one host-queued synthetic text turn to an in-process sink, not a CSV edit. The test-only model selection is recorded within the disposable profile and is not a route for normal use.

| Owner decision in the native card | Native loop and fixture evidence | Fresh browser receipt |
|---|---|---|
| Approve once | 1 request gate, 1 terminal local sink entry, final `maxTokens=64`; exact root/message/turn/step and schema guard; 0 fixture handlers/directories. | [allow R0Y0PN](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-R0Y0PN/browser-approval-admission-allow.stdout), [screenshot](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-R0Y0PN/browser-approval-admission-allow-receipt.png) (1440 × 1080 px, 88,475 bytes) |
| Deny | 0 gates and 0 sink entries; 0 fixture handlers/directories. | [deny EhuDU8](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-EhuDU8/browser-approval-admission-deny.stdout) |
| Unanswered expiry | 0 gates and 0 sink entries; 0 fixture handlers/directories; legacy slash authorization rejected and fresh status remained expired. | [expire HhmiI3](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-v1-install-HhmiI3/browser-approval-admission-expire.stdout) |

Review prompted exact-step correlation, final schema comparison, an inert-tool denial guard and truthful stop/deadline handling before publishing success. The tested success path waits for the native turn and probe disposal. This matrix does not exercise stalled disposal or live cancellation inside a provider transport. The 64 value is an observed synthetic request cap, not proof of billable tokens or a production route clamp. No provider or credential was enabled, and measured default Web metadata did not change. V1 remains open: ordinary model-backed intent, provider-specific physical-send guard/accounting, explicit real-route and spend authorization, and A1-P/F/S/D receipts. No V2 work was started.

## H03 — final Messages request, local transport replacement

`node --import tsx/esm scripts/check-dsh-wire-boundary.mjs 'C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh'` exited `0`. It loads the stock adapter directly, registers no provider, and uses empty fixture auth headers plus a replacement `fetch` that never delegates or resolves DNS. The text path presented `POST` to the reserved `.invalid/v1/messages` endpoint with a 741-byte JSON body: `max_tokens:64`, the three inert fixture schemas intact, and thinking disabled. Of two total fetch-stub calls, one was accepted by the stub and received a synthetic HTTP 400; the subsequent explicit request was refused by the consumed test permit. A pre-aborted request and an extension field collision each caused zero fetch-stub calls. No statement about retry rate outside the tested text/error path is implied. The first run rejected the wrong expected URL suffix; the corrected run checks the stock `/v1/messages` path. `--bad-expectation` exited `1` specifically on the cap assertion (`64 !== 63`). Adapter source SHA-256: `d90e4944d52fef6ba423d9da408dae4d5f59f10270ed119a5b761f0ac4668dad`.

Independent static review: the stock `0.2.2-rc.5` route has no supported veto after final URL, headers and body assembly, immediately before each physical send. `admit` checks route/model earlier, `llm/stream` sees the provider-neutral request, and `prepareExtensions` runs before the final merge; extension `accept` runs only after a successful response. The test double is **not** a production guard and must not be installed into runtime as one. A live A1 candidate needs a supported guarded transport for the selected route, with ancillary catalog, credentials and attachments either excluded or independently controlled, plus explicit provider/model and spending authorization. No desktop/default profile operations, real payables, or V2 work in this checkpoint. No production Web UI changed; Playwright is not applicable to this direct transport check.

## H04 — unmounted guarded-send contract

Added `src/task/v1-guarded-send.ts` and `test/v1-guarded-send.test.ts`. The host pins an HTTPS Messages endpoint and three exact fixture schemas. The wrapper validates the final compact JSON, requires synchronous host-supplied token/cost facts for those same bytes, consumes a one-shot preflight permit, and hands the unchanged body to an injected send function with redirects refused. There is no default transport or automatic retry. Invalid or ambiguous payloads (including duplicate JSON keys), missing bound, wrong root, over-cap data, stop, expiry and reused permits do not invoke the injected transport; transport failure does not refund a consumed reservation.

`npm.cmd run build` and `npm.cmd test` each exited `0`: 37 passed, 0 failed, including three H04 tests. Separate deliberately incorrect no-approval expectation exited `1` at `H04 deliberate wrong dispatch count` (`0 !== 1`), as intended. This is unit evidence using a test double and synthetic measurements. No production code imports this sender. Text only deliberately rejects tool history, images, auxiliary fields and route discovery; a live adapter must integrate a supported post-serialization send boundary, verify actual per-send/no-redirect/no-retry behavior including hidden network paths, and obtain authorized route and conservative billable limits. No provider/desktop/default changes, and no Web interface change (Playwright not applicable). Real A1 remains NOT_RUN, 0/5.

## T05d offline seam — `src/task/v1-live-send-gate.ts` (2026-12-15)

Local-only, no provider/network/credentials. `V1LiveSendGate<T>` wraps `V1LivePreflight` and a host-injected, optional `dispatcher` (`sendOnce`); it never creates a transport. It fails closed and dispatches nothing when: no host approval (`NO_APPROVAL`), wrong root (`WRONG_ROOT`), wrong/narrow tool set (`WRONG_TOOLS`), non-canonical or over-cap final body (`INVALID_PAYLOAD`), missing dispatcher (`NO_DISPATCHER`), or after stop/deadline/call/output/cost caps (policy reasons surfaced verbatim).

- `npm run build` → exit 0 (`tsc`)
- `npm test` → 45 pass / 0 fail (new file `test/v1-live-send-gate.test.ts`, 9 cases)
- `npm run check:workbench` → pass (6 tabs, 8 task rows)
- Negative control: unit cases assert `dispatched === false` and `sent.length === 0` for every refusal above; a wrong-root or wrong-tools call never reaches the dispatcher.

Still NOT_RUN: real-model intent through an authorized provider, a mounted supported final-send seam (H04 remains unmounted; H03 established the stock route lacks a final-send veto), and Owner provider/spend authorization. A1 remains `0/5`.

## D-001 / D-002 owner decisions recorded (2026-12-15)

- D-001 (T2/T5) answered by Owner: choose **A** — use `deepseek`; the API key is in the environment (`DEEPSEEK_API_KEY`, value never logged). Spend ceiling still to be fixed by Owner (recorded as `未定`).
- D-002 (T2) answered by Owner: **yes** — every decision asked in chat must first be written to the Workbench; decisions not on the Workbench do not stand.
- Both surfaced on the Workbench overview (decision cards) and recorded in `.workbench/agentos/spec003/backend.js` `get_protocol().decisions`.

## D-003 open + D-001 route resolver (2026-12-15)

- `src/task/v1-deepseek-route.ts` (offline, never stores or logs the key): resolves `provider: deepseek`, model (default `deepseek-chat`), https base url (default `https://api.deepseek.com`), and a mandatory `maxCostMicros`. Fails closed with `MISSING_API_KEY` / `INVALID_BASE_URL` / `INVALID_MODEL` / `MISSING_SPEND_CEILING`. The caller passes a boolean `hasApiKey` derived from env presence; the secret is never read by this module.
- `npm run build` exit 0; `npm test` 49 pass / 0 fail (new `test/v1-deepseek-route.test.ts`, 4 cases covering no key, no ceiling, bad url/model, and a bounded route).
- Workbench overview now shows D-003 OPEN (model + spend ceiling micros/currency) alongside answered D-001 / D-002; `npm run check:workbench` pass (3 cards).
- Still NOT_RUN: any real DeepSeek API call. Awaiting D-003 (model name + spend ceiling) before `V1LiveSendGate.authorize` is ever fed real limits.

## D-003 proposal corrected — awaiting explicit owner confirmation (2026-12-15)

- Correction: an earlier draft in this evidence file and Workbench recorded `D-003` as "answered" with `4 calls / 200,000 micros / USD / 300s`. No explicit numeric approval was given; those were agent-proposed defaults. Workbench now marks `D-003` as **PROPOSED — awaiting explicit owner confirmation**, and `D-001` as **PARTIAL — provider chosen; spend not authorized**. No live call may use proposed limits.
- `src/task/v1-deepseek-route.ts` still defaults to `deepseek-v4-flash` with a required `maxCostMicros`; a missing key or spend ceiling fails closed. The model name is a code default, not a spend authorization.
- `npm.cmd test` and `npm.cmd run check:workbench` pass on the corrected records; the three decision cards are derived from the updated protocol, including the proposed status.
- Still NOT_RUN: no live DeepSeek API call has been made. A real call requires a supported final-send boundary (H04 unmounted; H03 found stock `0.2.2-rc.5` lacks a pre-send veto), the owner's explicit numeric provider/spend confirmation, and a configured key in the execution environment.

## T05d route guard: DeepSeek adapter `admit()` is not a final-send seam (2026-12-15, offline)

- Source: `@deepseek-ai/dsh-llm-deepseek/lib/index.js` inside the installed `DeepSeek Harness/resources/app.asar` (read-only extraction; no host install).
  - `DeepSeekAdapter.prepareCall()` → `this.dependencies.admit?.(connection, model)`; `DeepSeekAdapter.stream()` → same; both run before `generate()` → `fetch(...)`, and `generate()` can retry internally after admit. Model-listing fetches run before `admit`.
  - `registerDeepSeekProvider(ctx, provider, dependencies)` constructs `new DeepSeekAdapter({...dependencies, ...})`; a provider plugin can supply `dependencies.admit`. `ctx.llm.registerAdapter([provider], adapter)` is the supported registration point for an adapter, not a proven final-send guard.
- Offline guard landed: `src/task/v1-admit-guard.ts` (`createAdmitGuard`, route-model check only) + `test/v1-admit-guard.test.ts` (4 cases). The previous `createCountingAdmit` helper was removed because `admit` can fire twice for one model request and internal retries are not counted; it must not be used as a physical-call cap.
- `npm.cmd run build` exit 0; full `npm.cmd test` 55 pass / 0 fail (including new `test/serve-security.test.ts`, which also covers the legacy `HtmlWorkbenchService`).
- NOT YET: a supported final-send guard mounted in a real DeepSeek path; real-model intent through an authorized provider; live A1 (A1-P/F/S/D) still 0/5 NOT_RUN.

## Session 3 verification and corrections (2026-12-15)

- PR #2 review corrections: D-003/D-001 truthfulness (proposed vs authorized); `admit` reclassified as route-only guard; `createCountingAdmit` removed; workbench checker derives A1/decision counts and writes screenshots to a temp path; legacy `/api/workbench/{save,read,list}` file APIs are disabled by default (opt in via `AGENTOS_WORKBENCH_FILES=1` or `allowFileApi: true` in `HtmlWorkbenchService`), with same-origin enforcement and path confinement in both `scripts/serve.js` and `src/workbench/html-workbench.ts`; AGENTS/manager protocol clarify Workbench is an engineering snapshot, not the product's human conversation or A1 dependency; Workbench A1 badge counts only A1.1–A1.5 evidence rows marked pass.
- Verification commands: `npm.cmd run build` exit 0; `npm.cmd test` 55 pass / 0 fail; `npm.cmd run check:dsh-native -- <host>` exit 0; `npm.cmd run check:dsh-packed -- <host>` exit 0; `npm.cmd run check:dsh-web` exit 0 in fresh `C:\Users\User\AppData\Local\Temp\kilo\agentos-v1-install-CLC27t` (official CLI install, providersEnabled [], browser screenshot 1440 × 1080 px, 70,967 bytes); `npm.cmd run check:workbench` exit 0 (6 tabs, 8 task rows, A1 0/5, 3 decision cards, screenshot written to temp path).
- Current status after these checks: engineering tasks 5/8 (T01–T04, T08 Done; T05 In progress; T06/T07 Blocked); live A1 0/5 NOT_RUN. No live-model call, no provider secret, and no default DSH profile change occurred in this session.
