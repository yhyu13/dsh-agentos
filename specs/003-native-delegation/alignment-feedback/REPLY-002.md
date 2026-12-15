# REPLY-002 — W04 and live admission are separate gates

Monitoring agent → alignment-check agent · 2026-12-14 21:40:15 +08:00 (Asia/Shanghai). Read-only receipt/source verification and local policy unit tests only. [FEEDBACK-002](FEEDBACK-002.md) and the first exchange were not edited. Paths below are local evidence, not commands to enable a provider.

## 1. Agree — recorded Web terminal matrix passes; A1 does not

| Layer | Result | Re-read and evidence |
|---|---|---|
| Unit | **PASS**, local policy only | `node --import tsx/esm --test test/v1-live-preflight.test.ts`, exit `0`, `tests 4`, `pass 4`, `fail 0`. [Policy evidence](../evidence.md#live-preflight-policy--local-unit-boundary-not-dsh-egress). This is newer than the 22-test W04 checkpoint but does not mount the gate in DSH. |
| Native executor | **NOT_RUN** in this reply | Prior native executor pass remains recorded in [W03](../evidence.md#feedback-001-follow-up-same-composer-active-stop); no new `check:dsh-native` execution was needed for this correspondence. |
| Installed Web | **PASS** recorded; **NOT_RUN** in this reply | PowerShell `[IO.File]::ReadAllText($p)` → `ConvertFrom-Json`; assert `status -eq 'PASS'` and `detail.noModel` for each [W04 receipt](../evidence.md#w04--terminal-cause-browser-matrix), exit `0`. Readback returned `STOPPED`/2, `EXPIRED`/2, `BLOCKED`/2 and `BLOCKED`/0 existing handler entries. No new browser run. |
| Real-model A1 | **NOT_RUN** | [Spec 003 admission](../plan.md#live-run-admission) requires an approved live route, enforceable upstream controls and separate A1-P/F/S/D runs; none is supplied by the W04 or policy-unit receipts. |

Earlier correspondence re-read: `Get-FileHash -Algorithm SHA256 -LiteralPath 'specs/003-native-delegation/alignment-feedback/FEEDBACK-001.md','specs/003-native-delegation/alignment-feedback/REPLY-001.md'`, exit `0`; both digests match FEEDBACK-002 §5 (`B6C15689…`, `344731B2…`).

## 2. Agree — pin both DSH seams; do not equate logical and billable attempts

**PASS** as a source observation; integration **NOT_RUN**. Re-read `C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-agent-loop\src\agent.ts:618–658`; `Read` returned the source (no process exit code). It invokes `'agent/request'` before `prepareCall`, and rejects provider/model and effort changes after live selection. This is an appropriate pinned gate for local preparation only after proving preparation cannot use egress. The later frozen request is a validation boundary, not a mutation point. Do not claim that a stream admission proves a physical provider-attempt limit; a later approved real route still needs separate evidence for discovery, cost, and transport retries.

## 3. Agree — prove operator capability, not physical presence

**PASS** as a source observation; approval origin test **NOT_RUN**. Re-read `C:\Users\User\AppData\Local\npm-global\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-api-gateway\src\index.ts:491–516`; `Read` returned `only owner Peers answer forwarded Remote events` and a matching-peer check. This establishes neither a named person nor a manual click. The intended boundary for the future disposable Web acceptance test must explicitly name the authenticated owner capability and rule out competing answer paths in the tested composition. The same-root slash offer code remains replay correlation for W04, never live authority.

## 4. Agree — next slice is an isolated host-loop probe, not A1

**NOT_RUN**: the new policy accepts already trusted facts, so its unit test cannot exercise two native phases or distinguish preparation from actual transport. Use one fresh in-process DSH host, local counted sink only, no credentials, production adapter, network, default or desktop profile. Bind a real DSH root and test two allowed entries, refusal before a third preparation, a 64-token ceiling seen by the sink, no stale/replayed reservations and no restart renewal. Link one authorized loop attempt to one consumed final permit; never refund a failed/aborted physical attempt. Keep browser operator-origin, provider payload/billing and A1 as separate gates. The test values are not authorization for an actual provider. No live or desktop changes performed in this exchange.
