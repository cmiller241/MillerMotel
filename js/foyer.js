// The foyer (the motel lobby): the front desk, the clerk and the guard, the stairs.

// ---------- Foyer (inside the mansion) ----------
// The foyer is two and a bit screens wide. Like the street, its perspective follows the
// camera: the vanishing point is always the middle of the screen.
// The side walls run from the back corners (FOYER_BL / FOYER_BR, at the floor's
// back edge) toward the viewer. A point on a side wall is given by its depth z
// (1 = back wall, smaller = closer) and its height h (in back-wall pixels).
const FOYER_W = 2 * W + 360;
const FOYER_BL = 200, FOYER_BR = FOYER_W - FOYER_BL;   // x where the back wall meets the side walls
const FOYER_FLOOR_BACK = 290;
// one back-wall pixel of distance, measured in z (matches the floor tile spacing)
const FOYER_UNIT_Z = (1 - (FOYER_FLOOR_BACK - FOYER_VPY) / (SCENE_H - FOYER_VPY)) / 4 / 48;
const FDOOR = { zBack: 0.9, zFront: 0.66, h: 180 };   // front door on the left wall; the door out to the pool opposite it
// The staircase faces us: it climbs straight back from the middle of the foyer
// to an opening high in the back wall. hw = half its width along the back wall,
// rise = height of a step (back-wall px), tread = depth of a step (back-wall px of distance).
const STAIR = { cx: 838, hw: 92, n: 12, rise: 20, tread: 6 };
const STAIR_FOOT_Y = 326;                              // where you stand to start up the stairs
const CLIMB_SECONDS = 3.2;
// a point in the foyer (or the hall upstairs): x along the back wall, height h,
// d = distance out from the back wall (all in back-wall px)
function hallPt(X, h, d) {
  const z = 1 - d * FOYER_UNIT_Z, vpx = camX + W / 2;
  return [vpx + (X - vpx) / z, FOYER_VPY + (FOYER_FLOOR_BACK - h - FOYER_VPY) / z];
}
function hallZ(d) { return 1 - d * FOYER_UNIT_Z; }
// the motel's front desk, left of the stairs: a counter standing out from the back wall
// (x along the wall, h = height, d = distance out from the wall, all back-wall px)
const DESK = { x0: 330, x1: 610, h: 62, d0: 70, d: 100 };   // d0..d: its back and front
const BELL_AT = { x: 520, d: 86 };
const PHONE_AT = { x: 398, d: 86 };                    // an old rotary phone on the counter (the clerk uses it in cutscene.js)
const KEY_RACK = { x: 404, y: 76, w: 132, h: 100 };
const FERN = { x: 215, d: 12, s: 0.9 };               // in the back-left corner, beside the counter
// the counter's left edge on screen (world x) as drawn when the camera is at the foyer's left end,
// which is where it always is when anyone stands by that end of the counter
function deskLeftX() {
  const saved = camX; camX = 0;
  const x = Math.min(hallPt(DESK.x0 - 6, 0, DESK.d + 6)[0], hallPt(DESK.x0 - 6, 0, DESK.d0 - 4)[0]);
  camX = saved;
  return x;
}
const DESK_FRONT_Y = 340;
const SCONCES = [372, 568];                       // (none by the elevator: it has its own brass and light)
const CHANDELIERS = [470, 1810];
const CLOCK = { x: 1696, w: 64 };                      // grandfather clock against the back wall
// the kitchen door, in the back wall between the elevator and the clock: a swinging staff door
// (anyone can push through it: see kitchen.js)
const KITCHEN_DOOR = { x0: 1352, x1: 1468, h: 196 };
// an upright piano against the back wall by the pool door, and its bench (x along the wall,
// d out from it, h up, all back-wall px). Anthony can play it.
const PIANO = { x0: 1860, x1: 2050, d1: 46, h: 128, keysD: 18, keysH: 72 };
const PIANO_BENCH = { x0: 1912, x1: 1998, d0: 80, d1: 98, h: 44 };
const PIANO_STAND_D = 106;                             // where you stand in front of it

// corner: where that wall meets the back wall (the basement, narrower than the foyer, gives its own)
function sideWallPt(z, h, side = -1, corner = side < 0 ? FOYER_BL : FOYER_BR) {
  const vpx = camX + W / 2;
  return [vpx + (corner - vpx) / z, FOYER_VPY + (FOYER_FLOOR_BACK - h - FOYER_VPY) / z];
}
function sideQuadPts(z1, z2, h1, h2, side = -1, corner) {
  return [sideWallPt(z1, h1, side, corner), sideWallPt(z2, h1, side, corner), sideWallPt(z2, h2, side, corner), sideWallPt(z1, h2, side, corner)];
}
function sideQuad(z1, z2, h1, h2, color, side = -1, corner) { poly(sideQuadPts(z1, z2, h1, h2, side, corner), color); }
function outlinePts(pts, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.stroke();
}
// how far left / right a person can stand for a given feet y (stay off the side walls).
// Near a side wall the camera is always scrolled all the way to that end, so use that view.
function foyerMinX(y) {
  return W / 2 + (FOYER_BL - W / 2) * (y - FOYER_VPY) / (FOYER_FLOOR_BACK - FOYER_VPY) + 28;
}
// (for a room built like this one, width wide)
function hallMaxX(width) {
  const vpx = width - W / 2, corner = width - FOYER_BL;
  return y => vpx + (corner - vpx) * (y - FOYER_VPY) / (FOYER_FLOOR_BACK - FOYER_VPY) - 28;
}
const foyerMaxX = hallMaxX(FOYER_W);

// side = -1: the left wall (with the front door), 1: the right wall (with the door out to the pool)
function drawFoyerSideWall(side, o = {}) {
  const K = Object.assign({ wall: '#4a2a35', stripe: '#52303d', door: true }, o);
  const Z_NEAR = 0.3;                                  // far enough forward to run off screen
  const zAt = d => 1 - d * FOYER_UNIT_Z;               // distance from the back corner -> depth
  const q = (z1, z2, h1, h2, color) => sideQuad(z1, z2, h1, h2, color, side);
  const qp = (z1, z2, h1, h2) => sideQuadPts(z1, z2, h1, h2, side);
  // wall (a little darker than the back wall: it faces away from the chandelier)
  q(1, Z_NEAR, 0, 320, K.wall);
  for (let d = 20; zAt(d + 20) > Z_NEAR; d += 60) q(zAt(d), zAt(d + 20), 84, 320, K.stripe);
  // wainscoting + rail
  q(1, Z_NEAR, 0, 80, '#33200f');
  for (let d = 10; zAt(d + 60) > Z_NEAR; d += 80) outlinePts(qp(zAt(d), zAt(d + 60), 12, 68), '#24150b', 3);
  q(1, Z_NEAR, 80, 84, '#2a180f');
  // corner and floor edge
  const corner = side < 0 ? FOYER_BL : FOYER_BR;
  ctx.strokeStyle = '#2a1820';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(corner, 0); ctx.lineTo(corner, FOYER_FLOOR_BACK); ctx.stroke();
  const fe = sideWallPt(Z_NEAR, 0, side);
  ctx.beginPath(); ctx.moveTo(corner, FOYER_FLOOR_BACK); ctx.lineTo(fe[0], fe[1]); ctx.stroke();

  // the door set into this wall
  if (!K.door) return;
  const { zBack: z1, zFront: z2, h } = FDOOR;
  const zMid = (z1 + z2) / 2, open = side < 0 ? state.frontDoorOpen : state.poolDoorOpen;
  q(z1 + 0.025, z2 - 0.03, 0, h + 52, '#2a180f');                // frame + transom surround
  q(z1 - 0.01, z2 + 0.01, h + 10, h + 44, '#1d2a4a');                    // transom: the night outside
  if (open) {
    q(z1, z2, 0, h, '#16233f');                                  // the night through the doorway
    glow(() => {
      ctx.fillStyle = '#e8e6ff';
      for (const [zz, hh] of [[0.86, 150], [0.8, 110], [0.74, 160], [0.7, 90], [0.83, 60]]) {
        const [px, py] = sideWallPt(zz, hh, side);
        ctx.fillRect(px, py, 2, 2);
      }
    });
    if (side > 0) glow(() => q(z1, z2, 0, 26, '#1b78a8'));       // the pool, glowing out past the patio
    q(z1, z1 - 0.018, 0, h, '#4a2c1a');                          // door leaf swung open, edge-on
  } else {
    q(z1, zMid + 0.004, 0, h, '#4a2c1a');
    q(zMid - 0.004, z2, 0, h, '#4a2c1a');
    for (const [a, b] of [[z1 - 0.018, zMid + 0.02], [zMid - 0.02, z2 + 0.018]]) {
      outlinePts(qp(a, b, 100, 168), '#3a2214', 3);
      outlinePts(qp(a, b, 14, 88), '#3a2214', 3);
    }
    ctx.fillStyle = '#d9b44a';
    for (const zz of [zMid + 0.012, zMid - 0.012]) {
      const [kx, ky] = sideWallPt(zz, 92, side);
      ctx.beginPath(); ctx.arc(kx, ky, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
}


function drawChandelier(cx) {
  if (cx === CHANDELIERS[0] && chanDown()) { drawBrokenChandelier(); return; }   // (Ava's brought it down: chandelier.js)
  live(() => drawMoths(cx, 50, 56, 2, cx % 53, 1.1));
  ctx.strokeStyle = '#c9a646';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 34); ctx.stroke();
  drawChandelierAt(cx, 42, true);                                                 // the ring, candles and crystal (chandelier.js)
}

// An oval rug lying on the floor under a chandelier. It's laid out on the floor itself (like the tiles),
// so it slides and skews with them as the camera moves. Sized to look about 460 x 48 px from straight on.
function floorDAt(y) { return (1 - (FOYER_FLOOR_BACK - FOYER_VPY) / (y - FOYER_VPY)) / FOYER_UNIT_Z; }   // the floor depth at a screen height (camera centered)
function drawRug(cx) {
  const d0 = floorDAt(336), d1 = floorDAt(384), dc = (d0 + d1) / 2, zc = hallZ(dc);
  const oval = (rx, ry, color) => {                              // rx: half width in screen px at the rug's middle; ry: fraction of its depth
    const pts = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; pts.push(hallPt(cx + rx * zc * Math.cos(a), 0, dc + (d1 - d0) / 2 * ry * Math.sin(a))); }
    poly(pts, color);
  };
  oval(230, 1, '#5a1420');
  oval(210, 0.75, '#8a2a36');
}

function drawClock() {
  const { x, w } = CLOCK, cx = x + w / 2;
  ctx.fillStyle = '#2a160c';
  ctx.fillRect(x - 6, 286, w + 12, 6);                             // plinth
  ctx.fillStyle = '#4a2a16';
  ctx.fillRect(x, 64, w, 224);                                     // case
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(x - 6, 56, w + 12, 12);                             // hood
  ctx.beginPath(); ctx.moveTo(x - 6, 56); ctx.lineTo(cx, 36); ctx.lineTo(x + w + 6, 56); ctx.fill();
  ctx.fillStyle = '#e6dcc2';                                       // face
  ctx.beginPath(); ctx.arc(cx, 98, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a160c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, 98, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 98); ctx.lineTo(cx - 3, 84); ctx.stroke();      // almost midnight
  ctx.beginPath(); ctx.moveTo(cx, 98); ctx.lineTo(cx - 1, 79); ctx.stroke();
  live(() => {
    ctx.fillStyle = '#1a0e08';                                     // pendulum window
    ctx.fillRect(x + 14, 134, w - 28, 120);
    const a = 0.22 * Math.sin(tNow * Math.PI);                     // one swing a second
    ctx.strokeStyle = '#c9a646';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, 136); ctx.lineTo(cx + Math.sin(a) * 92, 136 + Math.cos(a) * 92); ctx.stroke();
    ctx.fillStyle = '#c9a646';
    ctx.beginPath(); ctx.arc(cx + Math.sin(a) * 96, 136 + Math.cos(a) * 96, 9, 0, Math.PI * 2); ctx.fill();
  });
}

// the grand staircase, straight ahead and climbing away from us, the same on both sides
function stairFrontD(k) { return (STAIR.n - k) * STAIR.tread; }   // distance from the wall to the front of step k
function drawStaircase() {
  const { cx, hw, n, rise } = STAIR, L = cx - hw, R = cx + hw, top = n * rise, dk = stairFrontD;
  // where the stairs carry on up, through an opening high in the back wall
  ctx.fillStyle = '#2a180f';
  ctx.fillRect(L - 14, 0, hw * 2 + 28, FOYER_FLOOR_BACK - top + 8);
  ctx.fillStyle = '#140a0c';
  ctx.fillRect(L - 4, 0, hw * 2 + 8, FOYER_FLOOR_BACK - top);
  // the side of the staircase that faces us (neither, when we're straight in front of it)
  const vpx = camX + W / 2;
  for (const [X, show] of [[L, vpx < L], [R, vpx > R]]) {
    if (!show) continue;
    const pts = [hallPt(X, 0, dk(0))];
    for (let k = 0; k < n; k++) { pts.push(hallPt(X, (k + 1) * rise, dk(k)), hallPt(X, (k + 1) * rise, dk(k + 1))); }
    pts.push(hallPt(X, 0, 0));
    poly(pts, '#3b2418');
  }
  // steps, back to front
  const band = (xa, xb, h0, h1, d0, d1, c) => poly([hallPt(xa, h0, d0), hallPt(xb, h0, d0), hallPt(xb, h1, d1), hallPt(xa, h1, d1)], c);
  const r0 = cx - hw * 0.62, r1 = cx + hw * 0.62;                  // the carpet runner
  for (let k = n - 1; k >= 0; k--) {
    const d0 = dk(k), d1 = dk(k + 1), h0 = k * rise, h1 = (k + 1) * rise;
    band(L, R, h1, h1, d0, d1, '#6b4630');                          // tread
    band(r0, r1, h1, h1, d0, d1, '#8a2a36');
    band(L, R, h0, h1, d0, d0, '#4f3222');                          // riser
    band(r0, r1, h0, h1, d0, d0, '#6a1c28');
    const [ax, ay] = hallPt(r0, h0 + 2, d0), [bx] = hallPt(r1, h0 + 2, d0);   // brass stair rod
    ctx.fillStyle = '#b08a3a';
    ctx.fillRect(ax, ay - 1.5, bx - ax, 3);
  }
  // a balustrade up each side, mirror images of each other
  const railH = 80, D0 = dk(0) + 4;
  const railAt = d => railH + 12 + (top - 12) * (D0 - d) / D0;      // handrail height above the floor
  for (const X of [L + 5, R - 5]) {
    ctx.strokeStyle = '#2a180f';
    for (let k = 0; k < n; k++) {
      const d = (dk(k) + dk(k + 1)) / 2, [x0, y0] = hallPt(X, (k + 1) * rise, d), [, y1] = hallPt(X, railAt(d), d);
      ctx.lineWidth = 3 / hallZ(d);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
    }
    const [hx0, hy0] = hallPt(X, railAt(D0), D0), [hx1, hy1] = hallPt(X, railAt(0), 0);
    ctx.lineWidth = 6 / hallZ(D0);
    ctx.beginPath(); ctx.moveTo(hx0, hy0); ctx.lineTo(hx1, hy1); ctx.stroke();
    const z = hallZ(D0), [nx, ny] = hallPt(X, 0, D0), [, nt] = hallPt(X, railAt(D0) + 10, D0);
    ctx.fillStyle = '#2a180f';                                      // newel post and its cap
    ctx.fillRect(nx - 8 / z, nt, 16 / z, ny - nt);
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(nx - 11 / z, nt - 6 / z, 22 / z, 8 / z);
  }
}

// someone part way up (or down) the stairs: where their feet are, and how big they look
function climbPose(c) {
  const { cx, n, rise, tread } = STAIR, D0 = n * tread;
  const dStart = (1 - (FOYER_FLOOR_BACK - FOYER_VPY) / (STAIR_FOOT_Y - FOYER_VPY)) / FOYER_UNIT_Z;
  const u = c.climb.dir > 0 ? c.climb.u : 1 - c.climb.u;
  const d = lerp(dStart, 0, u), h = clamp((D0 - d) / tread, 0, n) * rise;
  const [x, y] = hallPt(cx, h, d);
  return { x, y, scale: scaleAt('foyer', FOYER_VPY + (FOYER_FLOOR_BACK - FOYER_VPY) / hallZ(d)), depth: c.climb.dir > 0 ? 'away' : 'toward' };
}
function updateClimb(c, dt) {
  c.climb.u += dt / CLIMB_SECONDS;
  c.walkPhase += dt * 9;
  if (c.climb.u < 1) return;
  const up = c.climb.dir > 0;
  c.climb = null;
  c.walkPhase = 0;
  if (up) {
    c.room = 'upstairs';
    c.p3 = { x: 0, z: HALL.HZ1 + HALL.M + 6 };
    if (!state.reachedUpstairs) setState({ reachedUpstairs: true });   // (see cutscene.js)
    if (c === activeChar()) snapCamera();
    syncHallPerson(c);
    walkTo3(c, 0, HALL.HZ1 + 110);
  } else {
    c.x = STAIR.cx; c.y = STAIR_FOOT_Y;
    walkTo(c, STAIR.cx, 350);
  }
}
// out cold (knockout.js): the green key off his belt
function lootGuard(me) {
  if (state.greenKeyTaken) { say(me, "Nothing else worth taking. A lot of keys to broom closets, and half a granola bar."); return; }
  if (me.items.length >= POCKETS) { say(me, "My pockets are full."); return; }
  say(me, "Sorry, big guy... *jingle*... *jingle*... Got it! The green key.");
  setTimeout(() => { if (state.greenKeyTaken || me.items.length >= POCKETS) return; me.items.push('greenkey'); setState({ greenKeyTaken: true }); playCoin(); }, 1400);
}
function goUpstairs(me) {
  me.targetX = me.targetY = null;
  me.onArrive = null;
  me.danceUntil = 0;
  me.climb = { dir: 1, u: 0 };
}
function goDownstairs(me) {
  me.targetX = me.targetY = null;
  me.onArrive = null;
  me.danceUntil = 0;
  me.room = 'foyer';
  me.x = STAIR.cx; me.y = STAIR_FOOT_Y;
  me.climb = { dir: -1, u: 0 };
  if (me === activeChar()) snapCamera();
}

// People in the lobby you can't play (the clerk, the guard): drawn like the family,
// standing at a spot in the foyer's perspective (n.at: x along the back wall, d out from it).
function placeNPC(n) {
  if (n.roaming) return;                       // off their spot (the guard on a chase): they're where they are
  const [x, y] = hallPt(n.at.x, n.at.h || 0, n.at.d);          // (h: stood up on something: the stage, gig.js)
  n.x = x; n.y = y;
  n.stageLift = n.at.h ? hallPt(n.at.x, 0, n.at.d)[1] - y : 0;
}
function drawNPC(n) {
  live(() => { placeNPC(n); solid(() => drawCharacter(n, { still: true })); });   // (live: they breathe and blink)
}
function npcSpot(n, extra) {
  return Object.defineProperties({
    name: n.name, npc: n,
    get x() { placeNPC(n); return charBounds(n).x; }, get y() { placeNPC(n); return charBounds(n).y; },
    get w() { return charBounds(n).w; }, get h() { return charBounds(n).h; },
  }, Object.getOwnPropertyDescriptors(extra || {}));   // (keeping extra's getters live)
}
// The night clerk looks down his nose at everyone. (Later: he'll try to keep the family out.)
const CLERK_TALK = [
  ["Hi! We're looking for our dog. Have you seen-", "Do you have a reservation? No? Then I haven't seen anything."],
  ["He's a big white Pomeranian. Super fluffy, really friendly...", "How charming. This lobby is for paying guests. Which you are visibly not."],
  ["Could we just take a quick look around?", "Absolutely not. Our guests value their privacy. And their carpets."],
  ["Please, it's really important.", "Everything is important to someone. The door is behind you."],
];
// The security guard says as little as possible. (Later: he'll throw people out.)
const GUARD_TALK = [
  ["Hi there!", "..."],
  ["Have you seen a dog around here?", "Haven't seen nothin'."],
  ["Nice night, huh?", "Keep it moving."],
  [null, "I'm watching you."],
];
// ...and once you've flashed a keycard at him
const CLERK_FAWN = [
  ["Hi! Have you seen a dog?", "A dog? For YOU, esteemed guest, I shall keep both eyes peeled. Both of them!"],
  ["Can I look around?", "Look around? The whole motel is yours! Within reason. Mostly."],
  ["Weren't you rude to me earlier?", "I have never seen you before in my life. And what a delightful life it has been since."],
  [null, "May I say, your keycard is looking particularly swipeable this evening."],
];
function clerkFawns(me) { return !!me.welcome && hasKeycard(me); }
const CLERK_HELP = [
  ["Hi. Have you seen a dog?", "Dogs are not in your job description, Gus. Windows are. Room 3. Shoo."],
  ["About that window...", "Painted shut! He painted it shut HIMSELF. And now he calls down every hour: 'the smell, the smell'. Just get it open. And the ice machine on two hums in B-flat. Fix that too."],
  ["Do I get a coffee break?", "You get a WINDOW break. Go."],
];
function talkToClerk(me) { converse(me, CLERK, me.outfit === 'uniform' ? CLERK_HELP : clerkFawns(me) ? CLERK_FAWN : CLERK_TALK); }
function talkToGuard(me) { converse(me, GUARD, GUARD_TALK); }

// the key rack on the wall behind the desk: room keys on hooks, one missing
function drawKeyRack() {
  const { x, y, w, h } = KEY_RACK;
  ctx.fillStyle = '#2a180f';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = '#4a2c1a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#d8d0c0';                                       // little brass plate: KEYS
  ctx.fillRect(x + w / 2 - 22, y + 4, 44, 10);
  ctx.fillStyle = '#3a2214';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KEYS', x + w / 2, y + 12);
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 5; k++) {
      const hx = x + 16 + k * 25, hy = y + 26 + r * 26;
      ctx.fillStyle = '#c9a646';
      ctx.fillRect(hx - 1.5, hy - 3, 3, 5);                        // hook
      if ((r === 0 && k === 1) || state.taken.roomkeys) continue;  // room 2's key is out (and the rest, once they're stolen)
      ctx.fillStyle = '#d9b44a';                                   // key: bow, then the blade
      ctx.beginPath(); ctx.arc(hx, hy + 5, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(hx - 1, hy + 8, 2, 8);
      ctx.fillStyle = ['#a83a3a', '#3a6ea5', '#4f8a3c'][(r + k) % 3];   // plastic fob
      ctx.fillRect(hx + 3, hy + 6, 7, 9);
    }
  }
}
// the front desk, in perspective: its top, its front, and whichever end faces us
function drawDesk() {
  const { x0, x1, h, d0, d } = DESK, vpx = camX + W / 2;
  const q = (pts, c) => poly(pts.map(p => hallPt(...p)), c);
  if (vpx < x0) q([[x0, 0, d0], [x0, 0, d], [x0, h, d], [x0, h, d0]], '#33200f');    // left end
  if (vpx > x1) q([[x1, 0, d0], [x1, 0, d], [x1, h, d], [x1, h, d0]], '#33200f');    // right end
  q([[x0 - 6, h, d0 - 4], [x1 + 6, h, d0 - 4], [x1 + 6, h, d + 6], [x0 - 6, h, d + 6]], '#6b4630');   // top
  q([[x0, 0, d], [x1, 0, d], [x1, h - 6, d], [x0, h - 6, d]], '#4a2c1a');                   // front
  q([[x0 - 6, h - 6, d + 6], [x1 + 6, h - 6, d + 6], [x1 + 6, h, d + 6], [x0 - 6, h, d + 6]], '#2a180f');   // edge of the top
  ctx.strokeStyle = '#3a2214';                                     // panels on the front
  ctx.lineWidth = 3;
  const n = 4, pw = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * pw + 10, b = x0 + (i + 1) * pw - 10;
    outlinePts([hallPt(a, 14, d), hallPt(b, 14, d), hallPt(b, h - 16, d), hallPt(a, h - 16, d)], '#3a2214', 3);
  }
  q([[x0, 0, d], [x1, 0, d], [x1, 8, d], [x0, 8, d]], '#24150b');                          // kick board
  // the bell
  const [bx, by] = hallPt(BELL_AT.x, h, BELL_AT.d), z = hallZ(BELL_AT.d) / 1.4;
  ctx.fillStyle = '#5a4a2a';
  ctx.beginPath(); ctx.ellipse(bx, by, 12 / z, 3 / z, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b44a';
  ctx.beginPath(); ctx.ellipse(bx, by - 1 / z, 9 / z, 9 / z, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f0d070';
  ctx.beginPath(); ctx.ellipse(bx - 3 / z, by - 5 / z, 2.5 / z, 2 / z, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a7030';
  ctx.fillRect(bx - 1.5 / z, by - 13 / z, 3 / z, 4 / z);           // the button on top
}

// the phone on the counter: a black rotary phone, its handset on the cradle, or at the clerk's ear
// (CLERK.onPhone) on its curly cord
function drawDeskPhone() {
  const [bx, by] = hallPt(PHONE_AT.x, DESK.h, PHONE_AT.d), k = 1.4 / hallZ(PHONE_AT.d);
  ctx.fillStyle = '#1c1a1e';
  ctx.beginPath(); ctx.moveTo(bx - 13 * k, by); ctx.lineTo(bx + 13 * k, by); ctx.lineTo(bx + 9 * k, by - 9 * k); ctx.lineTo(bx - 9 * k, by - 9 * k); ctx.closePath(); ctx.fill();
  circle(bx, by - 4.5 * k, 4.2 * k, '#d8d0c0');                   // the dial
  circle(bx, by - 4.5 * k, 1.8 * k, '#1c1a1e');
  const handset = (x0, y0, x1, y1, r) => {                         // earpiece, grip, mouthpiece
    ctx.strokeStyle = '#1c1a1e'; ctx.lineWidth = r * 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    circle(x0, y0, r, '#1c1a1e'); circle(x1, y1, r, '#1c1a1e');
  };
  if (!CLERK.onPhone || isKO(CLERK)) { handset(bx - 12 * k, by - 11 * k, bx + 12 * k, by - 11 * k, 3.6 * k); return; }
  placeNPC(CLERK);
  const d = CLERK.dims, s = charScale(CLERK), R = d.head * s;
  const hx = CLERK.x, hy = CLERK.y - (d.footH + d.shin + d.thigh + d.body + 2 + d.head) * s;
  const ex = hx - R * 1.02, ey = hy - R * 0.2, mx = hx - R * 0.62, my = hy + R * 0.78;
  ctx.strokeStyle = '#1c1a1e'; ctx.lineWidth = Math.max(1, 0.9 * k);       // the curly cord, down to the phone
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, x = lerp(bx + 8 * k, mx, u), y = lerp(by - 5 * k, my, u) + Math.sin(u * 3.1) * 14 * k;
    const w = Math.sin(i * 2.2) * 2.2 * k;
    if (i) ctx.lineTo(x + w, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  handset(ex, ey, mx, my, R * 0.24);
  ctx.fillStyle = CLERK.colors.skin; ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(1, R * 0.07);   // his hand round it
  ctx.beginPath(); ctx.ellipse(lerp(ex, mx, 0.55), lerp(ey, my, 0.55), R * 0.26, R * 0.3, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

// a potted fern beside the desk
function drawFern() {
  const z = hallZ(FERN.d), [px, py] = hallPt(FERN.x, 0, FERN.d), k = FERN.s / z;
  ctx.fillStyle = '#7a3e24';                                       // clay pot
  ctx.beginPath();
  ctx.moveTo(px - 20 * k, py - 38 * k); ctx.lineTo(px + 20 * k, py - 38 * k);
  ctx.lineTo(px + 14 * k, py); ctx.lineTo(px - 14 * k, py); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8c4a2c';
  ctx.fillRect(px - 23 * k, py - 44 * k, 46 * k, 8 * k);
  // fronds arching out from the pot, each with little leaflets
  const fronds = [[-2.4, 70], [-2.0, 86], [-1.7, 96], [-1.4, 92], [-1.1, 84], [-0.8, 70], [-2.7, 56], [-0.5, 56]];
  fronds.forEach(([a, len], i) => {
    const sx = px, sy = py - 44 * k;
    const ex = sx + Math.cos(a) * len * k, ey = sy + Math.sin(a) * len * k * 0.9 + (len * 0.25) * k;
    const cx = sx + Math.cos(a) * len * 0.5 * k, cy = sy + Math.sin(a) * len * 0.85 * k;
    ctx.strokeStyle = i % 2 ? '#2f6b3a' : '#3f8a48';
    ctx.lineWidth = 2 * k;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle;
    for (let t = 0.2; t < 0.98; t += 0.1) {                         // leaflets along the frond
      const u = 1 - t;
      const fx = u * u * sx + 2 * u * t * cx + t * t * ex, fy = u * u * sy + 2 * u * t * cy + t * t * ey;
      const r = (1 - t) * 9 * k + 2 * k;
      ctx.beginPath(); ctx.ellipse(fx, fy - r * 0.4, r, r * 0.38, a + 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(fx, fy + r * 0.4, r, r * 0.38, a - 0.9, 0, Math.PI * 2); ctx.fill();
    }
  });
}
// the foyer's pool door and the French doors out back are the same way through: open from inside, keycard from outside
function openPoolDoorInside(me) {
  if (state.poolDoorOpen) say(me, "It's already open.");
  else setState({ poolDoorOpen: true });
}
function outToPool(me) {
  if (!state.poolDoorOpen) { say(me, "The door is closed."); return; }
  me.room = 'back';                                     // just outside the French doors, and a few steps out onto the patio
  me.targetX = me.targetY = null; me.path = me.path3 = null; me.onArrive = null;
  placeBack(me, BACK_DOOR3.x, BACK_DOOR3.z + 30);
  if (me === activeChar()) snapCamera();
  walkTo3(me, BACK_DOOR3.x, BACK_DOOR3.z + 110);
  syncRiders();
}
function ringDeskBell(me) {
  const ac = getAudio();
  if (ac) {
    const t = ac.currentTime;
    for (const [f, v, len] of [[2093, 0.22, 1.6], [3140, 0.1, 1.0], [5230, 0.05, 0.5]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + len + 0.05);
    }
  }
  say(me, "*Ding!*");
  setTimeout(() => say(CLERK, clerkFawns(me) ? "Yes?! Yes! How may I be of service, most valued guest?" : "*Sigh.* I am standing RIGHT here. What."), 900);
}

function drawFoyer() {
  const L = camX - 2, R = camX + W + 2;                // only what's on screen
  // back wall with wallpaper stripes
  ctx.fillStyle = '#5a3440';
  ctx.fillRect(0, 0, FOYER_W, 290);
  ctx.fillStyle = '#63394a';
  for (let x = 0; x < FOYER_W; x += 60) ctx.fillRect(x + 20, 0, 20, 210);
  // wood wainscoting
  ctx.fillStyle = '#3b2418';
  ctx.fillRect(0, 210, FOYER_W, 80);
  ctx.fillStyle = '#2a180f';
  ctx.fillRect(0, 206, FOYER_W, 6);
  ctx.strokeStyle = '#2a180f';
  ctx.lineWidth = 3;
  for (let x = 10; x < FOYER_W; x += 80) ctx.strokeRect(x, 222, 60, 56);

  // Checkerboard floor in one-point perspective.
  // "Vertical" floor lines all run toward one vanishing point (VPX, VPY).
  // "Horizontal" lines are placed at equal steps of depth, so they spread
  // farther apart as the floor comes toward the viewer.
  const VPX = camX + W / 2, VPY = FOYER_VPY;
  const BACK = 290, FRONT = SCENE_H;       // back of the floor (wall line) and front edge
  const TILE = 48;                         // tile width along the back wall
  const ROWS = 4;
  const xAt = (xBack, y) => VPX + (xBack - VPX) * (y - VPY) / (BACK - VPY);
  const zFront = (BACK - VPY) / (FRONT - VPY);   // depth of the front edge (back wall = 1)
  const rowY = [];
  for (let r = 0; r <= ROWS; r++) {
    const z = 1 - (1 - zFront) * r / ROWS;
    rowY.push(VPY + (BACK - VPY) / z);
  }
  // tiles stay put on the floor as the camera moves: column k starts at k * TILE along the back
  const reach = (W / 2) / TILE + 2;                   // the back row spans the whole screen; rows nearer the front need less
  const k0 = Math.floor(VPX / TILE - reach), k1 = Math.ceil(VPX / TILE + reach);
  for (let r = 0; r < ROWS; r++) {
    const y0 = rowY[r], y1 = rowY[r + 1];
    for (let k = k0; k < k1; k++) {
      const b0 = k * TILE, b1 = b0 + TILE;
      poly([[xAt(b0, y0), y0], [xAt(b1, y0), y0], [xAt(b1, y1), y1], [xAt(b0, y1), y1]],
           ((k + r) % 2 + 2) % 2 ? '#d8d0c0' : '#2a2630');
    }
  }
  ctx.strokeStyle = 'rgba(90,80,70,0.6)';   // grout lines
  ctx.lineWidth = 1;
  for (let k = k0; k <= k1; k++) {
    const b = k * TILE;
    ctx.beginPath(); ctx.moveTo(xAt(b, BACK), BACK); ctx.lineTo(xAt(b, FRONT), FRONT); ctx.stroke();
  }
  for (const y of rowY) { ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); }
  for (const cx of CHANDELIERS) drawRug(cx);
  if (state.chandelierBroken) drawChandelierWreck();   // the glass, all over the rug (chandelier.js)

  drawFoyerSideWall(-1);
  drawFoyerSideWall(1);

  drawElevator(ELEV.x, ELEV.y, ELEV.w, ELEV.h, 'foyer');   // beside the stairs (elevator.js)
  drawKitchenDoor();                                        // (kitchen.js, which also adds its spots to this room)

  // wall sconces on either side of each back door
  for (const sx of SCONCES) {
    ctx.fillStyle = '#c9a646';
    ctx.fillRect(sx - 3, 160, 6, 22);
    ctx.fillRect(sx - 10, 180, 20, 5);
    ctx.fillStyle = '#eee';
    ctx.fillRect(sx - 3, 164, 6, 14);
    glow(() => {
      ctx.fillStyle = '#ffd36a';
      ctx.beginPath(); ctx.ellipse(sx, 158, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    });
  }

  // portrait of a stern ancestor (made from the same shapes as the family!)
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(234, 54, 112, 132);
  ctx.fillStyle = '#2d2a3a';
  ctx.fillRect(244, 64, 92, 112);
  ctx.fillStyle = '#3a3448';
  ctx.fillRect(266, 126, 48, 50);
  circle(290, 104, 18, '#d9b08a');
  ctx.fillStyle = '#d0d0d0';
  ctx.fillRect(278, 116, 24, 6);       // mustache
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(268, 190, 44, 10);      // brass plate

  drawKeyRack();
  drawFern();
  if (!CLERK.roaming || CLERK.behindDesk) drawNPC(CLERK);    // (off on an errand, he's drawn with the people)
  if (CLERK.behindDesk) noCache();
  drawDesk();
  live(drawDeskPhone);                         // (live: the clerk picks it up)
  if (!GUARD.roaming) drawNPC(GUARD);          // (when he's chasing someone he's drawn with the people)
  drawClock();
  drawPiano();
  for (const cx of CHANDELIERS) drawChandelier(cx);
  drawStaircase();
}

function foyerLights(t) {
  const L = CHANDELIERS.map((cx, k) => ({ x: cx, y: 40, r: 560, i: 1.05 * flicker(1 + k * 7, t), c: CANDLE }));
  SCONCES.forEach((sx, k) => L.push({ x: sx, y: 160, r: 200, i: 0.7 * flicker(5 + k * 3, t), c: CANDLE }));
  if (state.frontDoorOpen) { const [dx, dy] = sideWallPt((FDOOR.zBack + FDOOR.zFront) / 2, 90); L.push({ x: dx, y: dy, r: 260, i: 0.55, c: MOON }); }
  { const [px, py] = hallPt(PIANO.x0 + 24, PIANO.h + 30, 20); L.push({ x: px, y: py, r: 180, i: 0.6 * flicker(17, t), c: CANDLE }); }   // the candle on the piano
  if (state.poolDoorOpen) { const [dx, dy] = sideWallPt((FDOOR.zBack + FDOOR.zFront) / 2, 60, 1); L.push({ x: dx, y: dy, r: 260, i: 0.55, c: [0.35, 0.8, 1.0] }); }   // the pool light, through its door
  L.push(...elevatorLight('foyer', ELEV.x + ELEV.w / 2, ELEV.y + ELEV.h / 2));
  L.push(kitchenDoorLight());
  return L;
}

rooms.foyer = {
  label: 'In the foyer', width: FOYER_W, draw: drawFoyer, lights: foyerLights,
  ambient: [0.34, 0.27, 0.27], fog: 0,
  floor: { top: 298, bottom: 394, vpY: FOYER_VPY, minX: foyerMinX, maxX: foyerMaxX,
           minY: x => (Math.abs(x - STAIR.cx) < 150 ? STAIR_FOOT_Y        // not inside the staircase,
                     : x > deskLeftX() - 26 && x < 705 ? DESK_FRONT_Y       // the desk, or the guard beside it,
                     : x > PIANO.x0 - 30 && x < PIANO.x1 + 30 ? pianoFrontY() : 0) },   // or the piano
  spots: [
    { name: 'Front door', get poly() { return sideQuadPts(FDOOR.zBack, FDOOR.zFront, 0, FDOOR.h, -1); }, walkX: 150, walkY: 334,
      desc: "The way back outside.", verbs: frontDoorVerbs, suggest: () => state.frontDoorOpen ? 'Go' : 'Open' },
    { name: 'Pool door', get poly() { return sideQuadPts(FDOOR.zBack, FDOOR.zFront, 0, FDOOR.h, 1); }, walkX: FOYER_W - 150, walkY: 334,
      get desc() { return state.poolDoorOpen ? "The door out to the pool, wide open." : "A door on the far side of the foyer. A little sign says POOL."; },
      suggest: () => state.poolDoorOpen ? 'Go' : 'Open',
      verbs: { 'Open': openPoolDoorInside, 'Push': openPoolDoorInside, 'Pull': openPoolDoorInside,
               'Close': me => { if (!state.poolDoorOpen) say(me, "It's already closed."); else setState({ poolDoorOpen: false }); },
               'Unlock': me => say(me, "It isn't locked from this side."),
               'Go': outToPool } },
    { name: 'Elevator', x: ELEV.x - 16, y: ELEV.y - 44, w: ELEV.w + 56, h: ELEV.h + 44, walkX: ELEV.x + ELEV.w / 2, walkY: 306,
      get desc() { return elevatorDesc('foyer'); }, suggest: () => state.elevatorOpen === 'foyer' ? 'Go' : 'Push',
      verbs: elevatorVerbs('foyer') },
    { name: 'Piano', get poly() { return [hallPt(PIANO.x0, PIANO.h + 40, 0), hallPt(PIANO.x1, PIANO.h + 40, 0), hallPt(PIANO.x1, 0, PIANO_BENCH.d1), hallPt(PIANO.x0, 0, PIANO_BENCH.d1)]; },
      get walkX() { return hallPt((PIANO_BENCH.x0 + PIANO_BENCH.x1) / 2, 0, PIANO_STAND_D)[0]; }, get walkY() { return pianoFrontY() + 2; },
      get desc() { return activeChar().name === 'Anthony' ? "An old upright piano. I could play something on that." : "An old upright piano, with a candle on top. Anthony can actually play."; },
      suggest: () => activeChar().name === 'Anthony' ? 'Use' : 'What is',
      verbs: { 'Use': playPiano, 'Turn on': playPiano, 'Push': playPiano, 'Pull': playPiano, 'Talk to': playPiano,
               'Turn off': me => { if (me.pianist) stopPiano(me, true); else say(me, "It's not on. It's a piano."); },
               'Read': me => say(me, "The sheet music says 'NOCTURNE IN THE LOBBY, op. 9'. Somebody has drawn a mustache on the composer."),
               'Open': me => say(me, "The lid's already up."), 'Close': me => say(me, "Better leave it open for Anthony."),
               'Pick up': me => say(me, "It's a piano."), 'Fix': me => say(me, "One key is a bit out of tune. It adds character.") } },
    { name: 'Grandfather clock', x: CLOCK.x - 6, y: 36, w: CLOCK.w + 12, h: 256, walkX: CLOCK.x + CLOCK.w / 2, walkY: 304,
      desc: "A grandfather clock. Tick... tock... It's almost midnight.",
      verbs: { 'Pick up': me => say(me, "It weighs more than Dad."), 'Open': me => say(me, "Better not mess with it."),
               'Push': me => say(me, "It wobbled. I'm going to stop doing that.") } },
    { name: 'Chandelier', x: CHANDELIERS[1] - 50, y: 0, w: 100, h: 60, walkX: CHANDELIERS[1], walkY: 340,
      desc: "Another chandelier. Of course there are two.",
      verbs: { 'Turn off': me => say(me, "I can't reach it."), 'Pick up': me => say(me, "I can't reach it.") } },
    { name: 'Bell', get x() { return hallPt(BELL_AT.x, DESK.h, BELL_AT.d)[0] - 16; }, get y() { return hallPt(BELL_AT.x, DESK.h, BELL_AT.d)[1] - 20; },
      w: 32, h: 26, walkX: BELL_AT.x, walkY: DESK_FRONT_Y,
      desc: "A little brass bell. 'RING FOR SERVICE'.",
      verbs: { 'Push': ringDeskBell, 'Turn on': ringDeskBell, 'Pick up': me => say(me, "Better leave it where guests can find it."),
               'Pull': me => say(me, "You push these, not pull them.") } },
    { name: 'Phone', get x() { return hallPt(PHONE_AT.x, DESK.h, PHONE_AT.d)[0] - 22; }, get y() { return hallPt(PHONE_AT.x, DESK.h, PHONE_AT.d)[1] - 22; },
      w: 44, h: 26, walkX: PHONE_AT.x + 30, walkY: DESK_FRONT_Y,
      desc: "An old rotary phone on the counter. For staff, judging by the clerk's face.",
      verbs: Object.fromEntries(['Pick up', 'Use', 'Talk to', 'Push', 'Pull', 'Turn on'].map(v => [v, me =>
        watching(CLERK, 'foyer') ? say(CLERK, "Hands OFF the telephone! It is a STAFF instrument.")
                                    : say(me, "Hello? ...Just a dial tone. Who would I even call?")])) },
    { name: 'Key rack', x: KEY_RACK.x - 6, y: KEY_RACK.y - 6, w: KEY_RACK.w + 12, h: KEY_RACK.h + 12, walkX: 470, walkY: DESK_FRONT_Y,
      get desc() { return state.taken.roomkeys ? "Empty hooks. Somebody's taken every key." : "Room keys on little hooks. The key for room 2 is missing."; },
      verbs: { 'Pick up': me => state.taken.roomkeys ? say(me, "There's nothing left but hooks.")
                              : watching(CLERK, 'foyer') || watching(GUARD, 'foyer') ? say(me, "I can't reach over the desk. And they're not mine.")
                              : (say(me, "Over the desk, quiet as a mouse... got them!"), setTimeout(() => pickUpItem(me, 'roomkeys'), 1400)),
               'Read': me => say(me, "Room numbers, one to fifteen. Number 2 is gone.") } },
    npcSpot(CLERK, { walkX: CLERK.at.x, walkY: DESK_FRONT_Y,
      koDesc: "The clerk's out cold behind the desk. Snoring. Daintily.",
      desc: "The night clerk, in a suit and tie. He looks at us like we tracked something in.",
      verbs: { 'Talk to': talkToClerk, 'Give': me => say(CLERK, "I don't accept... whatever that would have been."),
               'Push': me => say(CLERK, "Hands. Off. The uniform."), 'Pull': me => say(CLERK, "Hands. Off. The uniform."),
               'Pick up': me => say(me, "He'd probably sue.") } }),
    npcSpot(GUARD, { walkX: GUARD.at.x - 70, walkY: DESK_FRONT_Y + 6,
      get koDesc() { return "The guard's flat on his back, snoring like a leaf blower." + (state.greenKeyTaken ? "" : " His key ring's right there on his belt. The green one's catching the light."); },
      koVerbs: { 'Pick up': me => say(me, "Even asleep, he weighs more than the car."), 'Loot': lootGuard },
      lootLeft: () => !state.greenKeyTaken,
      get desc() { return "Motel security. Arms like tree trunks. He hasn't blinked once." + (state.greenKeyTaken ? "" : " A big ring of keys hangs off his belt. One of them is bright green."); },
      verbs: { 'Talk to': talkToGuard, 'Give': me => say(GUARD, "No."),
               'Push': me => say(GUARD, "Try that again. I dare you."), 'Pull': me => say(GUARD, "Try that again. I dare you."),
               'Pick up': me => say(me, "Not a chance.") } }),
    { name: 'Front desk', get poly() { return [hallPt(DESK.x0 - 6, DESK.h, DESK.d0 - 4), hallPt(DESK.x1 + 6, DESK.h, DESK.d0 - 4), hallPt(DESK.x1, 0, DESK.d), hallPt(DESK.x0, 0, DESK.d)]; },
      walkX: 470, walkY: DESK_FRONT_Y,
      desc: "The check-in counter. There's a little sign: PLEASE RING FOR SERVICE.",
      verbs: { 'Push': me => say(me, "It's not going anywhere."), 'Open': me => say(me, "The little gate's locked. Staff only.") } },
    { name: 'Fern', get x() { return hallPt(FERN.x, 0, FERN.d)[0] - 60; }, get y() { return hallPt(FERN.x, 0, FERN.d)[1] - 115; },
      w: 120, h: 115, walkX: 236, walkY: 312,
      desc: "A big leafy fern in a clay pot. It's doing better than I am.",
      verbs: { 'Pick up': me => say(me, "It's heavier than it looks. And I don't think we can afford it."), 'Talk to': me => say(me, "Hi, fern. Seen a dog?") } },
    { name: 'Portrait', x: 234, y: 54, w: 112, h: 132, walkX: 236, walkY: 305,
      desc: "A stern old man in a gold frame. Whoever built this place, I bet. His eyes seem to follow me.",
      verbs: { 'Read': me => say(me, "The little brass plate just says 'FOUNDER'."),
               'Pick up': me => say(me, "It's bolted to the wall.") } },
    { name: 'Chandelier', x: 420, y: 0, w: 100, h: 60, walkX: 470, walkY: 340,
      desc: "A fancy chandelier with real candles.",
      verbs: { 'Turn off': me => say(me, "I can't reach it."), 'Pick up': me => say(me, "I can't reach it.") } },
    ...SCONCES.map(sx => ({ name: 'Sconce', x: sx - 12, y: 150, w: 24, h: 38, walkX: sx, walkY: 302,
      desc: "A little candle holder on the wall.",
      verbs: { 'Turn off': me => say(me, "I'd rather not be in the dark here."),
               'Pick up': me => say(me, "It's attached to the wall.") } })),
    { name: 'Staircase', x: STAIR.cx - 125, y: 0, w: 250, h: STAIR_FOOT_Y - 6, walkX: STAIR.cx, walkY: STAIR_FOOT_Y,
      desc: "A grand staircase going upstairs.",
      verbs: { 'Go': goUpstairs } },
  ],
};

// ---------- the piano ----------
function pianoFrontY() { return FOYER_VPY + (FOYER_FLOOR_BACK - FOYER_VPY) / hallZ(PIANO_STAND_D); }
function drawPiano() {
  const P = PIANO, B = PIANO_BENCH, kd = P.d1 + P.keysD;
  // the case, and the shelf the keys sit on
  mrBox(P.x0, P.x1, 0, P.d1, P.h, '#3a2018', '#24120e', '#1c0e0a');
  mrBox(P.x0 + 6, P.x1 - 6, P.d1, kd, P.keysH, '#24120e', '#1c0e0a', '#160a08', P.keysH - 10);
  mrQuad([[P.x0 + 14, P.keysH, P.d1 + 2], [P.x1 - 14, P.keysH, P.d1 + 2], [P.x1 - 14, P.keysH, kd - 3], [P.x0 + 14, P.keysH, kd - 3]], '#f2efe6');   // white keys
  const n = 36, kw = (P.x1 - P.x0 - 28) / n;
  ctx.fillStyle = '#16100e';
  for (let i = 0; i < n; i++) {
    if (i % 7 === 2 || i % 7 === 6) continue;                 // no black key between E-F and B-C
    const X = P.x0 + 14 + (i + 0.7) * kw;
    poly([hallPt(X, P.keysH, P.d1 + 2), hallPt(X + kw * 0.6, P.keysH, P.d1 + 2), hallPt(X + kw * 0.6, P.keysH, P.d1 + 10), hallPt(X, P.keysH, P.d1 + 10)], '#16100e');
  }
  for (const X of [P.x0 + 16, P.x1 - 16]) {                    // the two front legs under the keys
    mrQuad([[X - 5, 0, kd - 4], [X + 5, 0, kd - 4], [X + 5, P.keysH - 10, kd - 4], [X - 5, P.keysH - 10, kd - 4]], '#2a160e');
  }
  ctx.fillStyle = '#c9a646';                                  // pedals
  for (const dx of [-12, 0, 12]) { const [px, py] = hallPt((P.x0 + P.x1) / 2 + dx, 3, P.d1 + 4); ctx.fillRect(px - 3, py - 2, 6, 3); }
  // a carved panel and the music stand, with sheet music
  const [ax, ay, aw, ah] = mrRect(P.x0 + 20, P.x1 - 20, P.keysH + 10, P.h - 10, P.d1);
  ctx.strokeStyle = '#3a2018'; ctx.lineWidth = 2; ctx.strokeRect(ax, ay, aw, ah);
  const [sx, sy, sw, sh] = mrRect((P.x0 + P.x1) / 2 - 34, (P.x0 + P.x1) / 2 + 34, P.keysH + 16, P.keysH + 50, P.d1 + 2);
  ctx.fillStyle = '#ece4cc'; ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = '#7a6a50'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(sx + 4, sy + i * sh / 6); ctx.lineTo(sx + sw - 4, sy + i * sh / 6); ctx.stroke(); }
  // a candle in a brass holder on top
  const [cx, cy] = hallPt(P.x0 + 24, P.h, 20);
  ctx.fillStyle = '#c9a646'; ctx.fillRect(cx - 9, cy - 4, 18, 4); ctx.fillRect(cx - 2, cy - 12, 4, 8);
  ctx.fillStyle = '#eee'; ctx.fillRect(cx - 3, cy - 30, 6, 18);
  glow(() => { ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.ellipse(cx, cy - 35, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill(); });
  // the bench
  mrBox(B.x0, B.x1, B.d0, B.d1, B.h, '#5a1420', '#2a160e', '#22120c');     // a red velvet top
  mrBox(B.x0, B.x1, B.d0, B.d1, B.h - 6, '#2a160e', '#2a160e', '#22120c', B.h - 10);
  for (const X of [B.x0 + 6, B.x1 - 6]) mrQuad([[X - 3, 0, B.d1 - 2], [X + 3, 0, B.d1 - 2], [X + 3, B.h - 8, B.d1 - 2], [X - 3, B.h - 8, B.d1 - 2]], '#2a160e');
}

// Anthony at the piano: he sits on the bench (seen from behind) and plays a tune through.
// Anyone else just plinks.
const PLINKS = {
  Dad: "*Plink.* ...I'll leave this one to Anthony.",
  Mom: "*plink plonk* ...Yeah, that's Anthony's department.",
  Ava: "*plink plink PLONK* ...Is that a song? It's a song now.",
  Adriana: "*plonk plonk plonk* I'm composing. It's called 'Search for the Dog, in Plonk Minor'.",
};
function playPiano(me) {
  if (me.name !== 'Anthony') { plinkPiano(me); return; }
  if (me.pianist) { say(me, "I'm already playing!"); return; }
  if (me.carrying) { say(me, "Not with someone on my shoulders."); return; }
  me.targetX = me.targetY = null; me.onArrive = null; me.danceUntil = 0;
  const music = playPianoTune();
  me.pianist = { until: tNow + music.dur, music };
  me.facing = 1;
  placePianist(me);
  if (!state.pianoPraised && !GUARD.offDuty && clerkErrand('praise', me)) say(CLERK, "Is that... REAL music? In MY lobby?!");
}
// Anyone else: a few bad notes. Without a keycard, that brings the clerk running.
function plinkPiano(me) {
  playPlinks();
  say(me, PLINKS[me.name] || "*Plink.*");
  if (GUARD.offDuty) return;
  if (hasKeycard(me)) { setTimeout(() => say(CLERK, "Ah. How... avant-garde, most honored guest."), 2200); return; }
  const base = stackBase(me);
  if (!clerkErrand('scold', me)) return;
  base.held = true;                                         // caught in the act: they stay put
  base.targetX = base.targetY = null; base.onArrive = null;
  setTimeout(() => say(CLERK, "WHAT is that dreadful NOISE?!"), 1200);
}
function placePianist(c) {
  const [x, y] = hallPt((PIANO_BENCH.x0 + PIANO_BENCH.x1) / 2, 0, (PIANO_BENCH.d0 + PIANO_BENCH.d1) / 2);
  c.x = x; c.y = y;
}
// he stops (the tune is over, or he's been told to walk somewhere) and stands up in front of the bench
function stopPiano(c, early) {
  if (!c.pianist) return;
  if (early) c.pianist.music.stop();
  c.pianist = null;
  c.x = hallPt((PIANO_BENCH.x0 + PIANO_BENCH.x1) / 2, 0, PIANO_STAND_D)[0];
  c.y = pianoFrontY() + 2;
  c.walkPhase = 0;
}
function updatePiano() {
  for (const c of characters) {
    if (!c.pianist) continue;
    if (c.room !== 'foyer') { stopPiano(c, true); continue; }
    placePianist(c);                          // (the foyer's perspective follows the camera)
    if (tNow < c.pianist.until) continue;
    stopPiano(c, false);
    say(c, "Thank you, thank you. I'll be here all week.");
    if (state.pianoPraised && CLERK.mode === 'desk') setTimeout(() => say(CLERK, "Exquisite, as always, maestro!"), 2400);
  }
}
// seen from behind: on the bench, arms out to the keys, head bobbing, notes drifting up
function drawPianist(c) {
  const d = c.dims, col = c.colors, s = charScale(c);
  const seatY = hallPt((PIANO_BENCH.x0 + PIANO_BENCH.x1) / 2, PIANO_BENCH.h, (PIANO_BENCH.d0 + PIANO_BENCH.d1) / 2)[1];
  ctx.save();
  ctx.translate(c.x, seatY);
  ctx.scale(s, s);
  const TR = torsoRadii(d), hipY = 4, shoulderY = hipY - TR.ry * 0.72, shoulderX = TR.rx * TR.sh + d.armW / 2 - 3;
  const headY = hipY - d.body - 2 - d.head, sway = Math.sin(tNow * 3) * 2;
  for (const side of [-1, 1]) {                   // arms reaching forward to the keys: foreshortened, hands out of sight
    const bounce = Math.sin(tNow * 11 + side * 1.7) * 0.1;
    ctx.save();
    ctx.translate(side * shoulderX + sway, shoulderY);
    ctx.scale(1, 0.62);
    drawArm(0, 0, d, col, -side * (0.42 + bounce), side * 0.35, false);
    ctx.restore();
  }
  ctx.translate(sway, 0);
  drawPieces([hipsPiece(d, col, hipY, true)], false);
  drawTorso(d, col, hipY, 'away');                   // (seen from behind: his back, the back of his head, his hair and ears)
  const hx = Math.sin(tNow * 6) * 1.5;
  headBall(hx, headY, d.head, col.skin, c, 'away');
  drawFaceOn(c, hx, headY, d.head, 'away');
  ctx.restore();
  glow(() => {
    ctx.font = 'bold ' + Math.round(20 * s) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) {
      const u = (tNow * 0.45 + i / 4) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(i % 2 ? '\u266B' : '\u266A', c.x + (Math.sin(u * 5 + i * 2) * 50) * s, seatY - (110 + u * 90) * s);
    }
    ctx.globalAlpha = 1;
  });
}
