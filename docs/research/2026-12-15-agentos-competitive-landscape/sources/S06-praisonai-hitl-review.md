# S06 — PraisonAI Human-in-the-Loop Review docs

- URL: https://praison.ai/docs/features/human-in-the-loop-review/. Accessed 2026-12-15.
- Scores: Credibility 4/5 (official docs), Recency 5/5, Bias 3/5.

> "Require a person to sign off on a task’s output before the next task can read it."

> "Approval gates a TOOL CALL and guardrails validate automatically; neither let an orchestrator require a person to approve an output before the next task consumes it."

> "With `human_input=True` and `praisonaiagents.approval` unavailable, review raises — a task that was supposed to be signed off and simply was not is the exact failure this prevents."

> "Rejection increments `retry_count` ... re-runs the task with the reviewer's reason folded into its context." / "Bounded retries"

**Reading:** PraisonAI already has task-output human review distinct from tool approval and automatic guardrails, with fail-closed behavior, rejection feedback, bounded retry and audit labels. This is close to AgentOS's "human acceptance before downstream consumption" experience, but docs do not establish an independent evidence verifier bound to artifact digest as described in AgentOS Spec 003.
