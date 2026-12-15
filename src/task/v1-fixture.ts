import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HEADER = 'transaction_id,date,amount\n';
const A = 'A,2026-12-01,8.00\n';
const B = 'B,2026-12-01,8.00\n';
const K9 = 'K9,2027-01-09,71.20\n';
const M4 = 'M4,2027-01-09,71.20\n';
const Q2 = 'Q2,2027-01-03,0.25\n';
const CASES = [
  {
    input: HEADER + A + A + B,
    golden: HEADER + A + B,
    inputDigest: '69ba969e5899433f8e61264bd4e089559c81910811ce803ec4c4454f4b86d4ab',
    goldenDigest: 'aea05e8f15ce64713831a57770addccb15e7d2b7c0301d42428e6c9bafc89921',
  },
  {
    input: HEADER + K9 + M4 + Q2 + K9,
    golden: HEADER + K9 + M4 + Q2,
    inputDigest: '8b92944532b5aa25f9816c26f3b4130f18535edd26b3a917e0a424c8ba8bf5fc',
    goldenDigest: 'f8e92f132bb469853f889fb2564669d072fc84948084607141eb65e2b4d16803',
  },
] as const;

const PROTECTED_CASES = Object.freeze(CASES.map(({ inputDigest, goldenDigest }) =>
  Object.freeze({ inputDigest, goldenDigest })));
const CHECK_ID = 'v1-exporter-regression';
export const V1_FIXTURE_CONTRACT = 'v1-exporter-1';
const EXPORTER = 'exporter.ts';

const VERIFIER = `import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const { candidateDigest, cases } = JSON.parse(readFileSync(0, 'utf8'));
const source = readFileSync('exporter.ts');
if (sha256(source) !== candidateDigest || cases.some(c => sha256(c.input) !== c.inputDigest)) {
  throw new Error('Fixture integrity check failed');
}
const { exportCsv } = await import('data:text/javascript;base64,' + source.toString('base64'));
const outputs = cases.map(c => exportCsv(c.input));
process.stdout.write(JSON.stringify(outputs) + '\\n');
process.exitCode = outputs.every((out, i) => sha256(out) === cases[i].goldenDigest) ? 0 : 1;
`;
const VERIFIER_DIGEST = '886a4b856008f5f0d1dfbf30756687644dc24eafc3dc7928c9ddfbc3bcdfbc07';

export type V1FixtureStrategy = 'none' | 'date_amount' | 'transaction_id';

function exporterSource(strategy: V1FixtureStrategy): Buffer {
  return Buffer.from(`const strategy = '${strategy}';

export function exportCsv(csv) {
  const [header, ...rows] = csv.slice(0, -1).split('\\n');
  const seen = new Set();
  const output = [header];
  for (const row of rows) {
    const [id, date, amount] = row.split(',');
    if (strategy !== 'none') {
      const key = strategy === 'transaction_id' ? id : date + ',' + amount;
      if (seen.has(key)) continue;
      seen.add(key);
    }
    output.push(row);
  }
  return output.join('\\n') + '\\n';
}
`, 'utf8');
}

const sha256 = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');
const BASELINE = exporterSource('none');
const BASELINE_DIGEST = sha256(BASELINE);
const EXPECTED_OUTPUT = Buffer.from(JSON.stringify(CASES.map(({ golden }) => golden)) + '\n', 'utf8');

function runVerifier(cwd: string, candidateDigest: string, signal?: AbortSignal): Promise<{
  exitCode: number | null; stdout: Buffer; failed: boolean;
}> {
  return new Promise(resolve => {
    const child = spawn(process.execPath, ['--input-type=module', '--eval', VERIFIER], {
      cwd, env: {}, signal, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'],
    });
    let failed = false;
    let size = 0;
    const chunks: Buffer[] = [];
    const terminate = () => { failed = true; child.kill(); };
    const timeout = setTimeout(terminate, 5_000);
    child.on('error', () => { failed = true; });
    child.stdin.on('error', () => { failed = true; });
    child.stdout.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 16_384) terminate();
      else chunks.push(chunk);
    });
    child.once('close', (exitCode, exitSignal) => {
      clearTimeout(timeout);
      resolve({ exitCode, stdout: Buffer.concat(chunks), failed: failed || exitSignal !== null });
    });
    child.stdin.end(JSON.stringify({ candidateDigest, cases: CASES.map(({ golden: _golden, ...c }) => c) }));
  });
}

export interface V1FixtureEvidence {
  readonly taskId: string;
  readonly contractRevision: typeof V1_FIXTURE_CONTRACT;
  readonly checkId: typeof CHECK_ID;
  readonly attempt: number;
  readonly baselineDigest: string;
  readonly candidateDigest: string | null;
  readonly sourceDiff: string;
  readonly verifierDigest: string;
  readonly protectedCases: typeof PROTECTED_CASES;
  readonly exitCode: number | null;
  readonly output: string;
  readonly failure: 'candidate_integrity' | 'fixture_integrity' | 'process_failed' |
    'output_mismatch' | 'unchanged_candidate' | 'aborted' | null;
}

export interface V1Fixture {
  setStrategy(strategy: V1FixtureStrategy): void;
  runCheck(signal?: AbortSignal): Promise<V1FixtureEvidence>;
  isVerified(evidence?: V1FixtureEvidence): boolean;
  dispose(): void;
}

// The caller owns identity, admission and stop. This handle is not an OS sandbox.
export function createV1Fixture(taskId: string): V1Fixture {
  if (typeof taskId !== 'string' || taskId.trim().length === 0) {
    throw new TypeError('A bound task ID is required');
  }
  const workspace = fs.mkdtempSync(join(tmpdir(), 'dsh-v1-fixture-'));
  const candidatePath = join(workspace, EXPORTER);
  try {
    fs.writeFileSync(candidatePath, BASELINE, { flag: 'wx' });
  } catch (error) {
    fs.rmSync(workspace, { recursive: true, force: true });
    throw error;
  }

  let expected = BASELINE;
  let latest: V1FixtureEvidence | undefined;
  let attempt = 0;
  let candidateGeneration = 0;
  let disposed = false;
  const failedSubjects = new Set<string>();

  function requireOpen(): void {
    if (disposed) throw new Error('V1 fixture is disposed');
  }

  function readCandidate(): Buffer | null {
    try {
      return fs.readFileSync(candidatePath);
    } catch {
      return null;
    }
  }

  return Object.freeze({
    setStrategy(strategy: V1FixtureStrategy): void {
      requireOpen();
      if (strategy !== 'none' && strategy !== 'date_amount' && strategy !== 'transaction_id') {
        throw new TypeError('Invalid V1 fixture strategy');
      }
      latest = undefined;
      candidateGeneration++;
      if (!readCandidate()?.equals(expected)) throw new Error('V1 candidate integrity check failed');
      const next = exporterSource(strategy);
      if (!expected.equals(next)) fs.writeFileSync(candidatePath, next);
      expected = next;
    },

    async runCheck(signal?: AbortSignal): Promise<V1FixtureEvidence> {
      requireOpen();
      latest = undefined;
      const runAttempt = ++attempt;
      const generation = candidateGeneration;
      const source = readCandidate();
      const candidateDigest = source ? sha256(source) : null;
      const verifierDigest = sha256(VERIFIER);
      let sourceDiff = '';
      let exitCode: number | null = null;
      let output = '';
      let failure: V1FixtureEvidence['failure'] = null;

      if (signal?.aborted) {
        failure = 'aborted';
      } else if (!source?.equals(expected) || candidateDigest === null) {
        failure = 'candidate_integrity';
      } else if (verifierDigest !== VERIFIER_DIGEST ||
        CASES.some(c => sha256(c.input) !== c.inputDigest || sha256(c.golden) !== c.goldenDigest)) {
        failure = 'fixture_integrity';
      } else {
        if (!source.equals(BASELINE)) {
          const [selector, ...context] = source.toString('utf8').split('\n', 4);
          sourceDiff = [
            `--- a/${EXPORTER}`, `+++ b/${EXPORTER}`, '@@ -1,4 +1,4 @@',
            '-' + BASELINE.toString('utf8').split('\n', 1)[0], '+' + selector,
            ...context.map(line => ' ' + line), '',
          ].join('\n');
        }

        const result = await runVerifier(workspace, candidateDigest, signal);
        exitCode = result.exitCode;
        output = result.stdout.toString('utf8');
        if (signal?.aborted) failure = 'aborted';
        else if (disposed || generation !== candidateGeneration || !readCandidate()?.equals(source)) failure = 'candidate_integrity';
        else if (result.failed || exitCode !== 0) failure = 'process_failed';
        else if (!result.stdout.equals(EXPECTED_OUTPUT)) failure = 'output_mismatch';
        else if (!sourceDiff) failure = 'unchanged_candidate';
      }

      const evidence = Object.freeze({
        taskId, contractRevision: V1_FIXTURE_CONTRACT, checkId: CHECK_ID, attempt: runAttempt, baselineDigest: BASELINE_DIGEST,
        candidateDigest, sourceDiff, verifierDigest, protectedCases: PROTECTED_CASES, exitCode, output, failure,
      });
      if (failure !== null && failure !== 'aborted' && candidateDigest !== null) failedSubjects.add(candidateDigest);
      if (!disposed && runAttempt === attempt) latest = evidence;
      return evidence;
    },

    isVerified(evidence?: V1FixtureEvidence): boolean {
      if (disposed || !evidence || evidence !== latest || evidence.failure !== null ||
        evidence.candidateDigest === null || failedSubjects.has(evidence.candidateDigest)) return false;
      const source = readCandidate();
      if (!source || sha256(source) !== evidence.candidateDigest) {
        latest = undefined;
        return false;
      }
      return true;
    },

    dispose(): void {
      if (disposed) return;
      latest = undefined;
      fs.rmSync(workspace, { recursive: true, force: true });
      disposed = true;
    },
  });
}
