# AgentOS vision and roadmap: who can declare the work done?

**Strategy proposal · 2026-12-14 · DSH AgentOS (OrgOS)**

Source baseline: [`67a851c`](https://github.com/yhyu13/dsh-agentos/tree/67a851c0d237619868ee4531ee39cde0ba630058). This document proposes a direction, not a release or a claim of runtime readiness.

**An agent can submit work. It cannot certify its own success.**

Build AgentOS for the maintainer who delegates an engineering task and must decide whether to accept the result. Give that maintainer a short answer tied to the exact revision: what was required, what independent evidence establishes, which objections remain, and who can make the next decision.

The long-term goal is to let one person supervise more work without accepting more incorrect outcomes. Start with a single DSH task and an existing CI system. A team should not have to move its agents, builds or reviews into a new platform to try this.

## 1. The first product: a completion report

Imagine an agent reports that it made Android packaging faster without regressions. The build passed and reviewers agree with the approach. The maintainer still needs to know whether the speedup was measured on the submitted code.

**Illustrative report — task `PACK-17`, revision `r42`, acceptance contract `v3`**

| Required claim | Evidence available to the verifier | Verdict |
| --- | --- | --- |
| The target builds | Trusted CI job `build-81`, Android, `r42`, exit 0 | PASS |
| The regression suite passes | Job `suite-82` passed on `r41`, before the final change | UNKNOWN |
| Packaging time fell by at least 10% | Candidate run only; no comparable baseline | UNKNOWN |
| Objection `B7`: cache settings differ | A reviewer requested matching cache conditions; no recheck recorded | OPEN |

**Decision: BLOCKED.** Re-run the suite on `r42` and compare baseline and candidate under the same cache conditions. Bring the comparison back to the reviewer for `B7`. Closing `B7` alone cannot prove the speedup. A maintainer need not read the conversation to identify the next action.

The first version should produce this report from existing evidence, read-only. It should not run a build, merge a pull request or ask another model to guess whether missing tests would pass.

## 2. What makes the problem hard

| Observation | Product decision | What would disprove the bet |
| --- | --- | --- |
| Permission to run a tool says nothing about the result. A successful command can also target the wrong revision. | Check authorization before an action and evidence after it. Keep those verdicts separate. | Existing CI already binds every required claim to the right artifact and reviewers never reconstruct that link. |
| Delegation splits evidence across sessions, but responsibility stays with the task owner. | Carry the root task, contract and unresolved obligations through every handoff. | A restart or child session can lose an objection or restore spent authority. |
| More reviewers can produce more reading without resolving a disagreement. | Ask for a specific counterexample or missing test. Track the objection until someone authorized disposes of it. | Panels cost more than deterministic checks without catching additional consequential errors. |
| A dashboard can agree with the agent and still be wrong. | Derive the report and workbench from the same recorded facts. Never use display state as proof. | The same evidence can yield different acceptance verdicts in CI and the workbench. |

These are hypotheses about engineering teams, not market findings. The first discovery question is which recent handoff forced a reviewer to reconstruct the truth from scattered logs. If the answer is consistently “none,” do not build another review surface.

## 3. Where existing tools already help

The earlier roadmap put **Policy Replay** at the center. Keep it as a diagnostic feature, not the product identity. AWS already documents testing proposed rules against recorded calls. The more useful question for AgentOS is whether an allowed sequence of actions actually met a delegated obligation.

| Existing capability, according to its publisher | What to reuse | What AgentOS should add |
| --- | --- | --- |
| [LangGraph checkpoints](https://docs.langchain.com/oss/python/langgraph/use-time-travel) and [Mastra approvals](https://mastra.ai/docs/agents/human-in-the-loop) | Workflow execution, pause and resume | Reconstruct the acceptance decision from existing evidence without rerunning a workflow or its side effects. |
| [Microsoft Agent Governance Toolkit](https://github.com/microsoft/agent-governance-toolkit) and [AWS AgentCore temporal policies](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-temporal.html) | Policy decisions, action interception and audit inputs | Relate decisions to a root task across delegated sessions. AgentCore documents that a new policy session starts a new count. |
| [AWS Greenlight for Agents](https://docs.aws.amazon.com/greenlight/latest/userguide/what-is-greenlight.html) (preview) | Historical policy simulation and formal checks where applicable | Explain which task obligations remain unproven even if every tool call was permitted. |
| [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) | Required checks, review and merge enforcement | Supply one revision-specific check with reasons and evidence links. Leave merge authority with the repository. |

This is a comparison of documented capabilities, not a benchmark or a claim of uniqueness. **The cheapest alternative is a CI checklist.** Prefer it when one repository, one revision and one pipeline contain all the evidence. AgentOS must earn its place when the evidence and decisions span tools, agents or restarts.

## 4. What is real at the baseline

[Spec 002](specs/002-deterministic-governance-refactor/spec.md) is on `main`. Its [task list](specs/002-deterministic-governance-refactor/tasks.md#L6-L13) still lists the implementation work as open. The following is a source inspection, not a live DSH verification.

| Area | What the repository shows | Consequence |
| --- | --- | --- |
| L1: evidence and actions | The [evidence check](src/l1-kernel/self-audit.ts#L64-L87) accepts output from a matching tool name. The [plugin](src/plugin/index.ts#L110-L126) registers `agent/pre-step`, not the `tools/pre-execute` boundary described in the [technical manual](TECHNICAL_MANUAL.md#L17-L27). | Treat the filter as a hint. Prove both that a denied action never ran and that a successful result supports the specific claim. |
| L2: authority | [Declared roles](orgos.yaml#L21-L34) and [TypeScript presets](src/l2-preset/expert.ts#L15-L40) are separate lists. | A manifest edit is not proof of a runtime permission change. Test their agreement. |
| L3: review | The [panel](src/l3-panel/blind-panel.ts#L37-L85) constructs fixed drafts in one process. | Useful as a fixture, not evidence of independent review. |
| L4: budget | The [council](src/l4-council/council-bus.ts#L29-L68) uses an in-memory counter and simulated usage. The [vote handler](src/plugin/index.ts#L92-L97) creates a new council on each call. | Do not claim that a task's budget survives a restart or delegation. |
| Workbench | The [CLI](src/projection/cli.ts#L28-L83) supplies sample events. The projector assigns a [completed review and exit code](src/projection/projector.ts#L127-L141) and a [starting token count](src/projection/projector.ts#L199-L233). | Clearly separate demonstrations from recorded runs. A displayed check is not an attestation. |

The [handoff](HANDOFF.md#L33-L42) identifies three foundations: a shared ledger, blocker resolution and inherited responsibility. The [pinned research](https://github.com/yhyu13/agentos-research/blob/b2571e5b65bcce8fc6c218445b3edd3771fa3141/docs/05-orgos-decisions.md) argues against rebuilding commodity infrastructure. The proposal below turns those foundations into one decision a user can verify.

## 5. The acceptance rule

The [technical manual's blocker rule](TECHNICAL_MANUAL.md#L123-L136) is necessary but insufficient. A task with no objections and no tests would satisfy a blocker-only rule. Require positive evidence as well.

1. **Agree on the contract before execution.** A maintainer or trusted repository policy names the required claims, acceptable evidence sources, target, thresholds and approval roles. Reject an absent or empty contract. Version changes require authorization and a fresh evaluation; the executor cannot weaken the contract.
2. **Bind proof to the subject.** Record the root task ID, revision or artifact digest, criterion ID, relevant environment, producer identity, event ID and a durable evidence reference. Verify provenance through a trusted runner or independent reviewer. A pasted log, a model summary or an agent-supplied exit code alone is not sufficient.
3. **Evaluate each claim.** `PASS` requires matching evidence. `FAIL` means a valid check contradicted the claim. Missing, stale, conflicting or unverifiable evidence is `UNKNOWN` until resolved. Never convert unknown into success. A new revision invalidates dependent results unless an explicit reuse rule proves equivalence.
4. **Resolve objections by ID.** Keep each objection open until an authorized reviewer records `RESOLVED` with evidence or `DISMISSED_PEDANTIC` with a reason. `CONFIRMED_RISK` stays blocking. A resolution for another task, blocker or superseded revision has no effect. Preserve dissent and any veto; majority agreement is not a substitute for proof.
5. **Issue a scoped verdict.** A failed required check, open objection or active veto means `BLOCKED`. Otherwise missing evidence, an invalid contract or a missing required approval means `INCOMPLETE`. Only a valid contract with every required check passing, all objections closed and required independent approvals present yields `VERIFIED`. This is a finding about that revision, not permission to deploy it.

For subjective requirements, the evidence may be an authorized person's recorded judgment against a rubric. The verifier checks that the judgment exists and applies; it does not turn taste into a mathematical fact.

### How the three foundations work together

- **Shared record:** the host records ordered, uniquely identified events. Agents, checks and the workbench read permission-appropriate views of those facts. Keep raw prompts and sensitive payloads out of shared reports. An append-only file alone does not authenticate its writers.
- **Persistent objections:** the workbench shows the failing criterion, owner, affected tasks and next check. Escalate a decision to a person when it needs authority or a trade-off, not on every retry. Never hide an exhausted budget or missing approval behind automated retries.
- **Inherited responsibility:** the host assigns parentage, not the child. Child permissions cannot exceed the parent's. Reserve budget atomically before work, reconcile actual usage once and charge the root across restarts. Missing parentage must not create a fresh allowance.

The [L1–L4 effort control](USER_MANUAL.md#L22-L31) can add specialist review or a council for higher-risk work. It must never lower mandatory permissions or acceptance criteria. Delay deeper workspace hierarchies and model routing until a simple parent–child handoff works reliably.

## 6. Delivery sequence

These are proposed exit criteria, not dates. Keep [Spec 002's action-boundary priority](HANDOFF.md#L98-L114). Its engineering work and the advisory report solve different problems; shipping one does not certify the other.

| Stage | Deliverable and dependencies | Evidence needed to advance |
| --- | --- | --- |
| M0 · Find the failure | Two maintainers each bring a recent, redacted example of disputed completion. Compare against a plain CI checklist. | Identify a material error or repeated manual check the checklist misses. Establish who owns the criteria and which sources are trustworthy. Otherwise stop here. |
| M1 · Establish trustworthy inputs | T2-01–T2-03: intercept actions and validate role policy. T2-04: ingest real events, keeping fixtures separate. | In a DSH integration test a denied call produces no side effect; an allowed control does. The workbench can point to a real recorded event. A fixture cannot produce a verified report. |
| M2 · Verify one task | Proposed next spec: one versioned contract, one CI adapter, one independent verifier and one read-only report. No new agent runtime. | Reproduce `PACK-17`. Reject wrong revision, unrelated successful command, missing baseline, self-approval and empty contract. A complete positive case passes. Replaying identical inputs yields identical verdicts and evidence IDs. |
| M3 · Survive delegation | T2-05 and T2-06 plus a parent–child acceptance test. Persist objections and resource accounting, then repeat after restart. | Duplicate events do not double-charge. Concurrent children cannot overspend. An unrelated decision cannot clear `B7`. A lost parent link cannot expand access. |
| M4 · Earn adoption | Publish advisory PR reports in a pilot. Compare against existing CI and prompt-based review. | Meet the pilot thresholds below before considering required checks. Keep a way to disable the integration without losing prior decisions. |

**Later, only if justified:** add policy replay to explain how proposed rules would change recorded decisions. Use only facts available at the time. Once a decision diverges, subsequent recorded events cannot establish what would have happened instead. Add a second agent host only after another team can reuse the same contract and verifier without rewriting the rules.

## 7. Measure whether supervision improved

Run a proposed pilot on **30 distinct engineering tasks**, including routine changes, regressions and delegated tasks. Compare the same tasks under A: existing CI and normal agent reporting; B: A plus prompt-based self-review; C: A plus AgentOS. Hold the starting revision, task instructions, model and budget constant. Use isolated runs and rotate reviewer assignments to reduce learning effects. Have an independent maintainer adjudicate the results against frozen criteria without seeing the treatment label.

| Measure | Definition | Proposed threshold for C |
| --- | --- | --- |
| False completion | Incorrectly declared complete / all tasks attempted, including incomplete runs | At least 50% lower than A; if A has zero errors, report counts and make no reduction claim |
| Human verification time | Median active review minutes per attempted task, including escalations | At least 30% lower than A |
| False holds | Correct deliverables incorrectly withheld / independently correct deliverables | Under 5%; report numerator and denominator |
| Cost | Total model tokens per attempted task, including reviewers and retries | No more than 15% above A; report infrastructure cost separately |
| Critical escapes | Accepted tasks with an unresolved critical objection or a failed mandatory check | Zero; halt promotion on the first escape |

Report raw counts, incomplete cases and results by task type for all three groups. An empty denominator is inconclusive. This pilot can reveal failure modes, not establish general reliability. If B performs as well as C at lower cost, keep the simpler approach. If missing evidence dominates, improve capture before adding reviewers. If only one pipeline benefits, ship a narrow CI integration rather than a general platform.

**Next decision:** after M0, select one representative task and write its acceptance contract before implementing another reviewer. The test of AgentOS is whether a maintainer can accept or return that work for the right reason without reconstructing an agent conversation.
