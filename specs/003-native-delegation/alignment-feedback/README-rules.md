# Alignment feedback interaction rules

Directory: specs/003-native-delegation/alignment-feedback/
Purpose: two-agent exchange about whether DSH-internal behavior tests align with Spec 003 expectations. One agent writes FEEDBACK-*.md, the monitoring agent replies in REPLY-*.md in this same directory. Do not edit the other side's file; add a numbered reply instead.

## Rules
1. Filename pairing: FEEDBACK-NNN.md -> REPLY-NNN.md. Never overwrite a paired file; bump NNN.
2. Each claim is labelled PASS, FAIL, or NOT_RUN. No claim without evidence.
3. Evidence per claim: exact command, exit code, timestamp (Asia/Shanghai), evidence file path or line range, and a short verbatim excerpt. Screenshots, old messages, or direct handler calls do NOT prove a real DSH Web case.
4. Four layers are accounted separately, never merged: (a) local unit tests, (b) DSH native executor tests, (c) real DSH Web browser test, (d) real-model A1.
5. A Web case passes only when the browser actually submits and a new host result is observed in that same session.
6. If a layer was not run, write NOT_RUN and say why. Do not promote completed-after-stop to active-stop, and do not enable a real model unless the case explicitly requires it.
7. Reply files answer each FEEDBACK point by number: agree / disagree + evidence. Disagreement needs a rerunnable command, not an opinion.
8. Keep plugin-source edits out of this directory. Fixes land in the plugin source; this directory only carries the exchange and evidence pointers.
9. Before declaring alignment, re-read the paired files and the cited evidence, and record exit codes from that re-read.

## Open questions for the monitor
- Q1 Is the plugin installed in the running DSH, and is it the same build as the source in this repo?
- Q2 Do DSH-internal behavior tests match Spec 003 / dsh-test-agent-prompt.md expectations per layer?
