# S10 — AG2 Approval Required docs

- URL: https://docs.ag2.ai/docs/user-guide/tools/approval_required/. Accessed 2026-12-15.
- Scores: Credibility 4/5, Recency 5/5 (page footer 2026-12-13), Bias 3/5.

> "`approval_required()` is a built-in tool middleware that gates tool execution on human approval. When the agent tries to call a tool decorated with this middleware, the user is prompted to approve or deny the call before it runs."

> "With `allow_always=True` (the default), typing always approves this call and every later call of the same tool in this agent's conversation." / "The answer survives a restart as long as the conversation's variables do. It does not carry across sub-task delegation in either direction: a sub-task asks again, and its 'always' does not reach the parent."

> "With no hitl_hook configured there is nobody to ask, so context.input() raises HumanInputNotProvidedError and the turn ends — the gated tool does not run."

> "When the timeout expires the turn ends with HumanInputTimeoutError and the gated tool does not run — an unanswered approval is not an approval."

> "The 'always' answer is stored under a reserved ag: variable key. When the agent is served over a protocol that syncs variables with a peer ... reserved keys are stripped from the payload in both directions, so a remote caller can neither pre-approve a gated tool nor read what your human approved."

**Reading:** Strong tool-approval semantics and fail-closed behavior, with explicit child/parent non-inheritance and timeout semantics. Does not itself verify that the *artifact* meets acceptance criteria; it is an action-level gate.
