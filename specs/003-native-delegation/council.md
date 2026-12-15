# Spec 003 engineering council — 2026-12-14

This is an engineering review of the local spec and implementation in Kilo. It is not a DSH runtime capability, V4 evidence, a PR approval, or permission to publish. Round 1 used the frozen [spec, plan and task blob IDs](evidence.md#baseline--2026-12-14); reviewers were not shown one another's findings. Round 2 must use the same normalized blockers below and identify the reviewed code or documented gap.

| Session | Review role | Model, accessed through Kilo | Round 1 | Round 2 |
|---|---|---|---|---|
| S2 | Architecture | Claude Opus 5.5 | CHANGES, 6.0/10 | Offline APPROVE 7.5/10; V1 CHANGES 3.0/10 |
| S3 | Reliability and authority | Gemini 4 Neon | CHANGES, 4.0/10 | Offline CHANGES 6.0/10; V1 CHANGES 3.5/10 |
| S4 | Product and scope | GPT-6.3 Astra | CHANGES, 5.5/10 | Offline APPROVE 8.0/10; V1 CHANGES 4.0/10 |

| Blocker | Reported by | Required disposition and counterexample | Initial response |
|---|---|---|---|
| C01 Fixture and oracle | S2 B1, S3-04/10, S4-01 | Exact exporter, write surface, immutable input and trusted verifier. Baseline with duplicates fails; candidate source fix passes. Hardcoded output and collapsing distinct IDs cannot pass. | [Contract](fixture.md); implementation and native binding require independent checks. |
| C02 Live positive and negative evidence | S2 B3/S1/S2/S6, S3-02/07/09/11, S4-02/06 | Required native dispatch control; separate real positive, failure, stop and deny outcomes. Pin host and working inputs. Bind the independent verifier exit code and retain redacted transcript/diff. | [A1 cases](spec.md#requirements-and-falsifiers), [run prerequisites](plan.md#live-run-admission); native evidence is still gating. |
| C03 Root authority, status and truthful output | S2 S3/S5, S3-01/03/05/10, S4-03/04 | Bound human approval and stop; proved while active. No new physical handler invocation after stop. The trusted user-visible result—not prose from the executor—is the verdict. | Spec now requires native human channels, terminal stop and trusted status. Coverage must be proved end to end. |
| C04 Scope and closure | S2 B2/S4, S3-06/08/09, S4-05/07/08/09 | Workbench stays an engineering snapshot outside A1. Freeze adapter/core contract, require T05 and T06 evidence or blocker in closing review, separate process and product progress. | [Dependency DAG](plan.md#session-order), [task ledger](tasks.md). No council release by majority. |
| C05 Minimal install artifact | S0 package dry-run | Local install excludes repo notes, pasted text, workbench and private logs; do not publish or package the working tree to a remote service. | Package `files` allowlist; inspect offline dry-run and prove actual mount. |

R1 initial input hashes and evidence commands are in [the evidence register](evidence.md). S2 N1–N3: hashes are recorded instead of creating a commit; readback enforces UTF-8 and baseline command outputs are linked. No item closes by majority vote. A complete review can still withhold release for a documented missing live probe.

## Round 2 shared matrix

These are the three reviewers' actual R2 dispositions, before follow-up patches. See [follow-up checks and exact revisions](evidence.md#counters-to-r2-findings).

| ID | S2 | S3 | S4 | Coordinator disposition |
|---|---|---|---|---|
| C01 | Resolved (local) | Unresolved | Resolved (local) | Added strict native argument validation, receipt contract binding and failed-subject persistence in the fixture lifetime. Added targeted tests. Embedded pins trust the installed artifact; they are not tamper-proof against rewriting trusted code. |
| C02 | Unresolved | Unresolved | Unresolved | No live A1. Offline native controls and installed tarball proof are not model-facing tool exposure evidence. |
| C03 | Unresolved | Unresolved | Unresolved | Fixed blocking verifier, tested active native offline stop, instrumented the dispatch-stage counter, and verified live Agent identity. Human start/stop, model-call terminal behavior and authoritative Web result remain open. |
| C04 | Resolved | Unresolved | Unresolved | Synchronized workbench and ledger, fixed stale manual command, and recorded revisions. The T05 host/activation contract and T06 live run still block V1 closure. |
| C05 | Unresolved | Unresolved | Resolved (offline) | Fresh staged tarball compiles, packs, installs and mounts offline. Removed historical dangling manifest from artifact. This does not prove CLI profile installation. |

All three agree on *V1 CHANGES*, not approval. R2 offline verdicts differ. S4 independently confirmed the first offline follow-up (async stop, synchronized handoff, fresh 27-entry tarball); this is not joint approval and does not cover the final 26-entry artifact or the later argument/receipt patch. The package still carries the intentionally retained legacy demo code; it is never registered by default. No V2 work or publication is authorized by council review.

## Round 3 — final offline candidate, not live acceptance

The source basis is the seven final tested blobs in the [evidence register](evidence.md#counters-to-r2-findings). All reviewers received C01–C05 again. `Resolved locally` is not a real Web result or a V1 gate pass.

| Session | Offline checkpoint | Full V1 | C01–C05 disposition |
|---|---|---|---|
| S2 | APPROVE 8.0/10 | CHANGES 3.0/10 | C01, C04, C05 resolved locally; C02 unresolved; C03 offline stop resolved, full V1 open. |
| S3 | APPROVE 8.0/10 | CHANGES 4.0/10 | C01 and C05 resolved locally; C02, C03 and C04 unresolved for V1. The lifecycle, selected executor and fixture-level negative matrix must be verified before T06. |
| S4 | APPROVE 9.0/10 | CHANGES 4.0/10 | C01, C04, C05 resolved locally; C02 unresolved; C03 offline stop resolved, full V1 open. Independently reran the 26-entry packed probe and 16 tests. |

S2 follow-up: a turn cancellation during an admitted check uses the same failure category as a process failure. An otherwise correct digest then fails closed permanently in that task even after a later good run. The next lifecycle revision should explicitly distinguish cancellation, failure and absence, retain all three in history, and define which failures dominate a later pass. No new execution was authorized by this review.

S3 follow-up: terminal verification must prevent post-verdict edits and must not be changed by expiry; the final isolated profile must verify native executor selection and run its fixture-level negatives (upstream allow cannot override guard, downstream deny, parented calls, late tool additions, expiry and already-aborted input). These are T05/T06 prerequisites, not inferred proof that the current product can run in the general Web profile.

Result: the same three models converged on approval of the final **offline checkpoint only** and on **CHANGES for V1**. Keep C02/C03 open and do not use local C04 agreement as a full closure authorization. T07 stays blocked.

## Session 2: CLI install and provider-free Web

| Reviewer | Model | Blind R1 install + Web / full V1 |
|---|---|---|
| S5 | Claude Opus 5.5 | CHANGES 7.0 / CHANGES 3.0 |
| S6 | Gemini 4 Neon | CHANGES 5.5 / CHANGES 3.5 |
| S7 | GPT-6.3 Astra | CHANGES 7.5 / CHANGES 4.5 |

| ID | Same R2 issue | Implementation and evidence to check |
|---|---|---|
| W01 | Actual CLI install, boot and retained artifact identity | Fresh `dsh plugin add/list`, isolated `DSH_HOME`, `active` runtime inventory. Retained launch rechecks tarball and each listed installed file. |
| W02 | Real visible same-root status, scope, approval and evidence | Pinned DSH classic browser-module bridge for command-only blank hero; fresh matching outputs, actual red/green verifier, displayed diff and digest, invalid approval and repeat refused. |
| W03 | Stop, abort and terminal evidence | Cancellation separated from genuine failure, immutable completion; tests hit native offline active stop and Web stop after completion. Active human Web stop not yet established. |
| W04 | Conservative profile, token/user authority and restart | No providers or initial model tools; exact bundle tuple. Provider-free local checkpoint only; no full stock Web host capability allowlist or durable one-task authority across host restart. Offer code is a same-root correlation ID, not a security credential; first-use command results are stored by DSH. |
| W05 | True natural language V1 acceptance | No external provider used. No model-backed A1-P/F/S/D. No production readiness or V2 grant. |

R2 references the officially installed, browser-tested `x1svcL` artifact in [evidence.md](evidence.md#session-2-actual-cli-installation-checkpoint).

| Reviewer | Official install | Narrow no-model Web | Full V1 |
|---|---|---|---|
| S5 | APPROVE 8.5 | APPROVE 7.5 | CHANGES 3.5 |
| S6 | APPROVE 8.0 | APPROVE 7.5 | CHANGES 4.0 |
| S7 | APPROVE 9.5 | APPROVE 8.5 | CHANGES 5.0 |

All three close W01 and W02 for the pinned provider-free scope. All three keep full V1 at CHANGES. W03 remains open for active human interruption and failure presentation: native infrastructure refusal can display `BLOCKED` initially but appear `STOPPED` on reread, and completion inside native execution can race result cancellation. W04 remains open for live tool exposure, host service isolation and approval origin. W05 remains open; no provider calls occurred. Two follow-ups were independently testable with the same installed artifact: a clean delivery capture, and separation of negative-run records from positive records with launch-token redaction on both streams. They change the test/launcher, not the tarball. No implementation claim beyond the recorded checkpoint is granted.
