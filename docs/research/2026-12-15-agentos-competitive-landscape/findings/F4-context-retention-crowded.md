# F4 — Context and retention are crowded; borrow, do not rebuild

**Status:** confirmed (H4) · Confidence: high for feature availability, medium for relative depth.

- Potpie's core is a machine-local, source-referenced context graph linking code to decisions, past fixes, owners and conventions, read/written by Claude Code/Codex/Cursor/OpenCode ([S19]). This directly overlaps AgentOS "沉淀 / retention" ambition.
- OpenAgents provides shared Knowledge, Issues with owners, Routines and experimental Workflows so next person/agent can pick up work ([S20]).
- PraisonAI provides local memory/RAG, replay, run-state journal and local/offline models; it also offers evidence-like handover early access ([S04], [S07]).
- AG2 provides KnowledgeStore-backed WAL, hub audit log and durable channels ([S11]).
- AgentOS's current research docs already treat LLM Wiki as a derived index and protected tests/decision records as primary memory, with invalidation and owner rules ([S21] and prior specs).

**Implication:** AgentOS should not build another general Wiki/memory layer. It should store minimal decision records and source-linked evidence, integrate/reuse context graphs or existing docs where possible, and own the **acceptance contract + invalidation + ownership** semantics that make retention safe for engineering delivery.
