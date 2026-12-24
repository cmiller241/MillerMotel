// Runs the game in Node with a fake canvas, then runs one test against it.
//
// The game is loaded the way the browser loads it: every <script> in index.html, in
// order, each as its own script sharing one global scope. (So if a file uses something
// at load time that only a later file defines, the tests catch it, just like the browser
// would.) A test can call any game function or read any game variable directly.
//
// A test file defines function test(), which returns a list of lines describing what
// happened. The runner (run.js) compares those lines with the saved copy in expected/.
//
//   node tests/harness.js tests/cases/door.js     prints that test's lines
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

// the game's scripts, in the order index.html loads them: [{ file, code }]
function gameScripts() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const out = [];
  for (const m of html.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g)) {
    out.push(m[1] ? { file: m[1], code: fs.readFileSync(path.join(ROOT, m[1]), 'utf8') } : { file: 'index.html', code: m[2] });
  }
  return out;
}

// Puts the family back where the game used to start them (spread around the house),
// for the tests written before everyone started stacked in front of the motel.
const CLASSIC_START = `function classicStart() {
  for (const c of characters) { c.carrying = c.carriedBy = null; }
  Object.assign(characters[0], { room: 'street', x: 1880, y: 338 });
  Object.assign(characters[1], { room: 'foyer', x: 640, y: 352 });
  Object.assign(characters[2], { room: 'upstairs', p3: { x: -280, z: 300 } });
  Object.assign(characters[3], { room: 'back', x: 980, y: 352 });
  Object.assign(characters[4], { room: 'side', x: 1100, y: 362 });
  camX = 1640;
  GUARD.offDuty = true;     // these tests were written before the guard chased anyone
}`;

function runCase(file) {
  // stub canvas: every ctx method/property is a harmless no-op. Each canvas gets its own
  // ctx, as in the browser (the room cache wraps its layers' save(), which must not leak
  // into every other canvas).
  const grad = { addColorStop() {} };
  const noop = () => grad;
  const newCtx = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
  const listeners = {};
  const makeCanvas = () => {
    let ctx = null;
    return {
      getContext: (t) => (t === 'webgl' ? null : (ctx ??= newCtx())), style: {}, addEventListener: (n, f) => (listeners[n] = f),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 600 }),
    };
  };
  const canvas = makeCanvas();
  const context = vm.createContext({
    document: { getElementById: () => canvas, createElement: () => makeCanvas() },
    window: { addEventListener() {}, NO_INTRO: true },   // (no opening scene: main.js)
    performance: { now: () => 0 },
    requestAnimationFrame: () => {},
    setTimeout, clearTimeout, console, atob,
    listeners,
  });
  for (const s of gameScripts()) vm.runInContext(s.code, context, { filename: s.file });
  vm.runInContext(CLASSIC_START, context);
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
  return vm.runInContext('test()', context);
}

module.exports = { ROOT, gameScripts, runCase };

if (require.main === module) {
  console.log(runCase(path.resolve(process.argv[2])).join('\n'));
  process.exit(0);    // don't wait for the game's timers
}
