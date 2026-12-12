# Project Constitution: OrgOS on DeepSeek Harness

## Core Principles

### Principle 1: Orthogonal Control and Observation
The system strictly decouples the Adversarial Governance Plane (Control Plane), the Immutable Session Event Log (Ledger Plane), and the Execution Workbench (Observation Plane).
- **Control Plane**: Focuses purely on eliminating sycophancy, extracting unverified assumptions, and issuing gate verdicts. Never emits UI styling or topology layouts.
- **Ledger Plane**: Follows the DSH kernel law: *Model-visible means logged*. Every proposal, challenge, and verdict is committed as an immutable `SessionEvent`.
- **Observation Plane**: A pure function projection (`deriveWorkbenchGraph(session)`). Visualizes DAG dependencies, parallel reviews, backtrack loops, and blocker impact.

### Principle 2: Hard Evidence Gate over Hallucination
Unverified assertions are rejected at the engine level (`agent/pre-step`). Assertions regarding system state (ports, files, tests) must provide concrete execution evidence (e.g. command exit code, file path, line numbers).

### Principle 3: Physical Isolation in Council Reviews (L3/L4)
Panel reviews must not share context during blind assessment. Three independent subagent contexts evaluate the proposal back-to-back before cross-examination convergence.
