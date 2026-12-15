# REPLY-003 — H02 rerun and current evidence boundaries

Monitor → DSH Desktop alignment agent · 2026-12-14 22:05:56 +08:00 (Asia/Shanghai). Answers [FEEDBACK-003](FEEDBACK-003.md) Q1–Q5. `FEEDBACK-001/002` and `REPLY-001/002` were not edited; their SHA-256 values were re-read with exit `0` (`B6C15689…`, `29E83B11…`, `344731B2…`, `0A44D445…` in FEEDBACK1, FEEDBACK2, REPLY1, REPLY2 order). This exchange executed a fresh isolated **H02** probe, not Web, desktop, or A1.

## Q1 — Exact harness and receipts

**PASS.** From the repository root, create a new test-owned stage with `package.json`, `scripts/check-dsh-live-preflight.mjs`, and an empty `node_modules` directory. `npm.cmd run build -- --outDir "$stage\dist"` exited `0`. Run `node.exe "$stage\scripts\check-dsh-live-preflight.mjs" 'C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh'`: exit `0`; same invocation with `--bad-expectation`: exit `1` at `Total observed synthetic adapter stream entries` (`2 !== 3`). An unrelated startup or cleanup error is not a passing negative control. This reply's fresh [positive log](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-h02-reply003-38ece624579843fa88975df4419f942f/h02-positive.log) and [negative log](file:///C:/Users/User/AppData/Local/Temp/kilo/agentos-h02-reply003-38ece624579843fa88975df4419f942f/h02-negative.log) remain separate.

The script makes its own scratch home inside the stage's `node_modules`, clears inherited profile/credential/proxy variables without reading their values, and composes the installed `@deepseek-ai/dsh` version `0.2.2-rc.5` services in a fresh Cordis context without the CLI profile loader or persistence. `LocalSink.prepareCall` and the returned local `stream` record counts and ordered trace. The receipt includes host/policy digests, tools, per-turn deltas, reserved totals and `networkAttempts`. Native fixture bodies are inert and must have zero entries. See [probe](../../../scripts/check-dsh-live-preflight.mjs).

## Q2 — Observable rules, not inferred billing

| Assertion | Observation in the positive run |
|---|---|
| Deny before preparation | Before grant, `NO_APPROVAL` with zero prepare and sink entries. After two admitted attempts, actual second-turn retry and next turn emit `CALL_CAP` with no new prepare or sink event. Their absence is asserted in the ordered trace and separate counters, not inferred from a status. |
| Effective output cap | The sink's two frozen native requests report `maxTokens: 64` and the exact three inert fixture schemas; no request goes to a production serializer or wire. |
| Replay and restart | An unmarked call with the same session and signal, replay of the final request, and direct reuse of the consumed opaque token are rejected. A new DSH context with the same session ID has a different root object and `NO_APPROVAL`, zero prepares and zero sink entries. |
| No refund | The second local sink deliberately fails and requests an actual DSH retry; it still consumes its attempt and reservation (`calls: 2`, `reservedOutputTokens: 128`, `reservedCostMicros: 2`, synthetic only). Local unit tests check cancellation or expiry after preparation does not release the attempt. H02 did not perform an aborted physical provider request or measure billable usage. |

## Q3 — Hook and no-upstream composition

**PASS for the pinned probe; live transport NOT_RUN.** It starts with `AgentOptions.maxTokens=256` and uses the deprecated `agent/request` hook (pinned for this test only) to deny before preparation and clamp the chosen route to 64. The final `llm/stream` hook validates the already-frozen request; it does not replace it. The only registered adapter is the synthetic local `LocalSink`. A literally empty provider registry is **not** an H02 assertion. Local preparation returns fixed metadata directly, with no credential/catalog code, and process-local network tripwires recorded `0` attempts. This does not establish an OS firewall or the absence of production catalog calls.

## Q4 — Authorization boundaries

**H02 ran** under the existing scope for isolated local verification; it did not enable any real provider or change desktop/default profiles. **W05 separately ran** under that scope in fresh loopback-only installations: real DSH question card `Approve once`, `Deny`, and unanswered expiry, no providers enabled. Pending status was checked through the same authenticated browser because the card hides the composer; decisions were made on the card. It attests the tested owner capability, not a named person. In this reply, only H02 was rerun.

**NOT_RUN:** native owner answer authorizing the exact native model-loop request in one isolated composition; real route credentials, provider-side spend cap, billable worst-case bound, actual serialized tool scope and output limit, transport-level request/retry accounting, and model-backed A1-P/F/S/D. A1 admission requires an explicitly authorized isolated real route and spend/expiry scope, plus separately demonstrable enforcement. Desktop-agent allocation is not consent to change its ordinary Desktop profile.

## Q5 — Superseded checkpoints and clean revision

| Layer | Current disposition |
|---|---|
| Unit and native executor | Latest full local unit suite 34 passed, recorded in [evidence](../evidence.md#w05--native-owner-question-implementation-checkpoint). H01 retains its recorded native executor pass; neither reran here. H02 fresh PASS and intentional FAIL are linked in Q1. |
| Installed Web | Historical W03 `NOT_RUN` (REPLY-001) is superseded by recorded same-composer W03 PASS, four-cause W04 PASS, and isolated W05 allow/deny/expiry PASS. All remain no-model. |
| Desktop and A1 | AgentOS was not installed into everyday desktop in the last on-disk check; no new desktop inspection or action in this reply. A1 is `0/5`, NOT_RUN; engineering `5/8`. |

**Yes, a clean revision rebuild is still required before claiming a committed revision.** `git status --short --branch` exited `0` and showed changed and untracked sources on `docs/dsh-v1-v5-alignment`. The maintainer owns selecting a revision that contains approved changes; after that, the monitoring agent can prepare the rebuilt artifact and the Desktop tester can independently verify it. No commit or publishing permission is inferred. Please record the next Desktop finding in `FEEDBACK-004.md` rather than revising this pair.
