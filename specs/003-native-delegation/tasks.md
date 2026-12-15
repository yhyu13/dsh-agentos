# Spec 003 task ledger

Baseline: no 003 items existed at `7480400`; normalized baseline is 0/8 completed. A1 checks are tracked separately. Do not import Spec 001 simulated completion or Spec 002 release work.

| ID | Task | Depends on | Completion evidence | Status |
|---|---|---|---|---|
| T01 | Draft V1 spec and plan; establish baseline | — | Scope documented; baseline install, build and tests pass in [evidence](evidence.md) | Done |
| T02 | Independent spec review and R1 dispositions | T01 | Three distinct-model first-round verdicts; canonical blocker table; scoped responses, not runtime closure | Done |
| T03 | Native offline mount + dispatch proof | T02 | Fresh packed artifact loads in isolated DSH host; allowed counter body once, all denied bodies zero | Done |
| T04 | Implement deterministic local fixture and verifier | T02 | Scope and stop guards, candidate-bound verification, eight local positive/negative tests | Done |
| T05 | Wire root intent, scope, stop and result in DSH Web | T03, T04 | T05a–c and provider-free W03/W04 pass; T05d still needs ordinary model-backed goal and final live-execution boundary. | In progress |
| T06 | Live A1 run | T05 | Four separately recorded cases; redacted model-backed transcript, tool scope and A1.1–A1.5 evidence | Blocked |
| T07 | Council closure | T02–T06 or documented missing evidence | R1–R3 recorded; final offline APPROVE, V1 CHANGES from all reviewers. Re-review T05/T06 and unresolved items before closure. | Blocked |
| T08 | Local checkpoint handoff | Recorded T06 and T07 outcomes, including blocked | Manuals and evidence record the actual state, no release. Separate workbench is not an A1 dependency. | Done |

| T05 subdivision | Previous checkpoint | Current checkpoint | Review status |
|---|---|---|---|
| T05a Official DSH CLI installation | No real profile install | `plugin add/list` and native Web active inventory pass | Three-model R2 approved the local install |
| T05b Local Web task/approval entry | Pre-attached smoke only | Same-root offer and approval path, narrow dispatch, terminal completion | Three-model R2 approved the provider-free checkpoint |
| T05c DSH Web evidence | No actual browser run | Visible real red/green diff and digest; wrong approval/repeat rejected; completed outcome preserved on stop | Three-model R2 approved these checks; active stop remains in T05d |
| T05d Ordinary real model workflow | W05 and H02 passed separately | Offline seam landed: `src/task/v1-live-send-gate.ts` (gate fails closed on no approval / wrong root / wrong tools / invalid body; single-use permit; no transport). Pending: real-model intent + mounted final-send seam + owner provider/spend authorization. | Offline unit tests pass (45); live A1 still NOT_RUN |
