# Refresh targets — AgentOS competitive landscape

Snapshot: 2026-12-15. Re-run only these deltas; do not re-fetch everything unless definitions change.

## Numeric watchlist

| Entity | Current snapshot | Recheck trigger |
|---|---|---|
| XAgent | 8,543★ / 898 forks; v1.0.0 2023-11-22; pushed 2026-07-31; Apache-2.0 | New release or activity spike after 2026-07-31 |
| PraisonAI | 10,487★ / 1,890 forks; v4.9.1 2026-12-14; pushed 2026-12-15; MIT | New approval/handover GA release; any breaking policy change |
| AG2 | 5,129★ / 834 forks; v1.4.2 2026-12-13; Apache-2.0 | v2/GA changes; AgentOS naming conflict; HumanClient maturity |
| MetaGPT | 71,752★ / 9,156 forks; v0.8.2 2025-03-09; pushed 2026-01-21; MIT | New OSS release vs MGX/Atoms commercial direction |
| Potpie | 5,816★ / 701 forks; v2.0.2 2026-12-09; Apache-2.0 | Perforce/Unreal integration added; context graph enterprise claims |
| OpenAgents | 4,558★ / 493 forks; launcher-v1.1.19 2026-12-03; Apache-2.0 | DeepSeek Harness integration leaves preview; approval/RBAC changes |
| AI-COSS list | 180★; no API license metadata; last push 2025-03-05; README MIT | Whether list is refreshed; do not track as product metric |
| AgentOS | 0★ / 0 forks; 5/8 engineering tasks; 55/55 tests; live A1 0/5 NOT_RUN; package declares Apache-2.0 but GitHub API license null | Live A1 result, P4/UE PoC, public release/adoption, LICENSE file |

## Hypothesis / claim refresh triggers

1. **H2 (approval not a moat):** revisit if AgentOS documents a genuinely unique evidence-based acceptance contract or competitor docs add artifact-bound verdicts; verify by checking source code/tests, not marketing copy.
2. **H3 (P4/UE whitespace):** search for "Perforce" / "Unreal" in competitor docs, marketplace plugins and release notes quarterly; stop claiming whitespace if a native integration plus audit ships.
3. **H4 (context crowded):** check Potpie/OpenAgents/PraisonAI knowledge/context updates and any LLM Wiki standard; update "borrow vs build" boundary.
4. **Naming collision:** track AG2's "AgentOS" search result share and Microsoft Agent OS references; consider a distinctive product descriptor.
5. **Score revisions:** only change 4P/P4-fit when cited evidence changes; record old/new score, source and reason. Stars are not product quality.

## Delta checklist on next refresh

- [ ] `gh api repos/<owner>/<repo>` for the 6 primary repos + AgentOS; record timestamp.
- [ ] `releases/latest` + first 3 releases; compare previous release tag/date.
- [ ] Check primary README and docs pages for approval, evidence, Perforce, Unreal, knowledge, licensing changes.
- [ ] Re-check SourceForge mirrors only to confirm they remain mirrors.
- [ ] Re-run AgentOS `npm.cmd test`, docs link check, and update 4P/P4-fit if AgentOS live evidence changes.
