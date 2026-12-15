# Session 3 council and verification record

2026-12-15. Scope: PR #2 `feat/spec-003-v1` (workbench, offline V1 seams and fixes) and PR #3 `docs/v1-delegation-outcomes` (V1 outcome/research/agentic-lifestyle docs). This is an engineering/documentation review of an offline checkpoint, not a live V1 A1 certification, provider-spend authorization, or independent human pilot.

## Council rounds

Free-model capacity was limited during the session; the model labels below are the reviewers actually reached. Earlier paid-model attempts failed before producing a verdict and are not counted.

| Round | Reviewer model | Snapshot reviewed | Verdict / score | Main findings |
| --- | --- | --- | --- | --- |
| R1 | Meta: Muse Ember 1.1 (free) | PR #2/#3 pre-fix (`329b3d1`/`2279b19`) | CHANGES 6/10 | D-003 falsely marked answered; `admit` claimed as final-send/counting; stale task counts; outdated BUILD_GUIDE/manual; checker hardcoded/overwrote screenshot; Workbench vs DSH conversation conflict |
| R1 | Upstage: Solar Mini 4.5 (free) | PR #2 `71110ff`, PR #3 `2279b19` | CHANGES 7/10 | PR #3 claimed post-PR#2 55 tests/checks without containing PR #2; docs base mismatch |
| R1 | NVIDIA: Nemotron 3 Ultra (free) | PR #2 pre-final fixes | CHANGES | Live model/final-send gaps; wildcard CORS in legacy `HtmlWorkbenchService`; low-priority input tests |
| R1/latest | NVIDIA: Nemotron 3.5 Lightning (free) | PR #2 `71110ff` + docs fixes | APPROVE 10/10 | Confirmed D-003 PROPOSED, no wildcard CORS, truthful counts, no merge blocker |
| R2 | Upstage: Solar Mini 4.5 (free) | PR #2 `1396bf7`, PR #3 `1ba66de` | APPROVE 9/10 | Verified R1 blocker fixed: tests 55, checker scripts present, D-003/guard/CORS/hardcoded commands all corrected; declared live gaps are not completion claims |
| R2 | NVIDIA: Nemotron 3 Ultra (free) | PR #2 `1396bf7`, PR #3 `1ba66de` | APPROVE 9/10 | Verified security/count/status/doc fixes; only declared live-A1 gaps remain |
| R2 | Meta: Muse Ember 1.1 (free) | PR #2 `1396bf7`, PR #3 `1ba66de` | CHANGES 8/10 | Residual: PR #2 lacked copied BUILD_GUIDE/USER_MANUAL fixes; no literal 5/8 line; legacy HtmlWorkbenchService APIs always on. **All three fixed in `c3725cc` and merged to docs branch `ac2b9f5`** |
| R2 final | DeepSeek V4.1 Flash (inherited-model reviewer) | PR #2 `c3725cc`, PR #3 `ac2b9f5` | **APPROVE 9/10** | Verified build + 55/55 tests, 5/8 ledger with A1 0/5 NOT_RUN, D-003 PROPOSED/D-001 PARTIAL, same-origin/path confinement/default-off legacy APIs, dynamic workbench checker with temp screenshot, route-only `admit` guard, accurate manuals; no remaining blockers |
| R2 follow-up | Meta: Muse Ember 1.1 (free) | PR #2 `c3725cc` | Request blocked by free-model quota; not counted | Its three residual findings were fixed and independently verified by the inherited-model R2 approval and tests |

## Consolidated blockers and disposition

| ID | Finding | Disposition |
| --- | --- | --- |
| C1 | D-003 proposal displayed as owner spend authorization | Reworded as `PROPOSED — awaiting explicit owner confirmation`; D-001 is `PARTIAL`; evidence correction recorded |
| C2 | `admit` described as final-send/physical-call counter | Reworded as route-only pre-request guard; misleading `createCountingAdmit` removed; regression test asserts two admits per request |
| C3 | Task/evidence counts stale | `tasks.md` now states 5/8, T05 In progress, T06/T07 Blocked, A1 0/5 NOT_RUN; evidence records 55/55 |
| C4 | Build/user manuals referenced missing scripts or a hardcoded install path | Updated to shipped `check:dsh-native/packed/web/workbench` commands and retained-run workflow |
| C5 | Workbench checker hardcoded A1/decision counts and rewrote tracked screenshot | Derives values from workbench API; default screenshot is a temp path; optional env override |
| C6 | Workbench called the sole communication surface, conflicting with DSH conversation | AGENTS/manager protocol now distinguish engineering snapshot vs product human conversation; Workbench is not an A1 dependency |
| C7 | Legacy local HTTP APIs had wildcard CORS and unsafe file operations | Same-origin checks, JSON/content-type/size limits, confined paths, legacy file APIs default-off (opt-in env/option); tests added |
| C8 | PR #3 claimed 55 tests while based on old main | Docs branch merged PR #2 checkpoint and now contains the 55-test tree; PR #2 merged first in the delivery order |

## Final verification at PR heads

- PR #2 `c3725cc`: build exit 0; `npm test` 55 pass / 0 fail; `check:workbench` pass (6 tabs, 8 task rows, A1 0/5, 3 decisions); earlier `check:dsh-native`, `check:dsh-packed`, `check:dsh-web` pass with pinned host `0.2.2-rc.5` and providers disabled.
- Final main `2ba29ea`: PR #2 merged as `c5d58db`, PR #3 merged as `2ba29ea`; build exit 0; `npm test` 55 pass / 0 fail; `check:dsh-native`, `check:dsh-packed`, `check:dsh-web` (fresh profile `agentos-v1-install-HQjqJQ`, providersEnabled []) and `check:workbench` pass; documentation links/format/arithmetic checks pass; local and remote main synchronized and clean.
- Open declared gaps, not hidden as passes: no supported final-send boundary (H03), H04 unmounted, no mounted provider guard, no real-model call, no provider key/spend authorization, active model-turn stop unverified. V1 A1 remains 0/5; T06/T07 remain Blocked.
