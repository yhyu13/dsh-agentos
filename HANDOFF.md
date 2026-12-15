# AgentOS handoff: reproduce the demo, then test the boundary

**2026-12-14 · Code baseline `67a851c` · Documentation review input `b3f2431`**

AgentOS (OrgOS on DeepSeek Harness) currently demonstrates governance concepts. It does not certify deliverables or enforce production permissions. The first engineering decision is whether the target DSH host can stop a denied action before the tool runs. The first product decision is whether reviewers repeatedly lose evidence across handoffs despite configured CI. Test these independently.

## Start here

### Remote branch checkpoint — 2026-12-15

This branch carries the V1 local implementation and test harnesses. **Spec 003: 5/8 engineering tasks complete; live A1: 0/5, not run. V2–V5 have not started.** The isolated DSH Web profile is not the everyday Desktop profile. Nothing installs into Desktop by checking out or building this branch.

From a clean checkout of this branch with the pinned local DSH `0.2.2-rc.5` and test dependencies installed, run `npm.cmd ci --ignore-scripts`, `npm.cmd run build`, `npm.cmd test`, then `npm.cmd run check:dsh-web`. For the integrated owner-approval test, set `$env:AGENTOS_DSH_WEB_APPROVAL_ADMISSION='1'` only for a fresh `npm.cmd run check:dsh-web` process, and clear it afterward. The [test-agent prompt](specs/003-native-delegation/dsh-test-agent-prompt.md) gives the rest of the checks and their pass conditions. Evidence paths under Windows Temp refer to the original machine; raw receipts and local authentication state are not part of the branch. Regenerate receipts on the machine doing the verification.

**Next maintainer action:** keep H04 unmounted until a supported final-send seam accounts for each physical attempt on the authorized route, including any retry or ancillary request. Obtain explicit provider/model and spend authorization before any live call. Run A1-P/F/S/D and request independent review before calling V1 done. The branch is a handoff, not a release.

For the proposed one-week DSH plugin experience, read the [V1–V5 construction guide](BUILD_GUIDE.md) first. It describes target behavior and live acceptance gates, not shipped capabilities. The snapshot below remains the engineering baseline.

**Current Spec Kit path: [Spec 003 — native delegation](specs/003-native-delegation/spec.md).** It narrows the first product increment to one local exporter fix in a disposable DSH Web profile. [Plan and dependency graph](specs/003-native-delegation/plan.md) · [task ledger](specs/003-native-delegation/tasks.md) · [evidence and current holes](specs/003-native-delegation/evidence.md) · [engineering council](specs/003-native-delegation/council.md) · [read-only progress workbench](https://github.com/yhyu13/dsh-agentos/blob/main/public/workbench.html). Nothing below should be read as a live A1 pass. Do not start V2 or publish based on the engineering snapshot.

**Latest handoff: AgentOS is installed in the native `agentos-v1` profile.** Official CLI add/list and the runtime inventory proved actual installation. An authenticated browser accepted the fixed CSV scope and approval, ran the real fixture, and displayed exit `1 → 0`, the source diff and its digest. This is provider-free; it does not implement the ordinary real-model conversation. The retained installation and launch instructions are in the [user manual](USER_MANUAL.md#在本机验收并启动隔离-dsh-夹具). Do not re-run the old in-process mount as a substitute for this checkpoint.

For an independent regression, hand off the [DSH test-agent prompt](specs/003-native-delegation/dsh-test-agent-prompt.md) unchanged to an agent that did not author the change. Send that run's per-case results back to the coordinator; only record evidence supported by the relevant test layer.

In the shared [alignment feedback directory](specs/003-native-delegation/alignment-feedback/README-rules.md), the user's DSH Desktop agent owns new `FEEDBACK-NNN.md` files. The monitoring agent verifies those claims and owns matching `REPLY-NNN.md` files. Internal Kilo workers return their findings to the monitor; they do not claim the Desktop agent's next number. The Desktop agent may run the isolated test harness from its session. That verifies the isolated profile, not an AgentOS installation in the everyday Desktop profile. Require the actual profile and artifact digest in any new installation claim.

Dual-agent checkpoint: [FEEDBACK-001](specs/003-native-delegation/alignment-feedback/FEEDBACK-001.md) and [REPLY-001](specs/003-native-delegation/alignment-feedback/REPLY-001.md) distinguish the officially installed disposable Web profile from the **desktop profile, where AgentOS was not installed**. Do not upgrade that observation to a desktop installation or a live A1 claim.

Latest V1 checkpoint: [W06 passed](specs/003-native-delegation/evidence.md#w06--same-host-owner-decision-to-one-local-request) across approve, deny and expiry in freshly installed disposable profiles. It is the same-host approval-to-request proof, using a host-queued synthetic turn and terminal in-process sink with no provider. Real A1 requires explicit provider/model and spending authorization, and verified limits at the actual provider-send boundary; do not treat W06 as paid-run approval or begin V2.

[H03/H04](specs/003-native-delegation/evidence.md#h03--final-messages-request-local-transport-replacement) add final JSON observation with a process-local transport double and a unit-tested, unmounted guarded-send contract. The pinned stock route lacks the required final-send veto; no production transport was enabled. Use a supported guarded route with explicit authorization, not a global transport patch, for real A1.

[FEEDBACK-002](specs/003-native-delegation/alignment-feedback/FEEDBACK-002.md) and [REPLY-002](specs/003-native-delegation/alignment-feedback/REPLY-002.md) define the pinned-host H02 check. [H02 passed](specs/003-native-delegation/evidence.md#live-preflight-policy--local-unit-boundary-not-dsh-egress) with a local synthetic sink and a deliberately failing count assertion. [W05 passed](specs/003-native-delegation/evidence.md#w05--native-owner-question-implementation-checkpoint) for Approve/Deny/unanswered expiry in the isolated no-model DSH browser. Neither provides end-to-end authority over real provider egress; transport-level attempt counting, serialized tool scope and a finite billable-cost upper bound are separately required.

After reply 001, native Web [W03](specs/003-native-delegation/evidence.md#feedback-001-follow-up-same-composer-active-stop) and the [W04 terminal matrix](specs/003-native-delegation/evidence.md#w04--terminal-cause-browser-matrix) passed for the installed no-model fixture. Approval returns `ACCEPTED`; fresh same-root receipts distinguish operator stop, expiry, verifier failure and native refusal. The real-model A1 is still open; use a new numbered file for the partner's next challenge.

| Previous offline checkpoint | Observed at that checkpoint | What it did not prove |
|---|---|---|
| Native dispatch | DSH `0.2.2-rc.5` loads the bundle offline; one permitted counter execution and zero denied ones. Default native mount exposes no simulated council/verdict tool. | S0 retains the pinned host check; do not substitute the old mock adapter. |
| Local change and evidence | Fixed verifier returned exit 1 for the old candidate and 0 for the changed exporter. Actual DSH command registry exposes status/stop for an explicitly attached offline root; post-stop edit was refused. | S0 connects a real human authority channel and a restricted disposable Web profile. Prove a decision cannot be granted by tool input or synthesized messages. |
| Live acceptance | A1 not run. A pre-attached root does not prove prompt-to-task, an active human stop, trusted browser result, or the provider-visible allowlist. | S0 proves the missing T05 path before obtaining an authorized provider/profile and expense ceiling. Then run A1-P/F/S/D, preserve redacted receipts and re-review open blockers. |

| Reader | Document | Use it for |
| --- | --- | --- |
| Operator | [USER_MANUAL.md](USER_MANUAL.md) | Local demo, correct interpretation of counters and safe limits |
| Integrator | [TECHNICAL_MANUAL.md](TECHNICAL_MANUAL.md) | Compiled plugin probes, current contracts and proposed acceptance tests |
| Maintainer | [ROADMAP.md](ROADMAP.md) | Product hypothesis, comparison with CI, evidence rules and pilot design |
| Implementer | [Spec 002 tasks](specs/002-deterministic-governance-refactor/tasks.md) | Open engineering work, not a release checklist already passed |

## Locate the actual checkout

Use the checkout containing this file and [package.json](package.json). Do not copy a previous engineer's machine path or assume a branch name. Run these from that root:

```powershell
git rev-parse --show-toplevel
git status --short --branch
git rev-parse HEAD
git submodule status
git ls-tree HEAD research
```

At review time the local checkout for [PR #1](https://github.com/yhyu13/dsh-agentos/pull/1) was `docs/agentos-vision`; `git merge-base origin/main b3f2431` returned `67a851c`. The [council review](COUNCIL_REVIEW.md) records the objections and dispositions. The research gitlink is [`b2571e5`](https://github.com/yhyu13/agentos-research/tree/b2571e5b65bcce8fc6c218445b3edd3771fa3141), not `b6a2bb0`. A leading `-` in submodule status means it is not initialized locally; the demo does not require it. Treat the checked-out SHA and gitlink as authoritative. No specific model roster, external provider or real host version has been validated for this plugin.

## Evidence from the review

In a disposable Git archive of `b3f2431`, Windows, Node.js 24.22.3 and npm 11.19.1: locked install with scripts disabled, TypeScript build, all 8 unit tests and sample projection passed. The static service returned HTTP 200; Playwright exercised both filters and the lineage inspector. Reproduce with the [operator steps](USER_MANUAL.md). `npm.cmd run project` replaces a tracked snapshot. Keep generated changes out of documentation PRs.

| Check | Observed on this baseline | What it means |
| --- | --- | --- |
| Fake host registration | Three tools, only `agent/pre-step` | No `tools/pre-execute` registration here. A mock is not a host integration test. |
| Failed test with nonempty output | L1 accepted the success claim | Tool presence is not evidence of correctness. |
| Two unrelated proposals | Identical L3 draft arrays | The built-in panel is a fixture, not the independent document review. |
| Empty votes or a lone `REJECT` | Both returned `APPROVED` | Never connect this verdict directly to deployment or merge. |
| Five tool calls | Each reported 12,000 simulated tokens | Per-instance accounting is not a durable task limit. |
| No events or artifacts | L3 node still completed; 42,800 tokens | Workbench status cannot be used as a release check. |

These counterexamples describe existing behavior. The documentation change fixes no runtime defect. No live DSH execution, independent delivery validator, production policy, release or user pilot is implied.

## Next engineering handoff

1. **Host integration owner — T2-01 and T2-02.** Record the exact host build, event signature and cancellation semantics first. Use a harmless counter tool. Assert one invocation on allow, none on deny or missing identity, and record the decision and observed invocation count. If the hook cannot prevent dispatch, stop and move the check to the host's actual dispatch boundary. Do not substitute a prompt warning.
2. **Policy owner — T2-03.** The manifest points to 12 absent resources and has no tool rules. Define the minimum schema and a validated role before relying on it. Keep default denial independent of any proposed effort slider.
3. **Evidence owner — T2-04 and T2-05.** Mark sample data explicitly, scope events to authenticated task lineage, then test deduplication, restart and concurrent reservations. Do not load raw external logs into the current demo page.
4. **Integration owner — T2-06.** Run host-level controls and the cross-session scenario in the roadmap; retain evidence references, failures, uncovered paths and the matching documentation revision. T2-07 is a separate release decision, not authorized by this handoff.

**Parallel discovery, not a prerequisite for correcting overstated controls:** one maintainer can collect a disputed handoff and attempt to solve it with protected-branch checks and attestations. Require independent replication before funding a new verifier. If ordinary CI suffices, keep the simpler integration.

## Continuity of earlier designs

The original [user guide](https://github.com/yhyu13/dsh-agentos/blob/67a851c0d237619868ee4531ee39cde0ba630058/USER_MANUAL.md) and [technical design](https://github.com/yhyu13/dsh-agentos/blob/67a851c0d237619868ee4531ee39cde0ba630058/TECHNICAL_MANUAL.md) preserve the effort slider, escalation policy, model tiers and workspace bus as design history. They are not operating instructions. Preserve [the constitution](.speckit/constitution.md)'s separation of control, record and display; do not treat a visual state as proof.
