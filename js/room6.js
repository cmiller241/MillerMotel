// Room 6, upstairs: Skye Malone's. She's a famous volleyball player (two gold medals), stuck
// at the motel because her team bus broke down. Her door is ajar: you can walk right in.
// Her game jersey hangs framed on the wall, and she has a spare volleyball. She'll give it to
// anyone who can keep a rally going with her: only Ava can. With it, Ava can hit things from
// across a room (volleyAt): a spot can say what happens with spot.volley(me).
// Its door is on the hall's right wall, so (like Room 3) the door is in this room's left wall.
// Built like Room 9 (the same box, MR).

const R6_DOOR = { d0: 55, d1: 125, h: 190 };               // in the left wall
const R6_HALL_AT = -130;                                    // its door along the hall's right wall
const R6_DRESSER = { x0: 190, x1: 300, d0: 0, d1: 34, h: 72 };     // medals over it, a trophy on it
const R6_JERSEY = { x0: 318, x1: 410, h0: 108, h1: 206 };          // framed, on the back wall
const R6_BED = { x0: 570, x1: 770, d: 100 };
const R6_BALL = { x: 548, d: 128 };                                 // the spare, on the floor at the foot of the bed
const R6_RALLY = { x: 640, d: 138 };
const R6_WIN = { d0: 40, d1: 120, h0: 104, h1: 200 };               // in the right wall, over the bed
const VB_R = 15;                                                    // a volleyball's radius: as big as Ava's head (person units)                                // where you stand to rally with her
const SKYE = {
  name: 'Skye', room: 'room6', at: { x: 486, d: 122 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#7ac8ff',
  colors: { shirt: '#1f6fb8', pants: '#1a2030', skin: '#a8714c', shoe: '#f2f2f2', number: '12' },   // her jersey, warm-up pants
  dims: makeDims({ head: 21, body: 50, upperArm: 29, lowerArm: 27, armW: 11, torsoW: 0.52, waist: 0.8, hand: 10,
                   thigh: 48, shin: 46, legW: 13, footW: 24, footH: 9 }),
  face: { style: 'classic', eyes: 'open', mouth: 'smile', nose: 'button', lashes: true, lips: '#8a3a40',
          hair: { color: '#2a1810', kind: 'ponytail', band: '#ffd23a' } },
  pose: 'set',                                                     // hands up, setting the ball to herself
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(SKYE);

ITEMS.volleyball = {
  name: 'Volleyball', wscale: 0.5,
  desc: "Skye Malone's spare volleyball. White, blue and yellow, and signed in marker.",
  read: "Signed in marker: 'Keep it off the floor! - Skye Malone #12'",
  verbs: { 'Push': me => say(me, me.name === 'Ava' ? "*bump... bump... bump...* Still got it." : "*bonk* Ow. My face."),
           'Talk to': me => say(me, me.name === 'Ava' ? "You and me, ball. We're gonna hit some stuff." : "...Wilson?") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -14, 14, 0, Math.PI * 2); ctx.fillStyle = '#f6f4ee'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#2a6ac8'; ctx.beginPath(); ctx.ellipse(-8, -18, 7, 16, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c83a'; ctx.beginPath(); ctx.ellipse(9, -6, 7, 16, -0.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, -14, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(-14, -26, 20, 0.2, 1.2); ctx.stroke(); ctx.beginPath(); ctx.arc(14, 0, 20, Math.PI + 0.2, Math.PI + 1.2); ctx.stroke();
  },
};

function drawRoom6() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#5a6270');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#7a8ea8');               // walls: a tired motel blue
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#7a8ea8');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#8a9eb6');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 96, 0], [X0, 96, 0]], '#5e7290');             // darker paneling below the chair rail
  for (const X of [X0, X1]) mrQuad([[X, 0, 0], [X, 96, 0], [X, 96, D + 40], [X, 0, D + 40]], '#566a86');
  ctx.strokeStyle = 'rgba(20,30,50,0.25)'; ctx.lineWidth = 1.5;
  for (let x = X0 + 40; x < X1; x += 40) { const r = mrRect(x, x + 1, 12, 88, 0); ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0], r[1] + r[3]); ctx.stroke(); }
  for (const X of [X0, X1]) mrQuad([[X, 94, 0], [X, 100, 0], [X, 100, D + 40], [X, 94, D + 40]], '#c8d4e4');   // the chair rail
  mrQuad([[X0, 94, 0], [X1, 94, 0], [X1, 100, 0], [X0, 100, 0]], '#c8d4e4');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#4a5a52');       // carpet, flecked
  { let seed = 21; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 160; i++) { const [px, py] = hallPt(X0 + rnd() * (X1 - X0), 0, rnd() * (D + 40)), k = 1 / hallZ(0);
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)'; ctx.fillRect(px, py, 2 * k, 1.2 * k); } }
  // the window in the right wall, blinds half shut: the parking lot, and the glow of the ice machine
  { const { d0, d1, h0, h1 } = R6_WIN;
    mrQuad([[X1, h0 - 8, d0 - 6], [X1, h0 - 8, d1 + 6], [X1, h1 + 8, d1 + 6], [X1, h1 + 8, d0 - 6]], '#e8e8ee');
    mrQuad([[X1, h0, d0], [X1, h0, d1], [X1, h1, d1], [X1, h1, d0]], '#101a30');
    glow(() => { const [gx, gy] = hallPt(X1, h0 + 20, d0 + 30); ctx.fillStyle = 'rgba(120,200,255,0.5)'; ctx.fillRect(gx - 3, gy - 6, 6, 8); });   // the ice machine, far off
    for (let h = h0 + 4; h < h1; h += 8) mrQuad([[X1, h, d0], [X1, h, d1], [X1, h + (h > (h0 + h1) / 2 ? 5.5 : 3), d1], [X1, h + (h > (h0 + h1) / 2 ? 5.5 : 3), d0]], '#d8dce4');   // slats: open below, shut above
    mrQuad([[X1, h0 - 4, d0 - 4], [X1, h0 - 4, d1 + 4], [X1, h0, d1 + 4], [X1, h0, d0 - 4]], '#f2f2f6'); }
  for (const [x, h] of [[462, 214], [500, 226], [478, 236], [520, 208]]) {           // scuffs on the wall where she's been setting the ball
    const [px, py] = hallPt(x, h, 0); ctx.fillStyle = 'rgba(60,60,70,0.25)'; ctx.beginPath(); ctx.ellipse(px, py, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  mrTrim('#e8e8ee', '#c8d4e4');
  mrCorners();
  // the door to the hall, in the left wall: open a crack (or wide)
  mrQuad([[X0, 0, R6_DOOR.d0 - 5], [X0, 0, R6_DOOR.d1 + 5], [X0, R6_DOOR.h + 8, R6_DOOR.d1 + 5], [X0, R6_DOOR.h + 8, R6_DOOR.d0 - 5]], '#d8cfc0');
  mrQuad([[X0, 0, R6_DOOR.d0], [X0, 0, R6_DOOR.d1], [X0, R6_DOOR.h, R6_DOOR.d1], [X0, R6_DOOR.h, R6_DOOR.d0]], '#2e3b36');   // the hall
  mrQuad([[X0, 0, R6_DOOR.d0], [X0, 0, R6_DOOR.d1], [X0, 98, R6_DOOR.d1], [X0, 98, R6_DOOR.d0]], '#33200f');
  const swing = state.room6DoorOpen ? 66 : 26;
  mrQuad([[X0, 0, R6_DOOR.d0], [X0 + swing, 0, R6_DOOR.d0 + (state.room6DoorOpen ? 0 : 58)], [X0 + swing, R6_DOOR.h, R6_DOOR.d0 + (state.room6DoorOpen ? 0 : 58)], [X0, R6_DOOR.h, R6_DOOR.d0]], '#7a5030');

  // the dresser: a trophy on it, and her medals hanging on the wall above
  mrBox(R6_DRESSER.x0, R6_DRESSER.x1, R6_DRESSER.d0, R6_DRESSER.d1, R6_DRESSER.h, '#6a4630', '#5a3a24', '#4a3020');
  for (const h of [18, 44]) { const r = mrRect(R6_DRESSER.x0 + 8, R6_DRESSER.x1 - 8, h, h + 20, R6_DRESSER.d1); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2; ctx.strokeRect(r[0], r[1], r[2], r[3]); }
  for (const [x, col] of [[218, '#f2c83a'], [246, '#f2c83a'], [274, '#c8ccd4']]) {   // two golds and a silver, on ribbons
    const [tx, ty] = hallPt(x, 178, 0), [bx, by] = hallPt(x, 136, 0);
    ctx.strokeStyle = '#2a6ac8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx - 6, ty); ctx.lineTo(bx, by); ctx.lineTo(tx + 6, ty); ctx.stroke();
    glow(() => circle(bx, by + 6, 8, col));
  }
  { const [tx, ty] = hallPt(270, R6_DRESSER.h, 16);                                   // the trophy: a little gold girl, spiking a ball
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(tx - 9, ty - 8, 18, 8);
    ctx.fillStyle = '#e8b830'; ctx.fillRect(tx - 3, ty - 30, 6, 22); circle(tx, ty - 34, 5, '#e8b830');
    ctx.strokeStyle = '#e8b830'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + 2, ty - 27); ctx.lineTo(tx + 10, ty - 44); ctx.stroke();
    circle(tx + 13, ty - 49, 4, '#f6f4ee'); }
  { const [px, py] = hallPt(215, R6_DRESSER.h, 14);                                    // a roll of ankle tape
    ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.ellipse(px, py - 4, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke(); }

  // her game jersey, framed: MALONE 12
  { const J = R6_JERSEY, r = mrRect(J.x0, J.x1, J.h0, J.h1, 0);
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.fillStyle = '#d8dce8'; ctx.fillRect(r[0] + 5, r[1] + 5, r[2] - 10, r[3] - 10);
    const cx = r[0] + r[2] / 2, top = r[1] + 14, w = r[2] * 0.62, h = r[3] * 0.66;
    ctx.fillStyle = '#1f6fb8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.beginPath();                                                                   // a jersey shape: sleeves, collar, body
    ctx.moveTo(cx - w * 0.2, top); ctx.quadraticCurveTo(cx, top + 9, cx + w * 0.2, top);
    ctx.lineTo(cx + w * 0.5, top + 8); ctx.lineTo(cx + w * 0.56, top + 24); ctx.lineTo(cx + w * 0.36, top + 26);
    ctx.lineTo(cx + w * 0.36, top + h); ctx.lineTo(cx - w * 0.36, top + h); ctx.lineTo(cx - w * 0.36, top + 26);
    ctx.lineTo(cx - w * 0.56, top + 24); ctx.lineTo(cx - w * 0.5, top + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2c83a'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MALONE', cx, top + 18);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('12', cx, top + h * 0.62);
    ctx.strokeStyle = '#16121e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 20, top + h * 0.75); ctx.bezierCurveTo(cx - 8, top + h * 0.55, cx + 4, top + h * 0.95, cx + 22, top + h * 0.7); ctx.stroke();   // her signature
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(cx - 18, r[1] + r[3] - 14, 36, 6); }      // a little plaque

  // a poster of her, mid-spike
  { const r = mrRect(604, 664, 120, 202, 0);
    ctx.fillStyle = '#1a2a4a'; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.fillStyle = '#f2c83a'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SKY HIGH', r[0] + r[2] / 2, r[1] + 10);
    const px = r[0] + r[2] * 0.5, py = r[1] + r[3] * 0.62;
    ctx.strokeStyle = '#1f6fb8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px, py + 18); ctx.lineTo(px, py - 4); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#a8714c'; ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px + 12, py - 22); ctx.stroke();
    circle(px - 1, py - 11, 5, '#a8714c'); circle(px + 15, py - 28, 4, '#f6f4ee'); }

  // the bed, a duffel bag on it
  mrBox(R6_BED.x0, R6_BED.x1, 0, 6, 90, '#4a3a2a', '#5a4632', '#3a2c20');
  mrBox(R6_BED.x0 - 2, R6_BED.x1 + 2, 6, R6_BED.d, 40, '#e8e4dc', '#3a5a8a', '#2e4a72');
  mrBox(R6_BED.x0 + 10, R6_BED.x0 + 84, 10, 30, 52, '#f2efe6', '#e8e2d4', '#d8d2c4', 40);
  mrBox(R6_BED.x0 + 100, R6_BED.x0 + 174, 14, 62, 62, '#1f6fb8', '#1a5a9a', '#164a82', 40);   // the duffel
  { const r = mrRect(R6_BED.x0 + 100, R6_BED.x0 + 174, 48, 54, 62); ctx.fillStyle = '#f2c83a'; ctx.fillRect(r[0], r[1], r[2], r[3]); }

  if (!state.taken.volleyball) { const b = r6Ball(); solid(() => drawVolleyball(b.x, b.y - b.r, b.r, 0.5)); }
  if (SKYE.room === 'room6') {
    live(() => {                                                       // setting the ball to herself, over and over
      placeNPC(SKYE);
      const busy = !watching(SKYE, 'room6') || VB.rally, st = busy ? { u: 0, reach: 1, dip: 0 } : skyeSet(tNow);
      SKYE.setReach = st.reach; SKYE.setDip = st.dip;
      solid(() => drawCharacter(SKYE, { still: true, fresh: true }));
      if (busy) return;
      const s = charScale(SKYE), by = skyeBallAt(st);
      drawVolleyball(SKYE.x, SKYE.y + by * s, VB_R * s, st.u < SET_CATCH ? st.u * 7 : SET_CATCH * 7);
    });
  }
}
// Her rhythm, one set every SET_PERIOD seconds: push the ball up (arms straight, legs straight), let
// the arms come back down to ready as it flies, then bend the knees and elbows as it drops, cushion it
// in her fingertips, and spring up through the legs and arms to push it again.
const SET_PERIOD = 1.2, SET_CATCH = 0.7, SET_LOW = 0.84, SET_DIP = 7, SET_H = 60;
function setEase(x) { return 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1)); }
function skyeSet(t) {
  const u = (t / SET_PERIOD) % 1;
  if (u < SET_CATCH) return { u, reach: 1 - 0.65 * setEase((u - 0.12) / (SET_CATCH - 0.12)), dip: SET_DIP * 0.5 * setEase((u - 0.45) / (SET_CATCH - 0.45)) };
  if (u < SET_LOW) { const k = setEase((u - SET_CATCH) / (SET_LOW - SET_CATCH)); return { u, reach: 0.35 * (1 - k), dip: SET_DIP * (0.5 + 0.5 * k) }; }
  const k = setEase((u - SET_LOW) / (1 - SET_LOW));
  return { u, reach: k, dip: SET_DIP * (1 - k) };
}
// the ball's center, resting on her fingertips (her own units, from her feet: up is negative)
function skyeHandBall(reach, dip) {
  const d = SKYE.dims, TR = torsoRadii(d), sh = -d.footH - d.shin - d.thigh + dip - TR.ry * 0.72, a = setArm(reach);
  return sh + d.upperArm * Math.cos(a.A) + (d.lowerArm + d.hand) * Math.cos(a.A + a.E) - VB_R * 0.4;
}
function skyeBallAt(st) {
  if (st.u >= SET_CATCH) return skyeHandBall(st.reach, st.dip);                   // in her hands
  const p = st.u / SET_CATCH, y0 = skyeHandBall(1, 0), c = skyeSet(SET_CATCH * SET_PERIOD), y1 = skyeHandBall(c.reach, c.dip);
  return y0 + (y1 - y0) * p - 4 * SET_H * p * (1 - p);                             // up and back down
}
function r6Ball() { const p = r6BallAt(), r = VB_R * scaleAt('room6', p.y); return { x: p.x, y: p.y, r }; }   // the spare, Ava's-head size
function r6BallAt() { const [x, y] = hallPt(R6_BALL.x, 0, R6_BALL.d); return { x, y, k: 1 / hallZ(R6_BALL.d) }; }
function room6Lights(t) {
  const [lx, ly] = hallPt(480, 230, 100);
  const [wx, wy] = hallPt(MR.X1, 150, 80);
  return [{ x: lx, y: ly, r: 640, i: 0.85, c: WARM }, { x: wx - 20, y: wy, r: 220, i: 0.3, c: MOON }];
}

// ---- volleyballs in the air ----
// A ball flies from one point to another (functions, so it follows people who move), over an arc.
const VB = { rally: false, flights: [], hits: 0 };
function launchBall(room, from, to, dur, peak, onLand) { VB.flights.push({ room, from, to, t0: tNow, dur, peak, onLand }); }
function updateVolleyballs() {
  for (const b of VB.flights.slice()) if (tNow - b.t0 >= b.dur) { VB.flights.splice(VB.flights.indexOf(b), 1); if (b.onLand) b.onLand(); }
}
function drawVolleyball(x, y, r, spin) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(spin || 0);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#f6f4ee'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#2a6ac8'; ctx.beginPath(); ctx.ellipse(-r * 0.55, -r * 0.3, r * 0.5, r * 1.1, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c83a'; ctx.beginPath(); ctx.ellipse(r * 0.6, r * 0.5, r * 0.5, r * 1.1, -0.9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(1, r * 0.18); ctx.stroke();
  ctx.restore();
}
function drawVolleyballs(room) {
  for (const b of VB.flights) {
    if (b.room !== room) continue;
    const t = clamp((tNow - b.t0) / b.dur, 0, 1), [ax, ay, ar] = b.from(), [bx, by, br] = b.to();
    drawVolleyball(ax + (bx - ax) * t, ay + (by - ay) * t - 4 * b.peak * t * (1 - t), ar + (br - ar) * t, (tNow - b.t0) * 9);
  }
}
// keep speech balloons off the ball's path, so you can see it fly (ui.js)
bubbleKeepClear.push(room => VB.flights.filter(b => b.room === room).map(b => {
  const [ax, ay, ar] = b.from(), [bx, by, br] = b.to(), r = Math.max(ar, br) + 6;
  return [Math.min(ax, bx) - r - camX, Math.min(ay, by) - b.peak - r + viewY, Math.max(ax, bx) + r - camX, Math.max(ay, by) + r + viewY];
}));
// just over someone's head, where their hands meet the ball: [x, y, ball radius]
function handsTop(c) {
  if (c.at) placeNPC(c);
  const s = charScale(c);
  return [c.x, c.y - ((typeof rideLift === 'function' ? rideLift(c) : 0) + c.dims.height + 18 + VB_R) * s, VB_R * s];
}
function spotCenter(spot) {
  if (spot.poly) { const p = spot.poly; return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; }
  return [spot.x + spot.w / 2, spot.y + spot.h / 2];
}

// ---- Skye ----
const SKYE_TALK = [
  ["Hi! Have you seen a dog?", "Big, white, super fluffy? Yeah! He came in barking, wanted in on my wall sets. I gave him ONE bump. Then he was off down the hall."],
  ["Who are you?", "Skye Malone. Two gold medals, one bad knee, and a team bus with a busted axle. So: this motel. Glamorous, right?"],
  ["Why's your door open?", "Fresh air. And so I can hear the ice machine. It's the most exciting thing on this floor."],
  ["What's the other volleyball for?", "That's my spare. It goes to anybody who can keep a rally going with me. Most people can't. Want to try? Just grab it."],
  ["Any tips?", "Soft hands, quick feet, and call the ball. LOUD. If you don't yell 'MINE!', it isn't yours."],
  ["Are you famous?", "Eh. Famous enough that people ask me to sign volleyballs. Not famous enough that this motel has room service."],
];
function talkToSkye(me) {
  if (state.vbGiven && me.name === 'Ava' && SKYE.talks % 3 === 0) {
    SKYE.talks++;
    say(me, "How do I hit something from really far away?");
    setTimeout(() => say(SKYE, "Same as up close, champ. Eyes on the target, step, swing. Then yell something cool."), 1500);
    return;
  }
  converse(me, SKYE, SKYE_TALK);
}
function giveToSkye(me, item) {
  if (item === 'volleyball') { say(SKYE, "Nah, that's yours now, champ. You earned it."); return; }
  const lines = {
    duck: "Ha! Cute. He'd make a great team mascot. Keep him.",
    spraytan: "Thanks, but I get plenty of sun at beach tournaments.",
    picklepainting: "A pickle? ...Honestly, it's growing on me. Still, you keep it.",
  };
  say(SKYE, lines[item] || "That's sweet, but I'm all set. Unless it's a new knee.");
}
function skyeHere() { return watching(SKYE, 'room6'); }

// Rally with her for the spare. Ava can keep it going. Nobody else can.
const RALLY_TOUCHES = 8;
const RALLY_FAILS = {
  Dad: "Got it! Got it! ...*BONK* Didn't have it.",
  Mom: "Ow! My nails! ...Who throws a ball at a person's FACE?",
  Anthony: "*BONK* ...I'm more of a drums guy.",
  Adriana: "*BONK* Theory: the ball has something against me.",
};
function tryForSpare(me) {
  if (state.taken.volleyball) return;
  if (!skyeHere()) {                                                   // she's out cold: just take it
    say(me, isKO(SKYE) ? "Sorry, Skye. I'm borrowing this." : "Nobody's watching...");
    setTimeout(() => pickUpItem(me, 'volleyball'), 1200);
    return;
  }
  if (VB.rally) return;
  VB.rally = true;
  say(SKYE, me.name === 'Ava' && !VB.tried ? "Ooh, you want the spare? You gotta earn it. Rally with me: no drops. Ready?"
                                           : "You want the spare? Gotta earn it. Keep a rally going with me. Ready?");
  VB.tried = true;
  setTimeout(() => startRally(me), 2600);
}
function startRally(me) {
  if (!skyeHere() || me.room !== 'room6' || isKO(me)) { VB.rally = false; return; }
  me.facing = -1; me.pose = 'set';
  const fly = (fromSkye, n) => launchBall('room6', () => handsTop(fromSkye ? SKYE : me), () => handsTop(fromSkye ? me : SKYE), 0.75, 70, () => land(!fromSkye, n + 1));
  const land = (atSkye, n) => {
    if (!atSkye && me.name !== 'Ava') { flub(me); return; }
    if (n >= RALLY_TOUCHES) { wonRally(me); return; }
    if (!atSkye && n % 2) say(me, ['Mine!', 'Got it!', 'MINE!', 'Easy!'][(n >> 1) % 4]);
    if (atSkye && n === 4) say(SKYE, "Ooh, nice hands!");
    fly(atSkye, n);
  };
  fly(true, 0);
}
function flub(me) {                                                     // it bonks off them and rolls back to her
  say(me, RALLY_FAILS[me.name] || "*BONK*");
  const feet = () => [me.x + 34 * charScale(me), me.y - 6, 6 * charScale(me)];
  launchBall('room6', () => handsTop(me), feet, 0.45, 20, () => launchBall('room6', feet, () => handsTop(SKYE), 0.9, 40, () => {
    me.pose = null; VB.rally = false;
    say(SKYE, "Ooh. Rough. Sorry, the spare stays here till somebody keeps a rally going with me.");
  }));
}
function wonRally(me) {
  me.pose = null; VB.rally = false;
  setState({ vbGiven: true });
  say(SKYE, "EIGHT! No drops! Kid, you've got the hands. Here, the spare's yours. With a serve like that, you could hit anything from across the room.");
  setTimeout(() => pickUpItem(me, 'volleyball'), 4200);
  setTimeout(() => say(me, "Thank you, thank you, THANK YOU!"), 6400);
}

// ---- hitting things with it, from anywhere ----
// Using the volleyball on something: only Ava can, and she does it from where she stands.
const VB_ONLY_AVA = {
  Dad: "Me? Volleyball? I'd throw my back out. Ava's the volleyball star.",
  Mom: "I'd break a nail. Ava's the volleyball player in this family.",
  Anthony: "I'm a drummer, not a hitter. Give it to Ava.",
  Adriana: "Theory: if I hit it, it comes straight back and hits me. Ava should do it.",
};
const VB_NPC_HIT = {
  Clerk: "OW! Sacre... I mean: OW! Who threw that?!",
  'Security guard': "HEY! Was that a VOLLEYBALL? Who's throwing volleyballs?",
  Harold: "Oof! Goodness. Fine arm on you, though.",
  Painter: "Ow. ...Pain. At last, something real.",
  Rocker: "WHOA! Gnarly spike, {dude}!",
  Skye: "Ha! Nice one! Now do it on purpose.",
  Lifeguard: "Hey! No ball games in the pool area! ...Nice hit, though.",
  'Old woman': "Ooh! Was that a hailstone, dear?",
  Kid: "Again! AGAIN!",
};
const VB_HIT_LINES = ["*THWACK!* Bullseye. Nothing happened, but that was a perfect serve.",
                      "*BONK!* Nailed it. Didn't do anything. Still counts.",
                      "*POW!* Right on target. Skye would be proud."];
function volleyAt(me, spot) {
  if (me.name !== 'Ava') { say(me, VB_ONLY_AVA[me.name] || "Ava's the volleyball player."); return; }
  if (VB.flights.some(b => b.room === me.room)) return;               // (one at a time)
  const room = me.room, [tx, ty] = spotCenter(spot), r0 = handsTop(me)[2], target = () => [tx, ty, r0 * 0.85];
  me.pose = 'spike';
  say(me, "MINE!");
  launchBall(room, () => handsTop(me), target, 0.6, 50, () => {
    const n = spot.npc;
    if (spot.volley) spot.volley(me);
    else if (n && isKO(n)) say(me, "*BONK.* Didn't even wake up.");
    else if (n) say(n, (VB_NPC_HIT[n.name] || "Ow! Hey!").replace('{dude}', 'little rocker'));
    else say(me, VB_HIT_LINES[VB.hits++ % VB_HIT_LINES.length]);
    launchBall(room, target, () => handsTop(me), 0.7, 60, () => { me.pose = null; });
  });
}

// ---- the door, from the hall and from inside ----
function setRoom6Door(open) {
  setState({ room6DoorOpen: open });
  delete hallPics.right;                    // repaint the hall's right wall
}
function hallToRoom6(me) {
  if (!state.room6DoorOpen) setRoom6Door(true);
  me.room = 'room6';
  me.x = 110; me.y = 356; me.facing = 1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
  if (!SKYE.metOnce && skyeHere()) {
    SKYE.metOnce = true;
    setTimeout(() => say(SKYE, "Oh, hey! Door's open, come on in. Mind the ball."), 900);
    if (me.name === 'Ava') {
      setTimeout(() => say(me, "No. WAY. You're SKYE MALONE! I have your poster! I play volleyball too!"), 3400);
      setTimeout(() => say(SKYE, "Ha! A fan! And a player! Well, come on in, teammate."), 7400);
    }
  }
}
function room6ToHall(me) {
  const p = hallAt3('right', R6_HALL_AT, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = -1;
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
function room6HallVerbs() {
  return {
    'Open': me => { if (state.room6DoorOpen) say(me, "It's already open."); else setRoom6Door(true); },
    'Push': me => { if (state.room6DoorOpen) say(me, "It's already open."); else setRoom6Door(true); },
    'Close': me => say(me, "Somebody's in there. I'll leave it how it was."),
    'Unlock': me => say(me, "It's not even locked. It's open a crack."),
    'Go': hallToRoom6,
    'Read': me => say(me, "Room 6. Someone's stuck a little volleyball sticker under the number."),
  };
}
function room6HallDesc() {
  return state.room6DoorOpen ? "Room 6's door is wide open. *Thump... thump... thump.*"
                             : "Room 6. The door's open a crack. Something in there goes *thump... thump... thump*, steady as a clock.";
}
function paintRoom6Door(u, G) {                       // on the hall's wall picture: ajar, or wide open
  ctx.fillStyle = '#2a180f'; ctx.fillRect(u - 58, G - 228, 116, 228);
  if (state.room6DoorOpen) {
    glow(() => { ctx.fillStyle = '#b8c8e0'; ctx.fillRect(u - 49, G - 219, 98, 219); });
    ctx.fillStyle = '#4a5a52'; ctx.fillRect(u - 49, G - 30, 98, 30);
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u + 33, G - 219, 16, 219); return true;
  }
  glow(() => { ctx.fillStyle = '#b8c8e0'; ctx.fillRect(u + 31, G - 219, 18, 219); });
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u - 49, G - 219, 80, 219);              // open a crack: a strip of light down the side
  ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 3;
  ctx.strokeRect(u - 40, G - 206, 62, 74); ctx.strokeRect(u - 40, G - 120, 62, 104);
  ctx.fillStyle = '#d9b44a'; ctx.beginPath(); ctx.arc(u + 22, G - 112, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(u - 19, G - 200, 20, 24);
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('6', u - 9, G - 187);
  circle(u - 9, G - 166, 4, '#f6f4ee');                                          // the little volleyball sticker
  return true;
}

rooms.room6 = {
  label: 'Room 6', width: W, draw: drawRoom6, lights: room6Lights,
  ambient: [0.36, 0.36, 0.38], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    npcSpot(SKYE, { walkX: 560, walkY: 366, gone: () => SKYE.room !== 'room6',
      koDesc: "Skye's out cold on the carpet, still curled around her volleyball like it's a teddy bear.",
      koVerbs: { 'Pick up': me => say(me, "She's a professional athlete. I can't lift her. I can barely lift ME.") },
      desc: "A tall woman in a blue number 12 jersey, setting a volleyball to herself. Over and over. She never misses.",
      verbs: { 'Talk to': talkToSkye, 'Give': giveToSkye,
               'Pick up': me => say(SKYE, "Ha! Nobody's lifting me, kid. I'm all legs."),
               'Push': me => say(SKYE, "Whoa! Good thing I've got a low center of gravity."),
               'Pull': me => say(SKYE, "I'm good right here, thanks."),
               'Fix': me => say(SKYE, "Unless you can fix a knee, I'm good. Or a bus.") } }),
    itemSpot('volleyball', r6BallAt, () => { const [x, y] = hallPt(R6_RALLY.x, 0, R6_RALLY.d); return { x, y }; }, {
      desc: "A spare volleyball, on the floor by the bed. It's signed.",
      get x() { const b = r6Ball(); return b.x - b.r * 1.3; }, get y() { const b = r6Ball(); return b.y - b.r * 2.4; },
      get w() { return r6Ball().r * 2.6; }, get h() { return r6Ball().r * 2.6; },
      verbs: { 'Pick up': tryForSpare, 'Use': tryForSpare, 'Push': tryForSpare,
               'Read': me => say(me, "Signed in marker: 'Keep it off the floor! - Skye Malone #12'") } }),
    { name: 'Jersey', get x() { return mrRect(R6_JERSEY.x0, R6_JERSEY.x1, R6_JERSEY.h0, R6_JERSEY.h1, 0)[0]; }, get y() { return mrRect(R6_JERSEY.x0, R6_JERSEY.x1, R6_JERSEY.h0, R6_JERSEY.h1, 0)[1]; },
      get w() { return mrRect(R6_JERSEY.x0, R6_JERSEY.x1, R6_JERSEY.h0, R6_JERSEY.h1, 0)[2]; }, get h() { return mrRect(R6_JERSEY.x0, R6_JERSEY.x1, R6_JERSEY.h0, R6_JERSEY.h1, 0)[3]; },
      walkX: 364, walkY: 352,
      desc: "A volleyball jersey in a frame: MALONE, number 12, signed across the number. The little plaque says 'GOLD MEDAL MATCH'.",
      verbs: { 'Read': me => say(me, "'MALONE 12'. And a plaque: 'GOLD MEDAL MATCH'."),
               'Pick up': me => skyeHere() ? say(SKYE, "That's my gold medal jersey, kiddo. It stays on the wall. It goes everywhere I go.") : say(me, "It's hers. I'm not taking her gold medal jersey."),
               'Use': me => say(me, me.name === 'Ava' ? "Someday I'm gonna have one of these." : "It's behind glass.") } },
    { name: 'Medals', get x() { return hallPt(206, 0, 0)[0]; }, get y() { return hallPt(0, 182, 0)[1]; }, get w() { return hallPt(286, 0, 0)[0] - hallPt(206, 0, 0)[0]; }, h: 60,
      walkX: 250, walkY: 352,
      desc: "Two gold medals and a silver, hanging on blue ribbons. And a trophy: a little gold girl, spiking a ball.",
      verbs: { 'Pick up': me => skyeHere() ? say(SKYE, "Earned 'em. Can't have 'em. But you could go earn your own.") : say(me, "Those are hers. She earned them."),
               'Read': me => say(me, "The silver one says 'WE'LL GET 'EM NEXT TIME'. Somebody scratched it in with a key.") } },
    { name: 'Poster', get x() { return mrRect(604, 664, 120, 202, 0)[0]; }, get y() { return mrRect(604, 664, 120, 202, 0)[1]; }, get w() { return mrRect(604, 664, 120, 202, 0)[2]; }, get h() { return mrRect(604, 664, 120, 202, 0)[3]; },
      walkX: 634, walkY: 352,
      desc: "A poster of Skye, mid-spike: 'SKY HIGH'. She hung up her own poster. In a motel.",
      verbs: { 'Read': me => skyeHere() ? (say(me, "'SKY HIGH'."), setTimeout(() => say(SKYE, "My agent makes me carry those. ...Okay, I put it up myself."), 1500)) : say(me, "'SKY HIGH'."),
               'Pick up': me => say(me, "It's taped up. With athletic tape.") } },
    { name: 'Window', get poly() { const { d0, d1, h0, h1 } = R6_WIN; return [hallPt(MR.X1, h0, d0), hallPt(MR.X1, h0, d1), hallPt(MR.X1, h1, d1), hallPt(MR.X1, h1, d0)]; },
      walkX: 740, walkY: 360,
      desc: "A window with the blinds half shut. Out there: the parking lot, and the blue glow of the ice machine.",
      verbs: { 'Open': me => say(me, "It doesn't open. Motel windows never do."),
               'Pull': me => say(me, "*zzzip*... *CRASH*. The blinds came straight back down. I'll leave them."),
               'Push': me => say(me, "The blinds rattle. That's all they do.") } },
    { name: 'Bed', get poly() { return [hallPt(R6_BED.x0, 90, 0), hallPt(R6_BED.x1, 90, 0), hallPt(R6_BED.x1 + 2, 0, R6_BED.d), hallPt(R6_BED.x0 - 2, 0, R6_BED.d)]; },
      walkX: 660, walkY: 352,
      desc: "A motel bed with a big blue duffel bag on it. Kneepads, ankle tape, and about forty protein bars.",
      verbs: { 'Pick up': me => skyeHere() ? say(SKYE, "Help yourself to a protein bar. Fair warning: they taste like drywall.") : say(me, "It's a bed."),
               'Open': me => say(me, "Kneepads, ankle tape, a whistle, and forty protein bars. Flavor: 'Cookie'. Allegedly.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X0, 0, R6_DOOR.d0), hallPt(MR.X0, 0, R6_DOOR.d1), hallPt(MR.X0, R6_DOOR.h, R6_DOOR.d1), hallPt(MR.X0, R6_DOOR.h, R6_DOOR.d0)]; },
      walkX: 110, walkY: 352, suggest: 'Go',
      desc: "The door to the hall, propped open a crack.",
      verbs: { 'Open': me => { if (state.room6DoorOpen) say(me, "It's already open."); else setRoom6Door(true); },
               'Close': me => say(me, "She likes it open. For the ice machine."),
               'Go': room6ToHall } },
  ],
};
