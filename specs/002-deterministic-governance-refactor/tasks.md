# Execution Tasks: 002-deterministic-governance-refactor

## Dependencies
`SPEC-001 (Completed Baseline)` -> `SPEC-002 (Refactor & Hard Moats)`

## Task Items
- [ ] T2-01: Wire `tools/pre-execute` waterfall hook into `src/plugin/index.ts` (~1 day)
- [ ] T2-02: Add invariant tests for physical tool interception at action boundary (~0.5 day)
- [ ] T2-03: Refactor L2 to parse `orgos.yaml` as single source of truth (~0.5 day)
- [ ] T2-04: Connect Workbench projection engine to live session stream (.jsonl) (~2 days)
- [ ] T2-05: Rebuild L4 budget circuit breaker as declarative rule over persisted ledger (~3 days)
- [ ] T2-06: End-to-end atomic test suite verification across L1-L4 (~1 day)
- [ ] T2-07: Tag release v1.1.0-moat-baseline and push to GitHub
