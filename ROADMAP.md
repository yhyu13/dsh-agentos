# AgentOS vision: verify the handoff, not the conversation

**Strategy proposal · 2026-12-14 · DSH AgentOS (OrgOS)**

**An agent can submit work. It cannot certify its own success.** The person responsible for accepting a change needs to know which requirements were actually met by the artifact in front of them, which objections survived delegation, and who is authorized to decide what remains.

Start with a read-only report for one engineering handoff that spans a build system, a test service and a restarted agent session. Do not build another agent runtime. If a configured CI check and an attestation verifier answer the same question at lower total effort, use them instead.

[Run the current demo](USER_MANUAL.md) · [Reproduce the limitations](TECHNICAL_MANUAL.md) · [Engineering handoff](HANDOFF.md)

## 1. Why the first example needed to change

A green build on one revision and stale tests on another are already good reasons to require checks against the current commit. That is a case for better CI, not a case for AgentOS. A more demanding test is whether evidence from different systems still describes the *same deliverable* after work changes hands.

### PACK-17: one commit, two artifacts, a restarted session

Illustrative case, not project telemetry. A maintainer wants at least 10% faster Android packaging without a regression or a change to compression. The root contract `v3` pins the baseline, cache conditions, test suite and compression setting. CI builds package `A` from commit `r42`. A child agent sends it to a device lab. A reviewer raises `B7` about the benchmark cache. After the parent restarts, another build from `r42` produces a different package `B`, now offered for acceptance. `A` and `B` abbreviate distinct artifact digests.

| Required fact for package B | Evidence after restart | Proposed result |
| --- | --- | --- |
| Build corresponds to `r42` and the approved configuration | Trusted builder attests to B and the pinned configuration | PASS |
| Regression suite passed on B | The lab signed a passing result for A only | UNKNOWN |
| At least 10% faster under equivalent conditions | The comparison used a warm cache only for the candidate | UNKNOWN |
| `B7` was independently resolved | A different child session marked a different objection closed | OPEN |

**Decision: BLOCKED by B7.** Send B to the lab, repeat the matched benchmark and request an authorized disposition of B7. Closing B7 alone would leave the evidence `INCOMPLETE`. If the lab later records a valid failure for B, a subsequent green retry must not erase it.

A CI aggregator could also do this. The product hypothesis is that a reusable task record reduces the work of joining artifact identities, test attempts and non-PR objections across systems. The experiment must include such an aggregator, not compare against an unconfigured repository.

## 2. What to adopt and what to test

| Existing mechanism | Use it for | Remaining question |
| --- | --- | --- |
| [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) and an aggregate status check | Require current checks, trusted sources, independent review and resolved conversations | Can the existing aggregator already join lab evidence and objections outside the PR? |
| [in-toto statements](https://github.com/in-toto/attestation/blob/main/spec/v1/statement.md) and [SLSA provenance](https://slsa.dev/provenance/v1) | Reuse artifact digests and builder provenance instead of inventing a signature format | Do those statements cover the required tests, complete attempt history and approval scope? Build provenance alone does not establish a speedup. |
| [LangGraph checkpoints](https://docs.langchain.com/oss/python/langgraph/use-time-travel) and [Mastra approvals](https://mastra.ai/docs/agents/human-in-the-loop) | Workflow recovery and human approval | Does recovery preserve outstanding obligations without re-executing side effects? |
| [Microsoft Agent Governance Toolkit](https://github.com/microsoft/agent-governance-toolkit) and [AWS AgentCore temporal policies](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-temporal.html) | Reuse action controls and audit records | Which obligations follow the root task rather than a caller-selected session? |
| [AWS Greenlight for Agents](https://docs.aws.amazon.com/greenlight/latest/userguide/what-is-greenlight.html) (preview) | Simulate policy changes against recorded calls where applicable | Even if all actions were permitted, is the deliverable acceptable? Keep Policy Replay as a diagnostic, not the product identity. |

These are publisher descriptions, not a competitive benchmark or evidence of unique functionality. A signed statement can establish who said what about a digest; the maintainer still has to decide which issuers and checks to trust.

## 3. What the repository demonstrates today

Code baseline [`67a851c`](https://github.com/yhyu13/dsh-agentos/tree/67a851c0d237619868ee4531ee39cde0ba630058); local probes used `b3f2431`, which only added the previous roadmap. The build and 8 unit tests passed. The current CLI generates a fixture snapshot; **there is no live ledger reader, completion verifier or verdict command.** No live DSH host was tested.

| Component | Evidence and consequence |
| --- | --- |
| L1 | [The filter](src/l1-kernel/self-audit.ts#L64-L87) accepts a matching tool with exit code 0 **or** defined output, even `FAILED` with exit code 1. The [plugin](src/plugin/index.ts#L110-L126) registers `agent/pre-step`, not `tools/pre-execute`. Treat this as a hint, not enforcement. |
| L2 | [orgos.yaml](orgos.yaml#L16-L34) lists 12 absent resource paths and no tool rules. The [three presets](src/l2-preset/expert.ts#L15-L40) are separate code. |
| L3 | [Fixed drafts](src/l3-panel/blind-panel.ts#L37-L95) are not independent reviewers. Add specialist review only for a concrete objection or consequential judgment. |
| L4 | The [handler](src/plugin/index.ts#L92-L97) creates a [new council](src/l4-council/council-bus.ts#L29-L92) per vote. Empty votes or `REJECT` alone returned `APPROVED` in a mock host. This is not authorization. |
| Workbench | The [CLI](src/projection/cli.ts#L28-L83) supplies sample events. The [projector](src/projection/projector.ts#L127-L141) marks a review complete even with no events. The proposed governance slider is not an enforcement control. |

The [project research](https://github.com/yhyu13/agentos-research/blob/b2571e5b65bcce8fc6c218445b3edd3771fa3141/docs/05-orgos-decisions.md) and [Spec 002](specs/002-deterministic-governance-refactor/spec.md) motivate three foundations: a shared record, persistent objections and inherited responsibility. These are engineering hypotheses. Making them visible in a demo does not demonstrate them.

## 4. Proposed acceptance rule — not implemented

Build a separate verifier and evidence adapters, not a larger language filter. Keep the executor, evidence producer, verifier and approval authority distinct. A report cannot authorize a merge, deployment or additional tool access.

1. **Freeze the obligations.** A trusted maintainer pins a nonempty contract, required approvals, verification code, harness and suite digests, benchmark settings and trusted identities outside the executor's write scope. An agent cannot approve a weaker check, skip part of the suite or change the baseline. Authorized changes create a new contract and require reevaluation.
2. **Authenticate and bind.** The verifier retrieves signed evidence and a complete inventory of attempts directly from trusted services. Validate issuer, signature, allowed signer–builder pair, workflow identity, subject digest, source revision, root task, contract, criterion, environment and validity window. A host-assigned parent link connects child work; a session ID alone is not proof. Reject self-asserted roles. Record references, not secrets or raw prompts, in the report.
3. **Preserve adverse evidence.** For one subject and frozen contract, any authenticated applicable failure wins over later passes. Only a separately authorized, signed invalidation of a demonstrably faulty run can exclude it; retain the reason and original record. A valid replacement is still required. Missing attempts, an invalid signature, stale inputs, incompatible settings or unresolved record conflicts cannot support a pass. An incomplete history yields `UNKNOWN` unless a valid failure already establishes `FAIL`.
4. **Carry objections across retries.** An unresolved objection follows the root task until an authorized non-executor human signs a disposition bound to the task, objection ID, contract and current subject. `RESOLVED` needs recheck evidence; `DISMISSED_PEDANTIC` needs a reviewable reason. `CONFIRMED_RISK` remains open. A new subject requires fresh applicable checks and revalidation of prior dispositions. No vote overrides a mandatory failure. Vetoes require explicit authenticated withdrawal by the authorized veto authority.
5. **Decide in order.** A required `FAIL`, open objection or active veto yields `BLOCKED`. Otherwise a missing or invalid contract, incomplete inventory, `UNKNOWN`, incomplete lineage or missing approval yields `INCOMPLETE`. Only all required checks passing, complete authenticated history, no remaining objections or vetoes and all required independent approvals yield `VERIFIED`. Scope the verdict to the exact subject and evaluation cutoff; a new event requires recomputation before use.

For subjective requirements verify that an authorized person used the agreed rubric, not that their judgment is objectively true. A compromised trusted builder or signer remains outside this guarantee. The system must expose unsupported scopes rather than imply universal coverage.

## 5. Investment decisions

| Stage | Smallest useful deliverable | Continue only when |
| --- | --- | --- |
| M0 · Test the need | A solo maintainer can reconstruct one disputed handoff using protected branches, required head checks, attestations, review resolution and an aggregate check. Record time and gaps. | Before funding a new verifier, recruit a second maintainer. Each must reproduce the same material gap on at least two independent handoffs after configuring the baseline. Otherwise improve CI or stop. |
| M1 · Establish trustworthy inputs | [T2-01 through T2-04](specs/002-deterministic-governance-refactor/tasks.md#L6-L13): prove host interception, define missing manifest rules and ingest real events separately from samples. | A harmless control executes once when allowed and never when denied. Real evidence is scoped, redacted and distinguishable from fixtures. Both manuals agree with the tested host version and limitations. |
| M2 · Verify one handoff | One contract, adapters for the builder, lab and objection source, an independent verifier and a read-only report. | Reproduce PACK-17. Reject stale digests, a modified harness, a hidden retry, self-approval, unrelated resolution and an empty contract. Verify one complete positive control deterministically. |
| M3 · Survive delegation | T2-05 and T2-06: recover open obligations and root resource limits after restart. | Concurrent children cannot overspend an atomic reservation; duplicate events cannot double-charge. Missing parentage cannot restore authority. Restart does not close B7. |
| M4 · Evaluate adoption | Advisory reports only. Compare with strong alternatives on frozen cases. | A discovery pilot justifies at most a larger evaluation. Never promote this to a required check from the pilot alone. |

The M0 decision governs new product investment, not whether to correct misleading guidance or fix an existing control. Defer a second host, workspace hierarchies and model routing until another team can reuse a proven contract without rewriting its rules.

## 6. Test decisions, not agent eloquence

**Team-only discovery pilot, not measured results.** The maintainer leading the trial owns enrollment and costs. An independent adjudicator sets the reference decision against frozen criteria and full primary evidence *before* reviewers see any reports. Record uncertain cases separately. If independent staffing is unavailable, restrict work to M0; self-review cannot establish effectiveness.

Capture one output and evidence bundle per task for 30 distinct engineering tasks. Do not rerun the agent per arm. A uses normal CI, B adds prompt-based critique of the frozen output, C uses configured protected-branch checks plus attestations and a CI aggregator, D adds the proposed AgentOS report to C. Keep evidence access equal. Report format reveals the arm to the reviewer; only the reference adjudication is blinded.

Minimum staffing: four reviewers plus a separate reference adjudicator. If unavailable, stop at M0. Predeclare a Latin-square rotation: randomize case order within task types, interleave the types, then rotate A/B/C/D by one position across the four reviewers after each case. Each case gets four decisions, one per arm, from different people. Across 120 decisions each reviewer sees each arm seven or eight times and never sees the same case twice. Keep decisions private until collection ends.

| Measure | Definition and decision use |
| --- | --- |
| Wrong acceptance | Maintainer accepted a case the reference required withholding. Report paired case counts, rates over adjudicated attempts and critical escapes. The report cannot change what the agent declared. |
| False hold vs missing evidence | Count incorrect holds only among fully evidenced, approvable cases. Separately report justified `INCOMPLETE`, erroneous `INCOMPLETE`, abstentions and timeouts. Do not reward withholding every case. |
| Net supervision | Include per-task contract authoring, review, escalations, evidence recovery and recurring maintenance. Report minutes per case and total person-hours. Separate one-time template, CI and adapter setup but include it in the pilot total. |
| Total cost | Use predeclared labor rates plus model, runner, storage and integration costs for each arm. Show actual pilot totals and any reuse assumptions separately. Do not substitute token count for cost. |

Before enrollment, freeze the sample, critical-error definitions, time limits, cost rates and expected case volume. For **discovery** only, investigate expansion if D avoids at least two more wrong acceptances than it introduces versus C, with no additional false holds, no critical escape and no increase in mean recurring labor or cost per case. A single critical escape stops expansion. Report paired disagreements, denominators, exclusions and inconclusive cases; if missing decisions could reverse the result, draw no conclusion. One error instead of two is not sufficient.

Report setup and all-in totals even though the operating comparison is per case. Estimate break-even cases as `ceil(additional one-time D cost / recurring savings per case vs C)` for positive costs and savings. No added setup means immediate break-even if recurring costs do not rise; no positive savings with added setup means no financial payback. Do not recommend adoption beyond plausible reuse volume. If B or C matches D more cheaply, use the simpler solution. A larger independent study must set its own sample size and safety limits before enforcement.
