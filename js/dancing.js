// Dancing: everyone's moves, and the music that plays along.

// ---------- Dancing ----------
// Everyone dances to the same beat (120 bpm), each in their own style.
// A pose says where the hips go (dx, drop), how far apart the feet are,
// how high the jump is, and the angles of both arms; the legs are then
// worked out so the feet stay planted (or land together after a jump).
const DANCE_LINES = {
  Dad: "Behold: the sprinkler!",
  Mom: "Watch and learn.",
  Anthony: "Initiating dance protocol.",
  Ava: "Cartwheels! Watch this!",
  Adriana: "Floss!",
};
const DANCE_SECONDS = 12;
function beatNow() { return tNow * 2; }

function isDancing(c) { return c.danceUntil > tNow && c.targetX === null; }

function startDance(c, quiet) {
  c.danceUntil = tNow + DANCE_SECONDS;
  if (!quiet) say(c, DANCE_LINES[c.name] || "Let's dance!");
}
// Dance: you dance. Dance again while dancing: everyone nearby joins in.
function danceVerb(me) {
  if (isHeld(me)) { say(me, "Not now!"); return; }
  if (me.inVent) { say(me, "In a VENT? I'd bonk my head."); return; }
  if (me.underCart) { say(me, "Under a room service cart? There's no room to dance under here."); return; }
  if (me.carriedBy || me.carrying) { say(me, me.carrying ? "Not while I'm carrying someone!" : "Not up here! I'll fall off."); return; }
  if (isDancing(me)) {
    for (const c of characters) {
      if (c !== me && c.room === me.room && c.targetX === null && !c.carriedBy && !c.carrying && !c.underCart && !c.inVent) startDance(c, true);
    }
    startDance(me, true);
    say(me, "Everybody dance!");
  } else {
    startDance(me);
  }
}

// right arm: 0 = hanging down, -PI/2 = straight out to the side, -PI = straight up.
// The left arm mirrors it (positive angles). Elbows bend relative to the upper arm.
function dancePose(c, B) {
  const P = { dx: 0, drop: 1, out: 0, jump: 0, head: 0, aR: -0.2, eR: 0.32, aL: 0.2, eL: -0.32 };
  const bounce = Math.abs(Math.sin(Math.PI * B));
  const PI = Math.PI;
  if (c.fan) {                          // a fan at the gig (gig.js): jumping on the beat, arms up, one fist pumping
    const B2 = B + c.fan * 0.37, hop = Math.abs(Math.sin(PI * B2)), pump = Math.sin(PI * B2 * 2);
    const v = c.fan % 2 ? { aR: -2.7 + pump * 0.25, eR: -0.2, aL: 2.7 - pump * 0.25, eL: 0.2 }       // both arms up in a V
                         : { aR: -2.9 + pump * 0.3, eR: -0.5 - pump * 0.4, aL: 0.5, eL: -1.6 };        // one fist pumping, the other hand on her hip
    return Object.assign(P, v, { jump: hop * 9, drop: 1.5 - hop, out: 2, head: Math.sin(PI * B2) * 1.5 });
  }
  switch (c.name) {
    case 'Dad': {                       // the sprinkler: hand behind the head, the other arm ticks across and swooshes back
      const step = Math.floor(B * 2) % 8;
      const sweep = step < 6 ? step / 5 : (7 - step) / 2;
      Object.assign(P, { drop: 1 + bounce * 2, out: 3, dx: (sweep - 0.5) * 4,
        aL: 2.45, eL: 2.15,
        aR: -1.25 - sweep * 0.5, eR: 0 });
      break;
    }
    case 'Mom': {                       // arms up, hips swaying side to side
      const sway = Math.sin(PI * B);
      Object.assign(P, { dx: sway * 6, drop: 0.5 + bounce * 1.5, out: 3, head: sway * 2,
        aR: -2.55 + sway * 0.25, eR: -0.75,
        aL: 2.55 + sway * 0.25, eL: 0.75 });
      break;
    }
    case 'Anthony': {                   // the robot: snaps between stiff poses on every half beat
      const H = PI / 2;
      const K = [
        { aR: -H, eR: -H, aL: 0.15, eL: 0, head: 0, dx: 0 },
        { aR: -H, eR: 0, aL: H, eL: H, head: 3, dx: 2 },
        { aR: -0.15, eR: 0, aL: H, eL: 0, head: 0, dx: 0 },
        { aR: -H, eR: H, aL: H, eL: -H, head: -3, dx: -2 },
      ][Math.floor(B * 2) % 4];
      Object.assign(P, K, { drop: 1.2, out: 2 });
      break;
    }
    case 'Adriana': {                   // the floss: both arms swing one way while the hips go the other
      const s = Math.sin(PI * B);
      Object.assign(P, { dx: -s * 5, drop: 0.8 + bounce * 0.8, out: 2,
        aR: s * 0.6, eR: 0, aL: s * 0.6, eL: 0 });
      break;
    }
    default:
      Object.assign(P, { drop: 1 + bounce * 1.5 });
  }
  return P;
}

// Two-bone leg: hip and ankle positions -> thigh angle and knee bend (knees go outward).
function legIK(hx, hy, ax, ay, T, S, side) {
  let dx = ax - hx, dy = ay - hy, D = Math.hypot(dx, dy);
  D = Math.min(D, T + S - 0.01);
  const a0 = Math.atan2(-dx, dy);
  const cosB = (T * T + D * D - S * S) / (2 * T * D), cosG = (S * S + D * D - T * T) / (2 * S * D);
  const b = Math.acos(clamp(cosB, -1, 1)), g = Math.acos(clamp(cosG, -1, 1));
  const a = a0 - side * b, shinA = a0 + side * g;
  return { a, k: shinA - a };
}

// the front view while dancing (drawn in the character's own coordinates, feet at y = 0)
function drawDancer(c, d, col, hipY0, headR) {
  if (c.name === 'Ava') { drawCartwheel(c, d, col, headR); return; }
  const P = dancePose(c, beatNow());
  const TR = torsoRadii(d);
  ctx.save();
  ctx.translate(0, -P.jump);
  const hipY = hipY0 + P.drop, spread = LEG_SPREAD(d);
  const legs = [-1, 1].map(side => {
    const hx = P.dx + side * spread;
    const { a, k } = legIK(hx, hipY, side * (spread + P.out), -d.footH, d.thigh, d.shin, side);
    return legPieces(hx, hipY, d, col, a, k, 0, true);
  });
  ctx.save();
  ctx.translate(P.dx, P.drop);
  const hips = hipsPiece(d, col, hipY0, true);
  ctx.restore();
  drawPieces([...legs[0].leg, ...legs[1].leg, hips], false);
  drawPieces([legs[0].foot], false);
  drawPieces([legs[1].foot], false);
  ctx.translate(P.dx, P.drop);
  drawTorso(d, col, hipY0);
  const shoulderY = hipY0 - TR.ry * 0.72, shoulderX = TR.rx * TR.sh + d.armW / 2 - 3;
  drawArm(shoulderX, shoulderY, d, col, P.aR, P.eR, false);
  drawArm(-shoulderX, shoulderY, d, col, P.aL, P.eL, false);
  if (c.headShape || c.ears) headBall(P.head, hipY0 - d.body - 2 - headR, headR, col.skin, c, 'front');
  else circle(P.head, hipY0 - d.body - 2 - headR, headR, col.skin);
  if (c.face) drawFaceOn(c, P.head, hipY0 - d.body - 2 - headR, headR, 'front');   // (the fans have faces and hair: gig.js)
  ctx.restore();
}

// Ava's a gymnast: she cartwheels. One cartwheel every two beats, over one way and back the next, each
// landed in a star with her arms up. She turns about her hips, a star shape: arms straight up and out,
// legs wide; her hips ride lower when she's on her feet and higher when she's on her hands, so she rolls
// along the floor like a wheel.
function drawCartwheel(c, d, col, headR) {
  const cyc = beatNow() / 2, n = Math.floor(cyc), p = cyc - n, dir = n % 2 ? -1 : 1;
  const e = Math.min(p / 0.8, 1), turn = 0.5 - 0.5 * Math.cos(Math.PI * e);   // (the last bit of each one: landed, arms up)
  const LEG = 0.45, ARM = 2.6, TR = torsoRadii(d), shY = -TR.ry * 0.72, shX = TR.rx * TR.sh + d.armW / 2 - 3;
  const legR = (d.thigh + d.shin) * Math.cos(LEG) + d.footH, armR = -shY + (d.upperArm + d.lowerArm + d.hand) * -Math.cos(ARM);
  const th = dir * 2 * Math.PI * turn, H = legR + (armR - legR) * (1 - Math.cos(th)) / 2;
  ctx.save();
  ctx.translate(dir * 34 * (2 * turn - 1), -H);
  ctx.rotate(th);
  const legs = [-1, 1].map(side => legPieces(side * LEG_SPREAD(d), 0, d, col, -side * LEG, 0, 0));
  drawPieces([...legs[0].leg, ...legs[1].leg, hipsPiece(d, col, 0, true)], false);
  drawPieces([legs[0].foot], false);
  drawPieces([legs[1].foot], false);
  drawTorso(d, col, 0);
  drawArm(shX, shY, d, col, -ARM, 0, false);
  drawArm(-shX, shY, d, col, ARM, 0, false);
  headBall(0, -d.body - 2 - headR, headR, col.skin);
  ctx.restore();
}

// ---------- Dance music: a little synthesized groove, in time with the dancing ----------
let lastStep = -1;
function noiseBuffer(ac) {
  if (!noiseBuffer.buf) {
    const b = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer.buf = b;
  }
  return noiseBuffer.buf;
}
function drum(ac, kind, t) {
  const g = ac.createGain();
  g.connect(ac.destination);
  if (kind === 'kick') {
    const o = ac.createOscillator();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); o.start(t); o.stop(t + 0.32);
    return;
  }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter();
  n.buffer = noiseBuffer(ac);
  f.type = kind === 'hat' ? 'highpass' : 'bandpass';
  f.frequency.value = kind === 'hat' ? 7000 : 1500;
  const len = kind === 'hat' ? 0.05 : 0.14, vol = kind === 'hat' ? 0.12 : 0.3;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  n.connect(f); f.connect(g); n.start(t); n.stop(t + len + 0.02);
}
function bassNote(ac, midi, t) {
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  f.type = 'lowpass'; f.frequency.value = 600;
  g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(f); f.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + 0.25);
}
const BASS = [40, 0, 52, 40, 0, 43, 45, 47, 40, 0, 52, 40, 0, 47, 45, 43];
// called every frame: plays the next eighth note whenever someone in view is dancing
function updateDanceMusic() {
  const step = Math.floor(tNow * 4);              // eighth notes at 120 bpm
  if (step === lastStep) return;
  lastStep = step;
  const room = activeChar().room;
  if (!characters.some(c => c.room === room && isDancing(c))) return;
  if (cutscene && cutscene.kind === 'gig') return;   // (the band's playing: gig.js)
  const ac = audioCtx;                            // only once the player has clicked (browsers require it)
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + 0.01, i = step % 16;
  if (i % 4 === 0 || i === 10) drum(ac, 'kick', t);
  if (i % 8 === 4) drum(ac, 'clap', t);
  drum(ac, 'hat', t);
  if (BASS[i]) bassNote(ac, BASS[i], t);
}
