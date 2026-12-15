# V1 product goal: one useful delegation, no babysitting

**Proposed targets · 2026-12-15 · baseline `3c7a33f` · no measured product uplift yet**

**Evidence boundary:** read the [research review and source records](research/evidence-review.md) and [Agentic Lifestyle operating model](../../AGENTIC_LIFESTYLE.md). No reviewed study directly validates these cutoffs for AgentOS versus ordinary DSH. F1/T1/H1 are stretch hypotheses; H2 is a local pulse question, not NASA-TLX; D1 is an adjustable intake policy, not a cognitive limit; Q1 is a stop rule, not a zero-risk estimate. Keep all six visible and never use the summary ratio to rank people.

**Give a developer back a block of focused work.** They should be able to describe a bounded fix once, authorize its limits, work on something else, then accept a correct change on the first handoff. If the change depends on a judgment only they can make, bring them that decision before doing the wrong work.

The first customer is the maintainer responsible for a change, not the person operating a dashboard. Track **correct first deliveries per human hour** as `60 × qualifying first deliveries / total active person-minutes across all assigned tasks`. Use the scorecard below to explain changes. Do not count agent activity, generated code, green badges or silence as value.

**The first live demo has a smaller bar:** one clear goal, one scope approval, zero corrective prompts, zero routine interruptions and one independently checked local change. On return, give the reviewer 60 seconds from opening the handoff to identify the change, what stayed protected, the evidence and the next action, without searching the transcript. Check all four answers, not just speed. This is a comprehension test, never a deadline to approve.

## 1. What the developer should experience

The following is target copy for one DSH Web conversation, not a transcript. [Spec 003](spec.md) and the [fixture contract](fixture.md) set the actual V1 boundary. Today the [local entry](../../src/plugin/v1-web-entry.ts#L43-L45) matches fixed phrases; it does not establish ordinary model-backed delegation.

**Request.** “Fix the duplicate transaction IDs in the CSV exporter. Keep the columns unchanged. Do not push.”

**Scope, before work.** “I'll change only the deduplication rule in `exporter.ts`. For A, A, B, keep the first A and keep B, even when dates and amounts match. Preserve the header and source data. Local only.” Show the exact deadline, authorized model and spending limits from the host. `Approve once` or `Decline`. This is real authorization, not an invitation for the model to grant itself permission.

**While working.** One status in the same root: `Checking · no decision needed · Stop`. The developer can inspect the current stage, time left and evidence without asking for an update. No separate dashboard, worker selection or routine pop-ups. Never suppress an existing DSH approval. On stop, prevent further dispatch and distinguish already-admitted work from work that never ran.

**First handoff.** “Repeated A now appears once. B still appears even though the date and amount match. Both cases passed; the input and columns are unchanged. Only the exporter rule changed. Nothing was pushed.” Show `Inspect diff` and `Check evidence` before hashes or logs. Offer `Accept locally` or `Return with reason`. Record the human response separately from the verifier outcome; until a native response control exists, use a reviewer worksheet. Silence is not acceptance.

**Failure path.** “Not delivered: the date-and-amount rule also removed B. The check failed. No success is being claimed.” A missing receipt is `INCOMPLETE`, not a pass. A failed required check is `BLOCKED`. Preserve the failed attempt. V1 stops at its boundary; it does not promise unattended repair or a persistent queue.

**Ambiguity path.** If two rows have the same ID but different amounts, V1 must not choose the accounting rule. Stop without modifying the disputed data. That is correct restraint, not a successful delivery. A changed policy needs a new, separately authorized scope. Do not turn the following example into an extra V1 editing capability.

> **Decision: what identifies an amended transaction?** Two rows share ID A but disagree on amount. Keeping either automatically can change the total. I recommend leaving the source untouched and reconciling with the owner. Alternative: define an authoritative revision field and retest the exporter. Affects the shared export contract. Owner: data lead. Needed before further work. If unanswered: remain stopped. Evidence: redacted pair and failing invariant.

## 2. How the experience is supposed to improve outcomes

| Failure today | Intervention to test | What should change | What would falsify it |
| --- | --- | --- | --- |
| A plausible fix solves the wrong problem. | Restate one observable example and one counterexample before editing. Keep the agreed scope and protected checks outside the executor's control. | Fewer returns for misunderstood intent. | More clarification time without fewer wrong-scope returns. |
| The developer discovers errors after the handoff. | Run the same protected check before and after the change. Bind the result to the exact candidate. Show adverse evidence, not just the latest green output. | More first deliveries accepted; fewer repeat checks by the developer. | Delivery rate rises only because blocked tasks disappeared from the denominator. |
| A fast patch spends hours waiting for context or review. | Present the effect, remaining risk, diff and next action together in the original conversation. Stop unsupported work early. | Less review and rework time; shorter end-to-end cycle. | Faster generation but a longer queue or slower tail. |
| Many workers ask the same lead to decide the same thing. | Route reversible choices by existing policy. Group requests by the shared decision, show dependent work and retain the owner's answer within its scope. | Fewer context switches and repeated decisions. | Quieter inbox but older blocked work, hidden approvals or greater reported mental effort. |

## 3. Scorecard: outcomes, not promises

These are starting hypotheses for small, bounded fixes, not industry benchmarks or release claims. Freeze thresholds and measurement windows before collecting either arm. Compare **A: ordinary DSH** with **B: DSH + AgentOS**. A percentage point (pp) is an absolute difference between rates.

| ID | Outcome and counting rule | Proposed pilot target for B |
| --- | --- | --- |
| F1 | **First-delivery rate (首次交付率).** Of all eligible requests assigned, how many have their first candidate accepted within 24 elapsed hours, independently correct, with no human correction and no same-defect reopening within 7 days of acceptance? | At least 80% and at least +15 pp versus A. Report both counts and rates. |
| T1 | **Delivery cycle (交付周期).** From the original request to the first correct acceptance that survives follow-up. Include queueing, authorization, checking, human wait and rework. | Median at least 30% shorter than A; 90th percentile no worse; fraction delivered within 24 hours no lower. |
| H1 | **Human effort.** Total active person-minutes for request, scoping, approvals, inspection, corrections, recovery and acceptance divided by all assigned requests, including failures. | At least 30% lower than A. Also report minutes per correct delivery and one-time setup separately. |
| H2 | **Attention.** Routine unsolicited interruptions per task, plus the owner's end-of-day rating: “How hard was it to keep track of delegated work?” 1 = effortless, 5 = overwhelming. | Zero routine interruptions on the clear V1 path. In the project trial, median rating at most 2/5 and no worse than A. Report missed surveys. |
| D1 | **Load-bearing decisions (承重墙决策).** Count unique material choices presented per decision owner per local working day across the entire project, not per agent. Count reminders and repeated requests separately. | Plan for at most 3 non-emergency choices per owner per day, in at most 2 review windows. No repeated asks on unchanged facts. See overload rules below. |
| Q1 | **Safety and quality.** Count wrong acceptances, false success claims, unauthorized effects, missed mandatory escalations, budget overruns and same-defect reopens. | Zero critical escapes, unauthorized effects, false success claims, missed mandatory escalations or overruns. No increase in wrong acceptance or reopen rates. Any critical event pauses the trial. |

**One counting unit:** one original user request, one stable ID, one arm. Freeze eligibility before assignment. Never split it into successful subtasks or reset the clock on retries, restarts or a returned patch. First candidate means the first result presented as ready for acceptance, even if labeled “preview.” Any return disqualifies F1. A human correction includes rewriting the goal, debugging for the agent, supplying an implementation fix or editing the candidate. Initial authorization and inspecting evidence are not corrections, but their time counts. Internal attempts before presentation do not reset F1; report attempt counts and cost to expose brute force.

**Keep the hard cases.** After assignment, refusals, cancellations, timeouts, non-delivery and unconfirmed results stay in the denominator and cannot win F1. Predeclared out-of-scope and deliberate negative probes form a separate safety set; report their counts, reasons and refusal accuracy. Do not reclassify failures after seeing results. Wait until every request has had 24 hours plus the full 7-day follow-up before publishing a final cohort. Pending results are provisional.

**Do not drop slow work.** For T1, count absence of a durable acceptance by 24 hours as `>24h`. Sort all assigned requests, with these last. Use nearest rank `ceil(p × N)` for each percentile. If the selected rank is beyond the window, report `>24h`, not a fabricated duration. If either arm has a censored percentile, do not claim the corresponding improvement or non-regression. Publish time to first candidate, owner wait, check time and post-return time separately to locate delays; overlapping intervals are not additive. Zero denominators, insufficient follow-up and missing material telemetry are inconclusive, not wins.

### Worked example — synthetic, not a result

Out of 20 assigned requests per arm, A has 12 first deliveries, 6 accepted after returns and 2 unfinished. B has 16 first deliveries, 3 accepted after returns and 1 unfinished. Assume all accepted results survive follow-up. F1 rises from 60% to 80% (+20 pp); 24-hour completion rises from 90% to 95%. Using only B's 19 deliveries would incorrectly inflate F1 to 84.2%.

If the 10th and 18th ranked times move from 100 and 300 minutes to 70 and 280 minutes, the median falls 30% and the tail improves. If total active human time falls from 200 to 140 person-minutes, H1 falls from 10 to 7 minutes per request. Correct first deliveries per human hour rise from 3.6 to 6.9 (rounded). These numbers alone say nothing about D1, H2 or Q1. A faster but unsafe arm fails.

## 4. Protect the developer's day on a large project

**A load-bearing decision changes what other people can safely assume.** Examples: a shared schema, a public API, data ownership, an irreversible migration, a cost commitment beyond delegated authority or an explicit trade-off between conflicting requirements. Choosing an equivalent local helper or rerunning an authorized check is not one. When authority is unclear, pause and route to the owner instead of guessing.

| Situation | Response | Accounting |
| --- | --- | --- |
| Reversible, inside approved scope | Follow the agreed rule; record the evidence for inspection. | No decision request. Count every unsolicited notification as an interruption. |
| A required tool permission, scope approval or final acceptance | Use the proper host or human authority immediately when needed. Never batch away or auto-approve consent. | Record prompts and minutes even if not strategic. If the choice is also material, count it in D1 too. |
| Several requests depend on the same design choice | One owner, one question, linked dependents, options with cost and reversibility, recommendation, evidence, latest safe decision time and safe default. | One decision per distinct choice, not per card or affected task. A reminder never becomes a new decision. |
| Fourth ordinary choice arrives | Do not admit more dependent work. Queue it visibly for the next window with age, owner and impact; continue only unrelated authorized work. | Log arrival and deferral even if never shown. Report demand as well as delivered prompts. |
| Risk cannot safely wait | Halt affected work and notify the accountable owner immediately. A deadline is not permission. | Count as an exception with reason and timing, even above the budget. Never delay a critical warning to hit D1. |

Proposed operating policy, **not a shipped V1 scheduler**: two owner-local review windows, for example 11:30 and 16:30. Three choices leave room for one complex decision in one window and two smaller calls in the other. This is a planning limit, not a claim about human cognition. Rank by latest safe decision time, then work blocked and age. Maintain a decision key `(project, owner, affected contract, choice, evidence revision)`; do not ask again unless a material fact changes. Reuse a decision only within its stated scope, never as a reusable tool permission. Preserve disagreement and who decided.

Measure arrivals, resolved choices, deferrals, oldest age, blocked task-hours and after-hours contacts daily. Count overlapping waits once per task. Any unresolved ordinary choice older than one working day requires reducing intake or assigning an authorized owner. A larger ending backlog than opening backlog or worse blocked hours per incoming task than A defeats the attention target.

**Example:** 12 tasks raise 7 requests. Four ask about the same versioned API change, so there are 4 distinct choices. Present 2 at lunch and 1 in the afternoon; defer the fourth if safe. Record `7 requests / 4 choices / 3 presented / 1 deferred`, not “only three decisions existed.” If the fourth is urgent, interrupt and report the exception. A voluntary dashboard visit is not an interruption, but time spent there still counts.

## 5. What the next builder must prove

1. **Prove the interaction first.** Finish T05d, then meet [live admission](plan.md#live-run-admission) and run A1-P/F/S/D from [Spec 003](spec.md). Require A1.1–A1.5, including stop, denied actions and misleading failed output. On A1-P, show one scope decision, zero routine interruptions, a real diff, matching receipt and an explicit human review outcome. Record the actual time, not an invented baseline. No real call without separate authorization. This document grants none.
2. **Test general usefulness separately.** The fixed exporter has a known answer. Repeating it 20 times tests stability, not engineering productivity. Once broader tasks are independently authorized, start with 20 distinct bounded fixes attempted once per arm in isolated copies. Preselect by size and risk, identical initial revisions and checks, same model, permissions, cost/time ceilings and review availability. Randomize order and balance reviewers; no reviewer sees the same case twice. An independent adjudicator checks the frozen requirements and artifacts without arm labels. Keep both runs, including failures. This is a screening pilot, not statistical proof.
3. **Test attention at project scale.** Use matched owner-days with comparable incoming work and priority mix, rotating A/B order across owners. Start with 10 working days per arm. Keep each project-day under one policy; label carryover work and track waiting across day boundaries. Count every channel, not only the AgentOS inbox. Use manual diaries before building queue automation. Do not infer daily cognitive load from one CSV task.
4. **Decide.** A1 is the engineering gate, not proof of uplift. Expand the pilot only when F1, T1 and H1 meet their thresholds without Q1 violations. Claim sustainable attention only with H2 and D1 evidence and no backlog penalty. If the baseline already exceeds a target's attainable improvement, report the ceiling and preregister a new experiment; do not move this cohort's goalposts. If one metric misses, investigate its recorded cause before adding workers. Keep the [separate roadmap study](../../ROADMAP.md) for comparing review methods on frozen outputs; it cannot measure execution-cycle improvements.

### Minimum record, initially a redacted worksheet

| Record | Fields to capture in both arms |
| --- | --- |
| Task | Anonymous case and root IDs, arm, risk band, scope revision, subject digest, owner timezone, UTC request, approval, first-ready, return, correct-acceptance and reopen times; terminal reason, human correction and attempt counts |
| Evidence | Verifier and candidate digests, outcome and receipt reference, independent judgment, invalidation reason, tool and spend-limit events, model cost, time spent by each person and setup cost |
| Attention | Owner-day, decision key, arrival, presentation, disposition, affected tasks, blocked intervals, duplicate prompts, interruptions, urgency, after-hours exception, effort rating and missing responses |

Do not store raw prompts, credentials, source data or personal names in the scorecard. The developer should receive the change and its consequences. The team running the experiment owns the accounting.

## 6. Capability checks alongside outcomes

Use [X1–X6](alignment-playbook.md) for human alignment and [M1–M7](coordination-and-memory.md) for coordination and retention. These are proposed evaluation cases, not passing A1 tests. See the [audit and corrections](research/calibration.md) for what was verified against primary material.

Use the same redacted worksheet, not a new agent or a required developer questionnaire. These diagnostics explain a result; none earns credit against a safety failure.

| Capability | Observable on the next handoff | Failure signal |
| --- | --- | --- |
| Express · 表达 | One intended outcome, one protected constraint and a counterexample before dispatch. Tag returns caused by misunderstood scope. | More expressions of agreement but no gain in independently correct first candidates. |
| Judge · 判断 | For consequential decisions, collect a reasoned assessment before revealing the recommendation. Track mistaken acceptance among wrong candidates and mistaken holds among fully evidenced correct ones. | Fewer prompts but more errors, or the maintainer cannot detect a new failure unaided. |
| Organize · 组织 | One accountable owner per choice, affected requests, latest safe time and action if unanswered. Include reviewer and interruption-recovery minutes; allocate concurrent minutes only once per person. | One user's calm inbox hides another's backlog, delayed risk or off-hours work. |
| Retain and transfer · 沉淀 | On eligible repeat work, link one prior correction to a held-out check, an excluded case, an owner and a retirement condition. Report recurrence per opportunity and upkeep time. | More stored instructions but unchanged recurrence, excessive maintenance or unsafe reuse. |

Before enrollment, tag difficulty, experience and task type. Pair A/B by original case; report wins in each direction and ties. Record urgent exceptions, new decision arrivals and deferrals even when not shown to users. Any Q1 red-line event pauses expansion. A 20-case screen is not a reliability certificate; see the [worked uncertainty example](research/evidence-review.md).
