// Runs the game's tests and compares what each one reports with its saved copy.
//
//   node tests/run.js              run every test
//   node tests/run.js door stack   run just these
//   node tests/run.js --update     save the current results as the expected ones
//                                  (only after checking the changes are what you meant!)
//
// Each test runs in its own Node process, so one test can't disturb another.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const CASES = path.join(__dirname, 'cases'), EXPECTED = path.join(__dirname, 'expected');
const args = process.argv.slice(2);
const update = args.includes('--update');
const only = args.filter(a => !a.startsWith('--'));
const names = fs.readdirSync(CASES).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3))
  .filter(n => !only.length || only.includes(n));
if (!names.length) { console.error('No tests match: ' + only.join(' ')); process.exit(1); }

let failed = 0;
for (const name of names) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(__dirname, 'harness.js'), path.join(CASES, name + '.js')], { encoding: 'utf8' });
  const secs = ((Date.now() - t0) / 1000).toFixed(1) + 's';
  const got = r.stdout;
  const expFile = path.join(EXPECTED, name + '.txt');
  if (r.status !== 0) {
    failed++;
    console.log(`FAIL  ${name}  (crashed, ${secs})\n${(r.stderr || '').split('\n').slice(0, 8).join('\n')}`);
    continue;
  }
  if (update) {
    fs.mkdirSync(EXPECTED, { recursive: true });
    fs.writeFileSync(expFile, got);
    console.log(`saved ${name}  (${secs})`);
    continue;
  }
  if (!fs.existsSync(expFile)) { failed++; console.log(`FAIL  ${name}  (no expected/${name}.txt yet: run with --update)`); continue; }
  const want = fs.readFileSync(expFile, 'utf8');
  if (got === want) { console.log(`pass  ${name}  (${secs})`); continue; }
  failed++;
  const g = got.split('\n'), w = want.split('\n');
  let i = 0;
  while (i < g.length && g[i] === w[i]) i++;
  console.log(`FAIL  ${name}  (${secs}): first difference at line ${i + 1}\n  expected: ${w[i] ?? '(nothing)'}\n  got:      ${g[i] ?? '(nothing)'}`);
}
if (!update) console.log(failed ? `\n${failed} of ${names.length} failed` : `\nAll ${names.length} passed`);
process.exit(failed ? 1 : 0);
