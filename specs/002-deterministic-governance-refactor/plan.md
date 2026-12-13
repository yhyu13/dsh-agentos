# Architecture Plan: Spec 002 Deterministic Governance Refactor

## Execution Strategy

### Phase 1: Immediate Action Boundary Fix
- Implement `tools/pre-execute` waterfall hook in `src/plugin/index.ts`.
- Add test in `test/l1-self-audit.test.ts` verifying real pre-execution abortion.

### Phase 2: Manifest Single Source of Truth
- Load agent presets directly from `orgos.yaml` and validate against `agents/*/agent.yaml`.
- Guarantee bidirectional sync between YAML definitions and runtime sandbox filters.

### Phase 3: Real Event Stream Projection
- Upgrade `src/projection/projector.ts` and `src/projection/cli.ts` to read live `.jsonl` session logs.
- Replace synthetic `sampleEvents` with real event parsing.

### Phase 4: Lineage-Scoped Persistent Budget Breaker
- Rebuild `src/l4-council/council-bus.ts` to calculate token consumption directly from the immutable event log.
- Enforce parent-child lineage verification to prevent resetting session IDs.
