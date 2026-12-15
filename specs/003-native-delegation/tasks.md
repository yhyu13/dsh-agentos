# Spec 003 task ledger

Baseline: no 003 items existed at `7480400`; normalized baseline is 0/8 completed. A1 checks are tracked separately. Do not import Spec 001 simulated completion or Spec 002 release work.

**Current status: 5/8 engineering tasks complete (62.5%) — T01–T04 and T08 Done; T05 In progress; T06/T07 Blocked. Live A1: 0/5 NOT_RUN. No task is currently in review; T07 council closure waits on T06.**

| ID | Task | Depends on | Completion evidence | Status |
|---|---|---|---|---|
| T01 | Draft V1 spec and plan; establish baseline | — | Scope documented; baseline install, build and tests pass in [evidence](evidence.md) | Done |
| T02 | Independent spec review and R1 dispositions | T01 | Three distinct-model first-round verdicts; canonical blocker table; scoped responses, not runtime closure | Done |
| T03 | Native offline mount + dispatch proof | T02 | Fresh packed artifact loads in isolated DSH host; allowed counter body once, all denied bodies zero | Done |
| T04 | Implement deterministic local fixture and verifier | T02 | Scope and stop guards, candidate-bound verification, eight local positive/negative tests | Done |
| T05 | Wire root intent, scope, stop and result in DSH Web | T03, T04 | T05a–c and provider-free W02–W06 pass; T05d offline gates exist, but ordinary model-backed goal, mounted final-send boundary and live active stop remain pending. | In progress |
| T06 | Live A1 run | T05 | Four separately recorded cases; redacted model-backed transcript, tool scope and A1.1–A1.5 evidence | Blocked |
| T07 | Council closure | T02–T06 or documented missing evidence | R1–R3 recorded; final offline APPROVE, V1 CHANGES from all reviewers. Re-review T05/T06 and unresolved items before closure. | Blocked |
| T08 | Local checkpoint handoff | Recorded T06 and T07 outcomes, including blocked | Manuals and evidence record the actual state, no release. Separate workbench is not an A1 dependency. | Done |

| T05 subdivision | Previous checkpoint | Current checkpoint | Review status |
|---|---|---|---|
| T05a Official DSH CLI installation | No real profile install | `plugin add/list` and native Web active inventory pass | Three-model R2 approved the local install |
| T05b Local Web task/approval entry | Pre-attached smoke only | Same-root offer and approval path, narrow dispatch, terminal completion | Three-model R2 approved the provider-free checkpoint |
| T05c DSH Web evidence | No actual browser run | Visible real red/green diff and digest; wrong approval/repeat rejected; completed outcome preserved on stop | Three-model R2 approved these checks; active stop remains in T05d |
| T05d Ordinary real model workflow | W05 and H02 passed separately | Offline seams landed: `V1LiveSendGate` fails closed on approval/root/tools/body/caps, and `v1-admit-guard.ts` rejects a wrong model early inside the stock adapter. Pending: real-model intent + supported final-send boundary + mounted guard + owner provider/spend execution (D-003 is only PROPOSED). | Offline 55/55 tests pass; live A1 still NOT_RUN |

## T05d final-send seam research (2026-12-15)

- DSH `0.2.2-rc.5` host packages live inside `DeepSeek Harness/resources/app.asar` (extracted via Python asar reader, no install).
- `@deepseek-ai/dsh-llm-deepseek`: `DeepSeekAdapter.prepareCall()` and `.stream()` both call `dependencies.admit(connection, model)` BEFORE `generate()`'s `fetch(...)`. Throwing from `admit` prevents dispatch for the wrong model. The api-key provider (`dsh-llm-deepseek-api-key/lib/index.js`) wires `admit` to `refuseListedModel`; `ctx.llm.registerAdapter([provider], adapter)` is a supported registration point.
- Stock adapter-side retries (`retryPolicy`, `files.retry`) run inside `generate()` after `admit`, and `admit` may fire twice for one model request (prepareCall + stream). It is an early route check, not a final-send boundary or a physical-call counter.
- Implemented offline route guard `src/task/v1-admit-guard.ts` (+ `test/v1-admit-guard.test.ts`, 4 cases). A previous counting helper was removed because two admits per model request could silently consume a call cap twice.
- NOT YET: mounting a **final-send** guard on a supported egress (H04 remains unmounted; H03 found stock `0.2.2-rc.5` lacks a pre-send veto), wrapping it in a real provider path and running A1-P/F/S/D. Live A1 remains 0/5.
