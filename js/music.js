// Airbud music: everyone in the family has their airbuds in, playing their own song on repeat.
// What you hear is the song of whoever you're playing as: switch, and the music switches (each
// song carries on from where that person had got to). Turn their airbuds off (the Airbuds, in
// their pockets: items.js) and it's quiet. It also hushes while other music's playing nearby:
// the dance groove, the band, Anthony at the piano.
//
// The songs are MIDI files (music/, packed into musicdata.js by tools/music.js). parseMidi turns
// one into a list of notes, and a little Web Audio synth plays them, a fraction of a second ahead.

// ---------- reading a MIDI file ----------
// Returns { notes: [{ t, d, key, vel, ch, prog }], length }: times in seconds, in the order they start.
function parseMidi(bytes) {
  let p = 0;
  const u8 = () => bytes[p++], u16 = () => (bytes[p++] << 8) | bytes[p++];
  const u32 = () => ((bytes[p++] << 24) | (bytes[p++] << 16) | (bytes[p++] << 8) | bytes[p++]) >>> 0;
  const vlq = () => { let v = 0, b; do { b = bytes[p++]; v = (v << 7) | (b & 0x7f); } while (b & 0x80 && p < bytes.length); return v; };
  const str4 = () => String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);

  if (str4() !== 'MThd') throw new Error('not a MIDI file');
  p += 4; const hlen = u32(), hstart = p;
  u16(); const ntracks = u16(), division = u16();
  p = hstart + hlen;
  if (division & 0x8000) throw new Error('SMPTE timing is not supported');

  const events = [];                                // { tick, kind, ... } from every track
  let seq = 0;
  for (let tr = 0; tr < ntracks && p + 8 <= bytes.length; tr++) {
    const id = str4(); p += 4; const len = u32(), end = Math.min(p + len, bytes.length);
    if (id !== 'MTrk') { p = end; continue; }
    let tick = 0, status = 0;
    while (p < end) {
      tick += vlq();
      if (bytes[p] & 0x80) status = bytes[p++];     // (otherwise: running status, the last one again)
      else if (!status) break;
      const b = status;
      if (b === 0xff) {                             // meta event
        const type = u8(), mlen = vlq();
        if (type === 0x51 && mlen === 3) events.push({ tick, seq: seq++, kind: 'tempo', us: (bytes[p] << 16) | (bytes[p + 1] << 8) | bytes[p + 2] });
        p += mlen; status = 0;
        if (type === 0x2f) break;                   // end of track
      } else if (b === 0xf0 || b === 0xf7) { p += vlq(); status = 0; }   // sysex
      else {
        const type = b & 0xf0, ch = b & 0x0f;
        const d1 = u8(), d2 = (type === 0xc0 || type === 0xd0) ? 0 : u8();
        if (type === 0x90 && d2 > 0) events.push({ tick, seq: seq++, kind: 'on', ch, key: d1, vel: d2 });
        else if (type === 0x80 || type === 0x90) events.push({ tick, seq: seq++, kind: 'off', ch, key: d1 });
        else if (type === 0xc0) events.push({ tick, seq: seq++, kind: 'prog', ch, prog: d1 });
      }
    }
    p = end;
  }
  // in time order (offs before ons at the same tick, so a repeated note isn't cut short)
  const rank = { tempo: 0, prog: 1, off: 2, on: 3 };
  events.sort((a, b) => a.tick - b.tick || rank[a.kind] - rank[b.kind] || a.seq - b.seq);

  let usPerBeat = 500000, lastTick = 0, sec = 0;
  const prog = new Array(16).fill(0), open = new Map(), notes = [];
  for (const e of events) {
    sec += (e.tick - lastTick) * usPerBeat / 1e6 / division; lastTick = e.tick;
    if (e.kind === 'tempo') { usPerBeat = e.us || 500000; continue; }
    if (e.kind === 'prog') { prog[e.ch] = e.prog; continue; }
    const k = e.ch * 128 + e.key;
    if (e.kind === 'on') {
      const n = { t: sec, d: 0.3, key: e.key, vel: e.vel, ch: e.ch, prog: prog[e.ch] };
      notes.push(n);
      if (!open.has(k)) open.set(k, []);
      open.get(k).push(n);
    } else {
      const q = open.get(k);
      if (q && q.length) { const n = q.shift(); n.d = Math.max(0.03, sec - n.t); }
    }
  }
  // songs often start with a bar or two of nothing: skip it
  const first = notes.length ? notes[0].t : 0;
  let length = 0;
  for (const n of notes) { n.t -= first; n.d = Math.min(n.d, 8); length = Math.max(length, n.t + Math.min(n.d, 2)); }
  return { notes, length };
}

// ---------- the synth ----------
// A rough General MIDI: each instrument family gets a waveform, a filter and an envelope.
// [wave, filter cutoff (x the note's pitch, or 0 for none), attack, decay to sustain, sustain level, volume]
function midiVoice(prog) {
  if (prog < 8)  return ['triangle', 6, 0.005, 0.9, 0.25, 1.0];     // piano
  if (prog < 16) return ['sine', 0, 0.002, 0.5, 0.0, 0.9];          // bells, marimba
  if (prog < 24) return ['square', 4, 0.02, 0.2, 0.7, 0.45];        // organ
  if (prog < 32) return ['sawtooth', 5, 0.005, 0.6, 0.3, 0.55];     // guitar
  if (prog < 40) return ['triangle', 4, 0.008, 0.4, 0.6, 1.1];      // bass
  if (prog < 56) return ['sawtooth', 3, 0.08, 0.3, 0.8, 0.4];       // strings, choir
  if (prog < 64) return ['sawtooth', 4, 0.03, 0.2, 0.75, 0.45];     // brass
  if (prog < 80) return ['square', 3, 0.03, 0.2, 0.75, 0.4];        // reeds, flutes
  if (prog < 88) return ['square', 5, 0.01, 0.2, 0.7, 0.4];         // synth lead
  if (prog < 96) return ['sawtooth', 2, 0.25, 0.5, 0.8, 0.35];      // synth pad
  return ['triangle', 4, 0.01, 0.4, 0.4, 0.7];
}
const MUSIC_VOLUME = 0.35;           // in your ears, under everything else
let musicNoise = null;
function musicNoiseBuf(ac) {
  if (!musicNoise) {
    musicNoise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate);
    const d = musicNoise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return musicNoise;
}
// one drum hit (MIDI channel 10), into `out`
function midiDrum(ac, out, key, vel, t) {
  const g = ac.createGain(), v = vel / 127;
  g.connect(out);
  if (key === 35 || key === 36) {                                   // kick
    const o = ac.createOscillator();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
    g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g); o.start(t); o.stop(t + 0.3);
    return;
  }
  if ([41, 43, 45, 47, 48, 50].includes(key)) {                     // toms
    const o = ac.createOscillator(), f0 = 90 + (key - 41) * 14;
    o.frequency.setValueAtTime(f0 * 1.5, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.1);
    g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); o.start(t); o.stop(t + 0.32);
    return;
  }
  const hat = [42, 44, 46, 51, 53, 59].includes(key), cymbal = [49, 52, 55, 57].includes(key);
  const len = key === 46 ? 0.25 : hat ? 0.05 : cymbal ? 0.9 : 0.15;
  const n = ac.createBufferSource(), f = ac.createBiquadFilter();
  n.buffer = musicNoiseBuf(ac);
  f.type = hat || cymbal ? 'highpass' : 'bandpass';
  f.frequency.value = hat ? 7000 : cymbal ? 5000 : 1800;
  g.gain.setValueAtTime((hat ? 0.25 : cymbal ? 0.22 : 0.55) * v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  n.connect(f); f.connect(g); n.start(t); n.stop(t + Math.min(len + 0.02, 0.6));
}
// ---------- recorded instruments ----------
// SOUNDFONT (soundfont.js, made by tools/soundfont.js) holds recorded notes for the instruments the
// songs use: every third note or so, as MP3s. They're decoded the first time a song needs them; a
// note is played on the nearest recording, sped up or slowed down to the right pitch.
const SAMPLE_LOUDNESS = 0.06;        // how loud (RMS) the start of a recorded note is made, at full velocity
const sfBuffers = {};                // prog -> { keys: [sorted], buf: { key: AudioBuffer } }, once decoded
const sfLoading = {};                // prog -> a promise, while it's being decoded
function loadInstrument(ac, prog) {
  if (sfLoading[prog]) return sfLoading[prog];
  const inst = typeof SOUNDFONT !== 'undefined' && SOUNDFONT[prog];
  if (!inst || !ac.decodeAudioData) return (sfLoading[prog] = Promise.resolve());
  const bank = { keys: [], buf: {} };
  sfLoading[prog] = Promise.all(Object.entries(inst.notes).map(([key, b64]) => {
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return ac.decodeAudioData(bytes.buffer).then(b => { bank.buf[key] = b; bank.keys.push(+key); }, () => {});
  })).then(() => {
    bank.keys.sort((a, b) => a - b);
    if (!bank.keys.length) return;
    // the recordings aren't all equally loud (a guitar's much quieter than the piano): even them out,
    // by how loud the start of each note is
    let sum = 0, cnt = 0;
    for (const k of bank.keys) {
      const d = bank.buf[k].getChannelData(0), n = Math.min(d.length, Math.floor(bank.buf[k].sampleRate * 0.4));
      for (let i = 0; i < n; i += 4) { sum += d[i] * d[i]; cnt++; }
    }
    const rms = Math.sqrt(sum / Math.max(cnt, 1));
    bank.gain = rms > 0 ? Math.min(4, Math.max(0.25, SAMPLE_LOUDNESS / rms)) : 1;
    sfBuffers[prog] = bank;
  });
  return sfLoading[prog];
}
// get a song's instruments ready: true once they are (or there's nothing to wait for)
function songReady(ac, song) {
  if (song.ready) return true;
  if (!song.loading) {
    const progs = [...new Set(song.notes.filter(n => n.ch !== 9).map(n => n.prog))];
    const sf = typeof SOUNDFONT !== 'undefined' ? SOUNDFONT : {};
    if (!ac.decodeAudioData || !progs.some(p => sf[p] && !sfBuffers[p])) return (song.ready = true);   // (nothing to decode)
    song.loading = Promise.all(progs.map(p => loadInstrument(ac, p))).then(() => { song.ready = true; }, () => { song.ready = true; });
  }
  return false;
}
function sampleNote(ac, out, bank, n, t) {
  let sk = bank.keys[0];
  for (const k of bank.keys) if (Math.abs(k - n.key) < Math.abs(sk - n.key)) sk = k;
  const buf = bank.buf[sk], src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = buf;
  src.playbackRate.value = Math.pow(2, (n.key - sk) / 12);
  const level = 0.55 * bank.gain * Math.pow(n.vel / 127, 1.5), end = t + Math.max(n.d, 0.05);
  g.gain.setValueAtTime(level, t);
  g.gain.setTargetAtTime(0, end, 0.09);                              // let go: a quick fade
  src.connect(g); g.connect(out);
  src.start(t); src.stop(Math.min(end + 0.6, t + buf.duration / src.playbackRate.value));
}

// one note, into `out`: on a recorded instrument if there is one, otherwise the synth
function midiNote(ac, out, n, t) {
  if (n.ch === 9) { midiDrum(ac, out, n.key, n.vel, t); return; }
  const bank = sfBuffers[n.prog];
  if (bank) { sampleNote(ac, out, bank, n, t); return; }
  const [wave, cut, att, dec, sus, vol] = midiVoice(n.prog);
  const freq = 440 * Math.pow(2, (n.key - 69) / 12), peak = 0.16 * vol * (n.vel / 127);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = wave; o.frequency.value = freq;
  let node = o;
  if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(freq * cut, 9000); o.connect(f); node = f; }
  const end = t + Math.max(n.d, att + 0.02), rel = 0.08;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + att);
  g.gain.setTargetAtTime(Math.max(peak * sus, 0.0001), t + att, dec / 3);
  g.gain.setTargetAtTime(0.0001, end, rel / 3);
  node.connect(g); g.connect(out);
  o.start(t); o.stop(end + rel * 2);
}

// ---------- playing it ----------
// Changes to a song. tempo: how much faster; volume: louder or quieter, all of it. By MIDI channel: prog, a General MIDI instrument to play
// that part on instead (0 piano, 4 electric piano, ...); shift, in semitones; top, the highest note
// (any higher comes down an octave or two); vol, louder or quieter.
// (tools/soundfont.js reads these too, to know which instruments and notes to pack.)
const SONG_TWEAKS = {
  Dad: { 0: { prog: 4, shift: -12, vol: 1.25 },                    // the tune: was a shrill flute, an octave up; now a warm electric piano
         5: { prog: 4, shift: -12 } },                             // ...and the calliope that joins it
  Mom: { volume: 0.6,                                              // a bit loud next to the others
         0: { prog: 24 }, 1: { prog: 24 }, 4: { prog: 24 } },      // her steel-string guitars: nylon-string, mellower
  Ava: { tempo: 1.15,                                              // a bit less mopey
         0: { prog: 0, top: 86 } },                                // all of it, on one 'distorted guitar': a piano instead
};
const AIRBUD_SONGS = {};                    // name -> parsed song, the first time it's needed
const SONG_VELOCITY = 100;           // each song's notes are scaled to average this (out of 127)
const SONG_GAP = 1.5;                // seconds of quiet before it starts again
const songPos = {};                  // name -> how far into their song each of them has got
let airbudPlaying = null;            // { who, song, out, startAt, i }: what's in your ears right now

function songFor(name) {
  if (!(name in AIRBUD_SONGS)) {
    AIRBUD_SONGS[name] = null;
    const b64 = typeof MUSIC_DATA !== 'undefined' && MUSIC_DATA[name];
    if (b64) {
      try {
        const bin = atob(b64), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const s = parseMidi(bytes), tw = SONG_TWEAKS[name] || {};
        for (const n of s.notes) {
          const t = tw[n.ch];
          if (t) {
            if (t.prog !== undefined) n.prog = t.prog;
            n.key += t.shift || 0;
            while (t.top && n.key > t.top) n.key -= 12;
            if (t.vol) n.vel = Math.min(127, Math.round(n.vel * t.vol));
          }
          if (tw.tempo) { n.t /= tw.tempo; n.d /= tw.tempo; }
        }
        if (tw.tempo) s.length /= tw.tempo;
        s.volume = tw.volume || 1;
        // some files play everything very softly (or very hard): bring each song's average up (or down) to the same
        const tuned = s.notes.filter(n => n.ch !== 9);
        const avg = tuned.reduce((a, n) => a + n.vel, 0) / Math.max(tuned.length, 1);
        if (avg > 0) for (const n of s.notes) n.vel = Math.max(1, Math.min(127, Math.round(n.vel * SONG_VELOCITY / avg)));
        if (s.notes.length) AIRBUD_SONGS[name] = s;
      } catch (e) { console.warn('airbuds: ' + name + "'s song wouldn't load:", e); }
    }
  }
  return AIRBUD_SONGS[name];
}
// the first note at or after `pos` seconds in
function noteAt(song, pos) {
  let lo = 0, hi = song.notes.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (song.notes[m].t < pos) lo = m + 1; else hi = m; }
  return lo;
}
// some other music where you are, that the airbuds give way to
function otherMusicPlaying() {
  if (cutscene && cutscene.kind === 'gig') return true;
  const room = activeChar().room;
  return characters.some(c => c.room === room && (c.pianist || isDancing(c)));
}
// who should be heard: the person you're playing as, if their airbuds are in and on
function airbudWanted() {
  const c = activeChar();
  return c && c.airbuds !== false && hasItem(c, 'airbuds') && !otherMusicPlaying() ? c.name : null;
}
// where the music goes: a gentle compressor (so big chords don't distort), then out
let musicComp = null;
function musicBus(ac) {
  if (!musicComp) {
    musicComp = ac.createDynamicsCompressor ? ac.createDynamicsCompressor() : ac.createGain();
    if (musicComp.threshold) { musicComp.threshold.value = -14; musicComp.ratio.value = 4; musicComp.knee.value = 10; }
    musicComp.connect(ac.destination);
  }
  return musicComp;
}
function stopAirbuds() {
  const P = airbudPlaying;
  if (!P) return;
  airbudPlaying = null;
  const ac = audioCtx, now = ac.currentTime;
  songPos[P.who] = Math.max(0, now - P.startAt) % (P.song.length + SONG_GAP);
  P.out.gain.cancelScheduledValues(now);
  P.out.gain.setValueAtTime(P.out.gain.value, now);
  P.out.gain.linearRampToValueAtTime(0, now + 0.12);               // (notes already scheduled fade out with it)
  setTimeout(() => P.out.disconnect(), 400);
}
// called every frame: start, stop or switch the music, and line up the next few notes
function updateAirbuds() {
  const ac = audioCtx;                                              // only once the player has clicked (browsers require it)
  if (!ac || ac.state !== 'running') return;
  const who = airbudWanted();
  if (airbudPlaying && airbudPlaying.who !== who) stopAirbuds();
  if (!who) return;
  const now = ac.currentTime;
  if (!airbudPlaying) {
    const song = songFor(who);
    if (!song || !songReady(ac, song)) return;                      // (still decoding its instruments: next frame)
    const out = ac.createGain();
    out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(MUSIC_VOLUME * song.volume, now + 0.4);
    out.connect(musicBus(ac));
    const pos = songPos[who] || 0;
    airbudPlaying = { who, song, out, startAt: now - pos, i: noteAt(song, pos) };
  }
  const P = airbudPlaying, period = P.song.length + SONG_GAP, ahead = now + 0.35;
  if (now - P.startAt > period + 1) {                                // (the tab was hidden a while: catch up, quietly)
    const pos = (now - P.startAt) % period;
    P.startAt = now - pos; P.i = noteAt(P.song, pos);
  }
  for (let guard = 0; guard < 400; guard++) {
    if (P.i >= P.song.notes.length) {                               // the end: round again
      if (P.startAt + period > ahead) break;
      P.startAt += period; P.i = 0;
      continue;
    }
    const n = P.song.notes[P.i], t = P.startAt + n.t;
    if (t > ahead) break;
    if (t > now - 0.05) midiNote(ac, P.out, n, Math.max(t, now));  // (anything already missed is skipped)
    P.i++;
  }
}
