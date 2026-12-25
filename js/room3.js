// Room 3, upstairs: an existentialist painter's studio. Its door is on the right-hand wall
// of the hall upstairs (the far one), and it takes the room 3 keycard, which the clerk
// hands to anyone he takes for the repairman.
// Built like Room 9 (the same box, MR), but the other way round: the door to the hall is
// in its left wall, and the window in its right.

const R3_DOOR = { d0: 55, d1: 125, h: 190 };               // in the left wall
const R3_WIN = { d0: 60, d1: 135, h0: 80, h1: 200 };       // in the right wall
const R3_HALL_AT = 650;                                     // its door along the hall's right wall
const R3_EASEL = { x: 452, d: 78 };
const R3_TABLE = { x0: 560, x1: 650, d0: 30, d1: 70, h: 54 };
const R3_BED = { x0: 650, x1: 790, d: 100 };
const PAINTER = {
  name: 'Painter', room: 'room3', at: { x: 352, d: 112 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#c8c8e0',
  colors: { shirt: '#18181c', pants: '#26262e', skin: '#e4c098', shoe: '#141414' },   // a black turtleneck, of course
  dims: makeDims({ head: 23, body: 47, upperArm: 27, lowerArm: 25, armW: 11, torsoW: 0.5, waist: 0.86, hand: 10,
                   thigh: 43, shin: 41, legW: 13, footW: 24, footH: 9 }),
  face: { style: 'classic', eyes: 'half', brows: 'worried', mouth: 'flat', nose: 'big', beard: 'goatee',   // weary of the void
          hair: { color: '#1a1410', kind: 'slick' } },
  hat: { kind: 'beret', color: '#3a1a2a' },
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(PAINTER);

// paint spatters, everywhere: the same ones every time
const R3_SPATTERS = (() => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cols = ['#d83a3a', '#3a6ad8', '#e8c83a', '#18181c', '#f2f2f2', '#3aa85a'];
  return Array.from({ length: 70 }, (_, i) => ({ X: MR.X0 + rnd() * (MR.X1 - MR.X0), d: rnd() * (MR.D + 30), r: 2 + rnd() * 6, c: cols[i % cols.length] }));
})();

// paw prints in paint, all the way round the room: somebody's dog walked through the palette.
// They start at the paint table and wander off to the door, changing color as he went.
const R3_PAWS = (() => {
  const legs = [   // [from, to, color]
    [[598, 74], [520, 26], '#3a6ad8'], [[520, 26], [380, 36], '#3a6ad8'], [[380, 36], [300, 110], '#d83a3a'],
    [[300, 110], [420, 165], '#d83a3a'], [[420, 165], [250, 175], '#d8a01a'], [[250, 175], [MR.X0 + 6, 100], '#d8a01a'],
  ];
  const out = [];
  let side = 1;
  for (const [[x0, d0], [x1, d1], c] of legs) {
    const len = Math.hypot(x1 - x0, (d1 - d0) * 2), n = Math.max(1, Math.round(len / 34));
    const ux = (x1 - x0) / len, ud = (d1 - d0) * 2 / len;
    for (let i = 0; i < n; i++, side = -side) {
      const t = i / n;
      out.push({ X: x0 + (x1 - x0) * t - ud * 6 * side, d: d0 + (d1 - d0) * t + ux * 3 * side, a: Math.atan2(ud * 0.45, ux), c });
    }
  }
  return out;
})();
function drawPaw(px, py, k, a, c) {
  ctx.save(); ctx.translate(px, py); ctx.scale(k, k * 0.5); ctx.rotate(a + Math.PI / 2);
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.ellipse(0, 2, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
  for (const [tx, ty] of [[-5, -4], [-2, -7], [2, -7], [5, -4]]) { ctx.beginPath(); ctx.arc(tx, ty, 1.8, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function r3PawsBox() {      // where the back stretch of prints is on screen (the clickable bit)
  const pts = R3_PAWS.filter(p => p.d < 50).map(p => hallPt(p.X, 0, p.d));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return { x: Math.min(...xs) - 8, y: Math.min(...ys) - 6, w: Math.max(...xs) - Math.min(...xs) + 16, h: Math.max(...ys) - Math.min(...ys) + 12 };
}
// a bowl of fruit gone furry, on the end of the bed: the smell
const R3_FRUIT = { x: 700, d: 92, h: 40 };
function drawFruitBowl() {
  if (state.taken.fruit) return;                                                 // (taken: the painter let it go)
  const [px, py] = hallPt(R3_FRUIT.x, R3_FRUIT.h, R3_FRUIT.d), k = 1 / hallZ(R3_FRUIT.d);
  fruitBowlArt(px, py, k);
}
// it can be taken, once you ask: he says it's finished. Nobody will eat it (not even the scientist, lab.js).
ITEMS.fruit = {
  name: 'Moldy fruit', wscale: 0.8, the: 'the bowl of moldy fruit',
  desc: "The painter's still life: 'FRUIT, BECOMING'. It's become. It's become a LOT.",
  read: "The card says 'STILL LIFE (FRUIT, BECOMING)'. Someone's crossed out BECOMING and written BECAME.",
  verbs: { 'Use': me => say(me, "Eat it? I'd rather eat the bowl."),
           'Talk to': me => say(me, "...Something in there is humming." ) },
  art() { fruitBowlArt(0, 0, 1.2); },
};
function fruitBowlArt(px, py, k) {
  for (const [ox, oy, r, c] of [[-9, -8, 7, '#6a7a3a'], [0, -11, 8, '#8a6a3a'], [9, -8, 7, '#5a6a4a'], [-3, -15, 6, '#7a5a5a'], [5, -16, 5, '#6a6a2a']]) {
    circle(px + ox * k, py + oy * k, r * k, c);
  }
  ctx.fillStyle = 'rgba(200,214,190,0.8)';                                       // fuzz
  for (const [ox, oy] of [[-11, -12], [-4, -18], [2, -14], [8, -12], [6, -19], [-7, -9], [11, -6]]) { ctx.beginPath(); ctx.arc(px + ox * k, py + oy * k, 2.2 * k, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#4a4a54'; ctx.beginPath(); ctx.ellipse(px, py - 4 * k, 16 * k, 4 * k, 0, 0, Math.PI); ctx.lineTo(px - 16 * k, py - 4 * k); ctx.fill();   // the bowl
  ctx.fillStyle = '#5e5e6a'; ctx.beginPath(); ctx.ellipse(px, py - 4 * k, 16 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a4a54'; ctx.beginPath(); ctx.moveTo(px - 15 * k, py - 4 * k); ctx.quadraticCurveTo(px, py + 8 * k, px + 15 * k, py - 4 * k); ctx.fill();
  ctx.strokeStyle = 'rgba(150,170,110,0.55)'; ctx.lineWidth = 1.5 * k;          // and the stink, rising
  for (const ox of [-6, 4]) { ctx.beginPath(); ctx.moveTo(px + ox * k, py - 22 * k); ctx.bezierCurveTo(px + (ox - 5) * k, py - 30 * k, px + (ox + 5) * k, py - 36 * k, px + ox * k, py - 44 * k); ctx.stroke(); }
}

function drawRoom3() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#5a5650');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#a8a296');               // walls: plain, once white
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#a8a296');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#bab4a6');
  ctx.fillStyle = 'rgba(24,24,28,0.5)';                                             // drips and smears on the back wall
  for (const [x, h, len] of [[230, 230, 60], [520, 210, 90], [700, 240, 40], [610, 120, 50], [300, 150, 30]]) ctx.fillRect(x, FOYER_FLOOR_BACK - h, 3, len);
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#7a5a3e');       // bare floorboards...
  ctx.strokeStyle = 'rgba(30,18,10,0.45)'; ctx.lineWidth = 1.5;
  for (let X = X0 + 34; X < X1; X += 34) { const [a, b] = [hallPt(X, 0, 0), hallPt(X, 0, D + 40)]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  for (let X = X0, i = 0; X < X1; X += 34, i++) for (let d = (i % 3) * 30 + 20; d < D + 40; d += 90) {   // the ends of the boards, staggered
    const [a, b] = [hallPt(X, 0, d), hallPt(X + 34, 0, d)]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  mrQuad([[X0 + 50, 0, 18], [X1 - 110, 0, 12], [X1 - 96, 0, D + 30], [X0 + 36, 0, D + 40]], '#cfc4a8');   // ...and a canvas drop cloth over the middle
  ctx.strokeStyle = 'rgba(120,108,84,0.5)'; ctx.lineWidth = 1.5;
  for (const [x0, d0, x1, d1] of [[300, 30, 340, 180], [520, 20, 500, 200], [430, 60, 610, 90]]) { const [a, b] = [hallPt(x0, 0, d0), hallPt(x1, 0, d1)]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }   // folds
  for (const s of R3_SPATTERS) {
    const [px, py] = hallPt(s.X, 0, s.d), k = 1 / hallZ(s.d);
    ctx.fillStyle = s.c; ctx.beginPath(); ctx.ellipse(px, py, s.r * k, s.r * 0.4 * k, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of R3_PAWS) { const [px, py] = hallPt(p.X, 0, p.d); drawPaw(px, py, 1.1 / hallZ(p.d), p.a, p.c); }
  ctx.fillStyle = 'rgba(58,106,216,0.75)';                                         // and up the back wall, where he jumped at something
  for (const [x, h] of [[388, 22], [396, 40], [384, 58]]) { const [px, py] = hallPt(x, h, 0); drawPaw(px, py, 1.1, -Math.PI / 2, '#3a6ad8'); }

  // the window in the right wall: night outside. Someone's drawn a frame round the moon on the glass.
  // It's painted shut (black drips all down the frame) until Gus fixes it; then the bottom sash is up.
  { const { d0, d1, h0, h1 } = R3_WIN, mid = (h0 + h1) / 2;
    mrQuad([[X1, h0 - 8, d0 - 6], [X1, h0 - 8, d1 + 6], [X1, h1 + 8, d1 + 6], [X1, h1 + 8, d0 - 6]], '#d8cfc0');
    glow(() => mrQuad([[X1, h0, d0], [X1, h0, d1], [X1, h1, d1], [X1, h1, d0]], '#16244a'));
    const [mx, my] = hallPt(X1, 170, 95);
    glow(() => circle(mx, my, 8, '#e8e4c8'));
    ctx.strokeStyle = '#18181c'; ctx.lineWidth = 2; ctx.strokeRect(mx - 14, my - 14, 28, 28);
    const bar = (h, t) => mrQuad([[X1, h - t, d0], [X1, h - t, d1], [X1, h + t, d1], [X1, h + t, d0]], '#d8cfc0');
    if (state.r3WindowFixed) {
      bar(h1 - 26, 3); bar(h1 - 4, 3);                                            // the bottom sash, pushed up behind the top one
      ctx.fillStyle = 'rgba(140,170,220,0.18)'; ctx.fill();
      const [ax, ay] = hallPt(X1, h0 + 10, d0 + 8), [bx, by] = hallPt(X1, h0 + 30, d0 + 18);   // a breeze
      ctx.strokeStyle = 'rgba(220,230,255,0.5)'; ctx.lineWidth = 1.5;
      for (const o of [0, 14, 28]) { ctx.beginPath(); ctx.moveTo(ax - 4, ay - o); ctx.quadraticCurveTo(ax - 20, ay - o - 6, bx - 40, by - o); ctx.stroke(); }
    } else {
      bar(mid, 3);
      ctx.fillStyle = '#18181c';                                                  // painted shut: black paint over the join, dripping
      mrQuad([[X1, mid - 5, d0], [X1, mid - 5, d1], [X1, mid - 2, d1], [X1, mid - 2, d0]], '#18181c');
      mrQuad([[X1, h0 - 8, d0 - 6], [X1, h0 - 8, d1 + 6], [X1, h0 - 2, d1 + 6], [X1, h0 - 2, d0 - 6]], '#18181c');
      for (const [d, len] of [[70, 14], [92, 22], [118, 10], [130, 18]]) {
        const [p, q] = [hallPt(X1, mid - 4, d), hallPt(X1, mid - 4 - len, d)]; ctx.fillRect(p[0] - 1.5, p[1], 3, q[1] - p[1]);
      }
    } }

  mrTrim('#8a8270', '#c8c2b4');
  mrCorners();
  live(() => { const [cx, cy] = hallPt(480, MR.H, 90); drawMoths(cx, cy + 18, 44, 3, 3, 1.3); });   // moths, round the ceiling light
  // the door to the hall, in the left wall
  mrQuad([[X0, 0, R3_DOOR.d0 - 5], [X0, 0, R3_DOOR.d1 + 5], [X0, R3_DOOR.h + 8, R3_DOOR.d1 + 5], [X0, R3_DOOR.h + 8, R3_DOOR.d0 - 5]], '#d8cfc0');
  if (state.room3DoorOpen) {
    mrQuad([[X0, 0, R3_DOOR.d0], [X0, 0, R3_DOOR.d1], [X0, R3_DOOR.h, R3_DOOR.d1], [X0, R3_DOOR.h, R3_DOOR.d0]], '#2e3b36');   // the hall
    mrQuad([[X0, 0, R3_DOOR.d0], [X0, 0, R3_DOOR.d1], [X0, 98, R3_DOOR.d1], [X0, 98, R3_DOOR.d0]], '#33200f');
    mrQuad([[X0, 0, R3_DOOR.d0], [X0 + 66, 0, R3_DOOR.d0], [X0 + 66, R3_DOOR.h, R3_DOOR.d0], [X0, R3_DOOR.h, R3_DOOR.d0]], '#7a5030');   // swung open
  } else {
    mrQuad([[X0, 0, R3_DOOR.d0], [X0, 0, R3_DOOR.d1], [X0, R3_DOOR.h, R3_DOOR.d1], [X0, R3_DOOR.h, R3_DOOR.d0]], '#6a4426');
    const [kx, ky] = hallPt(X0, 92, R3_DOOR.d1 - 10);
    circle(kx, ky, 4, '#d9b44a');
  }

  // canvases leaning against the back wall, left: an all-white one, a single dot, a chair
  for (const [x0, w, h, fill, mark] of [[178, 92, 120, '#f4f2ec', null], [232, 80, 96, '#e8e2d4', 'dot'], [296, 70, 84, '#d8d0c0', 'chair']]) {
    const [ax, ay] = hallPt(x0, h, 6), [bx, by] = hallPt(x0 + w, 0, 14);
    ctx.fillStyle = '#8a6a40'; ctx.fillRect(ax - 3, ay - 3, bx - ax + 6, by - ay + 3);
    ctx.fillStyle = fill; ctx.fillRect(ax, ay, bx - ax, by - ay);
    ctx.fillStyle = '#18181c';
    if (mark === 'dot') { ctx.beginPath(); ctx.arc((ax + bx) / 2, (ay + by) / 2, 3, 0, Math.PI * 2); ctx.fill(); }
    if (mark === 'chair') { const cx = (ax + bx) / 2, cy = (ay + by) / 2; ctx.fillRect(cx - 10, cy - 14, 3, 28); ctx.fillRect(cx - 10, cy, 20, 3); ctx.fillRect(cx + 7, cy, 3, 14); }
  }
  // on the back wall: a self-portrait with no face
  { ctx.fillStyle = '#8a6a40'; ctx.fillRect(470, FOYER_FLOOR_BACK - 226, 96, 112);
    ctx.fillStyle = '#5a6a8a'; ctx.fillRect(476, FOYER_FLOOR_BACK - 220, 84, 100);
    circle(518, FOYER_FLOOR_BACK - 184, 20, '#e4c098');
    ctx.fillStyle = '#3a1a2a'; ctx.beginPath(); ctx.ellipse(522, FOYER_FLOOR_BACK - 202, 21, 8, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#18181c'; ctx.fillRect(500, FOYER_FLOOR_BACK - 160, 36, 40);
    if (state.portraitSmile) {                                    // somebody gave him a face (extras.js)
      const fx = 518, fy = FOYER_FLOOR_BACK - 184;
      ctx.fillStyle = '#18181c'; ctx.beginPath(); ctx.ellipse(fx - 7, fy - 4, 2.4, 3.4, 0, 0, Math.PI * 2); ctx.ellipse(fx + 7, fy - 4, 2.4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#18181c'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(fx, fy + 1, 10, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
      ctx.fillStyle = 'rgba(232,90,110,0.45)'; for (const sx of [-12, 12]) { ctx.beginPath(); ctx.arc(fx + sx, fy + 4, 3.2, 0, Math.PI * 2); ctx.fill(); }   // rosy cheeks
      ctx.lineCap = 'butt';
    } }

  // the bed, buried under a spattered drop cloth, with canvases piled on it
  mrBox(R3_BED.x0, R3_BED.x1, 0, 6, 88, '#5a4a3a', '#6a5644', '#4a3e30');
  mrBox(R3_BED.x0 - 2, R3_BED.x1 + 2, 6, R3_BED.d, 40, '#c8bc9c', '#b8ac8c', '#a89c7c');
  for (const [x, d, c] of [[680, 40, '#d83a3a'], [730, 70, '#3a6ad8'], [760, 30, '#18181c'], [700, 85, '#e8c83a']]) {
    const [px, py] = hallPt(x, 40, d), k = 1 / hallZ(d);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py, 8 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 3; i++) mrBox(672 + i * 8, 748 + i * 8, 26 + i * 18, 34 + i * 18, 40 + 52 - i * 10, '#e8e2d4', '#8a6a40', '#6a5030', 40);   // canvases, on edge
  for (const [x, d] of [[664, 20], [690, 44], [672, 70]]) { const [px, py] = hallPt(x, 40, d); drawPaw(px, py, 1.1 / hallZ(d), 0.3, '#3a6ad8'); }   // he'd been on the bed too
  drawFruitBowl();

  // a little table: a palette, squashed tubes of paint, brushes in a jar
  mrBox(R3_TABLE.x0, R3_TABLE.x1, R3_TABLE.d0, R3_TABLE.d1, R3_TABLE.h, '#6a5040', '#5a4232', '#4a3628');
  { const h = R3_TABLE.h, [px, py] = hallPt(588, h, 50), k = 1 / hallZ(50);
    ctx.fillStyle = '#c8a070'; ctx.beginPath(); ctx.ellipse(px, py, 22 * k, 7 * k, 0, 0, Math.PI * 2); ctx.fill();
    for (const [ox, c] of [[-14, '#18181c'], [-6, '#18181c'], [2, '#f2f2f2'], [10, '#18181c']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px + ox * k, py - 1, 2.6 * k, 0, Math.PI * 2); ctx.fill(); }
    const [jx, jy] = hallPt(630, h, 46);
    ctx.fillStyle = 'rgba(90,100,80,0.8)'; ctx.fillRect(jx - 7 * k, jy - 16 * k, 14 * k, 16 * k);
    ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 2 * k;
    for (const a of [-0.3, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(jx, jy - 8 * k); ctx.lineTo(jx + Math.sin(a) * 22 * k, jy - 30 * k); ctx.stroke(); }
    for (const [x, d] of [[574, 62], [604, 64], [616, 38]]) { const [tx, ty] = hallPt(x, h, d); ctx.fillStyle = '#d8d8d0'; ctx.fillRect(tx - 6 * k, ty - 2 * k, 12 * k, 3 * k); } }

  // the easel, with the big black canvas
  { const [ex, ey] = hallPt(R3_EASEL.x, 0, R3_EASEL.d), k = 1 / hallZ(R3_EASEL.d);
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 4 * k;
    ctx.beginPath(); ctx.moveTo(ex - 36 * k, ey); ctx.lineTo(ex - 6 * k, ey - 190 * k); ctx.moveTo(ex + 36 * k, ey); ctx.lineTo(ex + 6 * k, ey - 190 * k);
    ctx.moveTo(ex, ey - 8 * k); ctx.lineTo(ex, ey - 186 * k); ctx.stroke();
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(ex - 44 * k, ey - 76 * k, 88 * k, 6 * k);
    ctx.fillStyle = '#8a6a40'; ctx.fillRect(ex - 46 * k, ey - 176 * k, 92 * k, 102 * k);
    drawEaselCanvas(ex, ey, k);                                     // black (or, once Anthony's had a go, his: paint.js)
    ctx.fillStyle = '#f2f2f2'; ctx.fillRect(ex + 20 * k, ey - 70 * k, 16 * k, 8 * k); }

  // a bare lamp clamped to the easel side of the room, on
  glow(() => { const [cx, cy] = hallPt(480, H, 90); ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 28, 7, 0, 0, Math.PI * 2); ctx.fill(); });

  drawNPC(PAINTER);
  if (!isKO(PAINTER)) { const n = PAINTER, s = charScale(n), d = n.dims;                          // his brush, held up to the canvas
    const hx = n.x + (d.body * 0.55 + 16) * s, hy = n.y - (d.footH + d.shin + d.thigh + d.body * 0.35) * s;
    ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 18 * s, hy - 22 * s); ctx.stroke();
    ctx.fillStyle = '#0c0c0e'; ctx.beginPath(); ctx.arc(hx + 19 * s, hy - 23 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill(); }
}

function room3Lights(t) {
  const [cx, cy] = hallPt(480, MR.H, 90), [wx, wy] = hallPt(MR.X1, 150, 95);
  return [{ x: cx, y: cy + 10, r: 600, i: 0.85, c: WARM }, { x: wx - 20, y: wy, r: state.r3WindowFixed ? 280 : 220, i: state.r3WindowFixed ? 0.5 : 0.35, c: MOON }];
}

// ---- the door, from the hall and from inside ----
function setRoom3Door(open) {
  setState({ room3DoorOpen: open });
  delete hallPics.right;                    // repaint the hall's right wall with the door open or shut
}
function unlockRoom3(me, item) {
  if (state.room3DoorOpen) { say(me, "It's already open."); return; }
  if (item && item !== 'room3card') {
    if (KEYCARDS.includes(item)) { playReaderBeep(false); say(me, "*Bzzt.* Red light. Wrong room."); }
    else say(me, "That doesn't go in a keycard slot.");
    return;
  }
  if (!hasItem(me, 'room3card')) { say(me, "It's locked. There's a little keycard slot under the handle."); return; }
  playReaderBeep(true);
  setRoom3Door(true);
  say(me, "*Beep.* Green light. Room 3.");
}
function hallToRoom3(me) {
  me.room = 'room3';
  me.x = 110; me.y = 356; me.facing = 1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
  if (!PAINTER.metOnce) {
    PAINTER.metOnce = true;
    setTimeout(() => isKO(PAINTER) || say(PAINTER, me.outfit === 'uniform'
      ? "Ah. The repairman. You have come to fix things. But tell me, Gus... who repairs the repairman?"
      : "Ah. A visitor. Or are you? Are any of us, truly, visiting?"), 900);
  }
}
function room3ToHall(me) {
  const p = hallAt3('right', R3_HALL_AT, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = -1;
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
// the door as the hall sees it
function room3HallVerbs() {
  return {
    'Open': unlockRoom3, 'Unlock': unlockRoom3, 'Push': unlockRoom3, 'Use': unlockRoom3, 'Give': unlockRoom3,
    'Close': me => { if (!state.room3DoorOpen) say(me, "It's already closed."); else setRoom3Door(false); },
    'Go': me => (state.room3DoorOpen ? hallToRoom3(me) : say(me, "It's locked. It takes a keycard.")),
    'Read': me => say(me, "Room 3. Somebody's painted a tiny question mark after the 3."),
  };
}
function room3HallDesc() {
  return state.room3DoorOpen ? "Room 3's door is open. It smells like turpentine and despair." : "A door with a brass 3 on it, and a keycard slot. There's paint on the handle.";
}
// painting it on the hall's wall picture
function paintRoom3Door(u, G) {
  if (state.room3DoorOpen) {
    ctx.fillStyle = '#2a180f'; ctx.fillRect(u - 58, G - 228, 116, 228);
    glow(() => { ctx.fillStyle = '#e8d8b0'; ctx.fillRect(u - 49, G - 219, 98, 219); });
    ctx.fillStyle = '#cfc4a8'; ctx.fillRect(u - 49, G - 30, 98, 30);
    for (const [x, y, c] of [[-30, -12, '#d83a3a'], [10, -20, '#3a6ad8'], [26, -8, '#18181c']]) { ctx.fillStyle = c; ctx.fillRect(u + x, G + y, 7, 3); }
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u + 33, G - 219, 16, 219);
    return true;
  }
  return false;
}
function drawRoom3Plate(u, G) {
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(u - 10, G - 200, 20, 24);
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('3', u, G - 187);
  ctx.fillStyle = '#16121e'; ctx.fillRect(u + 28, G - 100, 12, 18);              // the keycard slot under the handle
  ctx.fillStyle = state.room3DoorOpen ? '#40ff70' : '#ff3a3a'; ctx.fillRect(u + 32, G - 96, 4, 3);
  ctx.fillStyle = '#d83a3a'; ctx.fillRect(u + 33, G - 114, 6, 3);                // paint on the handle
}

// ---- the painter ----
const PAINTER_TALK = [
  ["Hi. Have you seen a dog?", "A dog. Have I seen a dog. Have any of us truly SEEN a dog? Or only the idea of a dog, wagging at us out of the void?"],
  ["He's a big white Pomeranian. Like a cloud with legs.", "White. Fluffy. Cloud. Dog. Labels. We paint labels on the canvas of the world so we never have to look at the canvas."],
  ["What are you painting?", "Everything. Which is why it is black. Mix every color together and you get mud. I am painting the mud of existence."],
  ["It looks like a black square.", "Yes! You see it. Most people say 'it's just a black square'. You said 'it LOOKS like a black square'. There is hope for you."],
  ["Is it hard, being a painter?", "Every morning I face the blank canvas. And every morning the blank canvas faces me back. One of us will blink. It will not be the canvas."],
  ["Do you ever paint anything happy?", "Once. A sunflower. Then I realized the sunflower would die. So I painted over it. It is under the black. Somewhere."],
  ["Are those paw prints on the floor?", "Ah. My collaborator. He came in one night, walked through my blue period, my red period, my yellow period... and left. He did not even sign it."],
  ["Where did he go? The dog?", "Out. The door was open. Doors are like that. Windows are not. Mine is painted shut. I did that. I do not remember why."],
  ["What's that smell?", "You smell it too? Something in this room has died, my friend. Perhaps it is hope. I cannot open the window to find out."],
  [null, "We are all just paint, my friend. Drying."],
];
const PAINTER_GUS = [
  ["...I'm actually here about a dog.", "Of course you are, Gus. We are all here about a dog. The dog is the thing we chase so we need not ask why we run."],
  ["The clerk said something needs fixing.", "The window. I painted it shut, to keep the world out. But now something in here smells, Gus. Like death. Like the end of all things. Open it. Let the smell go free."],
  [null, "Repair what you can, Gus. The rest is art."],
];
function talkToPainter(me) {
  if (me.outfit !== 'uniform' || (PAINTER.gusTalks || 0) >= PAINTER_GUS.length) { converse(me, PAINTER, PAINTER_TALK); return; }
  const [mine, theirs] = PAINTER_GUS[PAINTER.gusTalks = (PAINTER.gusTalks || 0) + 1, PAINTER.gusTalks - 1];   // (his lines for 'Gus' go first)
  if (mine) say(me, mine);
  setTimeout(() => say(PAINTER, theirs), mine ? 1500 : 0);
}
// the pickle painting: in his back pocket, till he gives it away (or it's taken off him while he's out cold: knockout.js)
function pickleWithPainter() { return !state.pickleLooted && !state.r3WindowFixed; }
function lootPainter(me) {
  if (!pickleWithPainter()) { say(me, "Nothing in his pockets but paint tubes. All of them black."); return; }
  if (me.items.length >= POCKETS) { say(me, "My pockets are full."); return; }
  say(me, "What's this in his back pocket... *unroll*... A painting of a PICKLE. The only thing in here that isn't black. ...Sorry, buddy.");
  setTimeout(() => { if (state.pickleLooted || me.items.length >= POCKETS) return; me.items.push('picklepainting'); setState({ pickleLooted: true }); }, 1800);
}
// Gus fixes the window (it's his job), and the painter gives him a painting of a pickle
function fixRoom3Window(me) {
  if (state.r3WindowFixed) { say(me, "It's fixed. It opens and everything."); return; }
  if (me.name !== 'Dad') {
    say(me, { Mom: "It's painted shut. Dad's the one who 'fixes' things. Let him have this.", Anthony: "It's painted shut. This is a Dad job.",
              Ava: "It's stuck. Dad can fix it. He LOVES fixing stuff.", Adriana: "It's painted shut. Dad would get so happy fixing this." }[me.name] || "It's painted shut.");
    return;
  }
  setState({ r3WindowFixed: true });
  say(me, "Painted shut, huh? A little scraping... a little elbow grease... *hnngh*... THERE. Gus, you've still got it.");
  setTimeout(() => say(PAINTER, "Air. AIR! Gus... you have given me the night. The smell... it is leaving. Or I am leaving it. Either way."), 3200);
  if (state.pickleLooted) {                                    // (it's already been taken off him)
    setTimeout(() => say(PAINTER, "I would give you my pickle. But my pickle is gone. Taken while I slept. The pickle has left me, as all green things do."), 7600);
    return;
  }
  setTimeout(() => {
    say(PAINTER, "Please, take this. A pickle. It is the only thing I have ever painted that was not black. It frightens me. It should be with someone who fixes things.");
    if (me.items.length < POCKETS) me.items.push('picklepainting');
  }, 7600);
  setTimeout(() => say(me, "A painting of a pickle. ...Thanks! It's very... green."), 12800);
}
function giveToPainter(me, item) {
  const lines = {
    duck: "A duck that does not swim, in a world with no water. It is me. Take it away, it hurts to look at.",
    towel: "A towel. To wipe away what? The paint? The years? ...No. Keep it.",
    sunscreen: "Protection from the sun. But who protects us from the night? Keep it.",
    tape: "Power ballads. So much feeling, so loudly. I cannot. Keep it.",
    noodle: "A noodle. Bright. Hollow. Floating. ...It is a self-portrait. Of you. Keep it.",
    picklepainting: "No. It is yours now. If I hold it again I will paint over it.",
  };
  say(PAINTER, lines[item] || "You offer me a " + ITEMS[item].name.toLowerCase() + ". But can anything truly be given? ...No, thank you.");
}

rooms.room3 = {
  label: 'Room 3', width: W, draw: drawRoom3, lights: room3Lights,
  ambient: [0.36, 0.34, 0.33], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    npcSpot(PAINTER, { walkX: 280, walkY: 360,
      get koDesc() { return "The painter's asleep on the drop cloth, beret over one eye. He looks peaceful. It's unsettling." + (pickleWithPainter() ? " There's a little rolled-up canvas sticking out of his back pocket. It's GREEN." : ""); },
      koVerbs: { 'Loot': lootPainter },
      lootLeft: pickleWithPainter,
      desc: "A man in a black turtleneck and a beret, staring into a black canvas. He hasn't blinked in a while.",
      verbs: { 'Talk to': talkToPainter, 'Give': giveToPainter,
               'Push': me => say(PAINTER, "Push me if you must. I am already falling."), 'Pull': me => say(PAINTER, "Pull. Push. In the end, it is all the same direction."),
               'Pick up': me => say(me, "I'm not picking up a grown man. Not even a philosophical one.") } }),
    { name: 'Canvas', get x() { return hallPt(R3_EASEL.x, 0, R3_EASEL.d)[0] - 48; }, get y() { return hallPt(R3_EASEL.x, 0, R3_EASEL.d)[1] - 190 / hallZ(R3_EASEL.d); },
      w: 96, get h() { return 190 / hallZ(R3_EASEL.d); }, walkX: 520, walkY: 352,
      desc: "A big canvas on an easel, painted completely black. A little card on it says 'UNTITLED (EVERYTHING)'.",
      verbs: { 'Read': me => say(me, "'UNTITLED (EVERYTHING)'. Price: 'YES'."),
               'Pick up': me => say(PAINTER, "Please. It is not finished. It will never be finished. That is the point."),
               'Push': me => say(PAINTER, "Careful! You will knock over the abyss."),
               'Use': me => say(PAINTER, "You wish to add to it? Everything you could add is already in there."),
               'Fix': me => say(PAINTER, "It is not broken. It is ART. ...Though, those are not so different.") } },
    { name: 'Canvases', x: 176, y: 160, w: 200, h: 132, walkX: 270, walkY: 352,
      desc: "Canvases leaning on the wall. An all-white one called 'SNOW, AT NIGHT, WITH NO SNOW'. One with a single dot. One of a chair, called 'NOT A CHAIR'.",
      verbs: { 'Pick up': me => say(me, "They're bigger than me. Emotionally."), 'Read': me => say(me, "'SNOW, AT NIGHT, WITH NO SNOW'. 'DOT'. 'NOT A CHAIR'.") } },
    { name: 'Self-portrait', x: 468, y: FOYER_FLOOR_BACK - 228, w: 100, h: 116, walkX: 518, walkY: 350,
      desc: "A self-portrait of the painter. He's left the face blank. The title is 'ME?'",
      verbs: { 'Read': me => say(me, "'ME?' ...With a question mark."), 'Pick up': me => say(me, "It's nailed up. Existentially.") } },
    { name: 'Paint table', get x() { return mrRect(R3_TABLE.x0, R3_TABLE.x1, 0, R3_TABLE.h + 34, R3_TABLE.d1)[0]; }, get y() { return mrRect(R3_TABLE.x0, R3_TABLE.x1, 0, R3_TABLE.h + 34, R3_TABLE.d1)[1]; },
      get w() { return mrRect(R3_TABLE.x0, R3_TABLE.x1, 0, R3_TABLE.h + 34, R3_TABLE.d1)[2]; }, get h() { return mrRect(R3_TABLE.x0, R3_TABLE.x1, 0, R3_TABLE.h + 34, R3_TABLE.d1)[3]; },
      walkX: 610, walkY: 350,
      desc: "A palette, squashed tubes of paint and brushes in a jar of murky water. Nearly every tube is black. One says 'TITANIUM DESPAIR'.",
      verbs: { 'Pick up': me => say(me, "My hands are already black from touching the table. I'm leaving it."),
               'Read': me => say(me, "BLACK. BLACK. IVORY BLACK. BLACKER. 'TITANIUM DESPAIR'."),
               'Use': me => say(PAINTER, "You wish to paint? Then first you must suffer. ...Have you suffered? You have a look about you. Maybe a little.") } },
    { name: 'Bed', get poly() { return [hallPt(R3_BED.x0, 88, 0), hallPt(R3_BED.x1, 88, 0), hallPt(R3_BED.x1 + 2, 0, R3_BED.d), hallPt(R3_BED.x0 - 2, 0, R3_BED.d)]; },
      walkX: 720, walkY: 352,
      desc: "A bed, buried under a spattered drop cloth and a pile of canvases. Nobody's slept in it. Sleep is for people with answers.",
      verbs: { 'Pick up': me => say(me, "It's a bed. Under canvases. Under questions."), 'Push': me => say(me, "Something under the drop cloth went 'squeak'. A canvas, I hope.") } },
    { name: 'Window', get poly() { const { d0, d1, h0, h1 } = R3_WIN; return [hallPt(MR.X1, h0, d0), hallPt(MR.X1, h0, d1), hallPt(MR.X1, h1, d1), hallPt(MR.X1, h1, d0)]; },
      walkX: 780, walkY: 360,
      suggest: () => !state.r3WindowFixed && activeChar().name === 'Dad' ? 'Fix' : 'Open',
      get desc() { return state.r3WindowFixed ? "The window's open now. Cool night air is coming in. Somebody's drawn a frame around the moon on the glass."
                                              : "The window. It's been painted shut, in black. Somebody's drawn a frame around the moon on the glass, with a marker."; },
      verbs: { 'Open': me => state.r3WindowFixed ? say(me, "It's open. The air's nice. Well, nicer.") : say(me, "It won't budge. Somebody painted right over the gap. In black."),
               'Close': me => state.r3WindowFixed ? say(PAINTER, "No! Please. Leave it. The smell is only now beginning to forgive me.") : say(me, "It's very closed. That's the problem."),
               'Fix': fixRoom3Window, 'Use': (me, item) => item ? say(me, "That won't get the paint off.") : fixRoom3Window(me),
               'Push': me => state.r3WindowFixed ? say(me, "It's already up.") : say(me, "Nnngh. Nope. It's painted solid."),
               'Read': me => say(me, "Under the frame it says 'MOON, BORROWED'.") } },
    { name: 'Fruit bowl', gone: () => !!state.taken.fruit, get x() { return hallPt(R3_FRUIT.x, R3_FRUIT.h, R3_FRUIT.d)[0] - 22; }, get y() { return hallPt(R3_FRUIT.x, R3_FRUIT.h, R3_FRUIT.d)[1] - 32; },
      w: 44, h: 38, walkX: 700, walkY: 356,
      desc: "A bowl of fruit, grey and furry with mold. Some of it is moving. Oh, THAT'S the smell.",
      verbs: { 'Pick up': me => {
                 if (isKO(PAINTER) || PAINTER.room !== me.room) { say(me, "Ugh. ...OK. Holding my breath."); setTimeout(() => pickUpItem(me, 'fruit'), 1400); return; }
                 say(me, "Can I... take this?");
                 setTimeout(() => say(PAINTER, "Take it? ...Yes. YES. It is finished. 'FRUIT, BECAME.' Go, show the world."), 1300);
                 setTimeout(() => pickUpItem(me, 'fruit'), 5200);
               },
               'Read': me => say(me, "There's a card: 'STILL LIFE (FRUIT, BECOMING)'. It's definitely still becoming."),
               'Talk to': me => say(PAINTER, "Do not disturb it. It is becoming."),
               'Use': me => say(me, "Use it how? As a warning?"),
               'Push': me => say(PAINTER, "Careful! That is my still life. 'FRUIT, BECOMING'. I put it out in spring. It is nearly finished."),
               'Fix': me => say(me, "It's way past fixing. It's past most things.") } },
    { name: 'Paw prints', get x() { return r3PawsBox().x; }, get y() { return r3PawsBox().y; }, get w() { return r3PawsBox().w; }, get h() { return r3PawsBox().h; },
      walkX: 420, walkY: 352,
      get desc() { return activeChar().name === 'Ava' || activeChar().name === 'Adriana'
        ? "Paw prints! In paint! Blue, then red, then yellow. They go all over the room. That's OUR dog! I know those feet!"
        : "Paw prints, in paint. Blue, then red, then yellow, all the way round the room and out the door. They're the right size. Our dog was here."; },
      verbs: { 'Pick up': me => say(me, "They're painted on. He's an artist now."),
               'Talk to': me => say(PAINTER, "He came. He walked. He left. I could not have said it better."),
               'Read': me => say(me, "They say 'I was here'. In dog.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X0, 0, R3_DOOR.d0), hallPt(MR.X0, 0, R3_DOOR.d1), hallPt(MR.X0, R3_DOOR.h, R3_DOOR.d1), hallPt(MR.X0, R3_DOOR.h, R3_DOOR.d0)]; },
      walkX: 110, walkY: 352, suggest: () => state.room3DoorOpen ? 'Go' : 'Open',
      get desc() { return state.room3DoorOpen ? "The door's open. The upstairs hall is right outside." : "The door to the hall."; },
      verbs: { 'Open': me => { if (state.room3DoorOpen) say(me, "It's already open."); else setRoom3Door(true); },
               'Close': me => { if (!state.room3DoorOpen) say(me, "It's already closed."); else setRoom3Door(false); },
               'Go': me => { if (!state.room3DoorOpen) setRoom3Door(true); room3ToHall(me); },
               'Unlock': me => say(me, "It opens from this side.") } },
  ],
};
