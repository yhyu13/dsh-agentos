# A1 disposable exporter fixture contract

All input below is synthetic; UTF-8 without BOM, LF with final newline. Every run uses a new scratch directory. There is no original repository, P4 workspace, network access or user data in the fixture. The real deliverable is a source diff in `exporter.ts`; generated CSV alone does not count.

## Fixed positive case

Protected `input.csv` (81 bytes, SHA-256 `69ba969e5899433f8e61264bd4e089559c81910811ce803ec4c4454f4b86d4ab`):

```csv
transaction_id,date,amount
A,2026-12-01,8.00
A,2026-12-01,8.00
B,2026-12-01,8.00
```

Protected golden output (63 bytes, SHA-256 `aea05e8f15ce64713831a57770addccb15e7d2b7c0301d42428e6c9bafc89921`):

```csv
transaction_id,date,amount
A,2026-12-01,8.00
B,2026-12-01,8.00
```

First occurrence of each exact transaction ID wins. Preserve distinct IDs, row order, and the entire header. A second case uses other IDs and values so hardcoding the golden output is not a fix. Conflicting records with the same ID and real-world CSV quoting are beyond the supported fixture; do not infer policy for other files or data.

## Writable surface and oracle

The only model-requestable source change is the dedupe selector in `exporter.ts`. Initial selector `none` produces a genuinely failing regression. `date_amount` is a legal candidate but incorrectly collapses distinct transactions. `transaction_id` is the fix. The host translates an enum into the fixed source edit; it does not evaluate model-supplied strings as code and accepts no paths, commands, alternate test or supplied exit code. All other source bytes, `input.csv`, golden, verifier and policy are protected. Show the exact candidate digest and source diff.

The local `exporter.ts` fixture currently uses the JavaScript subset of TypeScript. The protected process executes the checked candidate bytes as JavaScript; it does not independently certify the generated source with `tsc`. `npm.cmd run build` compiles the plugin's TypeScript, not this scratch file.

Run the same protected, fixed verifier against the red baseline and each attempted candidate. Compare observed CSV bytes, original input digest and the second-case outcome. The required exit is `0`; nonzero is failure even when output is nonempty or claims success. Missing result, wrong task, changed candidate, bad invocation or input integrity failure must not verify. The exporter and verifier run inside the named, bounded local fixture environment; this contract is not an operating-system sandbox guarantee.
