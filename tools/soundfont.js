// Packs recorded instruments for the airbud songs into js/soundfont.js.
//
//   node tools/soundfont.js        (tools/build.js runs it too)
//
// The recordings are the FluidR3 General MIDI soundfont, by Frank Wen, released under the Creative
// Commons Attribution 3.0 license, as rendered to MP3 by the midi-js-soundfonts project
// (https://github.com/gleitz/midi-js-soundfonts). Each instrument there is a few MB, every note from
// A0 to C8, so this keeps only the instruments the songs use (after SONG_TWEAKS in js/music.js), and
// only every third note across the range they play (music.js bends the nearest one to pitch).
// Downloads are kept in tools/.soundfont-cache/, so it only fetches an instrument once.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const https = require('https');

const ROOT = path.join(__dirname, '..');
const CACHE = path.join(__dirname, '.soundfont-cache');
const URL = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';
const GM = ['acoustic_grand_piano', 'bright_acoustic_piano', 'electric_grand_piano', 'honkytonk_piano', 'electric_piano_1', 'electric_piano_2', 'harpsichord', 'clavinet',
  'celesta', 'glockenspiel', 'music_box', 'vibraphone', 'marimba', 'xylophone', 'tubular_bells', 'dulcimer',
  'drawbar_organ', 'percussive_organ', 'rock_organ', 'church_organ', 'reed_organ', 'accordion', 'harmonica', 'tango_accordion',
  'acoustic_guitar_nylon', 'acoustic_guitar_steel', 'electric_guitar_jazz', 'electric_guitar_clean', 'electric_guitar_muted', 'overdriven_guitar', 'distortion_guitar', 'guitar_harmonics',
  'acoustic_bass', 'electric_bass_finger', 'electric_bass_pick', 'fretless_bass', 'slap_bass_1', 'slap_bass_2', 'synth_bass_1', 'synth_bass_2',
  'violin', 'viola', 'cello', 'contrabass', 'tremolo_strings', 'pizzicato_strings', 'orchestral_harp', 'timpani',
  'string_ensemble_1', 'string_ensemble_2', 'synth_strings_1', 'synth_strings_2', 'choir_aahs', 'voice_oohs', 'synth_choir', 'orchestra_hit',
  'trumpet', 'trombone', 'tuba', 'muted_trumpet', 'french_horn', 'brass_section', 'synth_brass_1', 'synth_brass_2',
  'soprano_sax', 'alto_sax', 'tenor_sax', 'baritone_sax', 'oboe', 'english_horn', 'bassoon', 'clarinet',
  'piccolo', 'flute', 'recorder', 'pan_flute', 'blown_bottle', 'shakuhachi', 'whistle', 'ocarina',
  'lead_1_square', 'lead_2_sawtooth', 'lead_3_calliope', 'lead_4_chiff', 'lead_5_charang', 'lead_6_voice', 'lead_7_fifths', 'lead_8_bass__lead',
  'pad_1_new_age', 'pad_2_warm', 'pad_3_polysynth', 'pad_4_choir', 'pad_5_bowed', 'pad_6_metallic', 'pad_7_halo', 'pad_8_sweep',
  'fx_1_rain', 'fx_2_soundtrack', 'fx_3_crystal', 'fx_4_atmosphere', 'fx_5_brightness', 'fx_6_goblins', 'fx_7_echoes', 'fx_8_scifi',
  'sitar', 'banjo', 'shamisen', 'koto', 'kalimba', 'bagpipe', 'fiddle', 'shanai',
  'tinkle_bell', 'agogo', 'steel_drums', 'woodblock', 'taiko_drum', 'melodic_tom', 'synth_drum', 'reverse_cymbal',
  'guitar_fret_noise', 'breath_noise', 'seashore', 'bird_tweet', 'telephone_ring', 'helicopter', 'applause', 'gunshot'];
const PITCH = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

// the songs, as the game reads them (tweaks and all): which instruments, and the notes each plays
function songNotes() {
  const ctx = { console, atob, Uint8Array, Math, Object, Array, Set, Map };
  vm.createContext(ctx);
  const code = (fs.readFileSync(path.join(ROOT, 'js', 'musicdata.js'), 'utf8') + '\n' +
    fs.readFileSync(path.join(ROOT, 'js', 'music.js'), 'utf8')).replace(/^(const|let) /gm, 'var ');   // (so they're visible from here)
  vm.runInContext(code, ctx);
  const used = {};                                   // prog -> [lowest, highest]
  for (const who of Object.keys(ctx.MUSIC_DATA)) {
    const s = ctx.songFor(who);
    if (!s) throw new Error(who + "'s song didn't load");
    for (const n of s.notes) {
      if (n.ch === 9) continue;                      // (drums: music.js makes those itself)
      const r = used[n.prog] || (used[n.prog] = [n.key, n.key]);
      r[0] = Math.min(r[0], n.key); r[1] = Math.max(r[1], n.key);
    }
  }
  return used;
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode !== 200) { res.resume(); reject(new Error(url + ': HTTP ' + res.statusCode)); return; }
      let body = ''; res.setEncoding('utf8');
      res.on('data', d => body += d); res.on('end', () => resolve(body));
    }).on('error', reject);
  });
}
async function instrument(name) {
  const file = path.join(CACHE, name + '-mp3.js');
  if (!fs.existsSync(file)) {
    fs.mkdirSync(CACHE, { recursive: true });
    console.log('  downloading ' + name);
    fs.writeFileSync(file, await fetchText(URL + name + '-mp3.js'));
  }
  const notes = {};                                  // MIDI key -> base64 MP3
  for (const m of fs.readFileSync(file, 'utf8').matchAll(/"([A-G]b?)(-?\d)":\s*"data:audio\/mp3;base64,([^"]+)"/g))
    notes[12 * (+m[2] + 1) + PITCH[m[1]]] = m[3];
  return notes;
}

async function packSoundfont() {
  const used = songNotes(), lines = [];
  let bytes = 0;
  for (const prog of Object.keys(used).map(Number).sort((a, b) => a - b)) {
    const name = GM[prog], all = await instrument(name), have = Object.keys(all).map(Number);
    const [lo, hi] = used[prog], keep = {};
    // every third note from just below the lowest to just above the highest, so no note is more than one away
    for (let k = lo - 1; k <= hi + 3; k += 3) {
      const near = have.reduce((a, b) => (Math.abs(b - k) < Math.abs(a - k) ? b : a), have[0]);
      keep[near] = all[near];
    }
    const size = Object.values(keep).reduce((a, b) => a + b.length, 0);
    bytes += size;
    lines.push('  ' + prog + ': { name: ' + JSON.stringify(name) + ', notes: {\n' +
      Object.entries(keep).map(([k, b]) => '    ' + k + ': ' + JSON.stringify(b) + ',').join('\n') + '\n  } },');
    console.log('  ' + name + ': notes ' + lo + '-' + hi + ', ' + Object.keys(keep).length + ' recordings, ' + Math.round(size / 1024) + ' KB');
  }
  const out = '// Made by tools/soundfont.js: don\'t edit by hand.\n' +
    '// Recorded instruments for the airbud songs (music.js): General MIDI program -> MIDI key -> MP3, as base64.\n' +
    '// From the FluidR3 General MIDI soundfont by Frank Wen, Creative Commons Attribution 3.0\n' +
    '// (https://creativecommons.org/licenses/by/3.0/), via https://github.com/gleitz/midi-js-soundfonts\n' +
    'const SOUNDFONT = {\n' + lines.join('\n') + '\n};\n';
  fs.writeFileSync(path.join(ROOT, 'js', 'soundfont.js'), out);
  return { instruments: lines.length, kb: Math.round(bytes / 1024) };
}

module.exports = packSoundfont;
if (require.main === module) packSoundfont().then(r => console.log('js/soundfont.js: ' + r.instruments + ' instruments, ' + r.kb + ' KB'), e => { console.error(e.message); process.exit(1); });
