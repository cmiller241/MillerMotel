// Packs the airbud songs in music/ into js/musicdata.js, so the game can play them.
//
//   node tools/music.js        (tools/build.js runs it too)
//
// The game is opened straight from disk (file://), where a page can't fetch() other files, so the
// MIDI files go into a script instead, as base64 strings: MUSIC_DATA[name] for each of the family.
// Run this again after changing a file in music/ (or which one somebody listens to).

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'music');
// whose song is which: a piece of the file's name (so a "(2)" or a double ".mid" doesn't matter)
const SONGS = { Dad: 'Mr_Blue_Sky', Mom: 'NoSuchThing', Anthony: 'The Weeknd', Ava: 'lana_del_rey', Adriana: 'Animal' };

function packMusic() {
  const files = fs.readdirSync(DIR).filter(f => /\.mid$/i.test(f));
  const lines = [];
  for (const [who, part] of Object.entries(SONGS)) {
    const found = files.filter(f => f.includes(part));
    if (found.length !== 1) throw new Error(who + ': expected one file in music/ with "' + part + '" in its name, found ' + found.length);
    const b64 = fs.readFileSync(path.join(DIR, found[0])).toString('base64');
    lines.push('  ' + who + ': ' + JSON.stringify(b64) + ',   // ' + found[0]);
  }
  const out = '// Made by tools/music.js from the files in music/: don\'t edit by hand.\n' +
    '// Each of the family\'s airbud song, a MIDI file as base64 (music.js plays it).\n' +
    'const MUSIC_DATA = {\n' + lines.join('\n') + '\n};\n';
  fs.writeFileSync(path.join(ROOT, 'js', 'musicdata.js'), out);
  return Object.keys(SONGS).length;
}

module.exports = packMusic;
if (require.main === module) console.log('js/musicdata.js: ' + packMusic() + ' songs');
