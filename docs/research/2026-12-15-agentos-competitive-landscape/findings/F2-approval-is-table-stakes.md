# F2 — Human approval is table stakes; independent completion evidence is not

**Status:** partially supported (H2) · Confidence: medium. 3 of 6 sampled products document approval/review gates; this is not buyer-level proof of universal table stakes.

- PraisonAI ships default-gated dangerous tools, fail-closed denied execution (`approved=False` → tool body never runs), diff previews, MCP destructiveHint gating, human output review with bounded retry, guardrails, replay and early-access handover with named approval (S05–S07).
- AG2 ships `approval_required()` middleware, timeout fail-closed behavior, "unanswered approval is not an approval", non-inheritance to sub-tasks, and a Hub write-ahead log/audit trail/network governance primitives (S10–S11).
- OpenAgents ships thread-based approval before publishing, teammate permissions, Knowledge, Issues and routines (S20).
- XAgent, MetaGPT and Potpie showed no mandatory approval/evidence gate in the checked README/docs (not proven absent from code). 3/6 documented examples do not establish universal buyer expectations; the falsifier "at least three lack approval and are presented as production-ready" is only partly testable from docs.
- None of these checked docs establishes an independent verifier binding a completion verdict to a specific artifact digest and non-executor acceptance with persistent blocking objections in the way AgentOS Spec 003 defines (S21). "Not found in docs" is not proof it is absent from code.

**Implication:** among the governance-oriented products (PraisonAI/AG2/OpenAgents), "we have approvals" or "human in the loop" is already present and is not a differentiator. AgentOS should differentiate on **verifiable completion + accountability across restarts/handoffs + P4/UE delivery binding**, while borrowing table-stakes approval UX from PraisonAI/AG2/OpenAgents.

**Counterpoint:** PraisonAI's human-review output gate and early-access handover already tell a very similar *governance* story to buyers; AgentOS's distinction must be concrete and tested (live A1, final-send guard, P4 binding), not just narrative.
