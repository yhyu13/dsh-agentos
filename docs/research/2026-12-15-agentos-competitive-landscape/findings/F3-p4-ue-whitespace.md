# F3 — P4/UE delivery governance is whitespace, but AgentOS has not earned it

**Status:** partially confirmed (H3) · Confidence: medium (absence of evidence in checked public docs is not proof of market-wide absence).

- Scope: README scan on 2026-12-15 (`gh api repos/.../readme`; grep `perforce|p4|unreal`) returned zero hits for all six sampled products; official docs checks covered PraisonAI/AG2/OpenAgents and Potpie integration tables (S05–S11, S19–S20). Code, changelogs, plugins and incumbent CI/P4/UE vendors were not exhaustively searched.
- No sampled product documents native Perforce (streams/workspaces/changelists) + Unreal Engine build/cook integration in the checked docs ([S02], [S04], [S09], [S13], [S19], [S20]).
- Potpie integrates GitHub, Linear, Jira, Confluence and coding agents, but not Perforce/UE in its README tables ([S19]).
- PraisonAI is strong on approvals/sandbox/offline, AG2 strong on WAL/audit/network governance; both are generic enough to wrap `p4` via tools/MCP, but that is custom integration work, not native P4 semantics.
- AgentOS itself currently has only a DSH local CSV fixture and **no native Perforce/Unreal integration and live A1 0/5 (NOT_RUN)** ([S21]). Its P4/UE vision is a target, not delivered evidence; incumbent CI/protected checks and P4/UE tooling may already solve part of the need and were not scored.

**Implication:** The P4/UE + auditable completion niche is a plausible wedge *within the sampled open-source frameworks*, especially for game/enterprise studios with Perforce and large UE builds. First validate demand and build a thin read-only P4/UE adapter PoC; do not claim P4 fit before a CL-bound evidence demo works.
