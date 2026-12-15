# S11 — AG2 Multi-Agent Network overview

- URL: https://docs.ag2.ai/docs/user-guide/network/overview/. Accessed 2026-12-15.
- Scores: Credibility 4/5, Recency 5/5, Bias 3/5.

> "The `ag2.network` module turns one or more `Agent` instances into a multi-agent network — a hub-and-spoke topology where a central registry coordinates channel-based, protocol-driven exchanges between named agents."

> "Multiple agents coordinating on the same task with enforceable turn order, expectations, and audit trails." / "Durable messaging with replayable channel transcripts (write-ahead log)." / "Governance: per-agent rules (access, rate, inbox, limits), per-adapter expectations, and a hub-side audit log."

> "The hub holds the authoritative state; clients are thin frontends..."

> "The default transport is LocalLink — same-process duplex queues. Swap it for WsLink to run each agent in its own process or on a separate host."

**Reading:** Closest thing in the sample to an auditable multi-agent "operating system" substrate: WAL, audit log, identity/passport/resume, per-agent governance rules, HumanClient. But it is infrastructure for building agent networks, not a turnkey evidence-based delivery acceptance product for P4/UE engineering.
