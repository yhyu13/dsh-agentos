# Workspace Curated Memory - OrgOS on DeepSeek Harness

## Architecture & Principles
- **Orthogonal Planes**: Control Plane (Adversarial Governance), Ledger Plane (Session Log: *Model-visible means logged*), Observation Plane (Execution Workbench pure projection).
- **Execution Workbench**: Living control center visualizing DAG, dependencies, backtrack loops, blocker impact, and session timeline. Zero coupling with React/DOM, purely driven by `deriveWorkbenchGraph`.
- **L1-L4 Tiers**:
  - L1: Self-Audit Kernel (`agent/pre-step` & `tools/pre-execute` waterfall).
  - L2: Scoped Presets with strict tool filtering.
  - L3: 3-Way isolated blind subagent review (`dsh-subagent`) and Blocker convergence.
  - L4: Council Bus with one-vote veto and token budget breaker.
