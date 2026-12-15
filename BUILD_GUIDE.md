# Build AgentOS in DSH: one human, one conversation, one accountable team

**Proposed one-week construction plan · 2026-12-14 · baseline `7480400`**

Start here when building the plugin. This is the intended experience, not a statement that it ships today. [Operator reality](USER_MANUAL.md) · [technical probes](TECHNICAL_MANUAL.md) · [engineering handoff](HANDOFF.md) · [investment and pilot criteria](ROADMAP.md).

**Product principle:** [Agentic Lifestyle · 表达、判断、组织、沉淀](AGENTIC_LIFESTYLE.md). Make intent testable, keep judgment independent, organize work around authority and dependencies, and turn corrections into checks for the next task. Keep evidence of learning and accountability, not just output volume. Read the [research and contrary findings](specs/003-native-delegation/research/evidence-review.md) before claiming measurable gains.

**Route by audience.** The lead uses the [human alignment playbook](specs/003-native-delegation/alignment-playbook.md) to turn ambiguous language into examples and an agreement. Workers exchange scoped [technical handoffs](specs/003-native-delegation/coordination-and-memory.md), not user tutorials. Read the [glossary](CONTEXT.md) only for disputed terms. These are design contracts, not new host capabilities.

**Start V1 with the [delegation experience and outcome scorecard](specs/003-native-delegation/outcomes.md).** The first useful result is a correct change accepted without coaching. Measure first delivery, elapsed time and human attention together. The Friday walkthrough below describes later capabilities; in V1 only the exporter selector is writable, never its protected tests.

## The promise

I tell DSH the outcome I want, what it must protect and when to stop. I talk to one lead, not a room full of agents. I can walk away, see what changed, redirect the work or stop it. If a decision belongs to me, the lead brings me the trade-off and waits. When I return, I can inspect the result and its evidence without reconstructing a conversation.

**The MVP is a small real delegation, not a report, a dashboard or a council.** V1 must save me from supervising one ordinary change. V2–V5 expand what I can safely delegate. A person should never need to know which agent ran which tool to use the product.

### Ownership

| The human owns | AgentOS owns | DSH and existing tools own |
| --- | --- | --- |
| Intent, constraints, material trade-offs, authority to spend or publish, final acceptance | The task agreement, scoped routing, bounded recovery, unresolved objections, the next decision and evidence summary | Conversation, model execution, sessions, tool dispatch, existing approvals, CI and artifact storage |

Choosing a product option does not grant tool access. Accepting a result does not publish it. A model cannot act as the human. DSH permission prompts remain authoritative even when AgentOS would rather stay quiet.

## What Friday feels like

One running example for every version. These are proposed messages, not current commands. Use an isolated sample repository with a small TypeScript expense exporter, a failing test and a protected original input file. Do not change real financial data.

**Human in DSH Web:** “Fix the duplicate rows in my CSV export. Keep its columns unchanged. Work locally for up to 20 minutes. Don't push.”

**Lead:** “I'll change only the exporter and its tests. I'll check that repeated imports don't double the total and that separate purchases survive. I'll stop if the data can't distinguish them.”

The root conversation shows one compact status: `Checking · 2 workers · 8 min left · View evidence · Pause · Stop`. Expanding it shows the worker tree, affected files, remaining budget, test attempts and outstanding objections. Routine failures appear there, not as messages demanding attention.

**Decision required — one unresolved question.** “Two purchases have the same date and amount but different transaction IDs. Combining them would remove a valid purchase. I recommend deduplicating only identical IDs. That leaves rows without IDs unchanged and flags them for review.” Actions: `Use transaction IDs` / `Return for another approach` / `Stop`. Show a redacted pair of rows and the failing test. The affected work pauses; restart must not erase the question or answer it by default.

**Human:** “Use transaction IDs.” The lead records that decision, updates the contract version, invalidates affected checks, resumes only the relevant work, and requests independent rechecks. A second click cannot start a second run.

**Lead:** “The export now counts repeated IDs once. Both distinct purchases remain, the columns match, and the source data is unchanged. Rows without IDs are flagged. Here's the diff, the exact tested revision and the checks. Nothing was pushed.” Actions: `Accept locally` / `Request changes` / `Inspect evidence`. If the latest result cannot be verified, say which check is missing instead. Acceptance archives the task with its decision history; a new change starts a linked revision.

**Success test:** give a new maintainer only the DSH conversation. Can they say what is being done, what can still change, whether they are needed, and why the result deserves acceptance? If they need the event log to answer, improve the interaction.

## Five cumulative versions, not five subsystems

`V` is a product milestone, not an npm version. `L` is the depth of review on a task, not the day of the week. All versions run inside the same DSH profile and keep earlier behavior working. Each row is a proposed daily demo and an exit test; the calendar does not award a pass.

| Version | User story and smallest increment | Live acceptance test and counterexample |
| --- | --- | --- |
| **V1 · Monday — Delegate** | I ask once and get one real local change back in DSH. One root, one executor, one workspace, fixed safe policy, one required check. Show scope, progress, stop and a result with diff and evidence. No separate web app. | **A1:** On the unambiguous repeated-ID fixture, observe an actual edit and test result aligned to the changed files. An allowed counter tool runs once, a denied one never runs. A failed test with text output must not produce a success message. Stop prevents new dispatch. |
| **V2 · Tuesday — Leave it alone** | I can leave while the lead handles a recoverable failure. Add role restrictions, bounded retry, elapsed-time and model-call budgets, durable status, pause and resume. | **A2:** Introduce one recoverable failure. A changed candidate passes without asking for help. Restart once: no duplicate edits or refunded allowance. Fail repeatedly or exhaust time: halt, show cost and reason, no infinite retry. |
| **V3 · Wednesday — Delegate a team** | I still talk only to the lead. It assigns implementation and independent testing to real child sessions, joins results and lets me inspect ownership. | **A3:** Observe distinct host session IDs under one root. A test-only child cannot edit the exporter. Two concurrent requests cannot consume the last allowance twice. An unrelated session's passing result cannot clear this job. |
| **V4 · Thursday — Decide** | I select review depth; for consequential work I receive one decision rather than three opinions. Add the isolated review panel, persistent objections and the root decision card. | **A4:** With ambiguous purchases, three real reviewers submit privately before any cross-review. An actionable objection survives majority approval. One root question appears. Reject a stale answer, resume once on a valid answer, then recheck. A missing reviewer is visible, not a fabricated vote. |
| **V5 · Friday — Trust and return** | I can complete the full story, interrupt it, return after restart, inspect the evidence and accept or send it back in DSH. Integrate the level selector, activity view, quiet mode, capacity stop and archive. | **A5:** Fresh profile install, run both variants, restart while waiting, change review depth, request changes once, recheck the new artifact, accept locally, reopen read-only, then disable the plugin. Verify no push, no unapproved side effects and no lost objections. Run A1–A4 again. |

### Why start with V1

The smallest useful thing is “I delegated a fix and got a trustworthy answer,” not “a hook fired.” A denied-call probe alone tests plumbing. A detached report starts after the work is over. A council alone adds cost before a user has received anything. V1 connects the request to a real result, with the narrowest authority we can demonstrate. Use an unambiguous case first; if a later-version capability is needed, stop clearly instead of improvising it.

### Human attention and review levels

| Level | User intent | Extra behavior, cumulative |
| --- | --- | --- |
| L1 · Solo | Finish a small reversible change | One bounded executor, required checks, evidence and stop controls |
| L2 · Specialist | Keep roles and files separate | Manifest-scoped worker and test responsibilities, explicit handoff |
| L3 · Council | Challenge a consequential decision | Three isolated reviewers with distinct roles; record actual models and exposed context. Never label shared context independent or one model diverse. |
| L4 · Board | Reserve a decision for accountable owners | Enforce veto authority, reviewer capacity and an explicit human disposition. No votes, missing authority or missing coverage cannot approve. |

Offer a sensible default; the human can raise effort without managing agents. Changing level affects future routing, never expands authority, clears objections or lowers a mandatory review floor. Show requested and effective levels. If the host cannot provide the requested level, pause and explain; do not simulate it.

**Stay quiet** on ordinary progress and reversible in-scope repairs. Default ceiling: two changed-candidate retries after the initial attempt, never identical blind retries. **Ask** for material ambiguity, a change of scope or a required authorization. **Stop** on explicit cancellation, lost identity, exhausted limits or a failed safety check. Never spend retries on a permission denial. Quiet hours suppress optional notifications, not controls or the visible reason for a halt. The user can inspect, pause or cancel at any time.

## Construction map for the next agent

### Start with the host, not the sample dashboard

Baseline stack: TypeScript, Node.js ESM, `tsc`, `node:test` via `tsx`, Cordis plugin, DSH Web as the first user surface. Keep [package.json](package.json) exports stable. Reuse the DSH profile's native facilities; do not fork the host, add a second orchestrator, create a new SPA or require a cloud database for this milestone.

Local discovery on Windows: `dsh.cmd --version` returned `0.2.2-rc.5` (`@deepseek-ai/dsh`); `dsh.cmd --help` lists `web`, `--profile` and `--patch`. Pin the host build used for the acceptance run. Source availability is not proof a profile loads a service. Do not modify a user's default profile or print private configuration. Use a disposable test profile, authorized model access and a preapproved spend ceiling.

| Inspect in the installed host | How to use it | First proof before depending on it |
| --- | --- | --- |
| `docs/tool-execution-pipeline.md`, `@deepseek-ai/dsh-agent/src/runtime-types.ts` | Host examples subscribe via `ctx.on`; `agent/pre-step` supplies agent, messages, turn and step, not this repository's mock `plannedStep` and `recentTools`. Evaluate `tools/pre-execute`, non-overridable deny guards for hard policy and `tools/result` for final outcomes. | Adapt the real payload and continuation semantics. Test allow, deny and downstream refusal with a harmless counter. A generic shell can bypass file-level intentions; use an isolated workspace with narrow tools or disable it. |
| `docs/capability-seams.md`, `@deepseek-ai/dsh-agent-team/src/index.ts` | Probe `ctx.subagents`, presets and `ctx.sessionProjections` before designing a custom worker transport. | Spawn, correlate and recover a real child, check isolation, ownership and tool visibility. Session identity alone is not filesystem isolation. |
| `@deepseek-ai/dsh-action-cards/README.md`, `docs/capability-seams.md` | Root decision via supported action cards or `ctx.userQuestions`. Keep `ctx.approval` for actual tool permissions. | Render and answer in the root. A card needs the live root agent; reconcile after restart and refuse replies for a superseded subject. Native root text plus the same controls is acceptable if cards cannot mount. |

### Where to build

The left column names existing paths. Suggested new folders on the right are design choices, not present APIs. Keep the plugin entry small and put state transitions in testable TypeScript, independent of the model and renderer.

| Existing owner | Construction responsibility |
| --- | --- |
| [src/plugin/index.ts](src/plugin/index.ts), [cordis.patch.yml](cordis.patch.yml) | Host adapter: probe registrations, map native events to task IDs, handle root input, route permission requests and dispose listeners. No verdict logic in UI handlers. |
| [src/types](src/types), proposed `src/task/` | Versioned task contract, event shapes and deterministic transition function. Reject unknown schema versions. One owner serializes changes to each root. |
| [src/l1-kernel](src/l1-kernel), [src/l2-preset](src/l2-preset), [orgos.yaml](orgos.yaml) | Permission and evidence checks are distinct. Replace unbound keyword success with explicit check outcomes. Define and validate actual manifest rules; its current resource pointers are not a policy. |
| [src/l3-panel](src/l3-panel), [src/l4-council](src/l4-council) | Review isolation, objection IDs, decision authority, reservations, retry and capacity rules. Use existing fixed drafts only as labeled test fixtures. |
| Proposed `src/ledger/`, [src/projection](src/projection) | Read trusted host events plus recorded plugin decisions. Rebuild read models by root; keep a durable single-writer reservation/decision record if the host cannot serialize them. Never derive authority from client state. |
| [public](public), [test](test) | Preserve the sample as an explicitly separate demo. Add integration fixtures and negative controls for each A-test. Use the DSH conversation for acceptance, not the sample page. |

### Shared contract and stop rules

Persist an immutable `rootTaskId`, host-bound actor and parent IDs, contract revision, scope, review floor, allowed tools, target artifact, acceptance criteria, deadline and shared limits. Every event carries a stable ID, root, ordered sequence, actor, attempt and relevant subject digest. Persist decisions **before** resuming. Redact secrets; store evidence references rather than raw prompts. Use a durable trusted source for authorization, not a caller-supplied event or an editable log.

| State | Allowed next move |
| --- | --- |
| `AGREED` | Start only when identity, limits, scope and required checks are known. If essential intent is ambiguous, ask first. |
| `RUNNING` / `CHECKING` | Reserve capacity before dispatch. Settle once. Retry only inside the contract. A changed candidate invalidates dependent evidence. |
| `WAITING` / `PAUSED` | No new affected work. Resume only after an authorized answer or explicit resume and a fresh policy check. After a crash reconcile in-flight effects; unknown effects require investigation, not blind replay. |
| `READY_FOR_REVIEW` | Show changes, evidence, residual risk and next actions. Return creates a new attempt. Acceptance records the human's decision on the current subject only. |
| `STOPPED` / `ARCHIVED` | No new dispatch. Report in-flight work and any lasting changes honestly. A new request links to the prior record; never silently reopen it. |

Workflow state is not an evidence verdict. Retain [the acceptance rule](ROADMAP.md): `BLOCKED` for known failure, veto or open objection; otherwise `INCOMPLETE` for missing proof or authority; `VERIFIED` only with complete independent evidence. A self-reported pass, a screenshot, empty ballots or a different artifact cannot certify success. A user may acknowledge an incomplete run, but that must not convert it to verified. No live release, merge or deployment in the acceptance scenario.

## Schedule, dependencies and the meaning of 100%

**Target: five working days, one pinned host/profile, one real repository workflow.** This is a stretch plan, not a forecast. [Spec 002](specs/002-deterministic-governance-refactor/tasks.md) alone estimates 8 engineer-days before release. Two effective full-time builders provide 10 gross engineer-days, leaving only 2 before integration overhead for the rest. Assume parallel host/interaction and state/evidence work, an available human decision owner and daily integration. Model access, reviewer isolation, host compatibility, trusted test evidence and a disposable workspace must be available on day one. Do not convert an estimate into a readiness claim.

- **First two hours:** prove the plugin actually mounts, the root can receive and answer a question, an allowed/denied counter behaves correctly and a real result can be correlated. Probe child support and recovery immediately. If these fail, make the host adapter the blocker. Never replace live proof with a fake host.
- **Daily:** freeze the shared event contract before parallel changes. One builder owns the host adapter and DSH interaction; one owns state, evidence and tests. Review the same slice together each day. Keep Friday's second half free for clean installation, restart tests and handoff. If a gate fails, report the last passing V, not the scheduled V.
- **Acceptance:** V5 means 100% of A1–A5 on the named host, including negative paths, with one real human decision and no simulated reviewers. This is a complete product journey for one environment. It is not 100% of every historical ambition. Nine-level workspaces, broad sibling broadcast, multiple hosts, mobile push, automatic publishing and organization-wide production certification remain separate, unpassed goals. Keep these visible rather than equating a successful demo with their delivery.
- **Scope pressure:** cut bespoke visuals, extra model providers and additional workflows before cutting user control, authentic evidence or recovery. If a required capability is missing, label V5 unfulfilled. The [roadmap](ROADMAP.md) discovery gate still applies to new verifier investment; this proposal does not waive it. Start with existing trusted checks and a narrow adapter. No autonomous spending or publication is authorized by this guide.

### Builder handoff

From the checkout root, establish the baseline with `git status --short --branch`, `dsh.cmd --version`, `npm.cmd run build` and `npm.cmd test` in a prepared, disposable checkout. See [setup](USER_MANUAL.md) if dependencies are absent. Build **only the first unpassed V**. Add a failing negative test and a positive control. Re-run the previous gates. The repository ships the reproducible checks: `npm.cmd run check:dsh-native -- "<installed @deepseek-ai/dsh directory>"`, `npm.cmd run check:dsh-packed -- "<installed @deepseek-ai/dsh directory>"`, `npm.cmd run check:dsh-web` (fresh isolated CLI profile and browser check with providers disabled) and `npm.cmd run check:workbench` (workbench UI; writes its screenshot to a temp path unless `AGENTOS_WORKBENCH_SCREENSHOT` is set). These prove only their stated offline or provider-free boundaries; none authorizes a paid live-model call. For any host demo, record the actual profile, exact boot command without secrets, plugin and host revisions, fixture digest, observed events, independent evidence IDs, user-visible transcript and failure case. A real-model A1 requires explicit provider/model and spend authorization plus a supported final-send boundary.

Conclude each handoff with `version / gate / expected / observed / evidence / remaining gap / next owner`. Update [HANDOFF.md](HANDOFF.md) and the manuals only for behaviors actually demonstrated. **Starting line: A1 is unpassed.** The first implementation task is a DSH-native delegation of the unambiguous exporter fix, not a rewrite of the workbench.
