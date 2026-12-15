# AgentOS competitive landscape — goal, vision, management, 4P and P4/UE delivery fit

Date: 2026-12-15 · Genre: landscape + decision brief · [Plan](plan.md) · [Sources CSV](sources.csv) · [HTML slides](comparison.html) · [Refresh targets](refresh_targets.md)

## Verdict up front

**AgentOS should not compete as another general multi-agent framework or agent workspace.** Those categories are crowded, well-funded by community attention and already shipping human approval, audit and context features. AgentOS's defensible wedge is narrower: **evidence-gated, human-accountable completion for engineering delivery**, starting with DeepSeek Harness and proving fit for Perforce/Unreal workflows. That wedge is still **unproven** — AgentOS's own live A1 is 0/5 (NOT_RUN), and none of the sampled products has documented native P4/UE delivery governance in the checked public docs either (scope caveat: not a market-wide CI/P4-vendor audit).

## Corrections to the brief (where the premise is wrong or mixed)

1. **The four SourceForge URLs are mirrors, not primary competitors or communities.** Each page states it is an exact mirror and is not affiliated with the project (S01, S03, S08, S12). The MetaGPT mirror even points to the older `geekan/MetaGPT` path, while the primary repo is `FoundationAgents/MetaGPT` (S12, S13). Use mirrors only to confirm artifact availability.
2. **`potpie-ai/AI-COSS` is a curated list, not Potpie's product.** It has 180★, no GitHub license metadata, last push 2025-03-05, and its README says it was compiled in March 2025 (S17, S18). The actual product is `potpie-ai/potpie` (5,816★, Apache-2.0, v2.0.2, context graph for AI-native SDLC) (S19).
3. **GitHub topic `multi-agent-systems` and AIMultiple are discovery channels, not competitors.** The topic page listed 8,502 public repos on 2026-12-15 (S15); AIMultiple is a vendor-published list of 50+ open-source agents (S16). They show category noise, not a benchmark.
4. **"AgentOS" is already used by AG2.** AG2's README headline is "AG2: Open-Source AgentOS for AI Agents" and its repo description is "AG2 (formerly AutoGen): The Open-Source AgentOS" (S09); prior AgentOS notes also found Microsoft Agent OS/Agent Governance Toolkit references. Use a distinctive descriptor such as *evidence-gated delegation for engineering teams* (not a legal conclusion, a discoverability risk).
5. **"P4 metric" is ambiguous; this report covers both likely readings.** **4P** = Product / Price / Place / Promotion (analyst lens, /20). **P4/UE delivery fit** = Perforce + Unreal delivery governance fit (/5). If you meant a specific internal P4 framework, correct me and the scores can be re-mapped; the raw evidence stays valid.
6. **"Approval alone" is not a differentiator among the governance-oriented products.** 3 of 6 sampled products (PraisonAI, AG2, OpenAgents) document human approval/review semantics (S05–S07, S10–S11, S20); XAgent, MetaGPT and Potpie showed no mandatory gate in checked docs, so this is partial evidence, not universal buyer proof. AgentOS must prove *independent completion evidence + responsibility across handoffs/restarts* and P4/UE fit, not merely "human in the loop".

## Scope and method

- Included products: XAgent, PraisonAI, AG2, MetaGPT, Potpie, OpenAgents; AgentOS as internal self-assessment. Included as context: mirrors, directories, AI-COSS list.
- Primary evidence: GitHub API metadata on 2026-12-15; raw README; official docs; ICLR/arXiv paper; official blogs. No hands-on install/benchmark of third-party tools. Vendor claims are labeled as stated, not independently verified.
- Scores are analyst judgments anchored to cited evidence; they are not vendor benchmarks. Full per-source cards and grading are under `sources/` and `sources.csv`.

### Lens definitions

| Lens | Dimensions | Scale |
|---|---|---|
| **4P** | Product (capability/UX), Price (license/self-host boundary, not full TCO), Place (deployment/integration ecosystem), Promotion (community/distribution/momentum) | 0–5 each, total /20 |
| **P4/UE delivery fit** | Native Perforce streams/workspaces/CL handling; UE build/cook asset fit; CL/artifact-bound evidence; human authority before write/submit; self-host/air-gap | 0–5 anchored tiers; ≥3 requires documented native P4/UE evidence |
| **Management** | Strengths, weaknesses, backing/maintenance, community, enterprise readiness, what to borrow/avoid | Qualitative |
| **Goal/vision** | Stated mission, primary user, unit of success, stance on human authority | Qualitative with quotes |

**Scoring anchors (analyst judgment, not ranking):** Product 1 = pre-release/design or fixture, 3 = working niche capability, 5 = broad shipped capability + strong UX. Price 5 = permissive OSS + self-host, 4 = open-core or early-access enterprise features outside OSS; full TCO is not measured. Place 2 = single runtime/CLI or few integrations, 4 = many channels/integrations. Promotion 1 = new/unadopted, 3 = known but stale/small, 4 = active/widely used, 5 = category-leading brand/momentum. P4-fit tiers: 0 no evidence, 1 generic agent/Docker only, 2 substantial generic HITL/audit/context but no documented native P4/UE, 3 native P4 or UE + audit evidence, 4 native P4+UE + artifact/CL evidence + human gate, 5 validated enterprise P4/UE. README scan on 2026-12-15 (`gh api repos/.../readme`; grep `perforce|p4|unreal`) returned zero hits for all six products; docs checks cover S05–S11, S19–S20; code/changelogs and CI/P4 incumbent vendors were not exhaustively assessed.

## Snapshot and scores

| Product (category) | Primary repo / license | Stars / forks (API 2026-12-15) | Latest release (date) | 4P scores (P/Pr/Pl/Pro) | 4P total | P4/UE fit |
|---|---|---:|---|---|---:|---:|
| **AgentOS (current)** — accountable delegation layer (pre-release) | `@vibe-x/agentos-dsh` package; package.json Apache-2.0; GitHub API license null | 0 / 0 | package 1.0.0 (pre-release DSH fixture) | 1 / 5 / 2 / 1 | **9/20** | **1/5** (target vision 4/5, unproven) |
| **XAgent** — autonomous research agent | OpenBMB/XAgent; Apache-2.0 | 8,543 / 898 | v1.0.0 (2023-11-22); pushed 2026-07-31 | 3 / 5 / 2 / 3 | **13/20** | **1/5** |
| **PraisonAI** — general multi-agent framework | MervinPraison/PraisonAI; MIT | 10,487 / 1,890 | v4.9.1 (2026-12-14); pushed 2026-12-15 | 5 / 4 / 4 / 5 | **18/20** | **2/5** |
| **AG2** — protocol-driven agent network/framework | ag2ai/ag2; Apache-2.0 | 5,129 / 834 | v1.4.2 (2026-12-13); pushed 2026-12-14 | 4 / 5 / 3 / 4 | **16/20** | **2/5** |
| **MetaGPT** — SOP software company multi-agent | FoundationAgents/MetaGPT; MIT | 71,752 / 9,156 | releases list v0.8.2 (2025-03-09); pushed 2026-01-21 | 4 / 4 / 2 / 5 | **15/20** | **1/5** |
| **Potpie** — context graph for AI-native SDLC | potpie-ai/potpie; Apache-2.0 | 5,816 / 701 | v2.0.2 (2026-12-09); pushed 2026-12-15 | 3 / 4 / 4 / 3 | **14/20** | **2/5** |
| **OpenAgents** — collaboration OS for people + agents | openagents-org/openagents; Apache-2.0 (root; launcher/connector MIT) | 4,558 / 493 | launcher-v1.1.19 (2026-12-03); pushed 2026-12-15 | 4 / 5 / 4 / 4 | **17/20** | **2/5** |

Non-products, not scored: XAgent/PraisonAI/AG2/MetaGPT SourceForge mirrors; `potpie-ai/AI-COSS` list (180★, compiled March 2025, README MIT, API license null); GitHub topic (8,502 repos) and AIMultiple list.

### P4/UE evidence profile (checked public docs; ✓ documented · △ partial/adjacent · — not found)

| Product | Native P4 | UE build/cook | Artifact/CL-based evidence | Human gate before write | Self-host / air-gap | P4-fit |
|---|---|---|---|---|---|---:|
| XAgent | — | — | — | — (optional human help) | ✓ Docker | 1/5 |
| PraisonAI | — | — | △ tracing/review; handover EA | ✓ approval + output review | ✓ offline/local | 2/5 |
| AG2 | — | — | △ WAL/audit of messages | ✓ `approval_required` | ✓ Apache/self-host | 2/5 |
| MetaGPT | — | — | — | — | ✓ MIT | 1/5 |
| Potpie | — | — | △ source-referenced context | — | ✓ local CLI | 2/5 |
| OpenAgents | — | — | — | ✓ thread approval/permissions | ✓ self-host | 2/5 |
| AgentOS current | — | — | △ offline fixture verifier binds digest | △ fixture approval; no live model | ✓ local DSH | 1/5 |

This profile is evidence display, not an arithmetic sum; 0–5 anchored tiers and the ≥3 native P4/UE gate are in Lens definitions. Open source docs checked; code/changelogs and CI/P4/UE incumbent vendors not audited.

### Reading the numbers

- **PraisonAI is the strongest adjacent threat on breadth and approval UX** (18/20; Price 4 reflects handover/training early access outside the OSS package). It has default-gated dangerous tools, fail-closed approvals, task-output human review (S06), guardrails, local/offline models, tracing/replay, and an early-access handover with exam gate, named approval, rollback and sealed record (S05–S07). Handover is *not* in the open-source package and is early access (S07).
- **AG2 has the strongest audit/WAL/network primitives** and already says "Open-Source AgentOS" (S09–S11); its 4P is held back by v1.0 breaking migration and generic infrastructure positioning.
- **MetaGPT has the largest community and academic brand** but is a greenfield SOP/deliverable generator, not an enterprise acceptance layer; release cadence is slower (S13–S14).
- **Potpie is the most relevant knowledge/retention reference** (source-referenced graph) but is context infrastructure, not a completion gate; no Perforce/UE in its checked integration table (S19).
- **OpenAgents is the best UI inspiration** for thread approvals, shared browser, Knowledge and routines, and already supports DeepSeek Harness (preview); it is a horizontal collaboration OS, not a verified completion contract (S20).
- **No sampled product scores ≥3/5 on P4/UE delivery fit.** Neither does AgentOS today (1/5). This is a gap within the six sampled products' checked public docs — all six READMEs had zero `perforce|p4|unreal` hits on 2026-12-15 — not a market-wide audit of CI/Perforce/UE incumbents; implementation gap remains real.

## Goal / vision compare

| Product | Stated goal / vision | Primary user & unit of success | Human-authority stance | Where AgentOS differs / should not copy |
|---|---|---|---|---|
| **XAgent** | "Our goal is to create a super-intelligent agent that can solve any given task!" (S02) | General tasks/research; unit = autonomously completed complex task | "automatically ... without human participation"; optional AskForHumanHelp + Docker safety (S02) | AgentOS sells accountable acceptance, not general autonomy. Avoid stagnant experimental releases. |
| **PraisonAI** | "AI agents that run on your own computers, even fully offline." (S04) | Teams building agent apps/teams; unit = deployed agent workflow / task | Default tool approval (S05), human output review (S06); early-access enterprise handover with named approval (S07) | Closest governance narrative; AgentOS must differentiate on artifact-bound independent completion + DSH/P4 fit. Do not out-breadth it. |
| **AG2** | "Open-Source AgentOS for AI Agents" (S09) | Developers building multi-agent networks; unit = cooperating agent tasks with protocols | `approval_required` fail-closed, HITL hook, Hub audit/WAL (S10–S11) | Naming collision. AgentOS should not build generic agent network infra; borrow audit/WAL semantics. |
| **MetaGPT** | "First AI Software Company, Towards Natural Language Programming" / "Code = SOP(Team)" (S13–S14) | Greenfield one-line-requirement-to-artifacts; unit = PRD/design/code output | QA role and reviewable docs, but no mandatory approval/evidence gate found (S13–S14) | AgentOS works on existing enterprise repos and acceptance, not greenfield document factories. Avoid SOP doc bloat. |
| **Potpie** | "Context Graph for AI Native SDLC"; "each fact keeps a reference to its source" (S19) | Dev teams using Claude Code/Codex/Cursor/OpenCode; unit = trusted project context | Read/write context before/after agent tasks; no execution acceptance gate in checked docs | Borrow source-linked retention and invalidation; don't rebuild a generic Wiki/graph layer. |
| **OpenAgents** | "The collaboration OS for people and AI agents" (S20) | Mixed human/agent teams; unit = thread/task shipped with team review | Thread approval before publishing, teammate permissions, shared browser, Knowledge/Issues/routines (S20) | Best UI/approval UX inspiration; AgentOS is not a horizontal chat workspace — embed into DSH and own evidence/verdict. |
| **AgentOS** | "An agent can submit work. It cannot certify its own success." (S21) | Maintainers delegating bounded engineering work; unit = independently verified first delivery + human decision | Human authority for load-bearing decisions; blockers persist across restarts; evidence-bound verdicts (S21) | Thesis is sharp; current evidence is 5/8 tasks, live A1 0/5 (NOT_RUN), 0★ repo. Must prove, not narrate. |

## Management strengths and weaknesses

| Product | Strengths | Weaknesses / management risks | What AgentOS should borrow / avoid |
|---|---|---|---|
| **XAgent** | OpenBMB research pedigree; Dispatcher/Planner/Actor separation; Docker ToolServer; human-help case; Apache-2.0 (S02) | v1.0.0 from 2023, last release stale; README says experimental; no explicit mandatory approval/audit gate found; Docker shell scope broad (S02) | Borrow sandbox isolation + planner/actor split; avoid as enterprise platform or adoption signal. |
| **PraisonAI** | 10,487★; rapid releases (v4.9.1 Dec 2026) and self-reported 600+ releases/year; offline/local; broad tooling and strong approval/docs (S04–S07) | Breadth/churn risk; several features move fast (some 2026 fixes document past silent approval weakening); enterprise handover not OSS/early access (S05, S07) | Borrow fail-closed approval semantics, diff preview, rejection feedback, bounded retry, local/offline stance; avoid feature sprawl and unstable defaults. |
| **AG2** | 5,129★; protocol-driven network, Hub WAL/audit, typed channels, governance rules, HITL HumanClient, Apache-2.0 (S09–S11) | v1.0 breaking rewrite; classic split repo; complex architecture; generic infra not turnkey delivery governance; name collision (S09) | Borrow WAL/audit trail, reserved approval keys, fail-closed timeout/non-inheritance semantics; avoid generic network platform race. |
| **MetaGPT** | 71,752★; ICLR 2024 Oral; clear SOP; strong brand/community; MIT; MGX commercial ecosystem (S13–S14) | Greenfield-doc orientation; last listed release 2025-03; docs not evidence of enterprise approval/audit; heavyweight multi-role overhead (S13–S14) | Borrow structured roles/SOP communication for explainability; avoid producing document bloat for tasks that need one verified change. |
| **Potpie** | 5,816★; active Dec 2026; source-referenced context graph; agent integrations; Apache-2.0 (S19) | Context layer, not execution gate; integrations GitHub/Linear/Jira/Confluence, no P4/UE in checked README (S19) | Borrow source-linked retention, local graph, invalidation hooks; partner/integrate rather than rebuild. |
| **OpenAgents** | 4,558★; active (launcher v1.1.19 Dec 2026); threads, shared browser, approvals, KB, issues/routines/workflows; many agent connectors incl DSH preview; Apache-2.0 (S20) | Horizontal collaboration OS; no verification/P4/UE in checked docs; newer project; review-before-publish is approval UX not evidence verdict (S20) | Borrow thread approvals, Knowledge, role permissions, routines, UI patterns; don't compete on generic workspace. |
| **AgentOS** | Sharp accountable-completion thesis; native DSH plugin + verification ledger; Apache-2.0 package; alignment/retention framework docs; 55/55 local tests (S21) | 0★/0 forks; live A1 0/5 (NOT_RUN); no provider/spend auth; offline guard exists but mounted supported final-send seam absent (H03/H04); no P4/UE integration; no external benchmark/pilot; GitHub API license null despite package declaration (S21) | Stay narrow: prove live A1 + P4-bound PoC before adding breadth. Borrow approval UX + WAL + source-linked context; make evidence the moat. |

## Strategic implications

1. **Position:** "Evidence-gated delegation for engineering teams working in DSH (and later Perforce/Unreal)" — a completion/accountability layer, not a general agent framework or workspace.
2. **Common patterns to absorb from competitors:** fail-closed tool approval and diff preview (PraisonAI); WAL/audit and explicit approval non-inheritance (AG2); source-referenced context/knowledge (Potpie, OpenAgents); thread-based human handoff and routines (OpenAgents).
3. **Moat to prove:** artifact-bound independent verification, persistent blockers across restarts, explicit load-bearing human decisions, and P4/UE delivery evidence. **Current AgentOS evidence does not yet establish this moat**: live A1 0/5 (NOT_RUN), P4/UE integration absent; offline gates exist but no mounted supported final-send seam.
4. **Do not:** call approvals a unique feature; rebuild LLM Wiki/context graph or generic multi-agent orchestration; chase MetaGPT's star count with paper breadth; claim native P4 fit before a CL-bound PoC; let "AgentOS" remain the only product descriptor.
5. **Next falsifiable tests:** (a) complete live T05d/T06 A1-P/F/S/D with real provider and a supported final-send boundary; (b) run a read-only Perforce+UE PoC that binds a CL/digest to independent test output; (c) interview 3–5 UE/P4 maintainers whether they would use a DSH-native completion ledger over existing CI; (d) compare approval UX with OpenAgents/PraisonAI via prototype tasks.

## Limits and contrary evidence

- Star/release numbers are a 2026-12-15 snapshot from GitHub API; mirrors are stale/dynamic; README badges can lag (PraisonAI README 9.3K vs API 10,487).
- Product capability claims are from vendor documentation; no third-party hands-on benchmark. "Not found in docs" is not proof of absence in code.
- Scores are analyst judgments; place/price for open source favor incumbents. The 4P total is a conversation aid, not a Gartner-like rating.
- There is contrary evidence to "frameworks lack governance": PraisonAI and AG2 ship substantial approval/HITL/audit features; this report therefore rejects a simplistic differentiation on "human in the loop" alone.
- AgentOS self-assessment is not independent; its own V1 research found no external studies validating the proposed 80% first-delivery or 30% time targets.

## Sources

All claims link to individual files in [`sources/`](sources/) and [sources.csv](sources.csv). Start with S02 (XAgent), S04–S07 (PraisonAI), S09–S11 (AG2), S13–S14 (MetaGPT), S17–S19 (AI-COSS/Potpie), S20 (OpenAgents), S21 (AgentOS internal); S01/S03/S08/S12 are the SourceForge mirror checks.
