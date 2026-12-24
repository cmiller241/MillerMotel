// Takes a screenshot of the game in a hidden (headless) Edge or Chrome window.
//
//   node tests/tools/screenshot.js out.png
//   node tests/tools/screenshot.js out.png --js "activeIdx = 4;" --wait 2500
//
// --js   code to run inside the game right after it starts (it can use any game variable)
// --wait how long the game runs before the picture is taken, in game milliseconds
// --intro play the opening scene (intro.js); it's skipped otherwise
//
// The page is built in a temporary folder with every game script pasted in, so it
// doesn't matter where the game's files live.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { gameScripts } = require('../harness');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const out = path.resolve(args[0] || 'screenshot.png');
const js = opt('--js', ''), wait = opt('--wait', '2500');

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
];
const browser = BROWSERS.find(p => fs.existsSync(p));
if (!browser) { console.error('No Edge or Chrome found.'); process.exit(1); }

const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const head = html.slice(0, html.indexOf('<script'));
const tail = html.slice(html.lastIndexOf('</script>') + '</script>'.length);
// each game file in its own <script>, as the real page loads them, then the extra code
const scripts = gameScripts().map(g => '<script>\n' + g.code.replace(/<\/script>/gi, '<\\/script>') + '\n</script>').join('\n');
// no opening scene unless asked for (--intro)
const page = head + (args.includes('--intro') ? '' : '<script>window.NO_INTRO = true;</script>\n') + scripts + '\n<script>\n' + js + '\n</script>' + tail;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mansion-shot-'));
const file = path.join(dir, 'page.html');
const profile = path.join(dir, 'profile');   // its own profile, so an open browser window can't take over
fs.writeFileSync(file, page);

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
if (fs.existsSync(out)) fs.unlinkSync(out);
for (let i = 0; i < 3 && !fs.existsSync(out); i++) {     // headless browsers sometimes skip the picture: try again
  spawnSync(browser, ['--headless', '--user-data-dir=' + profile + i, '--use-angle=swiftshader', '--window-size=960,600', '--hide-scrollbars',
    '--virtual-time-budget=' + wait, '--screenshot=' + out, 'file:///' + file.replace(/\\/g, '/')], { stdio: 'ignore' });
  // the browser's launcher can return before the page has finished: wait for the picture
  for (let t = 0; t < 40 && !fs.existsSync(out); t++) sleep(500);
}
sleep(300);                                                 // let it finish writing
try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* the browser may still hold a file for a moment */ }
if (!fs.existsSync(out)) { console.error('The browser did not save a screenshot.'); process.exit(1); }
console.log(out);
