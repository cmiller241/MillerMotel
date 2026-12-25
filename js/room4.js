// Room 4, upstairs: Harold and Gloria's. Gloria is the old woman moonbathing by the pool, and
// it's her keycard (poolcard) that opens it. Harold is a preacher, a kind one, a little
// worn out by how much time his wife spends on her tan. He is also, it seems, something else:
// two passports with other names, handcuffs in the suitcase, surveillance photos of two men,
// and a text on his phone. (Those two men are in the motel too. Later.)
// Its door is on the hall's left wall, so (like Room 9) the door is in this room's right wall.
// Built like Room 9 (the same box, MR).

const R4_DOOR = { d0: 55, d1: 125, h: 190 };               // in the right wall
const R4_HALL_AT = 260;                                     // its door along the hall's left wall
const R4_CASE = { x0: 214, x1: 314, d0: 6, d1: 46, h: 30 };        // the suitcase, on the floor by the vanity, its lid up against the wall
const R4_BED = { x0: 340, x1: 520, d: 100 };
const R4_STAND = { x0: 528, x1: 570, d0: 0, d1: 34, h: 58 };       // nightstand: the lamp and Harold's phone
const R4_DRESSER = { x0: 620, x1: 770, d0: 0, d1: 34, h: 74 };     // the Bible and the passports on it, and the gas
const R4_BIBLE = { x: 690, d: 18 };
const R4_LAMP_X = R4_STAND.x0 + 14, R4_PHONE_X = R4_STAND.x1 - 12;
const R4_PIC_X = (R4_BED.x0 + R4_BED.x1) / 2 - 42;                 // the church picture, over the bed
const R4_CROSSES = [{ x: 650, h: 112, s: 40, col: '#8a6a40' }, { x: 695, h: 118, s: 64, col: '#6a4a2a' }, { x: 740, h: 112, s: 40, col: '#9a7a4a' }];
const R4_PHOTO_XS = [R4_CASE.x0 + 30, R4_CASE.x0 + 68];
const R4_VANITY = { d0: 30, d1: 120, h: 64 };
const R4_FAN = { x: 470, d: 100, drop: 26, len: 62 };              // the ceiling fan, over the middle of the room                      // Gloria's, against the left wall
const HAROLD = {
  name: 'Harold', room: 'room4', at: { x: 470, d: 120 }, x: 0, y: 0, facing: -1, talks: 0, speechColor: '#c8e0c8',
  colors: { shirt: '#1c1c22', pants: '#1c1c22', robe: '#1c1c22', robeTrim: '#34303e', skin: '#e8c4a0', shoe: '#18120c' },   // his preacher's robe and collar
  dims: makeDims({ head: 23, body: 48, upperArm: 27, lowerArm: 25, armW: 12, torsoW: 0.6, waist: 0.95, hand: 10,
                   thigh: 42, shin: 40, legW: 14, footW: 24, footH: 9 }),
  face: { style: 'classic', eyes: 'open', brows: 'worried', mouth: 'smile', nose: 'big', glasses: true,   // kindly, a bit tired
          hair: { color: '#c8c8cc', kind: 'fringe' } },                                    // bald, with a grey fringe
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(HAROLD);

function drawRoom4() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#6a6258');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#8a9a7e');               // walls: sage green, faded
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#8a9a7e');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#97a78a');
  for (let row = 0, h = 16; h < H - 12; h += 30, row++) {                          // old-fashioned wallpaper: little diamonds
    for (let x = X0 + 14 + (row % 2) * 18; x < X1; x += 36) mrQuad([[x, h + 7, 0], [x + 5, h, 0], [x, h - 7, 0], [x - 5, h, 0]], 'rgba(255,250,220,0.13)');
    for (const X of [X0, X1]) for (let d = 10 + (row % 2) * 18; d < D; d += 36) mrQuad([[X, h + 7, d], [X, h, d + 5], [X, h - 7, d], [X, h, d - 5]], 'rgba(255,250,220,0.11)');
  }
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#6a4a3e');       // carpet, the color of old wine
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let d = 10; d < D + 40; d += 24) { const [a, b] = [hallPt(X0, 0, d), hallPt(X1, 0, d)]; ctx.fillRect(a[0], a[1], b[0] - a[0], 2); }

  mrTrim('#5a4a3a', '#b8c4a8');
  mrCorners();
  // a ceiling fan, turning slowly (and wobbling a little)
  live(() => {
    const { x, d, drop, len } = R4_FAN, hb = H - drop, a0 = tNow * 2.2, wob = Math.sin(tNow * 2.2) * 1.5;
    const [tx, ty] = hallPt(x, H, d), [bx, by] = hallPt(x, hb, d);
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx + wob, by); ctx.stroke();   // the rod
    for (let i = 0; i < 4; i++) {                                                     // four wooden blades
      const a = a0 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), pc = -s, ps = c;
      const P = (r, w) => hallPt(x + c * r + pc * w + wob, hb + 1, d + s * r * 0.6 + ps * w * 0.6);
      poly([P(8, -5), P(len, -9), P(len, 9), P(8, 5)], s < 0 ? '#5a3a22' : '#6a4630');
    }
    circle(bx + wob, by + 2, 7, '#8a6a40');                                           // the hub...
    glow(() => { ctx.fillStyle = '#f8e8c0'; ctx.beginPath(); ctx.ellipse(bx + wob, by + 9, 8, 6, 0, 0, Math.PI * 2); ctx.fill(); });   // ...and its little glass light
  });
  // the door to the hall, in the right wall
  mrQuad([[X1, 0, R4_DOOR.d0 - 5], [X1, 0, R4_DOOR.d1 + 5], [X1, R4_DOOR.h + 8, R4_DOOR.d1 + 5], [X1, R4_DOOR.h + 8, R4_DOOR.d0 - 5]], '#d8cfc0');
  if (state.room4DoorOpen) {
    mrQuad([[X1, 0, R4_DOOR.d0], [X1, 0, R4_DOOR.d1], [X1, R4_DOOR.h, R4_DOOR.d1], [X1, R4_DOOR.h, R4_DOOR.d0]], '#2e3b36');   // the hall
    mrQuad([[X1, 0, R4_DOOR.d0], [X1, 0, R4_DOOR.d1], [X1, 98, R4_DOOR.d1], [X1, 98, R4_DOOR.d0]], '#33200f');
    mrQuad([[X1, 0, R4_DOOR.d0], [X1 - 66, 0, R4_DOOR.d0], [X1 - 66, R4_DOOR.h, R4_DOOR.d0], [X1, R4_DOOR.h, R4_DOOR.d0]], '#7a5030');   // swung open
  } else {
    mrQuad([[X1, 0, R4_DOOR.d0], [X1, 0, R4_DOOR.d1], [X1, R4_DOOR.h, R4_DOOR.d1], [X1, R4_DOOR.h, R4_DOOR.d0]], '#6a4426');
    const [kx, ky] = hallPt(X1, 92, R4_DOOR.d1 - 10);
    circle(kx, ky, 4, '#d9b44a');
  }

  // over the bed: a little picture of a country church
  { const p = R4_PIC_X, B = FOYER_FLOOR_BACK;
    ctx.fillStyle = '#8a6a40'; ctx.fillRect(p, B - 214, 84, 64);
    ctx.fillStyle = '#9ac0d8'; ctx.fillRect(p + 5, B - 209, 74, 54);
    ctx.fillStyle = '#5a8a4a'; ctx.fillRect(p + 5, B - 168, 74, 13);
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(p + 30, B - 186, 24, 20);
    ctx.fillStyle = '#a83a2a'; ctx.beginPath(); ctx.moveTo(p + 27, B - 186); ctx.lineTo(p + 42, B - 198); ctx.lineTo(p + 57, B - 186); ctx.fill();
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(p + 39, B - 206, 6, 10);
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(p + 40, B - 175, 5, 9); }

  // Gloria's vanity, against the left wall: a mirror ringed with bulbs, and a counter of lotions
  { const { d0, d1, h } = R4_VANITY;
    mrQuad([[X0, h + 20, d0 + 8], [X0, h + 20, d1 - 8], [X0, h + 130, d1 - 8], [X0, h + 130, d0 + 8]], '#c8b070');
    mrQuad([[X0, h + 26, d0 + 13], [X0, h + 26, d1 - 13], [X0, h + 124, d1 - 13], [X0, h + 124, d0 + 13]], '#7a8a92');
    for (let i = 0; i <= 6; i++) {
      const d = d0 + 10 + (d1 - d0 - 20) * i / 6, bulb = () => { const [bx, by] = hallPt(X0, h + 133, d); circle(bx, by, 4, '#fff4c8'); };
      if (i === 4) live(() => { if (sputter(tNow, 2)) glow(bulb); else { const [bx, by] = hallPt(X0, h + 133, d); circle(bx, by, 4, '#8a8470'); } });   // one bulb on its way out
      else glow(bulb);
    }
    for (let i = 1; i <= 4; i++) { const hh = h + 26 + 98 * i / 5; glow(() => { const [bx, by] = hallPt(X0, hh, d0 + 6); circle(bx, by, 4, '#fff4c8'); const [cx, cy] = hallPt(X0, hh, d1 - 6); circle(cx, cy, 4, '#fff4c8'); }); }
    mrBox(X0, X0 + 44, d0, d1, h, '#e8dcc8', '#c8b898', '#b8a888');
    const cols = ['#e8a040', '#d86a3a', '#f2d070', '#c87a3a', '#e8c0a0', '#a85a2a', '#f0a868', '#d89040'];
    for (let i = 0; i < 16; i++) {                                                  // tanning oils, bronzers, lotions
      const d = d0 + 8 + (i * 37) % (d1 - d0 - 14), x = X0 + 8 + (i * 13) % 30;
      const [px, py] = hallPt(x, h, d), k = 1 / hallZ(d), tall = 10 + (i * 7) % 12;
      ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(px - 3 * k, py - tall * k, 6 * k, tall * k);
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(px - 2 * k, py - (tall + 3) * k, 4 * k, 3 * k);
    }
    for (const d of [50, 92]) { const [px, py] = hallPt(X0 + 26, h, d), k = 1 / hallZ(d); ctx.fillStyle = '#d0a8c8'; ctx.beginPath(); ctx.ellipse(px, py - 8 * k, 6 * k, 8 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8d8e0'; ctx.beginPath(); ctx.ellipse(px, py - 8 * k, 4 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill(); } }   // hand mirrors

  // the suitcase, on the floor beside the vanity: shut, with a little brass padlock. Open (with
  // the key from Harold's pocket), its lid's up against the wall: the handcuffs and the passports
  // in it, and photos tucked in the lid.
  if (!state.r4CaseOpen) { const C = R4_CASE;
    mrBox(C.x0, C.x1, C.d0, C.d1, C.h + 10, '#6a3e22', '#7a4a2a', '#5a3820');
    { const r = mrRect(C.x0, C.x1, C.h - 2, C.h, C.d1); ctx.fillStyle = '#4a2c16'; ctx.fillRect(r[0], r[1], r[2], 2); }    // the seam
    for (const fx of [0.12, 0.88]) { const r = mrRect(C.x0, C.x1, 0, C.h + 10, C.d1); ctx.fillStyle = '#5a3218'; ctx.fillRect(r[0] + r[2] * fx - 3, r[1], 6, r[3]); }   // straps
    const r = mrRect(C.x0, C.x1, 0, C.h + 10, C.d1), cx = r[0] + r[2] / 2;
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, r[1] + 2, 9, Math.PI, 0); ctx.stroke();   // the handle, folded on top
    ctx.fillStyle = '#d9b44a'; ctx.fillRect(cx - 5, r[1] + r[3] * 0.3, 10, 9);          // the padlock
    ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, r[1] + r[3] * 0.3, 3.5, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#3a2414'; ctx.fillRect(cx - 1, r[1] + r[3] * 0.3 + 3, 2, 4);
  } else { const C = R4_CASE;
    mrQuad([[C.x0 + 2, C.h, C.d0], [C.x1 - 2, C.h, C.d0], [C.x1 - 2, C.h + 78, 1], [C.x0 + 2, C.h + 78, 1]], '#6a3e22');   // the lid, up
    mrQuad([[C.x0 + 8, C.h + 5, C.d0 - 1], [C.x1 - 8, C.h + 5, C.d0 - 1], [C.x1 - 8, C.h + 72, 1], [C.x0 + 8, C.h + 72, 1]], '#8a5a8a');   // the lining
    mrBox(C.x0, C.x1, C.d0, C.d1, C.h, '#2a1c14', '#7a4a2a', '#5a3820');
    mrQuad([[C.x0 + 4, C.h, C.d0 + 3], [C.x1 - 4, C.h, C.d0 + 3], [C.x1 - 4, C.h, C.d1 - 3], [C.x0 + 4, C.h, C.d1 - 3]], '#8a5a8a');   // inside
    { const r = mrRect(C.x0, C.x1, 8, 14, C.d1); ctx.fillStyle = '#c8a040'; ctx.fillRect(r[0] + r[2] / 2 - 6, r[1], 12, r[3]); }   // the clasp
    if (!state.taken.photos) for (const [x, hh, man] of [[R4_PHOTO_XS[0], 30, 'stache'], [R4_PHOTO_XS[1], 26, 'bowler']]) {   // the photos: two men, each circled in red
      const [px, py] = hallPt(x, C.h + hh + 14, 2);
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(px - 14, py - 18, 28, 26);
      ctx.fillStyle = '#7a7a76'; ctx.fillRect(px - 12, py - 16, 24, 20);
      circle(px, py - 9, 5, '#c8a890');
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(px - 6, py - 3, 12, 7);
      if (man === 'stache') { ctx.fillStyle = '#2a1a10'; ctx.fillRect(px - 4, py - 7, 8, 2.5); }
      else { ctx.fillStyle = '#c83a3a'; ctx.fillRect(px - 6, py - 3, 12, 7); ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(px, py - 12, 5, Math.PI, 0); ctx.fill(); }
      ctx.strokeStyle = '#e02a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(px, py - 9, 8, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const [px, py] = r4CuffsPt(), k = 1 / hallZ(26);                                // handcuffs, in the case
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(px - 40 * k, py - 2 * k, 14 * k, 5 * k);   // folded shirts
    if (!state.taken.passports) for (const [ox, oy, a] of [[-2, -3, 0.2], [6, 3, -0.15]]) {      // the passports
      const [qx, qy] = r4PassPt();
      ctx.save(); ctx.translate(qx + ox * k, qy + oy * k); ctx.rotate(a); ctx.fillStyle = '#1a2a5a'; ctx.fillRect(-7 * k, -3 * k, 14 * k, 6 * k);
      ctx.fillStyle = '#d9b44a'; ctx.fillRect(-2 * k, -1.5 * k, 4 * k, 3 * k); ctx.restore();
    }
    if (!state.taken.handcuffs) {
      ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 2.5 * k;
      for (const ox of [-8, 8]) { ctx.beginPath(); ctx.ellipse(px + ox * k, py, 6 * k, 3 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(px - 2 * k, py); ctx.lineTo(px + 2 * k, py); ctx.stroke();
    } }

  // the bed, neatly made (his side), with a quilt: its headboard, then the nightstand beside it, then the rest of the bed (in front of the nightstand)
  mrBox(R4_BED.x0, R4_BED.x1, 0, 6, 92, '#5a3a24', '#6a4630', '#4a3020');

  // the nightstand: a lamp, and Harold's phone, face up, lit with a new message
  mrBox(R4_STAND.x0, R4_STAND.x1, R4_STAND.d0, R4_STAND.d1, R4_STAND.h, '#6a4630', '#5a3a24', '#4a3020');
  { const [lx, ly] = hallPt(R4_LAMP_X, R4_STAND.h, 12);
    ctx.fillStyle = '#8a7040'; ctx.fillRect(lx - 2, ly - 30, 4, 30);
    glow(() => { ctx.fillStyle = '#f8e8c0'; ctx.beginPath(); ctx.moveTo(lx - 14, ly - 26); ctx.lineTo(lx + 14, ly - 26); ctx.lineTo(lx + 9, ly - 46); ctx.lineTo(lx - 9, ly - 46); ctx.fill(); });
    live(() => drawMoths(lx, ly - 44, 26, 2, 4, 1.3));                              // a couple of moths at the lamp
    const [px, py] = hallPt(R4_PHONE_X, R4_STAND.h, 26), k = 1 / hallZ(26);
    if (!state.taken.haroldphone) { ctx.fillStyle = '#18181c'; ctx.fillRect(px - 5 * k, py - 3 * k, 10 * k, 4 * k);
      glow(() => { ctx.fillStyle = '#8ac8f0'; ctx.fillRect(px - 4 * k, py - 2.5 * k, 8 * k, 2.5 * k); }); } }

  mrBox(R4_BED.x0 - 2, R4_BED.x1 + 2, 6, R4_BED.d, 40, '#d8c8a8', '#a86a5a', '#985a4a');
  mrBox(R4_BED.x0 + 10, R4_BED.x0 + 80, 10, 30, 52, '#f2efe6', '#e8e2d4', '#d8d2c4', 40);   // pillows
  mrBox(R4_BED.x0 + 100, R4_BED.x1 - 10, 10, 30, 52, '#f2efe6', '#e8e2d4', '#d8d2c4', 40);

  // three wooden crosses on the wall over the dresser (his; the motel isn't the type)
  for (const c of R4_CROSSES) {
    const [x, y] = hallPt(c.x, c.h, 0), t = c.s * 0.14;
    ctx.fillStyle = c.col; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.fillRect(x - t / 2, y - c.s, t, c.s); ctx.strokeRect(x - t / 2, y - c.s, t, c.s);
    ctx.fillRect(x - c.s * 0.32, y - c.s * 0.74, c.s * 0.64, t); ctx.strokeRect(x - c.s * 0.32, y - c.s * 0.74, c.s * 0.64, t);
    ctx.fillRect(x - t / 2 + 1, y - c.s * 0.74 + 1, t - 2, t - 2);                  // (no line where they cross)
  }

  // the dresser: the Bible, open, and the bag of knockout gas
  mrBox(R4_DRESSER.x0, R4_DRESSER.x1, R4_DRESSER.d0, R4_DRESSER.d1, R4_DRESSER.h, '#6a4630', '#5a3a24', '#4a3020');
  { const [ax, ay] = hallPt(R4_DRESSER.x0 + 2, R4_DRESSER.h, 20);
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(ax, ay - 4, 4, 4);
    for (const h of [20, 48]) { const r = mrRect(R4_DRESSER.x0 + 8, R4_DRESSER.x1 - 8, h, h + 20, R4_DRESSER.d1); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2; ctx.strokeRect(r[0], r[1], r[2], r[3]); } }

  drawWorldItem('kogas', r4GasAt);
  drawBible();
  if (HAROLD.room === 'room4' && !HAROLD.roaming) drawNPC(HAROLD);   // (on his way out or in, he's drawn with the people: harold.js)
}

// Harold's Bible, open on a little wooden book rest on the dresser (tilted toward the room, or
// at this eye level it'd be a sliver): leather cover, two curved page blocks with gilt edges, a
// few lines of type, and the red ribbon hanging out of the gutter
function drawBible() {
  const S = 1.25, TILT = 1.1;                       // a bit bigger than life; how far the back edge is raised
  const P = (x, h, d) => hallPt(R4_BIBLE.x + x * S, R4_DRESSER.h + 3 + h + (11 - d) * TILT, R4_BIBLE.d + d * 0.6);
  // the rest: a wooden ledge at the front and a strut behind
  { const F = (x, h, d) => hallPt(R4_BIBLE.x + x * S, R4_DRESSER.h + h, R4_BIBLE.d + d * 0.6);
    poly([F(-20, 0, -8), F(20, 0, -8), P(20, -1, -8), P(-20, -1, -8)], '#4a2e1c', OUTLINE, 1);
    poly([F(-27, 0, 13), F(27, 0, 13), P(27, 2.5, 13), P(-27, 2.5, 13)], '#6a4228', OUTLINE, 1); }
  function poly(pts, fill, stroke, lw) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } }
  const top = x => 1.6 + 3.2 * Math.sin(Math.PI * Math.min(Math.abs(x), 22) / 22);   // the pages bow up, dip at the spine
  const edge = (x0, x1, d, n = 8) => { const o = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; o.push(P(x, top(x), d)); } return o; };
  // the cover, a little bigger than the pages, with its thickness showing at the front
  poly([P(-25, 0, -11), P(25, 0, -11), P(25, 0, 11), P(-25, 0, 11)], '#2a1814', OUTLINE, 1.2);
  poly([P(-25, 0, 11), P(25, 0, 11), P(25, 1.2, 11), P(-25, 1.2, 11)], '#3a2218');
  for (const side of [-1, 1]) {
    const x0 = side * 0.5, x1 = side * 22;
    // the gilt front edge of this page block
    poly([...edge(x0, x1, 9), P(x1, 1.2, 9), P(x0, 1.2, 9)], '#c8a048', '#7a5a20', 0.8);
    // the open page
    const page = [...edge(x0, x1, -9), ...edge(x1, x0, 9)];
    poly(page, '#f0e6c8', '#8a7a5a', 0.8);
    // shade toward the spine
    const g = ctx.createLinearGradient(P(x0, 2, 0)[0], 0, P(x1, 2, 0)[0], 0);
    g.addColorStop(0, 'rgba(90,70,40,0.35)'); g.addColorStop(0.35, 'rgba(90,70,40,0)'); poly(page, g);
    // two columns of type
    ctx.strokeStyle = 'rgba(60,50,40,0.45)'; ctx.lineWidth = 0.7;
    for (const [c0, c1] of [[3, 11], [13, 20]]) for (let d = -7; d <= 7; d += 2.2) {
      const xa = side * c0, xb = side * (c1 - ((d * 7 + c0) % 3 === 0 ? 3 : 0));
      const [ax, ay] = P(xa, top(xa) + 0.1, d), [bx, by] = P(xb, top(xb) + 0.1, d);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
  }
  // the gutter
  { const [ax, ay] = P(0, 1.6, -9), [bx, by] = P(0, 1.6, 9); ctx.strokeStyle = '#6a5a40'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
  // the ribbon, out of the gutter and over the front onto the dresser
  { const [ex, ey] = P(1.5, 1.6, 9), pts = [P(0.5, 1.7, -2), [ex, ey], P(2, 0, 11.5), [ex + 2, ey + 16]];
    ctx.strokeStyle = '#a8282a'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = 'butt'; }
}

function r4CuffsPt() { return hallPt((R4_CASE.x0 + R4_CASE.x1) / 2 - 8, R4_CASE.h, 26); }
function r4PassPt() { return hallPt(R4_CASE.x1 - 20, R4_CASE.h, 24); }
function room4Lights(t) {
  const [lx, ly] = hallPt(R4_LAMP_X, R4_STAND.h + 40, 12), [vx, vy] = hallPt(MR.X0, R4_VANITY.h + 80, 75);
  return [{ x: lx, y: ly, r: 520, i: 0.8, c: WARM }, { x: vx + 30, y: vy, r: 300, i: 0.55, c: WARM }];
}

// ---- the door, from the hall and from inside ----
function setRoom4Door(open) {
  setState({ room4DoorOpen: open });
  delete hallPics.left;                     // repaint the hall's left wall with the door open or shut
}
function unlockRoom4(me, item) {
  if (state.room4DoorOpen) { say(me, "It's already open."); return; }
  if (item && item !== 'poolcard') {
    if (KEYCARDS.includes(item)) { playReaderBeep(false); say(me, "*Bzzt.* Red light. Wrong room."); }
    else say(me, "That doesn't go in a keycard slot.");
    return;
  }
  if (!hasItem(me, 'poolcard')) { say(me, "It's locked. There's a keycard slot under the handle."); return; }
  playReaderBeep(true);
  setRoom4Door(true);
  say(me, "*Beep.* Green light. The palm tree sticker worked.");
}
function hallToRoom4(me) {
  me.room = 'room4';
  me.x = 850; me.y = 356; me.facing = -1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
  if (!HAROLD.metOnce && haroldHere()) {
    HAROLD.metOnce = true;
    setTimeout(() => say(HAROLD, "Oh! Hello there. Did Gloria give you her key? She loses that thing more often than her sunglasses. Come in, come in."), 900);
  }
}
function room4ToHall(me) {
  const p = hallAt3('left', R4_HALL_AT, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = 1;
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
// the door as the hall sees it
function room4HallVerbs() {
  return {
    'Open': unlockRoom4, 'Unlock': unlockRoom4, 'Push': unlockRoom4, 'Use': unlockRoom4, 'Give': unlockRoom4,
    'Close': me => { if (!state.room4DoorOpen) say(me, "It's already closed."); else setRoom4Door(false); },
    'Go': me => (state.room4DoorOpen ? hallToRoom4(me) : say(me, "It's locked. It takes a keycard.")),
    'Read': me => say(me, "Room 4. There's an old faded sticker on it: 'HONK IF YOU LOVE JESUS'."),
  };
}
function room4HallDesc() {
  return state.room4DoorOpen ? "Room 4's door is open. It smells like coconut oil and old hymnals."
                             : "A door with a brass 4 on it, and an old faded sticker. There's a keycard slot under the handle.";
}
// painting it on the hall's wall picture
function paintRoom4Door(u, G) {
  if (state.room4DoorOpen) {
    ctx.fillStyle = '#2a180f'; ctx.fillRect(u - 58, G - 228, 116, 228);
    glow(() => { ctx.fillStyle = '#c8d0a8'; ctx.fillRect(u - 49, G - 219, 98, 219); });
    ctx.fillStyle = '#6a4a3e'; ctx.fillRect(u - 49, G - 30, 98, 30);
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u - 49, G - 219, 16, 219);
    return true;
  }
  return false;
}
function drawRoom4Plate(u, G) {
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(u - 10, G - 200, 20, 24);
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('4', u, G - 187);
  ctx.fillStyle = '#16121e'; ctx.fillRect(u + 28, G - 100, 12, 18);              // the keycard slot under the handle
  ctx.fillStyle = state.room4DoorOpen ? '#40ff70' : '#ff3a3a'; ctx.fillRect(u + 32, G - 96, 4, 3);
}

// ---- Harold ----
const HAROLD_TALK = [
  ["Hi. Have you seen a dog?", "A dog? Why, yes! A little white fella came trotting in here earlier. I blessed him, and off he went, back out the door. I'll pray you find him. Lost things have a way of being found."],
  ["Are you a preacher?", "Thirty-one years. A little church with a big potluck. The coffee is terrible and the people are wonderful."],
  ["Your wife's down at the pool.", "Moonbathing, I expect. Gloria's been chasing a tan since Eisenhower. I love that woman. I just wish she'd give her heart half the attention she gives her complexion. ...Don't tell her I said so."],
  ["That's a lot of lotion.", "Forty-one bottles. I counted. Now, I'm not judging. Lord knows I've got my own vices. Mine just don't come in coconut."],
  ["What brings you to the motel?", "Oh, a... conference. Ministry business. Very boring. You wouldn't be interested. Truly."],
  ["Does she ever get the tan she wants?", "Never. Every year she says this is the year. I tell her she's beautiful just as God made her. She says God made her pale, and she'd like a second opinion."],
  [null, "God bless you, friend. And mind the stairs on your way out."],
];
function giveToHarold(me, item) {
  if (item === 'microchip' || item === 'harddrive') { startAgent(me, item); return; }
  if (item === 'attractor') { useAttractor(me); return; }                                       // (his key: lab.js)          // who he really is (agent.js)
  const lines = {
    spraytan: "Oh, don't let Gloria see that. She'd have us both orange by breakfast.",
    sunscreen: "Bless you, but Gloria would sooner set it on fire. She wants MORE sun, not less.",
    duck: "Ha! Isn't he something. You hang on to him.",
    picklepainting: "Well, would you look at that. A pickle. Somebody loved that pickle. Keep it.",
    poolcard: "Gloria's key. Thank you, friend. ...Actually, you hang on to it. She'll only lose it again.",
  };
  say(HAROLD, lines[item] || "That's kind of you, friend, but I travel light. Well. Lighter than Gloria.");
}
// he's quick to explain things away
// ...as long as he's here, and awake. alone: what you say instead when he isn't (or he's out cold).
function haroldHere() { return watching(HAROLD, 'room4'); }
function haroldCovers(line, alone) { return me => haroldHere() ? say(HAROLD, line) : say(me, alone || "I'll leave it."); }
function haroldLater(line, ms) { if (haroldHere()) setTimeout(() => haroldHere() && say(HAROLD, line), ms); }
// his things: he won't let you take them while he's watching
function r4Take(id, line) { return me => haroldHere() ? say(HAROLD, line) : pickUpItem(me, id); }
// his pockets, while he's out cold: the key to his suitcase
function pickHaroldsPocket(me) {
  if (state.taken.casekey) { say(me, "Nothing else in his pockets. Well, a peppermint. I'll leave him the peppermint."); return; }
  say(me, "Sorry, Harold... *rummage*... a little brass key!");
  setTimeout(() => pickUpItem(me, 'casekey'), 1600);
}
// his suitcase: locked. The key's in his pocket. He won't let you near it while he's watching.
function openHaroldsCase(me, item) {
  if (state.r4CaseOpen) { say(me, "It's already open."); return; }
  if (item && item !== 'casekey') { say(me, "That won't open the padlock."); return; }
  if (haroldHere()) { say(HAROLD, "Oh, that stays shut, friend. Just old sermon notes in there. Very dull. Terribly dull."); return; }
  if (!hasItem(me, 'casekey')) { say(me, "It's locked. A little brass padlock. The key must be somewhere."); return; }
  setState({ r4CaseOpen: true });
  say(me, "*Click.* The padlock pops open. Let's see what a preacher packs...");
}
function r4CaseRect() { return state.r4CaseOpen ? mrRect(R4_CASE.x0, R4_CASE.x1, 0, R4_CASE.h + 78, R4_CASE.d1) : mrRect(R4_CASE.x0, R4_CASE.x1, 0, R4_CASE.h + 22, R4_CASE.d1); }
// the bag of knockout gas, on the end of the dresser
function r4GasAt() { const [x, y] = hallPt(R4_DRESSER.x1 - 22, R4_DRESSER.h, 16); return { x, y, k: 1 / hallZ(16) }; }

rooms.room4 = {
  label: 'Room 4', width: W, draw: drawRoom4, lights: room4Lights,
  ambient: [0.36, 0.34, 0.32], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    npcSpot(HAROLD, { walkX: 400, walkY: 366, gone: () => HAROLD.room !== 'room4',
      get koDesc() { return "Harold's asleep in his robe, hands folded on his chest like he's practising for something." + (state.taken.casekey ? "" : " Something jingles in his pocket when he snores."); },
      koVerbs: { 'Pick up': pickHaroldsPocket, 'Open': pickHaroldsPocket, 'Use': pickHaroldsPocket, 'Loot': pickHaroldsPocket },
      lootLeft: () => !state.taken.casekey,
      desc: "A kindly older man in a long black preacher's robe and a white collar. He has the face of someone who's done a lot of funerals and a lot of weddings. Something jingles in his pocket.",
      verbs: { 'Talk to': me => converse(me, HAROLD, HAROLD_TALK), 'Give': giveToHarold,
               'Open': me => say(HAROLD, "My robe stays on, friend. Thank you."),
               'Push': me => say(HAROLD, "Whoa, now. Easy, friend."), 'Pull': me => say(HAROLD, "I'll stay right here, if it's all the same."),
               'Pick up': me => say(me, "I'm not picking up a preacher."),
               'Fix': me => say(HAROLD, "Only the Lord can fix me, friend. But I appreciate the thought.") } }),
    { name: 'Bible', get x() { return hallPt(R4_BIBLE.x, R4_DRESSER.h, R4_BIBLE.d)[0] - 38; }, get y() { return hallPt(R4_BIBLE.x, R4_DRESSER.h, R4_BIBLE.d)[1] - 34; },
      w: 76, h: 38, walkX: R4_BIBLE.x, walkY: 352,
      desc: "A well-worn Bible, open on the dresser, with a red ribbon. The pages are soft from turning.",
      verbs: { 'Read': me => { say(me, "It's open to John 3:16: \"For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.\"");
                               haroldLater("That's the whole of it, right there. Good news for everybody. Even me. ...Especially me, some days.", 6500); },
               'Pick up': haroldCovers("I'd like to keep that one close, friend. It's been with me a long time. There's another in the nightstand, though. There always is.", "It's his. I'll leave it open where he left it."),
               'Open': me => say(me, "It's already open. John, chapter three."),
               'Close': haroldCovers("Leave it open, would you? I'm not done with it. Never quite am.", "I'll leave it open. He's not done with it.") } },
    { name: 'Passports', gone: () => !!state.taken.passports || !state.r4CaseOpen,
      get x() { return r4PassPt()[0] - 14; }, get y() { return r4PassPt()[1] - 12; },
      w: 30, h: 20, walkX: 290, walkY: 352,
      desc: "Two passports. One has Harold's picture in it, the other his wife's... but the names say WALTER and BERNICE HUXLEY.",
      verbs: { 'Read': me => { say(me, "Walter Huxley. Bernice Huxley. Same faces. Different names. Huh.");
                               haroldLater("Ah. Those are... for mission trips. Sometimes missionaries take new names. It's a... spiritual thing.", 3400); },
               'Open': me => say(me, "Walter Huxley. Bernice Huxley. But that's definitely Harold. And that's definitely the lady from the pool."),
               'Pick up': r4Take('passports', "Let's leave those be, friend. Travel documents. Very boring. Very ordinary."),
               'Talk to': haroldCovers("Walter? Never heard of him. ...I mean. Yes. Me. Sometimes.", "Hello, Walter.") } },
    { name: 'Handcuffs', gone: () => !!state.taken.handcuffs || !state.r4CaseOpen,
      get x() { return r4CuffsPt()[0] - 20; }, get y() { return r4CuffsPt()[1] - 12; }, w: 40, h: 20,
      walkX: 290, walkY: 352,
      desc: "Handcuffs, in the suitcase. Real ones, not the fuzzy kind.",
      verbs: { 'Pick up': r4Take('handcuffs', "Those are for a sermon, friend. 'Bound by sin.' Very powerful. I bring them out at the big finish."),
               'Use': haroldCovers("Those handcuffs are for a sermon. 'Bound by sin.' Very powerful. I bring them out at the big finish.", "On who? ...Don't answer that."),
               'Read': me => say(me, "Stamped on the side: 'PROPERTY OF'... and the rest has been scratched off.") } },
    { name: 'Suitcase', get x() { return r4CaseRect()[0]; }, get y() { return r4CaseRect()[1]; }, get w() { return r4CaseRect()[2]; }, get h() { return r4CaseRect()[3]; },
      walkX: 290, walkY: 352, suggest: () => state.r4CaseOpen ? 'What is' : 'Open',
      get desc() {
        if (!state.r4CaseOpen) return "A big old suitcase, shut tight with a little brass padlock.";
        const left = ['handcuffs', 'passports', 'photos'].filter(id => !state.taken[id]);
        return left.length ? "Harold's suitcase, open. Folded shirts... and " + left.map(id => ({ handcuffs: 'a pair of real handcuffs', passports: 'two passports', photos: 'photos tucked in the lid' })[id]).join(', ') + "."
                           : "Harold's suitcase, open. Folded shirts. Very ordinary shirts.";
      },
      verbs: { 'Open': openHaroldsCase, 'Unlock': openHaroldsCase, 'Use': openHaroldsCase, 'Give': openHaroldsCase,
               'Close': me => { if (!state.r4CaseOpen) say(me, "It's shut. And locked."); else { setState({ r4CaseOpen: false }); say(me, "Shut. Nobody will ever know."); } },
               'Read': me => say(me, state.r4CaseOpen ? "The lid says 'H.' in little brass letters." : "Little brass letters on the lid: 'H.' And a padlock."),
               'Pick up': haroldCovers("Oh, I'll get that, friend. It's heavier than it looks.", "It's huge. I'd rather see what's in it."),
               'Push': haroldCovers("Careful! There's... my good shirts in there.", "It's heavy. Shirts and secrets.") } },
    { name: 'Photos', gone: () => !!state.taken.photos || !state.r4CaseOpen,
      get x() { return hallPt(R4_PHOTO_XS[0], R4_CASE.h + 44, 2)[0] - 16; }, get y() { return hallPt(R4_PHOTO_XS[0], R4_CASE.h + 44, 2)[1] - 20; },
      get w() { return hallPt(R4_PHOTO_XS[1], 0, 2)[0] - hallPt(R4_PHOTO_XS[0], 0, 2)[0] + 32; }, h: 32,
      walkX: 280, walkY: 352,
      desc: "Photos tucked in the suitcase lid: two men, taken from a long way off. One with a big mustache, one in a bowling shirt. Somebody's circled their faces in red marker.",
      verbs: { 'Read': me => say(me, "Nothing written on them. Just the red circles. Big, angry red circles."),
               'Pick up': r4Take('photos', "Oh, those? Just a couple of fellas from my congregation. I like to keep an eye on my flock."),
               'Talk to': haroldCovers("Lost sheep, friend. Lost sheep.", "Who ARE you guys?") } },
    { name: 'Cellphone', gone: () => !!state.taken.haroldphone,
      get x() { return hallPt(R4_PHONE_X, R4_STAND.h, 26)[0] - 12; }, get y() { return hallPt(R4_PHONE_X, R4_STAND.h, 26)[1] - 12; },
      w: 24, h: 18, walkX: R4_PHONE_X, walkY: 352,
      desc: "Harold's cellphone, face up on the nightstand. There's a new message on the screen.",
      verbs: { 'Read': me => { say(me, "The message says: \"Once you find the targets, dispose of them.\"");
                               haroldLater("That's, uh... pest control! For the church basement. We've got mice. Big ones. ...Two of them.", 3800); },
               'Pick up': r4Take('haroldphone', "I'll take that, thank you. Prayer requests. Very confidential."),
               'Use': haroldCovers("No, no, it's a long-distance call to anywhere from here. Let me get that.", "No signal. Of course."),
               'Turn off': haroldCovers("Best leave it on. I'm expecting a... call. From the bishop.", "I'll leave it on. Better he doesn't know anyone touched it.") } },
    itemSpot('kogas', r4GasAt, () => ({ x: hallPt(R4_DRESSER.x1 - 22, 0, 40)[0], y: 352 }),
             { verbs: { 'Pick up': r4Take('kogas', "Ah, I'll hang on to that one, friend. That's for the, uh... the mice. Remember the mice?") } }),
    { name: 'Crosses', get x() { return hallPt(626, 0, 0)[0]; }, get y() { return hallPt(626, 186, 0)[1]; }, get w() { return hallPt(764, 0, 0)[0] - hallPt(626, 0, 0)[0]; }, h: 80,
      walkX: 695, walkY: 352,
      desc: "Three wooden crosses on the wall over the dresser. He must have brought them. The motel doesn't seem the type.",
      verbs: { 'Pick up': haroldCovers("I'd sooner you left those, friend. They travel with me. Motel walls can look awful lonely.", "They're his. I'll leave them."),
               'Read': me => say(me, "Nothing written on them. They don't really need it."),
               'Talk to': haroldCovers("Go ahead. He's a good listener.", "...Hi. Help us find our dog?") } },
    { name: 'Vanity', get poly() { const { d0, d1, h } = R4_VANITY; return [hallPt(MR.X0, h + 136, d0), hallPt(MR.X0, h + 136, d1), hallPt(MR.X0 + 44, 0, d1), hallPt(MR.X0 + 44, 0, d0)]; },
      walkX: 240, walkY: 360,
      desc: "Gloria's vanity. A mirror ringed with bulbs, three hand mirrors, a magnifying mirror, and more tanning oils and bronzers than a department store.",
      verbs: { 'Use': me => say(me, "I look tired. The bulbs are not helping."),
               'Pick up': haroldCovers("Oh, I wouldn't. She knows exactly where every bottle is. To the inch.", "She'd know. Somehow, from the pool, she'd know."),
               'Read': me => say(me, "'DEEP BRONZE'. 'DEEPER BRONZE'. 'TROPICAL MAHOGANY'. 'BASICALLY A SADDLE'."),
               'Turn off': haroldCovers("I've tried. She can tell from the pool.", "There's no switch. It's always on. Like Gloria.") } },
    { name: 'Ceiling fan', get x() { return hallPt(R4_FAN.x - R4_FAN.len, 0, R4_FAN.d)[0]; }, get y() { return hallPt(0, MR.H, R4_FAN.d)[1]; },
      get w() { return hallPt(R4_FAN.x + R4_FAN.len, 0, R4_FAN.d)[0] - hallPt(R4_FAN.x - R4_FAN.len, 0, R4_FAN.d)[0]; }, h: 44,
      walkX: 470, walkY: 360,
      desc: "A ceiling fan, turning slowly. It wobbles a little on every turn.",
      verbs: { 'Turn off': haroldCovers("Leave it going, would you, friend? Gloria says it helps her tan set.", "There's no switch. It's been turning since about 1974."),
               'Turn on': me => say(me, "It's already on. It's always on."),
               'Fix': me => say(me, me.name === 'Dad' ? "That wobble's a loose blade bracket. ...Not my room. Not my wobble." : "Dad would love that wobble. I'll leave it for him."),
               'Pick up': me => say(me, "I can't reach. And it's spinning.") } },
    { name: 'Bed', get poly() { return [hallPt(R4_BED.x0, 92, 0), hallPt(R4_BED.x1, 92, 0), hallPt(R4_BED.x1 + 2, 0, R4_BED.d), hallPt(R4_BED.x0 - 2, 0, R4_BED.d)]; },
      walkX: (R4_BED.x0 + R4_BED.x1) / 2, walkY: 352,
      desc: "A motel bed with a quilt on it. One side is tucked in tight as a drum. The other side has a sun hat and a silk robe on it.",
      verbs: { 'Pick up': me => say(me, "It's a bed."), 'Push': haroldCovers("Please don't mess it up, friend. Gloria makes her side. I make mine. It's how we've stayed married.", "Boing. His side is tucked in so tight it boinged back.") } },
    { name: 'Picture', x: R4_PIC_X - 2, y: FOYER_FLOOR_BACK - 216, w: 88, h: 68, walkX: R4_PIC_X + 42, walkY: 352,
      desc: "A little painting of a white country church, in a field.",
      verbs: { 'Pick up': me => say(me, "It's screwed to the wall. Motels."), 'Read': haroldCovers("Looks just like mine. Well. Mine has a bigger parking lot.", "There's no title. Just a little church.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X1, 0, R4_DOOR.d0), hallPt(MR.X1, 0, R4_DOOR.d1), hallPt(MR.X1, R4_DOOR.h, R4_DOOR.d1), hallPt(MR.X1, R4_DOOR.h, R4_DOOR.d0)]; },
      walkX: 850, walkY: 352, suggest: () => state.room4DoorOpen ? 'Go' : 'Open',
      get desc() { return state.room4DoorOpen ? "The door's open. The upstairs hall is right outside." : "The door to the hall."; },
      verbs: { 'Open': me => { if (state.room4DoorOpen) say(me, "It's already open."); else setRoom4Door(true); },
               'Close': me => { if (!state.room4DoorOpen) say(me, "It's already closed."); else setRoom4Door(false); },
               'Go': me => { if (!state.room4DoorOpen) setRoom4Door(true); room4ToHall(me); },
               'Unlock': me => say(me, "It opens from this side.") } },
  ],
};
