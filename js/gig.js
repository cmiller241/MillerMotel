// The gig. When Anthony plays the rocker's keyboard in Room 9 (room9.js), the rocker asks him to
// meet him up at the Top Shelf (bar.js): there's a stage up there, under the big window. Once
// you've left Room 9, the rocker's gone up, and he waits on the stage with his guitar. Three fans
// have been hanging around in front of it all night, hoping somebody will play.
//
// Bring Anthony up to the front of the stage and the game takes over: he climbs up to the keyboard,
// the rocker counts it in, and they rock out for twenty seconds while the fans jump and cheer (and
// any of the family who are up there dance). Afterwards, Talk to the rocker as Anthony for an encore.
//
// The stage is BAR_STAGE (bar.js), in the foyer's perspective (hallPt), like the rest of that floor.

const ROCKER_STAGE_AT = { x: 856, d: 46, h: BAR_STAGE.h };    // where the rocker stands, up on the stage
const GIG_KEYS = { x0: 966, x1: 1040, d: 54, h: 40 };         // the keyboard on its stand, beside him
const ANT_STAGE_AT = { x: 1003, d: 36 };                      // ...and where Anthony stands behind it
const GIG_SECONDS = 20;
const GIG_CENTER = { x: (BAR_STAGE.x0 + BAR_STAGE.x1) / 2 };  // where the camera looks during the gig (d = 0: x is just X)

// ---------- the fans ----------
const FAN_DIMS = () => makeDims({ head: 21, body: 44, upperArm: 25, lowerArm: 23, armW: 11, torsoW: 0.5, waist: 0.8, hand: 10,
                                  thigh: 40, shin: 38, legW: 13, footW: 23, footH: 8 });
function makeFan(name, fan, at, colors, hair) {
  return { name, fan, room: 'floor3', roaming: true, at, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#ffb0e0',
           colors: Object.assign({ shoe: '#f2f2f2' }, colors), dims: FAN_DIMS(),
           face: { style: 'classic', eyes: 'open', mouth: 'smile', nose: 'button', lashes: true, lips: '#c03a6a', hair },
           targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0, danceUntil: 0 };
}
const FANS = [
  makeFan('Tina', 1, { x: 764, d: 126 }, { shirt: '#ff4aa8', pants: '#2a2a6a', skin: '#f0c8a8' }, { color: '#f0d070', kind: 'big' }),
  makeFan('Tynnifer', 2, { x: 928, d: 140 }, { shirt: '#3ad8c8', pants: '#1a1a1e', skin: '#8a5a3a' }, { color: '#1a1210', kind: 'big' }),
  makeFan('Dawn', 3, { x: 1074, d: 124 }, { shirt: '#a050e0', pants: '#3a3a44', skin: '#e0a888' }, { color: '#a03a1a', kind: 'ponytail', band: '#7dff4a' }),
];
NPCS.push(...FANS);
const [TINA, TYNNIFER, DAWN] = FANS;

const FAN_TALK = {                                            // before the rocker comes up / while he waits / after the gig
  wait: {
    Tina: [["Hi! Have you seen a dog?", "A dog? No, hon. We're waiting for a BAND. Lou says nobody's played that stage since 1986."],
           ["Who are you waiting for?", "Anybody! A band. A guy with a guitar. A guy with a kazoo. I just want to DANCE."]],
    Tynnifer: [["Hi! Have you seen a dog?", "Sorry, no. But I heard Neon Thunder is staying in this motel. THE Neon Thunder."],
              ["Who's Neon Thunder?", "Who's NEON THUNDER? Only the most righteous band ever. Big hair. Bigger solos."]],
    Dawn: [["Hi! Have you seen a dog?", "I've been staring at this empty stage for an hour. I haven't seen anything."],
           ["Why stare at an empty stage?", "Because if anything happens on it, I want to be FRONT ROW."]],
  },
  ready: {
    Tina: [[null, "It's HIM! It's really him! ...But he says he won't play without his keyboard player."]],
    Tynnifer: [[null, "He keeps saying 'my bro on keys is coming'. Who's his bro? WHERE is his bro?"]],
    Dawn: [[null, "Front row. I've got the front row. Nobody take my spot."]],
  },
  done: {
    Tina: [[null, "Best. Night. EVER. My ears are still ringing!"]],
    Tynnifer: [[null, "That keyboard player! Is he signing autographs? Tell him I said hi!"]],
    Dawn: [[null, "I was FRONT ROW. I'm never washing this shirt again."]],
  },
};
function fanTalk(n) { return FAN_TALK[state.gigDone ? 'done' : ROCKER.room === 'floor3' ? 'ready' : 'wait'][n.name]; }

// ---------- the invitation, in Room 9 ----------
const BAND_INVITE = "Whoa, wait. {Dude}. That needs a REAL stage. Meet me up at the Top Shelf: third floor, the lounge with the bar and the arcade games. There's a stage up there. Let's JAM!";
const BAND_YES = "Sure! ...After we find our dog. Okay. Maybe ONE song.";
function bandInvite(me, delay) {
  setTimeout(() => {
    if (state.bandInvite || isKO(ROCKER) || ROCKER.room !== 'motel' || me.room !== 'motel') return;
    setState({ bandInvite: true });
    rockerSays(me, BAND_INVITE);
    setTimeout(() => { if (me.room === 'motel') say(me, BAND_YES); }, 5200);
  }, delay);
}
// once you've left Room 9, he's gone up to the stage
function rockerToStage() {
  ROCKER.room = 'floor3';
  ROCKER.at = ROCKER_STAGE_AT;
  ROCKER.speech = null;
  sceneChanged();
}

// ---------- every frame ----------
function anthony() { return characters.find(c => c.name === 'Anthony'); }
function updateGig(dt) {
  if (state.bandInvite && ROCKER.room === 'motel' && activeChar().room !== 'motel' && !isKO(ROCKER) && !cutscene) rockerToStage();
  if (activeChar().room !== 'floor3') return;
  for (const f of FANS) { const [x, y] = hallPt(f.at.x, 0, f.at.d); f.x = x; f.y = y; }   // (the floor's perspective follows the camera)
  const a = anthony();
  if (a.onStage) placeOnStage(a);
}
function placeOnStage(c) {
  const [x, y] = hallPt(ANT_STAGE_AT.x, BAR_STAGE.h, ANT_STAGE_AT.d);
  c.x = x; c.y = y; c.stageLift = hallPt(ANT_STAGE_AT.x, 0, ANT_STAGE_AT.d)[1] - y;
}
function offStage(c) {
  c.onStage = false; c.stageLift = 0; c.pose = null;
  const [x, y] = hallPt(ANT_STAGE_AT.x, 0, BAR_STAGE.d1 + 26);
  c.x = x; c.y = y; c.facing = -1;
}

// ---------- the gig: a cutscene ----------
// It starts when you're playing Anthony, up on the third floor, and he comes to the front of the stage.
function nearStage(c) {
  return c.x > hallPt(BAR_STAGE.x0 - 40, 0, 110)[0] && c.x < hallPt(BAR_STAGE.x1 + 30, 0, 110)[0];
}
function gigReady() {
  const a = anthony();
  return state.bandInvite && !state.gigDone && ROCKER.room === 'floor3' && !isKO(ROCKER)
    && a === activeChar() && a.room === 'floor3' && !isKO(a) && !a.carriedBy && !a.carrying && !a.climb && nearStage(a)
    && !switchOpen && !elevatorPanel && !arcade && !turning;
}
function startGig(encore) {
  const a = anthony();
  a.targetX = a.targetY = null; a.path = null; a.onArrive = null; a.danceUntil = 0;
  giveItemId = null; currentVerb = 'Go';
  cutscene = { kind: 'gig', step: encore ? 'encore' : 'hello', timer: 0.4, focus: GIG_CENTER, ant: a, t: 0, cue: 0, music: null };
}
const GIG_LINES = {
  hello: "{Dude}! You MADE it! The keyboard's all set up. Get up here!",
  fans: "Wait... is HE in the band?!",
  climb: "Okay. One song. Then back to finding Norman.",
  encore: "ENCORE? You got it, {dude}! Get up here!",
  count: "One! Two! One, two, three, FOUR!",
  bye: "THANK YOU, TOP SHELF! GOODNIGHT!!!",
  more: "ENCORE! ENCORE!",
  thanks: "{Dude}... that was the best gig of my LIFE. Any time you want to jam, I'm right here.",
  ant: "That was... actually really fun.",
};
const GIG_CUES = [                                            // [seconds in, who, what] while they play
  [1.5, () => TINA, "WOOOOOO!"],
  [4.5, () => ROCKER, "Hellooooo, TOP SHELF! We are NEON THUNDER!"],
  [8.5, () => ROCKER, "On keyboards: my {dude}, ANTHONY! Take it away!"],
  [10.5, () => TYNNIFER, "I LOVE THE KEYBOARD GUY!"],
  [13.5, () => DAWN, "NEON THUNDER!! NEON THUNDER!!"],
  [16.5, () => TINA, "This is the best night of my LIFE!"],
];
function gigSay(n, text) { if (n === ROCKER) rockerSays(anthony(), text); else say(n, text); }
function endGigMusic(cs, early) {
  if (cs.music && early) cs.music.stop();
  cs.music = null;
  ROCKER.rocking = false;
  for (const c of [...FANS, ...characters]) if (c.room === 'floor3') c.danceUntil = 0;
  cs.ant.pose = null;
}

function updateGigScene(dt) {
  const cs = cutscene, a = cs.ant;
  if (isKO(ROCKER) || isKO(a)) {                 // (the knockout gas got them mid-song)
    endGigMusic(cs, true);
    if (a.onStage) offStage(a);
    cutscene = null;
    return;
  }
  if (cs.step === 'jam') {                       // twenty seconds of rock
    cs.t += dt;
    for (const c of cs.dancers) if (!isKO(c) && c.room === 'floor3' && (c.danceUntil > 0 || cs.t < 0.2)) c.danceUntil = tNow + 0.5;   // (dancing as long as the song goes; anyone who walks off stops)
    while (cs.cue < GIG_CUES.length && cs.t >= GIG_CUES[cs.cue][0]) { const [, who, text] = GIG_CUES[cs.cue++]; gigSay(who(), text); }
    if (cs.t < GIG_SECONDS) return;
    endGigMusic(cs, false);
    gigSay(ROCKER, GIG_LINES.bye);
    cs.step = 'bye'; cs.timer = lineTime(GIG_LINES.bye);
    return;
  }
  if (cs.timer > 0) { cs.timer -= dt; return; }
  switch (cs.step) {
    case 'hello':
      for (const f of FANS) f.facing = 1;
      gigSay(ROCKER, GIG_LINES.hello);
      cs.step = 'fans'; cs.timer = lineTime(GIG_LINES.hello) * 0.7;
      return;
    case 'fans':
      say(DAWN, GIG_LINES.fans);
      say(a, GIG_LINES.climb);
      cs.step = 'walk'; cs.timer = 0.6;
      return;
    case 'encore':
      gigSay(ROCKER, GIG_LINES.encore);
      cs.step = 'walk'; cs.timer = lineTime(GIG_LINES.encore) * 0.6;
      return;
    case 'walk': {                               // to the front of the stage, by the keyboard...
      const [tx, ty] = hallPt(ANT_STAGE_AT.x, 0, BAR_STAGE.d1 + 26);
      if (!npcStep(a, tx, ty, 150, dt)) return;
      a.onStage = true;                          // ...and up he hops
      placeOnStage(a);
      a.facing = 1;
      sceneChanged();
      cs.step = 'ready'; cs.timer = 0.8;
      return;
    }
    case 'ready':
      gigSay(ROCKER, GIG_LINES.count);
      cs.step = 'count'; cs.timer = 2.0;
      return;
    case 'count': {                              // and they're off
      const ac = getAudio();
      cs.music = ac ? gigSong(ac) : null;
      ROCKER.rocking = true;
      a.pose = 'keys';
      cs.dancers = [...FANS.filter(f => !isKO(f)), ...characters.filter(c => c !== a && c.room === 'floor3' && !isKO(c) && !c.carriedBy && !c.carrying && c.targetX === null)];
      cs.step = 'jam'; cs.t = 0; cs.cue = 0;
      return;
    }
    case 'bye':
      say(TINA, GIG_LINES.more); say(TYNNIFER, GIG_LINES.more);
      cs.step = 'more'; cs.timer = lineTime(GIG_LINES.more) + 0.4;
      return;
    case 'more':
      gigSay(ROCKER, GIG_LINES.thanks);
      cs.step = 'thanks'; cs.timer = lineTime(GIG_LINES.thanks);
      return;
    case 'thanks':
      offStage(a);
      sceneChanged();
      say(a, GIG_LINES.ant);
      cs.step = 'done'; cs.timer = lineTime(GIG_LINES.ant);
      return;
    case 'done':
      cutscene = null;
      if (!state.gigDone) setState({ gigDone: true });
      return;
  }
}

// ---------- the song: 132 bpm, A minor, F, C, G, eleven bars and a big finish ----------
function gigSong(ac) {
  const out = ac.createGain(); out.gain.value = 0.85; out.connect(ac.destination);
  const e = 60 / 132 / 2, t0 = ac.currentTime + 0.05, BARS = 11;
  const prog = [45, 41, 48, 43];
  const shaper = ac.createWaveShaper(), curve = new Float32Array(1024);                 // the guitar: distorted
  for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = (3 + 20) * x * 20 * Math.PI / 180 / (Math.PI + 20 * Math.abs(x)); }
  shaper.curve = curve;
  const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400;
  const gtr = ac.createGain(); gtr.gain.value = 0.1;
  shaper.connect(tone); tone.connect(gtr); gtr.connect(out);
  const osc = (type, m, t, len, vol, to, detune = 0) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = midiHz(m); o.detune.value = detune;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g); g.connect(to); o.start(t); o.stop(t + len + 0.03);
  };
  const noise = (t, len, vol, type, f) => {
    const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuffer(ac); fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    n.connect(fl); fl.connect(g); g.connect(out); n.start(t); n.stop(t + len + 0.03);
  };
  const kick = t => { const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.32); };
  for (let b = 0; b < BARS; b++) {
    const root = prog[b % 4];
    for (let i = 0; i < 8; i++) {
      const t = t0 + (b * 8 + i) * e;
      noise(t, 0.05, 0.1, 'highpass', 7000);                                            // hi-hat
      if (i === 0 || i === 3 || i === 4) kick(t);
      if (i === 2 || i === 6) noise(t, 0.16, 0.32, 'bandpass', 1600);                   // snare
      if (i === 0 && b % 4 === 0) noise(t, 1.2, 0.14, 'highpass', 5000);                // crash
      osc('sawtooth', root - 12, t, e * 0.9, 0.16, out);                                // bass, chugging eighths
      for (const m of [root, root + 7, root + 12]) osc('sawtooth', m, t, i % 4 === 0 ? e * 1.8 : e * 0.6, 0.5, shaper, i % 2 ? 6 : -6);   // power chords
      if (b >= 4 && b < 8) {                                                            // the keyboard solo
        const arp = (root === 45 ? [0, 3, 7, 12, 15, 12, 7, 3] : [0, 4, 7, 12, 16, 12, 7, 4]).map(k => root + 24 + k);   // (A is minor; F, C and G major)
        osc('square', arp[i], t, e * 0.9, 0.05, out, 5); osc('square', arp[i], t + e / 2, e * 0.45, 0.035, out, -5);
      } else if (b >= 8) osc('square', root + 24 + [0, 7, 12, 7][i % 4], t, e * 0.8, 0.035, out);
    }
  }
  const end = t0 + BARS * 8 * e;                                                        // and the big finish
  kick(end); noise(end, 2, 0.18, 'highpass', 4500);
  for (const m of [33, 45, 52, 57]) osc('sawtooth', m, end, 2.2, 0.6, shaper);
  for (const m of [69, 72, 76]) osc('square', m, end, 2, 0.04, out);
  return { stop() { out.gain.setTargetAtTime(0, ac.currentTime, 0.05); } };
}

// ---------- drawing the stage ----------
function drawStage() {
  const S = BAR_STAGE, band = state.bandInvite;
  mrBox(S.x0, S.x1, 0, S.d1, S.h, '#4a3024', '#1e1418', '#2a1c1a');                    // the stage: boards on top...
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let d = 12; d < S.d1; d += 12) { const [ax, ay] = hallPt(S.x0, S.h, d), [bx, by] = hallPt(S.x1, S.h, d); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
  for (let x = S.x0 + 14, i = 0; x < S.x1; x += 22, i++) {                              // ...and a row of little bulbs along the front
    const [bx, by] = hallPt(x, S.h - 5, S.d1), k = 1 / hallZ(S.d1);
    glow(() => circle(bx, by, 2.6 * k, i % 3 === 0 ? '#ff8ad8' : i % 3 === 1 ? '#ffe080' : '#8ad8ff'));
  }
  for (const [x0, x1] of [[S.x0 + 6, S.x0 + 56], [S.x1 - 56, S.x1 - 6]]) {               // a speaker stack at each end
    mrBox(x0, x1, 6, 40, S.h + 92, '#2a2a30', '#1a1a1e', '#141418', S.h);
    for (const [h, r] of [[S.h + 26, 14], [S.h + 62, 14], [S.h + 84, 5]]) { const [cx, cy] = hallPt((x0 + x1) / 2, h, 40), k = 1 / hallZ(40); circle(cx, cy, r * k, '#0a0a0c'); circle(cx, cy, r * 0.35 * k, '#3a3a42'); }
  }
  if (band) {                                                                         // a banner across the window, once the band's coming
    const [bx, by, bw, bh] = mrRect(BAR_WINDOW.x0 + 30, BAR_WINDOW.x1 - 30, BAR_WINDOW.h1 - 34, BAR_WINDOW.h1 - 8, 0);
    ctx.fillStyle = '#16121e'; ctx.fillRect(bx, by, bw, bh);
    glow(() => { ctx.fillStyle = '#ff5ad0'; ctx.font = 'bold ' + Math.round(bh * 0.7) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEON THUNDER', bx + bw / 2, by + bh / 2 + 1); });
  }
  live(() => {                                                                         // spotlights sweeping the stage, while they play
    if (!(cutscene && cutscene.kind === 'gig' && cutscene.step === 'jam')) return;
    glow(() => {
      [['rgba(255,90,210,0.16)', 0], ['rgba(90,200,255,0.16)', 2.1], ['rgba(255,230,120,0.14)', 4.2]].forEach(([c, ph]) => {
        const X = (S.x0 + S.x1) / 2 + Math.sin(tNow * 1.7 + ph) * 130, [tx, ty] = hallPt(X, 280, 40), [bx, by] = hallPt(X, S.h, 50);
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(tx - 6, ty); ctx.lineTo(tx + 6, ty); ctx.lineTo(bx + 46, by); ctx.lineTo(bx - 46, by); ctx.closePath(); ctx.fill();
      });
    });
  });
  live(() => { if (ROCKER.room === 'floor3') drawRocker(); });                        // the rocker (room9.js draws him)
  if (band) {                                                                         // his mic stand, in front of him
    const [ax, ay] = hallPt(ROCKER_STAGE_AT.x + 30, S.h, ROCKER_STAGE_AT.d + 14), [bx, by] = hallPt(ROCKER_STAGE_AT.x + 30, S.h + 66, ROCKER_STAGE_AT.d + 14);
    ctx.strokeStyle = '#8a8a94'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - 8, ay); ctx.lineTo(ax + 8, ay); ctx.stroke();
    circle(bx, by - 3, 4, '#2a2a30');
  }
  if (band) live(() => { if (!anthony().onStage) drawGigKeys(); });                  // the keyboard (in front of Anthony, when he's up there: drawStageFront)
}
function drawStageFront() { if (state.bandInvite && anthony().onStage && anthony().room === 'floor3') drawGigKeys(); }
function drawGigKeys() {
  const K = GIG_KEYS, S = BAR_STAGE, k = 1 / hallZ(K.d);
  const [ax, ay] = hallPt(K.x0 + 10, S.h, K.d), [bx] = hallPt(K.x1 - 10, S.h, K.d), [, ty] = hallPt(K.x0, S.h + K.h, K.d);
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3 * k;                                  // the X stand
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, ty); ctx.moveTo(bx, ay); ctx.lineTo(ax, ty); ctx.stroke();
  const [rx, ry, rw, rh] = mrRect(K.x0, K.x1, S.h + K.h, S.h + K.h + 10, K.d);
  ctx.fillStyle = '#c82a6a'; ctx.fillRect(rx, ry, rw, rh);                              // a hot pink synth
  ctx.fillStyle = '#f2f0e8'; ctx.fillRect(rx + 2, ry + rh * 0.45, rw - 4, rh * 0.5);
  ctx.fillStyle = '#1e1e24'; for (let x = rx + 5; x < rx + rw - 4; x += 5) ctx.fillRect(x, ry + rh * 0.45, 2, rh * 0.28);
  glow(() => { ctx.fillStyle = '#7dff4a'; ctx.fillRect(rx + 4, ry + 2, 4, 2); ctx.fillRect(rx + 12, ry + 2, 4, 2); });
}
function stageLights(t) {
  const [lx, ly] = hallPt((BAR_STAGE.x0 + BAR_STAGE.x1) / 2, 200, 40);
  const playing = cutscene && cutscene.kind === 'gig' && cutscene.step === 'jam';
  const L = [{ x: lx, y: ly, r: 300, i: state.bandInvite ? 0.5 : 0.3, c: WARM }];
  if (playing) for (const [c, ph] of [[[1.0, 0.4, 0.85], 0], [[0.4, 0.8, 1.0], 2.1]]) {
    const [x, y] = hallPt((BAR_STAGE.x0 + BAR_STAGE.x1) / 2 + Math.sin(t * 1.7 + ph) * 130, BAR_STAGE.h + 40, 50);
    L.push({ x, y, r: 220, i: 0.7, c });
  }
  return L;
}

// ---------- the spots ----------
rooms.floor3.spots.unshift(
  npcSpot(ROCKER, { walkX: (BAR_STAGE.x0 + BAR_STAGE.x1) / 2, get walkY() { return barFloorY(BAR_STAGE.d1 + 26); }, gone: () => ROCKER.room !== 'floor3',
    koDesc: "The rocker's out cold on the stage, still hugging his guitar.",
    get desc() { return state.gigDone ? "The rocker, up on the stage, still grinning from the gig." : "The rocker from Room 9, up on the stage, tuning his guitar. He keeps looking over at the keyboard."; },
    verbs: { 'Talk to': me => {
               if (me.name === 'Anthony' && state.gigDone && !cutscene) { say(me, "One more?"); startGig(true); return; }
               if (me.name === 'Anthony') { rockerSays(me, "{Dude}! Get up here! The keyboard's waiting!"); return; }
               rockerSays(me, state.gigDone ? "Did you SEE that? Your bro is a LEGEND, {dude}." : "Waiting on my keyboard player, {dude}. Tall kid. Total natural. Send him up!");
             },
             'Give': me => rockerSays(me, "I'm good, {dude}. All I need is my keyboard player."),
             'Push': me => say(ROCKER, "Whoa, whoa! Not near the edge of the stage!"),
             'Pick up': me => say(me, "He's way too big. And his hair is even bigger.") } }),
  ...FANS.map(f => npcSpot(f, {
    walkX: f.at.x + 30, get walkY() { return barFloorY(f.at.d + 22); },
    koDesc: f.name + "'s asleep on the floor in front of the stage, still smiling.",
    get desc() { return { Tina: "Tina: big blonde hair, a hot pink top, and a LOT of hairspray.", Tynnifer: "Tynnifer: big dark curls, a teal top, and a Neon Thunder button.", Dawn: "Dawn: a high ponytail with a neon scrunchie. She's guarding her spot at the front." }[f.name]; },
    verbs: { 'Talk to': me => staffTalk(me, f, fanTalk(f)),
             'Give': me => say(f, "Aw, keep it, hon. Unless it's a backstage pass."),
             'Push': me => say(f, "Hey! I was here first!"), 'Pick up': me => say(me, "I'm not picking up a stranger.") } })),
  barSpot({ name: 'Stage', walkX: (BAR_STAGE.x0 + BAR_STAGE.x1) / 2, get walkY() { return barFloorY(BAR_STAGE.d1 + 26); },
    get desc() { return state.gigDone ? "The stage. It's still warm from the gig. Rock and roll." : state.bandInvite ? "A little stage, all set up: speakers, a mic, and a hot pink keyboard. And the rocker." : "A little stage under the window, with a speaker at each end. Nobody's playing tonight."; },
    verbs: { 'Go': me => say(me, me.name === 'Anthony' && state.bandInvite ? "I'll go round by the keyboard." : "It's not my stage. I can't play anything."),
             'Use': me => say(me, me.name === 'Anthony' ? (state.bandInvite ? "I'll go round by the keyboard." : "There's nothing to play up there.") : "I can't play anything. Not well, anyway."),
             'Pick up': me => say(me, "It's a stage.") } },
    BAR_STAGE.x0, BAR_STAGE.x1, 0, BAR_STAGE.h, BAR_STAGE.d1),
);
