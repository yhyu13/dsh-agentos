# Spec 002: Deterministic Governance & Dual-Plane Alignment

## 1. Problem Statement
The research report (`research/docs/05-orgos-decisions.md`) revealed critical gaps in Spec 001:
1. `tools/pre-execute` was declared as a type in `SessionEvent`, but never registered as an actual hook in `src/plugin/index.ts`. The action boundary was porous.
2. L1 regex sycophancy filter was fragile (can be easily bypassed by paraphrasing).
3. L2 presets in code (`src/l2-preset/expert.ts`) diverged from `orgos.yaml` manifests.
4. L4 budget breaker relied on in-memory counters that reset upon restart or session change.
5. Workbench CLI fed static sample events rather than streaming real persisted session events.

## 2. Target Moats (Simpler But No Simpler)
- **Moat 1: Dual-Purpose Ledger (统一正交账本)**: Model-visible means logged. One stream serves both model reasoning and deterministic policy evaluation.
- **Moat 2: Blocker Convergence (阻断性卡点收敛闭环)**: Reviews do not argue indefinitely; objections must converge into tri-state Blocker records (`RESOLVED`, `CONFIRMED_RISK`, `DISMISSED_PEDANTIC`).
- **Moat 3: Lineage-Scoped Enforcement (血统派生作用域防篡改)**: Budget limits are bounded by immutable agent hierarchy, preventing session-reset loopholes.

## 3. Scope of Work (Adopt, Differentiate, Drop)
- **Drop**: In-memory volatile counters, ungrounded regex filters.
- **Adopt**: MAF/Mastra standard execution defaults (context compaction, file memory, plan/execute).
- **Differentiate**: Real `tools/pre-execute` hook, manifest-as-truth validation, real session file stream projection.
