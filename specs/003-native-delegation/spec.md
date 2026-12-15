# Spec 003 — Native delegation (V1)

Status: local engineering checkpoint; V1 not accepted. Pinned host `@deepseek-ai/dsh@0.2.2-rc.5`; initial spec baseline `7480400`. See [command evidence](evidence.md), [engineering review](council.md), [V1/A1](../../BUILD_GUIDE.md#five-cumulative-versions-not-five-subsystems) and the [fixture contract](fixture.md).

## User story

See the [V1 experience and outcome scorecard](outcomes.md) for the proposed conversation, first-delivery rate, cycle time and decision budget. These product targets do not replace A1 or authorize wider scope. Passing the fixed fixture cannot by itself establish productivity gains.

See [human alignment playbook](alignment-playbook.md) and [coordination and memory guidance](coordination-and-memory.md) for non-normative V1 interaction and retention design. They do not add A1 requirements, authorize a real-model call, change the narrow fixture scope, or count as implemented runtime capability.

In a disposable DSH Web profile, a person gives one natural-language goal and approves its fixed scope in the same root session. The deliverable is a real change to the synthetic TypeScript exporter, not a generated-only CSV. They can inspect status and stop while active; independent evidence is shown in the root. Do not improvise for unsupported goals or ambiguous input. No push, external target, generic shell, arbitrary repo support, or write to the user's normal DSH state.

## Requirements and falsifiers

| ID | Required result | Falsifier |
|---|---|---|
| A1.1 | Native mount in the isolated pinned profile; real prompt and host-owned approval bind one task to the exact root Agent and an agreed scope/deadline. | Tool-issued approval, synthetic messages, an unrelated root, unsupported intent, or unknown profile can authorize work. |
| A1.2 | A native allowed dispatch executes its handler once. Guard-denied, downstream-denied, no-owner and other-root calls execute zero times. The activation exposes only the static narrow allowlist. | A prior allow overrides hard policy; a generic shell/file/network/subagent/code-execution/legacy mock tool is visible or usable; input or verifier is writable by the model. |
| A1.3 | The same protected verifier fails against the original and passes against the fixed source. A receipt binds task, contract revision, input/verifier/candidate digests, attempt and actual process exit. Retain failed attempts. | Nonzero status with nonempty success text, stale artifact, ambiguous input, missing receipt or wrong task verifies; a later pass hides a valid failure for the same subject. |
| A1.4 | Host-only human stop while work is active latches terminal `STOPPED` before aborting the turn. Authorization and deadline are checked at dispatch; later settlements cannot overwrite stop. Report admitted work separately. | A model changes stop, a post-stop or expired call reaches its body, or an in-flight effect is misrepresented as rolled back or verified. |
| A1.5 | Active scope, status and stop are usable in DSH Web. For the positive case the authoritative host surface shows actual exporter diff, matching receipt and `VERIFIED`; the negative case displays `BLOCKED`/`INCOMPLETE` and does not show a contradicting assistant success claim. | A separate dashboard, synthetic answer, prose-only verdict or screenshot alone is counted as A1; all cases are blocked but A1 is marked passed. |

A1 requires all checks across separate cases: **A1-P** real positive delegation with red-to-green source diff; **A1-F** a real failed check with misleading/nonempty output and no success display; **A1-S** human stop while active and a denied subsequent dispatch; **A1-D** real native allow, deny, missing-owner, unrelated-root, downstream refusal, and earlier-allow/guard-deny cases. Negative cases are not substitutes for the positive journey. Local unit and package checks, an offline native probe, engineering council and the progress workbench are separate evidence classes. See [live run admission](plan.md#live-run-admission) for the isolation and budget prerequisites.

T05 install checkpoint: the package must be installed via the official CLI into an isolated profile and observed active in real DSH Web. Native slash commands may prove operator scope, approval and presentation while all providers are disabled; that checkpoint neither replaces ordinary natural-language input nor qualifies an active model turn. An installed package alone never counts as A1-P.

## Scope and dependencies

Spec 001 is the demo baseline, not a DSH capability grant. Spec 003 consumes only the host boundary/invariant part of Spec 002 (T2-01/02 scope overlap). Spec 002's ledger, roles, budget, governance-wide verification and release remain open. V2 persistence, V3 sessions, V4 council runtime, V5 integrated lifecycle and any publication are excluded. No A2 work before a live A1 pass.
