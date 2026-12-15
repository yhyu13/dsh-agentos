# S05 — PraisonAI Approval docs

- URL: https://praison.ai/docs/features/approval/. Accessed 2026-12-15.
- Scores: Credibility 4/5 (official docs), Recency 5/5 (current 2026 docs), Bias 3/5 (vendor explanation).

> "Approval pauses an agent before it runs a risky tool and asks a human (or another channel) to allow or deny it."

> "If the approver returns `approved=False`, the tool body never runs."

> "Dangerous built-in tools (`execute_command`, `kill_process`, `execute_code`, `delete_file`, ...) are now gated by default. Interactive sessions (TTY) ask before running; non-interactive sessions (CI/pipes) deny."

> "MCP tools with `annotations.destructiveHint=true` are gated at high risk automatically."
> "The preview is advisory and never breaks the gate." (diff preview in approval prompts)

**Reading:** Tool-call approval is mature and default-safe; includes denied-tool pruning from model schema, timeout/backend fail-closed, session/always grants with context isolation, doom-loop gate, and diff previews. This is stronger than a simple "human in the loop" UI and directly overlaps with AgentOS's approval boundary. It is still tool-call gating, not independent completion evidence for a deliverable.
