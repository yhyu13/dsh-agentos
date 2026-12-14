# AgentOS documentation council · 2026-12-14

Scope: the product thesis, delivery criteria, verification pilot, operator manual, technical manual and handoff. Initial input: `b3f2431` against `67a851c`. Three independent model sessions reviewed the same baseline without seeing each other's comments. The same sessions then reviewed the working-tree revisions against one consolidated set of objections. All three model families were accessed through Kilo. This is an external review of documentation, not the repository's simulated L3 panel, a live DSH certification or a GitHub approval.

## Shared objections and response

| ID | Objection and counterexample | Decision and evidence in the revision |
| --- | --- | --- |
| B01 | A required CI check can already reject a stale test and an unresolved PR thread. | Replace the single-commit example with two artifacts, a separate lab and an objection surviving restart. [Roadmap](ROADMAP.md) requires a configured aggregator and attestations as the baseline; stop if they suffice. |
| B02 | Re-running the agent confounds report value with output variability. A report cannot change what the agent declared. | Freeze one case per task, compare maintainer decisions, separate adjudication, and count setup, review, recovery and infrastructure. Test against the strongest inexpensive alternative. |
| B03 | A modified harness, selective green retry or self-dismissal could manufacture success. | Protect the contract and harness; authenticate subject, issuer and attempt inventory. Preserve valid failures. Require scoped, signed, non-executor dispositions. These are proposed rules, not current controls. |
| B04 | The manuals presented mock reviews, a slider and budget isolation as operational. | [Operator steps](USER_MANUAL.md) distinguish demonstrations from decisions. [Compiled probes](TECHNICAL_MANUAL.md) show that a failed check with output can satisfy L1 and `REJECT` alone does not veto. |
| B05 | Old branch, path, research revision and manifest claims could misdirect an integrator. | [Handoff](HANDOFF.md) uses checkout discovery and the Git pin. The tree contains none of the 12 manifest targets. A mock hook registration is not execution enforcement. |
| B06 | Correctly withholding a result without enough proof was penalized. Small counts could imply a misleading relative improvement. | Separate justified incomplete cases, errors and false holds. Require raw paired disagreements and stop on critical escapes. The discovery pilot cannot make the report mandatory. |

## Checks outside the council

The coordinator built a disposable archive, ran 8 existing tests with 0 failures and exercised the compiled plugin with a fake host. A cold projection still showed a completed review. Playwright exercised the P0 and risk filters and selected the lineage inspector. The 11-card sample yielded one risk card while the blocked counter showed zero, consistent with different predicates. The technical manual records the commands and limitations. These checks reproduce gaps, not fixes.

To repeat the UI check, use the [demo steps](USER_MANUAL.md) with a fresh snapshot. The local run used Python 3.15.2, Playwright 1.65.2 and headless Chromium at 1440 × 960. Select `[data-filter=critical-path]`, then `[data-filter=blockers]`, then `#card-MOAT-3-LINEAGE`. Assert one `.node-card`, six `.timeline-item` elements, `Lineage` in `#insp-title` and `0` in `#metric-blockers`. Times are generated; compare those observations rather than screenshot bytes.

The reviewer rotation was checked with `arm = (reviewer_index + case_index) % 4`, using zero-based indices. Every case has four distinct reviewers across four arms. Each reviewer sees 7 or 8 cases per arm across the 30 cases. No human effectiveness trial has been run.

## Decision history

R1 was blind. For R2, every reviewer received B01–B06, not just their own findings. The product reviewer kept B02 open: four arms need explicit staffing, and the expansion threshold charged one-time setup against a 30-case run, confusing adoption cost with recurring cost. The revised threshold uses recurring cost per case. The plan reports both costs, estimates payback and reserves a separate adjudicator. We did not assume that setup necessarily outweighs savings; that depends on measured costs. The handoff now states its observed Git base rather than assuming a permanent branch layout.

R3 candidate Git blob prefixes, in order: `ROADMAP.md` `5c15a4f`, `TECHNICAL_MANUAL.md` `805ca6b`, `USER_MANUAL.md` `cef0d22`, `HANDOFF.md` `2c78abf`. Reproduce with `git hash-object ROADMAP.md TECHNICAL_MANUAL.md USER_MANUAL.md HANDOFF.md`. This record was compiled separately from the four documents under review.

R1 grouped findings: Claude Opus challenged B01, B02, B04, B05 and B06; Gemini challenged B01–B05; DeepSeek challenged B01–B05. In R2 Gemini and DeepSeek marked B01–B06 resolved. Claude marked B01 and B03–B06 resolved but requested changes on B02. We retained the objection rather than treating two approvals as a vote to proceed.

Scores are individual review judgments out of 10, not runtime quality measurements.

| Reviewer model | R1 | R2 | R3 |
| --- | --- | --- | --- |
| Claude Opus 5.5 | CHANGES 6 | CHANGES 8.5 | APPROVE 9; B01–B06 resolved |
| Gemini 4 Neon | CHANGES 5 | APPROVE 9 | APPROVE 9.5; B01–B06 resolved |
| DeepSeek V4.1 Flash 1017 | CHANGES 6 | APPROVE 9 | APPROVE 9; B01–B06 resolved |
