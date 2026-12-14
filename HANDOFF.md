# HANDOFF.md — OrgOS / DSH_Plugin Project Handoff

**Timestamp:** 2026-12-14 16:15 (GMT+8)  
**Active Branch:** `feat/spec-002-moats`  
**Latest Milestone Commit:** `b60d169` (`feat(spec-002): define three moats, spec 002 refactor tasks, and dual-spec projection workbench`)  
**Workspace Directory:** `C:/Git-repo-AI/6_Dev/DSH_Plugin/AgentOS`  
**GitHub Repos:**
- Main Repo: [yhyu13/dsh-agentos](https://github.com/yhyu13/dsh-agentos)
- Submodule Repo: [yhyu13/agentos-research](https://github.com/yhyu13/agentos-research) (`research/`)

---

## 1. Executive Summary & Latest Architecture Pivot

The project is **OrgOS (AgentOS on DeepSeek Harness)** — an adversarial governance agent operating system engineered on the Cordis micro-kernel framework.

During the latest engineering cycles, the architecture converged on five foundational pillars:
1. **Anti-Toasting Self-Healing Council**:
   - Strictly prohibits popping up ungrounded error toasts to human users before the system has exhausted its internal self-healing hierarchy (L1 code retry -> L2 hypothesis testing -> L3 blind panel convergence).
   - Only actionable, irreducible business trade-offs (`CONFIRMED_RISK`) are elevated as Decision Packets.
2. **Governance Effort Slider (L1~L4)**:
   - A single UI slider allowing users to dial governance effort analogous to LLM "Reasoning Effort" (L1 Solo Kernel 🛡️ -> L2 Dedicated Specialist 🔬 -> L3 Blind Panel ⚖️ -> L4 Council Board 🏛️).
3. **Multi-Model Hierarchical Matrix (Right Model for Right Job)**:
   - Fully calibrated to late-2026 frontier models: **Leader Models** (o3, Claude 3.7 Thinking, DeepSeek-R1), **Reviewer Models** (Claude 3.5 Sonnet, GPT-4o, DeepSeek-V3), and **Exec Models** (DeepSeek-V3, Qwen-2.5-Coder-32B, GPT-4o-mini).
4. **9-Level Hierarchical Sub-Workspaces & Topic Bus**:
   - Supports recursive sub-workspace tree decomposition up to 9 levels deep.
   - Enforces Parent Downward Visibility, Sibling Lateral Topic Broadcasts, and Lineage-traced deadlock-free cross-session RPC.
5. **Living Execution Workbench (`public/index.html`)**:
   - Responsive, unslopped mobile & desktop visualization displaying the live DAG topology, blocker impact analysis, and immutable session event timeline.

---

## 2. Core Architecture: The Three Moats (Spec 002)

Following teardowns of Microsoft Agent Framework 1.0, Mastra, xAI Grok Bot, and AWS AgentCore, common agent harness features (context compaction, file memory, todo tracking, plan/execute modes) are commoditized. OrgOS focuses on three structural moats:

1. **Moat 1: Dual-Purpose Ledger (`MOAT-1-LEDGER`)**:
   - *Model-visible means logged*. One append-only stream (`.jsonl`) serves both LLM reasoning context (`getEvents()`) and policy engine evaluation.
2. **Moat 2: Blocker Convergence (`MOAT-2-BLOCKER`)**:
   - Replaces endless multi-agent chat debate with tri-state convergence: `RESOLVED`, `CONFIRMED_RISK`, `DISMISSED_PEDANTIC`.
3. **Moat 3: Lineage-Scoped Enforcement (`MOAT-3-LINEAGE`)**:
   - Replaces in-memory caller-supplied `sessionId` counters with immutable ancestral tree validation from the persisted ledger, preventing session-reset quota evasion.

---

## 3. Current Documentation & Manuals Suite

The project documentation has been fully structured and aligned:
- **`USER_MANUAL.md`**: Complete user manual covering one-sentence prompt initiation, L1~L4 Governance Slider usage, anti-toasting principles, and 9-level workspace operation.
- **`TECHNICAL_MANUAL.md`**: Comprehensive technical manual detailing Cordis micro-kernel extension points, `tools/pre-execute` action boundary, heterogeneous model matrix, and Session Topic Bus protocol.
- **`HANDOFF.md`**: Authoritative engineering transfer specification (this document).
- **`specs/001-adversarial-council-sdd/`**: Completed v1.0.0 baseline specification and task audit.
- **`specs/002-deterministic-governance-refactor/`**: In-progress specification defining physical boundary refactoring and moat implementation.
- **`research/`**: 17k words monograph, 67 primary citations, and 5 ADRs (`research/adr/`).

---

## 4. Current Repository State

```
AgentOS/
├── .speckit/                    # Governance principles & constitution
├── .workbuddy/memory/           # Work logs (2026-12-14.md) & curated MEMORY.md
├── USER_MANUAL.md               # User operation manual (New)
├── TECHNICAL_MANUAL.md          # In-depth technical architecture manual (New)
├── HANDOFF.md                   # Engineering handoff document (Updated)
├── orgos.yaml                   # Single source of truth organizational manifest
├── cordis.patch.yml             # DSH Cordis patch configuration
├── package.json                 # Project dependencies & build scripts
├── public/
│   ├── index.html               # Responsive Execution Workbench
│   ├── workbench.state.json     # Live session state snapshot for Spec 002
│   └── deterministic-gate-animation.html # Visual simulator & comparison
├── research/                    # Submodule: agentos-research (clean, main @ b6a2bb0)
│   ├── docs/ (00 to 06)         # Deep research monograph
│   ├── adr/ (0001 to 0005)      # Architecture decision records
│   ├── data/ (sources.yaml)     # 67 verified primary citations
│   └── evidence-network.html    # Interactive D3 evidence network
├── specs/
│   ├── 001-adversarial-council-sdd/  # Baseline spec (Completed)
│   └── 002-deterministic-governance-refactor/ # Active spec (In Progress)
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md
├── src/
│   ├── l1-kernel/               # Self-audit & sycophancy filters
│   ├── l2-preset/               # Scoped agent presets
│   ├── l3-panel/                # Subagent blind reviews & blocker convergence
│   ├── l4-council/              # Council bus, veto gates, budget breakers
│   ├── plugin/index.ts          # Cordis plugin entrypoint (Needs T2-01 hook)
│   ├── projection/              # deriveWorkbenchGraph pure projection engine
│   └── types/                   # events.ts, workbench.ts
└── test/                        # Node test runner suite
```

---

## 5. Pending Tasks & Immediate Next Steps

According to `specs/002-deterministic-governance-refactor/tasks.md`:

| Task ID | Description | Priority | File / Location | Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **T2-01** | **Wire `tools/pre-execute` waterfall hook** | **P0 (Highest ROI)** | `src/plugin/index.ts:110-127` | ~0.5 - 1 day |
| **T2-02** | Add invariant tests for physical tool interception | P0 | `test/action-boundary.test.ts` | ~0.5 day |
| **T2-03** | Refactor L2 to parse `orgos.yaml` manifest as truth | P1 | `src/l2-preset/expert.ts` | ~0.5 day |
| **T2-04** | Connect Workbench projection engine to live `.jsonl` | P1 | `src/projection/cli.ts` | ~1 - 2 days |
| **T2-05** | Rebuild L4 budget breaker over persisted lineage ledger | P0 | `src/l4-council/council-bus.ts` | ~2 days |
| **T2-06** | End-to-end atomic verification across L1-L4 | P0 | `test/` | ~1 day |
| **T2-07** | Tag release `v1.1.0-moat-baseline` and push | P0 | Git repository | ~0.5 hour |

### Recommended Action for Next Execution Turn:
**Execute T2-01**: Implement the missing `tools/pre-execute` hook in `src/plugin/index.ts`.  
*Context:* Wire Cordis `ctx.waterfall('tools/pre-execute', ...)` to enforce physical tool filtering based on `orgos.yaml`.
