# Implementation Plan: Spec Kit SDD & Execution Workbench

## Architectural Strategy
1. **Contract First**: Define `ExecutionNode`, `NodeStatus`, and `WorkbenchSessionSnapshot` data contracts adhering to HANDOFF.md.
2. **DSH Engine Alignment**:
   - L1: Cordis waterfall hook emulation (`agent/pre-step` & `tools/pre-execute`).
   - L2: Scoped agent presets with strict tool whitelists.
   - L3: Continuable subagents with isolated context pools.
   - L4: Council orchestration with veto and token budget limits.
3. **Data Layer Projection**:
   - `deriveWorkbenchGraph(sessionEvents, specKitArtifacts)` transforms immutable events and SDD files into the unified snapshot.
4. **Interactive Workbench GUI**:
   - High-fidelity, engineering-grade single-page workbench with SVG/Canvas DAG, Details Inspector, Blocker Analyzer, and Real-time Timeline.
