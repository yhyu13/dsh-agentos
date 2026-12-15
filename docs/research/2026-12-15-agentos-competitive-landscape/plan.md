# Plan — AgentOS competitive landscape and positioning research

Date opened: 2026-12-15 · Status: in progress (methodology written before synthesis)

## 1. Decision this research must improve

Should AgentOS compete as another general multi-agent framework or workspace, or as a narrower **evidence-gated delegation layer** for engineering teams (initial environment: DeepSeek Harness, Perforce/Unreal-style projects)? Which capabilities are table stakes to borrow, and which should be avoided?

## 2. Reframe and falsifiable hypotheses

| ID | Hypothesis | Evidence that would refute it |
|---|---|---|
| H1 | The supplied list is not a like-for-like competitor set: it mixes frameworks, SourceForge mirrors, curated directories and a collaboration UI | Each listed item turns out to be a primary, directly competing product with equivalent governance scope |
| H2 | Human approval / HITL is already table stakes in 2026, so approval alone cannot differentiate AgentOS | At least three sampled products lack any documented human approval / review gate and are still presented as production-ready |
| H3 | No sampled product provides native Perforce + Unreal delivery governance with evidence-backed acceptance; this is whitespace, but AgentOS has not yet earned it either | A sampled product documents native P4/UE integration plus auditable completion checks; or AgentOS already passes live A1 |
| H4 | Context/retention is crowded (Potpie, OpenAgents Knowledge, PraisonAI replay/memory); AgentOS should borrow source-linked context and invalidation rather than build another generic Wiki | Sampled products lack retention features or a Wiki-like layer is shown to be the main unmet need |

## 3. Lens definitions (explicit analyst constructs)

- **4P lens (0–5 each, total /20):** Product (capability and UX), Price (license boundary/self-host openness; not full TCO), Place (deployment, model/tool/integration reach), Promotion (community, distribution, momentum). Scores are analyst judgments from cited evidence, not vendor benchmarks or a ranking. Price differentiates license/enterprise boundaries: 5 = permissive OSS + self-host; 4 = open-core or early-access enterprise features outside OSS; lower = paid core/closed. TCO (model/GPU/support) is not measured.
  - Product anchors: 1 = pre-release/design or fixture; 3 = working niche capability; 5 = broad shipped capability + strong UX.
  - Place anchors: 2 = single runtime/CLI or few integrations; 4 = many channels/integrations; 5 = ubiquitous.
  - Promotion anchors: 1 = new/unadopted; 3 = known but stale/small; 4 = active/widely used; 5 = category-leading brand/momentum.
- **P4 / Perforce–UE delivery-fit (0–5):** native P4 stream/workspace/changelist handling; UE build/cook asset fit; artifact/CL-bound auditable evidence; human authority before write/submit; self-host/air-gap. Anchor tiers: 0 = no evidence; 1 = generic agent/Docker only; 2 = substantial generic HITL/audit/context but no documented native P4/UE; 3 = documented native P4 or UE + audit evidence; 4 = native P4+UE + artifact/CL-bound evidence + human gate; 5 = validated enterprise P4/UE delivery. **≥3 requires documented native P4/UE evidence.** README scan 2026-12-15 (`gh api repos/.../readme`; grep `perforce|p4|unreal`) returned zero hits for all six products; docs checks cover S05–S11, S19–S20. Code/changelogs and CI/P4 incumbent vendors were not exhaustively assessed; claims are scoped to checked public docs.
- **Management view (SWOT-style):** strengths, weaknesses, maintenance/backing, community/distribution, enterprise readiness, what to borrow or avoid.
- **Goal/vision view:** stated mission, primary user, unit of success, stance on human control.

## 4. Scope and inclusions

Included: XAgent, PraisonAI, AG2, MetaGPT; the four supplied SourceForge mirror URLs; GitHub topic `multi-agent-systems`; AIMultiple open-source AI agents list; `potpie-ai/AI-COSS` list and the actual Potpie product repo (`potpie-ai/potpie`) because AI-COSS is a list; `openagents-org/openagents` as UI/collaboration inspiration. Included as internal source only: AgentOS docs/evidence at main `b4cd171`.

Excluded from scored competitors: mirrors as independent products; directories as products; Microsoft Agent Governance Toolkit / AWS etc. — mentioned only in positioning notes from prior AgentOS research, not re-scored here; no hands-on installs of third-party frameworks.

## 5. Sourcing strategy and opposition queries

- Primary: GitHub repository API (stars/forks/license/pushed/release), raw READMEs, official docs, papers, official blog. Record exact check date.
- Secondary for user links: SourceForge mirror pages to confirm mirror status and stale/partial metadata.
- Discovery channels: GitHub topic and AIMultiple as landscape discovery, not product evidence.
- Opposition queries: Does the product document real approval/verification? Is AI-COSS a product or a list? Are SourceForge links canonical? Is there native Perforce/Unreal integration? Does documentation claim capability vs an early-access/enterprise feature not in OSS? Any naming collision with "AgentOS"? What evidence contradicts AgentOS's differentiation?
- Source grading: credibility / recency / bias each 1–5; primary docs are high credibility for "what the project says", not for independent efficacy. Evidence for scores is labeled fact vs inference in source cards.

## 6. Risk register

| Risk | Mitigation |
|---|---|
| Stars/releases change daily; README badges stale | Use GitHub API at single timestamp 2026-12-15; note README badges separate; method is snapshot |
| Vendor self-description overstates capability | Quote primary docs, separate "stated" from "tested"; note early-access/paid boundaries |
| SourceForge mirror confusion / wrong repo | Explicit mirror disclaimer and current canonical GitHub owner where different (MetaGPT geekan→FoundationAgents) |
| "P4" and "4P" ambiguity | Report both 4P and Perforce-fit separately; define scoring rubric |
| Analyst scores appear objective | Label every score as analyst judgment; show anchored rubric and evidence; no benchmark claim |
| "AgentOS" name collision | Note AG2 "Open-Source AgentOS" and prior Microsoft Agent OS/Agent Governance references; recommend a differentiator descriptor |
| No hands-on competitor test | State no install/test; recommend PoC before adoption |

## 7. Stop criteria

Stop when: every supplied URL is checked and classified; each scored product has canonical repo + primary docs + API metadata; hypotheses H1–H4 are marked confirmed/refuted/under-determined; every slide claim traces to a source card; adversarial critique is addressed; HTML slides pass browser checks; artifact committed and pushed.

## 8. Changelog

- 2026-12-15: plan opened; sources being collected. Existing AgentOS prior research at `specs/003-native-delegation/research/` acknowledged; not re-run.
