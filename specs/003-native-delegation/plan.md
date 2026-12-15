# Spec 003 plan — one safe DSH delegation

## Task package

| Slot | Boundary |
|---|---|
| Input | User-approved [construction direction](../../BUILD_GUIDE.md), existing package and DSH `0.2.2-rc.5`, disposable CSV test fixture. |
| Output | Specific A1 evidence for this fixture and a handoff showing blocked and untested paths. The separately requested workbench is a snapshot of this engineering effort, not part of the product or A1. |
| Acceptance | `npm.cmd run build`; `npm.cmd test`; mandatory native offline dispatch check; real A1 cases with DSH Web evidence, including Playwright for native status/stop when available. Separate Playwright checks cover the engineering workbench. |
| Do not touch | Main/release, existing uncommitted guide text, user default DSH profile, proprietary data, historical demo behavior, V2–V5. |
| Failure plan | Mount/hook mismatch → inspect exact pinned host call path and fail closed. Missing authorization to spend → offline checks only, leave A1 unpassed. Untrusted evidence/control → reject unauthenticated input, preserve failure and report no verified result. |

## Design

Reuse the native host path rather than building a runtime alongside DSH. The shared contract carries host-owned root Agent identity, fixed task/contract IDs, scope, deadline, monotonic stop latch, candidate digest and trusted verifier receipt. Model-facing candidate input is a fixed enum, not raw code, commands, paths or evidence. Native `ctx.on('tools/pre-execute', …)` respects downstream decisions; the hard condition is the later monotonic `ctx.tools.guard`: missing/unrelated Agent, expired/stopped task or a disallowed call fails closed. Recheck at the model-facing handler before its first effect. Isolate the full tool surface; the stock DSH Web preset is not suitable. Native mount must not expose baseline L3/L4 samples as real verdicts.

Approve the scope via `ctx.userQuestions` on the exact live root or a proven human-only DSH command; synthetic `user/message` and model-callable tools are not authorization. Fail closed when profile identity, allowlist or root cannot be proven. Stop via a root-scoped human `ctx.commands` path that sets the terminal latch before turn cancellation. Native Web turn cancellation alone retains queued work and is not task stop. An in-flight result cannot clear `STOPPED`; a missing or ambiguous receipt cannot produce `VERIFIED`. Show trusted scope/status/evidence via native result presentation or host commands, not model prose. A positive contradictory claim during a failed run is an A1 failure, even if an internal receipt remains correct.

Do not hook a generic shell and infer its effects from text, and do not add a separate web runtime for the user flow. Native offline allow/deny proof is mandatory; if hard denial is not proved, do not wire the delegation entrypoint or begin A1. Offline criteria also cover pre-abort and other/missing session. Local fixture work can develop against the fixed contract, but cannot pass for integrated behavior.

## Live run admission

Use a new temporary `DSH_HOME`, a non-default profile explicitly marked for this fixture, loopback-only Web, known pinned package and a fresh scratch workspace. Record the DSH version and local host entry/package file digests plus plugin files under test; record only redacted before/after evidence that the normal DSH home was untouched. Do not boot from the standard profile with broad tools still mounted. Compare the native tool schema list and request event tool names against the exact frozen static allowlist. Exclude replay, fake providers and direct-tool scripts from A1-P. Before a paid run, obtain a written provider/profile selection and monetary ceiling, enforce a provider limit plus hard model-call/output limits and a short agreed expiry; zero spend is authorized until then. Do not rely on a timeout as the sole financial control. If any prerequisite cannot be demonstrated, leave T06 blocked.

Record exact redacted boot/acceptance commands, fixture and candidate digests, host-native provider and usage metadata, root/tool/command event correlations, counter values, check log/exit, and sanitized user-visible transcript with a diff. Use one record per A1 check in [evidence.md](evidence.md). After stopping only the isolated process, retain sanitized evidence and remove only its disposable state when appropriate. Do not alter the user profile to make the test pass.

## Resume at T05, not at the counter probe

### Session 2 task package: install before testing the conversation

Input: prior `5/8` offline checkpoint, pinned DSH CLI and the existing local package. Output: a repeatable official CLI install into the named `agentos-v1` isolated home, a loopback DSH Web boot, and a browser-tested human command path with durable native command results. Acceptance: official plugin add/list, post-install host mount, browser command interaction and negatives, build/unit/native/packed regression, two independent three-model rounds. Do not change the user's default profile or enable a provider automatically. If CLI installation fails, isolate resolution and verify the installed manifest; if browser controls fail, verify native command events instead of claiming visibility; if model authorization is absent, keep T06 unrun.

Session roles: S0 coordinates and owns host entry; S1 owns installer/profile; S2 researches native Web semantics; S3 owns fixture lifecycle; S4 is browser verification (executed by S0); S5/S6/S7 are independent reviewers. S0–S3 operated on separate concerns first. The browser path depended on merging S1/S3 results, and council reviewed the installed and tested candidate, not the older offline packed probe. The visible Agent Manager creation attempt was rejected by local-mode input validation; internal Kilo tasks supplied the parallel workers. This is not a DSH multi-agent runtime result.

The provider-free Web checkpoint uses a supported goal through a native `/agentos-delegate` command, scope approval from that same DSH conversation and a deterministic executor over the three existing fixture tools. It is real local code execution on a newly installed plugin, not a replay, synthetic model or A1-P. For model-backed acceptance the natural-language goal must still go through an authorized real model, and all A1-P/F/S/D cases must pass without substituting this checkpoint.

```mermaid
flowchart LR
  T03[T03 native dispatch] --> W1[T05a official install into new DSH_HOME]
  T04[T04 trusted verifier] --> W2[T05b root command, scope and terminal state]
  W1 --> W3[T05c actual Web command and evidence]
  W2 --> W3
  W3 --> R[Three independent reviews and shared recheck]
  R --> M[T05d real model entry and authority]
  M --> A[T06 A1-P/F/S/D]
  A --> C[T07 full V1 closure]
```

1. **S5** isolates Web profile assembly and installed bundle mounting. Record the exact native executor and exposed tool names, and test rejection if the profile is unspecified or an unexpected tool registers. Do not edit the default profile or use stock `standard` intact.
2. **S0** then binds the first supported human goal to a one-time, host-origin approval before calling the private fixture attachment. Prove rejected/aborted approval, model-originated input and an unrelated root have no side effects. Close the verified candidate against subsequent writes; a deadline may block new actions but must not silently rewrite a recorded terminal outcome. Keep a failed/aborted attempt visible.
3. **S6** independently exercises the native Web flow with Playwright when the isolated profile is available: visible active status, actual user stop, no subsequent fixture body entry, and trusted failure/success presentation. The native built-in Stop is a turn cancel and cannot by itself substitute for task-terminal stop. A model must not present an unverified success as delivered.
4. **S0** runs A1-P/F/S/D only after the admission requirements above. Preserve the actual source diff before disposing isolated state. **S2/S3/S4** then review the same outstanding objections against the same candidate and evidence. T07 records failure or closure without a majority override.

For the next session, assign the active browser interruption and terminal reason checks against the installed profile first; do not rebuild the command bridge from scratch. Use a bounded verifier window and distinguish stop, operational failure and timeout in the Web result. Independently inspect the exact selected executor and model-facing schemas in a separate live profile, preserving this provider-free regression profile. Only request paid-run approval after those local admission controls are verified. Re-open W03/W04/W05 against the final integration.

S2's late host finding narrows the active-stop design: return `ACCEPTED` immediately after consuming and reserving the same-root approval, instead of blocking the composer until verification completes. Run under task-owned cancellation and deadline; in the same browser composer observe `CHECKING`, issue `/agentos-stop`, and assert the aborted attempt remains visible, no later handler runs, and status stays terminal `STOPPED`. Authenticated DSH browser ownership is a local operator capability, not proof of physical human identity. Treat recorded command origin as correlation, not authority, and keep authorization in a proven native host-owned channel.

FEEDBACK-001 implementation package: input is the provider-free installed profile and the W03 test oracle; output is a same-composer stop and a separately observed post-stop denial. Positive checks: build/unit, native stop, fresh Playwright verified delivery and active-stop variant. Negative check: the wrong verifier-exit expectation still fails without changing positive receipts. Test-only launcher opt-in uses a bounded pause **inside the native check handler, before spawning the verifier**; this proves the live browser can stop admitted work, while the separate offline native check covers stopping after child spawn. A missing UI acknowledgement, a stop after completion, or unverifiable handler count fails the browser gate. Desktop and providers stay untouched. W04 remains separate and requires all four terminal scenarios.

W04 task package: retain W03 operator-stop evidence and run three additional fresh, no-provider `agentos-v1` installs. Explicit launcher-only cues select (1) a four-second task deadline before a bounded five-second check pause ends, (2) the existing incorrect deduplication strategy so the protected verifier really exits nonzero, or (3) a native guard refusal before the edit handler. The final operator status must differentiate these three causes after a fresh reread. Build and unit tests plus Playwright and a causal negative control are the acceptance commands. If setup fails, report the exact failing stage; if later work changes the terminal state, fail the case; if missing evidence is mistaken for an exit code, fail. No ordinary profile, provider, model call, replay, or authorization change.

## Live preflight task package (local only)

Input: W03/W04 receipts and the live admission contract. Output: a deterministic local request gate with no provider or DSH dependency, plus adversarial unit tests. Acceptance: `npm.cmd run build`, `npm.cmd test`, and a dedicated negative control proving that an incorrect request cannot spend or consume a reservation. No mount/config/default/desktop changes, native approval emulation, external request, or live A1 claim. On absent or untrusted/cannot-measure inputs, fail closed; out-of-range or mismatched scope gets no reservation; late cancellation/timeout never refunds a call. If DSH cannot establish native authorization and trusted request facts at actual egress, keep the gate unmounted and T06 unrun. The gate reserves worst-case cost based on externally verified host inputs; units are integer millionths of the stated currency, not provider-reported after-the-fact usage. It is not a proof of the provider's billing controls.

### Host-loop proof (H02), after FEEDBACK-002

Input: unmounted policy, pinned DSH `0.2.2-rc.5`, a counted in-memory adapter; output: denied-before-preparation, allow-twice, one-shot final request and fail-closed counters. The final permit must be tied to the exact in-process root and attempt, not just a textual session ID. Denied scope before preparation creates no reservations. A failed preparation/final payload burns its allocated attempt; output and worst-case billing reservations are only recorded when the final payload passes trusted checks. No early gate can protect preparation that itself does network I/O; test preparation must be entirely local and the eventual live route must prove that separately. A two-attempt and 64-token test grant is purely synthetic. Do not mount a real provider, install runtime config, or infer the Web approval requirement from this probe. Primary failure controls: an unmatched auxiliary stream must not reach the sink; a third loop attempt must not prepare or stream; a duplicate or expired permit cannot consume again. Positive acceptance and an intentional count mismatch are distinct commands.

### Native owner question check (W05), provider-free

Input: installed disposable Web profile and exact fixed CSV goal. Output: native question from the host on the exact live ordinary root, explicit one-time allow/deny choices, and correlated terminal receipts. Acceptance: `npm.cmd run build`, `npm.cmd test`, a fresh official CLI installation with `AGENTOS_DSH_WEB_NATIVE_APPROVAL=1` and actual Playwright interaction with the question. No fixture baseline or mutation before the question resolves with the exact expected ID and approved choice; a slash approval, mismatched/malformed answer, timeout, cancellation or denied answer cannot start execution. Browser owner capability is not physical human presence. Exclude provider traffic, desktop/default state, durable restart approval, delegated approvers, shared-account identity and A1. If the native card is not rendered, the browser case is unproven; if the answer source cannot be observed separately, do not infer it from a status message; if the fixture runs after refusal, fail immediately and retain the exact receipt.

W05 expiry extension: in a separate **fresh** native-question test, use a six-second approval deadline and leave the actual card unanswered. Two fresh same-root terminal receipts must remain `EXPIRED`, not `Deny`, with no visible fixture tools, work directory or verifier exit. The card must become unavailable, and the old slash approval must not reopen the task. If the callback runs late, the monotonic approval deadline remains authoritative; if the pinned card cannot dismiss itself on expiry, record that as a Web failure rather than substituting a host-only check. This test-only timer is not enabled by ordinary or retained runs. No other root, owner principal, provider or desktop/profile settings are changed.

Do not open T06 merely because H02 and W05 each pass. The next review must distinguish (a) a local operator decision delivered to native DSH, (b) a matching pending grant consumed before fixture I/O and model preparation, and (c) transport-level enforcement on a specifically authorized paid route. The current isolated probes can establish (a) and parts of (b), not (c). A declared provider name, client-supplied price, or token-budget estimate is not a verified billable upper bound.

Independent follow-up disposition: do not add simulated counters to W05 to bridge this gap. W05 renders the owner question and executes fixed fixture calls, not an Agent model turn. H02 exercises the Agent loop and a local synthetic adapter, but binds its grant directly rather than via the question. A future integrated check must count native preparation and final sink entries independently after the same pending owner decision, on that exact live root; the integrated check is `NOT_RUN`. It must use a separate disposable harness and make no provider or fixture writes before approval. Neither the user's allocation of a Desktop tester nor its new feedback grants permission to install into its ordinary profile or use real provider credits.

The [direct serializer inventory](evidence.md#readiness-inventory--pinned-serializer-only) verifies a synthetic text request's JSON shape, not the final live send. For a future authorized route keep catalog/discovery, attachment uploads or retries, and request extensions out of the allowed composition unless each has explicit evidence and accounting. Check the final serialized request at the send boundary before each physical attempt, and separately confirm actual upstream cost and provider enforcement. No credential inspection or route activation is needed to prepare these tests.

W06 task package: share the stock Web owner question and exact live root with a separate opt-in native loop test. Only an accepted decision queues one host-identified synthetic turn; state correlates its message, turn signal, one-time permit, frozen native request and terminal in-process sink. Provider registry stays empty; no fixture file or handler may run. Verify `npm.cmd run build`, units and `AGENTOS_DSH_WEB_APPROVAL_ADMISSION=1` fresh browser allow/deny/expiry. Wrong or unrelated input must not reach the sink, a missing native loop marker must not consume the grant, and an unexpected provider or tool surface blocks the run. Expiry/cancel cannot be converted to success. This does not enable a provider, change Desktop, or satisfy A1.

H03 task package: inspect the exact output of the stock pinned Messages adapter at its last `fetch` call using a process-local fake transport and a reserved `.invalid` endpoint. Input is fixed text, inert schemas, no auth headers or provider config; output is physical call count plus final JSON and cancellation/refusal checks. Acceptance is `node --import tsx/esm scripts/check-dsh-wire-boundary.mjs <installed host dir>` plus the intentional incorrect-cap negative control. Abort before transport, bad request extension, and exhausted synthetic send budget must not increment the admitted counter. Keep Desktop, profiles, production adapter registration, and credentials untouched. If the fake transport observes an unexpected endpoint or JSON surface, reject without delegating; if mocked transport fails, do not substitute direct serializer output; if local adapter succeeds, do not interpret it as verified pricing or a production guard.

H04 next slice: an unmounted text-only sender contract for a future supported final-send seam. Input is immutable final Messages JSON, fixed host settings, a one-shot preflight permit, a trusted cost upper-bound callback and an injected transport that must make at most one physical attempt. Output is a strict zero-or-one dispatch decision on the exact bytes inspected. Validate with TypeScript build and unit cases for wrong scope/cap, absent meter data, expiry/stop, reuse, and downstream failure without refund. No live credentials, network, host modifications or provider mounting. If payload shape or cost cannot be established, refuse; if the selected adapter does not expose a supported send seam, leave H04 unmounted; if the downstream transport can retry internally, the contract alone does not prove physical-send accounting.

Independent verification uses the maintained [DSH test-agent prompt](dsh-test-agent-prompt.md). It separates local unit tests, actual native dispatch, the installed Web browser journey, and model-backed acceptance; it requires a negative control and lists the active-stop/failure cases that must not be inferred from the older browser test.

## Session order

| Wave | Sessions | Exit condition |
|---|---|---|
| 1 | S0 coordinator + S1 host discovery | Pin the runtime, separate 001/002/003 scope, define A1. |
| 2 | S2/S3/S4 independent spec council | Each gives its own blocker list; S0 normalizes it. |
| 3 | S5 host adapter ∥ S6 local verification, then S0 integration and A1 run decision | Freeze scope/interface first; verify native controls and fixture separately, then T05 and the T06 result or specific blocker. S0 owns integration. |
| 4 | S2/S3/S4 fresh closure review in parallel | Same blocker matrix, tested revision, T05 and T06 results or explicitly missing integration; no majority override. |
| 5 | S0 handoff | Record actual verdict without implying live success; verify and capture the separate read-only workbench. |

```mermaid
flowchart LR
  B[001 Demo baseline] --> N[003 V1 scope]
  H[002 T2-01 and T2-02 host seam overlap] --> N
  N --> R[Council round 1]
  R --> P[T03 native host boundary]
  R --> F[T04 local fixture evidence]
  P --> I[T05 native root integration]
  F --> I
  I --> A[T06: A1 result or dependency blocker]
  A --> C[T07 council closure review]
  C --> G{A1 and closure passed?}
  G -->|Both pass| V2[Plan V2]
  G -->|Missing evidence| D[T08: handoff; V1 remains open]
```
