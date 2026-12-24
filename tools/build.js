// Builds the playable copy of the game: dist/index.html and dist/bundle.js.
//
//   node tools/build.js
//
// The game is plain JavaScript, no framework: index.html loads the scripts in js/, in order, as
// plain scripts sharing one global scope. That's the working copy, and what the tests run. This
// joins those same scripts, in the same order, into one file, dist/bundle.js, and writes a
// dist/index.html that loads only that. So dist/ is a snapshot: editing js/ doesn't change it until
// the next build.
//
// (Joining them is safe because no two scripts declare a top-level function with the same name: in
// one file, the later one would win everywhere. The build checks for that, and that the bundle parses.)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
require('./music')();                                                 // js/musicdata.js, fresh from music/
try {                                                                 // js/soundfont.js: the instruments those songs need
  require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'soundfont.js')], { stdio: 'inherit' });
} catch (e) {
  if (!fs.existsSync(path.join(ROOT, 'js', 'soundfont.js'))) throw e;
  console.warn('(couldn\'t update js/soundfont.js, offline? building with the one there is)');
}
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const tags = [...html.matchAll(/[ \t]*<script\s+src="([^"]+)"\s*><\/script>[ \t]*\r?\n?/g)];
if (!tags.length) throw new Error('no <script src> tags in index.html');
if (/<script>/.test(html)) throw new Error('index.html has an inline <script>: the build only knows about <script src>');

const seen = new Map();
const parts = [];
for (const [, src] of tags) {
  const code = fs.readFileSync(path.join(ROOT, src), 'utf8');
  for (const m of code.matchAll(/^(?:async\s+)?function\s+([A-Za-z0-9_$]+)/gm)) {
    if (seen.has(m[1])) throw new Error(`function ${m[1]} is declared in both ${seen.get(m[1])} and ${src}`);
    seen.set(m[1], src);
  }
  parts.push(`// ===== ${src} =====\n${code.replace(/\s*$/, '')}\n`);
}
const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
const bundle = `// Miller Motel, built ${stamp} from ${tags.length} files by tools/build.js. Don't edit: edit js/, then build again.\n\n` + parts.join('\n');
new vm.Script(bundle, { filename: 'dist/bundle.js' });                 // (throws if it doesn't parse)

// the page: the same, with all the script tags swapped for the one bundle
let page = html.replace(tags[0][0], '<script src="bundle.js"></script>\n');
for (const t of tags.slice(1)) page = page.replace(t[0], '');
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'bundle.js'), bundle);
fs.writeFileSync(path.join(DIST, 'index.html'), page);
console.log(`dist/bundle.js: ${tags.length} files, ${(bundle.length / 1024).toFixed(0)} KB\ndist/index.html`);
