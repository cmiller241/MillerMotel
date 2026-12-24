// Sound effects (the keycard readers).

// ---------- Sound ----------
// Everything is synthesized with Web Audio, no sound files needed.
let audioCtx = null;
function getAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// A keycard reader: two quick high beeps when it lets you in, a low buzz when it doesn't.
// the elevator: a soft two-note chime when it arrives, and the click of its call button
function playDing() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02;
  [[1319, 0], [1047, 0.32]].forEach(([f, dt]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.2, t + dt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 1.2);
    o.connect(g).connect(ac.destination); o.start(t + dt); o.stop(t + dt + 1.25);
  });
}
function playElevatorButton() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.01, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'square'; o.frequency.value = 1900;
  g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.06);
}
function playReaderBeep(ok) {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02;
  const tone = (type, freq, start, len, vol) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    g.gain.setValueAtTime(vol, start + len - 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + len);
    o.connect(g).connect(ac.destination);
    o.start(start); o.stop(start + len + 0.02);
  };
  if (ok) { tone("sine", 1760, t, 0.09, 0.18); tone("sine", 2350, t + 0.13, 0.12, 0.18); }
  else tone("square", 150, t, 0.35, 0.08);
}

// A heavy door slamming shut, then the lock: a low thud and a click.
function playDoorSlam() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02;
  const len = 0.35, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 220; g.gain.value = 0.9;
  src.connect(lp).connect(g).connect(ac.destination);
  src.start(t);
  const o = ac.createOscillator(), og = ac.createGain();              // the lock clicking
  o.type = 'square'; o.frequency.value = 1300;
  og.gain.setValueAtTime(0.0001, t + 0.45); og.gain.exponentialRampToValueAtTime(0.08, t + 0.452); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
  o.connect(og).connect(ac.destination); o.start(t + 0.44); o.stop(t + 0.5);
}

// Anthony's piano piece: a little tune with a bass line, in a soft piano-ish tone.
// Returns how long it lasts, and a way to stop it early.
function playPianoTune() {
  const beat = 0.28;
  const melody = [[72, 1], [76, 1], [79, 1], [76, 1], [77, 1], [74, 1], [71, 2], [72, 1], [76, 1], [79, 1], [84, 1], [83, 1], [79, 1], [81, 2],
                  [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [74, 1], [76, 2], [72, 4]];
  const bass = [48, 43, 48, 43, 48, 45, 41, 43, 41, 43, 48, 43, 48, 48];      // one every two beats
  const dur = 28 * beat + 1.2;
  const ac = getAudio();
  if (!ac) return { dur, stop() {} };
  const out = ac.createGain();
  out.gain.value = 0.5;
  out.connect(ac.destination);
  const t0 = ac.currentTime + 0.05;
  const note = (m, start, len, vol) => {
    const f = 440 * Math.pow(2, (m - 69) / 12), env = ac.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.6, len * 2.2));
    env.connect(out);
    for (const [type, mult, amp] of [['triangle', 1, 1], ['sine', 2, 0.35], ['sine', 3, 0.12]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f * mult; g.gain.value = amp;
      o.connect(g).connect(env);
      o.start(start); o.stop(start + Math.max(0.6, len * 2.2) + 0.05);
    }
  };
  let t = t0;
  for (const [m, b] of melody) { note(m, t, b * beat, 0.22); t += b * beat; }
  bass.forEach((m, i) => { note(m, t0 + i * 2 * beat, 2 * beat, 0.16); note(m + 7, t0 + (i * 2 + 1) * beat, beat, 0.08); });
  return { dur, stop() { out.gain.setTargetAtTime(0, ac.currentTime, 0.05); } };
}

// Someone who can't play, poking at the keys: a few random, slightly sour notes.
function playPlinks() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.03;
  [60, 61, 67, 66, 72].forEach((m, i) => {
    const f = 440 * Math.pow(2, (m - 69) / 12), o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    const st = t + i * 0.24 + (i % 2) * 0.07;
    g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.2, st + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.7);
    o.connect(g).connect(ac.destination); o.start(st); o.stop(st + 0.75);
  });
}

// A spray tan: a soft hiss of noise, in three bursts.
function playSpray() {
  const ac = getAudio();
  if (!ac) return;
  const len = 0.5, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (let k = 0; k < 3; k++) {
    const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + 0.05 + k * 0.6;
    src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 3000;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(hp).connect(g).connect(ac.destination); src.start(t);
  }
}
