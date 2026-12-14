# AgentOS handoff: reproduce the demo, then test the boundary

**2026-12-14 · Code baseline `67a851c` · Documentation review input `b3f2431`**

AgentOS (OrgOS on DeepSeek Harness) currently demonstrates governance concepts. It does not certify deliverables or enforce production permissions. The first engineering decision is whether the target DSH host can stop a denied action before the tool runs. The first product decision is whether reviewers repeatedly lose evidence across handoffs despite configured CI. Test these independently.

## Start here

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
