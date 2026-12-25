// Room 9, upstairs: the rocker's room, with the open window over the street.

// ---------- Room 9: the rocker's room ----------
// One screen, built like the foyer (hallPt, with the camera fixed at 0): back wall
// from x MR.X0 to MR.X1, ceiling height MR.H, side walls coming out toward us.
const MR = { X0: 160, X1: 800, H: 250, D: 200 };
const MR_WIN = { d0: 60, d1: 135, h0: 70, h1: 200 };      // the open window, in the left wall
const MR_DOOR = { d0: 55, d1: 125, h: 190 };              // the door to the hall, in the right wall (hinged at its back edge)
const MR_BEDS = [{ x0: 182, x1: 342 }];                 // one bed, by the window
const MR_BED_D = 105;
const MR_AMP = { x0: 680, x1: 785, d0: 4, d1: 40, h: 125 };
const MR_KEYS = { x0: 604, x1: 672, d: 66 };
const MR_DRUMS = { x: 508, d: 58 };                       // where a second bed would be
const MR_LAMP = { x: 385, d: 22 };
function mrQuad(pts, c) { poly(pts.map(p => hallPt(...p)), c); }
// a box standing on the floor (or from height h0 up to h), drawing the faces we can see
function mrBox(x0, x1, d0, d1, h, cTop, cFront, cSide, h0 = 0) {
  const vpx = camX + W / 2;
  if (h0 === 0) for (const [g, a] of [[14, 0.08], [7, 0.11], [2.5, 0.18]])    // a soft shadow on the floor round its foot
    mrQuad([[x0 - g, 0, Math.max(0, d0 - g)], [x1 + g, 0, Math.max(0, d0 - g)], [x1 + g, 0, d1 + g * 1.5], [x0 - g, 0, d1 + g * 1.5]], 'rgba(10,5,20,' + a + ')');
  if (vpx > x1) mrQuad([[x1, h0, d0], [x1, h0, d1], [x1, h, d1], [x1, h, d0]], cSide);
  if (vpx < x0) mrQuad([[x0, h0, d0], [x0, h0, d1], [x0, h, d1], [x0, h, d0]], cSide);
  mrQuad([[x0, h, d0], [x1, h, d0], [x1, h, d1], [x0, h, d1]], cTop);
  mrQuad([[x0, h0, d1], [x1, h0, d1], [x1, h, d1], [x0, h, d1]], cFront);
}
// a screen rectangle for part of a face that looks straight at us (same depth d)
function mrRect(x0, x1, h0, h1, d) {
  const [ax, ay] = hallPt(x0, h1, d), [bx, by] = hallPt(x1, h0, d);
  return [ax, ay, bx - ax, by - ay];
}
// Baseboards round the floor and crown molding round the ceiling, in each room's own colors.
function mrTrim(base, crown) {
  const { X0, X1, H } = MR, D = MR.D + 40;
  for (const [h0, h1, c] of [[0, 9, base], [9, 11, 'rgba(255,255,255,0.14)'], [H - 8, H, crown], [H - 10, H - 8, 'rgba(0,0,0,0.18)']]) {
    mrQuad([[X0, h0, 0], [X1, h0, 0], [X1, h1, 0], [X0, h1, 0]], c);
    mrQuad([[X0, h0, 0], [X0, h1, 0], [X0, h1, D], [X0, h0, D]], c);
    mrQuad([[X1, h0, 0], [X1, h1, 0], [X1, h1, D], [X1, h0, D]], c);
  }
}
// Soft shadow where the room's surfaces meet: bands along every seam (floor and ceiling, and up
// the back corners), darkest right in the corner. Call it after the walls and floor, before the furniture.
function mrCorners() {
  const { X0, X1, H } = MR, D = MR.D + 40;
  for (const [a, b, al] of [[0, 8, 0.22], [8, 20, 0.12], [20, 40, 0.06]]) {
    const c = 'rgba(10,5,20,' + al + ')';
    mrQuad([[X0, 0, a], [X1, 0, a], [X1, 0, b], [X0, 0, b]], c);                       // floor, along the back wall
    mrQuad([[X0, a, 0], [X1, a, 0], [X1, b, 0], [X0, b, 0]], c);                       // back wall, just above the floor
    mrQuad([[X0, H - b, 0], [X1, H - b, 0], [X1, H - a, 0], [X0, H - a, 0]], c);       // back wall, under the ceiling
    for (const [X, s] of [[X0, 1], [X1, -1]]) {
      mrQuad([[X + s * a, 0, 0], [X + s * b, 0, 0], [X + s * b, 0, D], [X + s * a, 0, D]], c);   // floor, along the side wall
      mrQuad([[X, a, 0], [X, b, 0], [X, b, D], [X, a, D]], c);                                   // side wall, above the floor
      mrQuad([[X, H - b, 0], [X, H - a, 0], [X, H - a, D], [X, H - b, D]], c);                   // side wall, under the ceiling
      mrQuad([[X + s * a, 0, 0], [X + s * b, 0, 0], [X + s * b, H, 0], [X + s * a, H, 0]], c);   // up the back corner: on the back wall...
      mrQuad([[X, 0, a], [X, 0, b], [X, H, b], [X, H, a]], c);                                   // ...and on the side wall
    }
  }
}
function motelMinX(y) { return W / 2 + (MR.X0 - W / 2) * (y - FOYER_VPY) / (FOYER_FLOOR_BACK - FOYER_VPY) + 34; }
function motelMaxX(y) { return W / 2 + (MR.X1 - W / 2) * (y - FOYER_VPY) / (FOYER_FLOOR_BACK - FOYER_VPY) - 34; }

function drawMotelRoom() {
  const { X0, X1, H, D } = MR;
  // ceiling, walls, carpet
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#3a2c3e');
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#5e4462');
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#5e4462');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#74587a');
  ctx.fillStyle = '#7e6284';                                       // wallpaper stripes on the back wall
  for (let x = X0 + 10; x < X1; x += 28) ctx.fillRect(x, FOYER_FLOOR_BACK - H, 9, H);
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 70, 0], [X0, 70, 0]], '#4a3450');   // wainscot and chair rail
  mrQuad([[X0, 0, 0], [X0, 70, 0], [X0, 70, D], [X0, 0, D]], '#3e2c44');
  mrQuad([[X1, 0, 0], [X1, 70, 0], [X1, 70, D], [X1, 0, D]], '#3e2c44');
  ctx.fillStyle = '#a07858';
  ctx.fillRect(X0, FOYER_FLOOR_BACK - 74, X1 - X0, 5);
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#1f4f56');   // teal carpet...
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {                                    // ...with 80s confetti shapes
    const X = X0 + rnd() * (X1 - X0), d = rnd() * (D + 30), z = hallZ(d), [px, py] = hallPt(X, 0, d), k = 1 / z;
    ctx.fillStyle = ['#e0408a', '#f0d040', '#8a5ae0', '#40d0e0'][i % 4];
    if (i % 3 === 0) { ctx.beginPath(); ctx.moveTo(px, py - 3 * k); ctx.lineTo(px + 4 * k, py + 2 * k); ctx.lineTo(px - 4 * k, py + 2 * k); ctx.fill(); }
    else if (i % 3 === 1) ctx.fillRect(px - 3 * k, py - 1 * k, 6 * k, 2 * k);
    else { ctx.beginPath(); ctx.ellipse(px, py, 3 * k, 1.4 * k, 0, 0, Math.PI * 2); ctx.fill(); }
  }

  mrTrim('#2e2034', '#8a6e90');
  mrCorners();

  // neon-sunset painting over the beds
  const pg = ctx.createLinearGradient(0, 290 - 205, 0, 290 - 125);
  pg.addColorStop(0, '#ff4a8a'); pg.addColorStop(0.6, '#ff9a4a'); pg.addColorStop(1, '#5a2a8a');
  ctx.fillStyle = '#d8b040'; ctx.fillRect(290, 290 - 210, 190, 90);
  ctx.fillStyle = pg; ctx.fillRect(296, 290 - 204, 178, 78);
  ctx.fillStyle = '#ffe07a'; ctx.beginPath(); ctx.arc(385, 290 - 150, 18, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2a1030';
  ctx.fillRect(296, 290 - 150, 178, 24);
  ctx.fillRect(330, 290 - 190, 4, 50);                              // a palm tree
  for (const a of [-2.6, -2.0, -1.2, -0.5]) {
    ctx.beginPath(); ctx.moveTo(332, 290 - 190);
    ctx.quadraticCurveTo(332 + Math.cos(a) * 14, 290 - 190 + Math.sin(a) * 14 - 4, 332 + Math.cos(a) * 24, 290 - 190 + Math.sin(a) * 10 + 6);
    ctx.lineWidth = 3; ctx.strokeStyle = '#2a1030'; ctx.stroke();
  }

  // the open window in the left wall: night outside, the curtain blowing in
  const { d0, d1, h0, h1 } = MR_WIN;
  mrQuad([[X0, h0 - 8, d0 - 6], [X0, h0 - 8, d1 + 6], [X0, h1 + 8, d1 + 6], [X0, h1 + 8, d0 - 6]], '#d8cfc0');   // frame
  mrQuad([[X0, h0, d0], [X0, h0, d1], [X0, h1, d1], [X0, h1, d0]], '#0c1838');
  const hm = (h0 + h1) / 2;
  mrQuad([[X0, hm - 3, d0], [X0, hm - 3, d1], [X0, h1, d1], [X0, h1, d0]], '#18264a');   // the sash, pushed up
  mrQuad([[X0, hm - 4, d0], [X0, hm - 4, d1], [X0, hm + 4, d1], [X0, hm + 4, d0]], '#d8cfc0');
  mrQuad([[X0, h0 - 10, d0 - 8], [X0, h0 - 10, d1 + 8], [X0, h0 - 4, d1 + 8], [X0, h0 - 4, d0 - 8]], '#e8e0d0');   // sill
  glow(() => {                                                      // a couple of streetlights far below
    ctx.fillStyle = '#ffd890';
    for (const [d, h] of [[80, 92], [112, 98]]) { const [px, py] = hallPt(X0, h, d); ctx.fillRect(px - 2, py, 4, 4); }
  });
  live(() => {
    const sway = Math.sin(tNow * 1.4) * 8 + Math.sin(tNow * 2.9) * 3;
    const [tx, ty] = hallPt(X0, h1, d1 + 4), [bx, by] = hallPt(X0, h0 + 6, d1 + 4);
    ctx.fillStyle = '#c9b9d6'; ctx.strokeStyle = '#8a7a9a'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, ty); ctx.lineTo(tx + 26, ty + 4);
    ctx.quadraticCurveTo(tx + 34 + sway, (ty + by) / 2, bx + 30 + sway * 1.5, by + 6);
    ctx.lineTo(bx + 4, by);
    ctx.quadraticCurveTo(tx + 6 + sway * 0.3, (ty + by) / 2, tx, ty);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  });

  // the door to the hall, in the right wall, with a sign on the knob
  mrQuad([[X1, 0, MR_DOOR.d0 - 5], [X1, 0, MR_DOOR.d1 + 5], [X1, MR_DOOR.h + 8, MR_DOOR.d1 + 5], [X1, MR_DOOR.h + 8, MR_DOOR.d0 - 5]], '#d8cfc0');
  if (state.room9DoorOpen) {
    mrQuad([[X1, 0, MR_DOOR.d0], [X1, 0, MR_DOOR.d1], [X1, MR_DOOR.h, MR_DOOR.d1], [X1, MR_DOOR.h, MR_DOOR.d0]], '#2e3b36');   // the hall beyond
    mrQuad([[X1, 0, MR_DOOR.d0], [X1, 0, MR_DOOR.d1], [X1, 98, MR_DOOR.d1], [X1, 98, MR_DOOR.d0]], '#33200f');
    glow(() => { ctx.fillStyle = 'rgba(255,210,120,0.35)'; poly([hallPt(X1, 150, MR_DOOR.d0 + 20), hallPt(X1, 150, MR_DOOR.d0 + 30), hallPt(X1, 180, MR_DOOR.d0 + 30), hallPt(X1, 180, MR_DOOR.d0 + 20)], 'rgba(255,210,120,0.35)'); });
  } else {
    mrQuad([[X1, 0, MR_DOOR.d0], [X1, 0, MR_DOOR.d1], [X1, MR_DOOR.h, MR_DOOR.d1], [X1, MR_DOOR.h, MR_DOOR.d0]], '#6a4426');
    const [kx, ky] = hallPt(X1, 92, MR_DOOR.d1 - 10);
    circle(kx, ky, 4, '#d9b44a');
    ctx.fillStyle = '#f0d040';
    ctx.fillRect(kx - 22, ky + 6, 18, 30);
    ctx.fillStyle = '#2a1030'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DO NOT', kx - 13, ky + 16); ctx.fillText('DISTURB', kx - 13, ky + 24);
  }

  // amp stack in the back corner
  const A = MR_AMP;
  mrBox(A.x0, A.x1, A.d0, A.d1, A.h, '#26262c', '#1a1a1e', '#141418');
  for (const [a, b] of [[4, 56], [62, 98]]) {
    const [rx, ry, rw, rh] = mrRect(A.x0 + 6, A.x1 - 6, a, b, A.d1);
    ctx.fillStyle = '#2e2e36'; ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 1;
    for (let i = 4; i < rw; i += 5) { ctx.beginPath(); ctx.moveTo(rx + i, ry); ctx.lineTo(rx + i, ry + rh); ctx.stroke(); }
  }
  {
    const [rx, ry, rw, rh] = mrRect(A.x0 + 4, A.x1 - 4, 104, 122, A.d1);
    ctx.fillStyle = '#d8b040'; ctx.fillRect(rx, ry, rw, rh * 0.35);
    ctx.fillStyle = '#e8e0c8';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(rx + 10 + i * (rw - 20) / 5, ry + rh * 0.7, 2.5, 0, Math.PI * 2); ctx.fill(); }
    glow(() => { ctx.fillStyle = '#ff3030'; ctx.fillRect(rx + rw - 8, ry + rh * 0.55, 3, 3); });
  }

  if (state.room9DoorOpen) mrQuad([[X1, 0, MR_DOOR.d0], [X1 - 66, 0, MR_DOOR.d0], [X1 - 66, MR_DOOR.h, MR_DOOR.d0], [X1, MR_DOOR.h, MR_DOOR.d0]], '#7a5030');

  // the bed, a nightstand and its lamp (on)
  for (const b of MR_BEDS) {
    mrBox(b.x0, b.x1, 0, 6, 92, '#5a3a22', '#6a4428', '#4a2e1a');               // headboard
    mrBox(b.x0, b.x1, 6, MR_BED_D, 22, '#3a2416', '#3a2416', '#2e1c10');      // frame
    mrBox(b.x0 - 2, b.x1 + 2, 6, MR_BED_D + 2, 40, '#2a7a8a', '#22606e', '#1c5260', 22);   // the bedspread
    ctx.strokeStyle = '#ff5aa8'; ctx.lineWidth = 2.5;                          // zigzags across it
    for (const d of [40, 62, 84]) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const X = b.x0 + (b.x1 - b.x0) * i / 10, [px, py] = hallPt(X, 40, d + (i % 2 ? 5 : -5));
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    {
      const [rx, ry, rw, rh] = mrRect(b.x0 - 2, b.x1 + 2, 24, 36, MR_BED_D + 2);
      ctx.fillStyle = '#f0d040';
      for (let x = rx; x < rx + rw - 6; x += 14) { ctx.beginPath(); ctx.moveTo(x, ry + rh); ctx.lineTo(x + 7, ry); ctx.lineTo(x + 14, ry + rh); ctx.fill(); }
    }
    for (const px0 of [b.x0 + 14, (b.x0 + b.x1) / 2 + 6]) mrBox(px0, px0 + 60, 9, 26, 52, '#eeeae0', '#dcd6ca', '#c8c2b6', 40);   // pillows
  }
  mrBox(352, 418, 0, 34, 50, '#5a3a22', '#4a2e1a', '#3a2414');                 // nightstand
  {
    const [lx, ly] = hallPt(MR_LAMP.x, 50, MR_LAMP.d), k = 1 / hallZ(MR_LAMP.d);
    ctx.fillStyle = '#c0a060'; ctx.fillRect(lx - 3 * k, ly - 22 * k, 6 * k, 22 * k);
    glow(() => {
      ctx.fillStyle = '#ffd890';
      ctx.beginPath(); ctx.moveTo(lx - 10 * k, ly - 20 * k); ctx.lineTo(lx + 10 * k, ly - 20 * k);
      ctx.lineTo(lx + 6 * k, ly - 40 * k); ctx.lineTo(lx - 6 * k, ly - 40 * k); ctx.closePath(); ctx.fill();
    });
  }
  // the ceiling light, on
  glow(() => {
    const [cx, cy] = hallPt(480, H, 90);
    ctx.fillStyle = '#fff0c8';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  });
  live(() => { const [cx, cy] = hallPt(480, H, 90); drawMoths(cx, cy + 18, 44, 2, 9, 1.3); });

  // keyboard on an X stand
  {
    const K = MR_KEYS, k = 1 / hallZ(K.d);
    const [ax, ay] = hallPt(K.x0 + 8, 0, K.d), [bx2] = hallPt(K.x1 - 8, 0, K.d), [, ty2] = hallPt(K.x0, 56, K.d);
    ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3 * k;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx2, ty2); ctx.moveTo(bx2, ay); ctx.lineTo(ax, ty2); ctx.stroke();
    const [rx, ry, rw, rh] = mrRect(K.x0, K.x1, 56, 66, K.d);
    ctx.fillStyle = '#1e1e24'; ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = '#f2f0e8'; ctx.fillRect(rx + 2, ry + rh * 0.45, rw - 4, rh * 0.5);
    ctx.fillStyle = '#1e1e24';
    for (let x = rx + 5; x < rx + rw - 4; x += 5) ctx.fillRect(x, ry + rh * 0.45, 2, rh * 0.28);
  }

  drawDrumKit();
  for (const it of ROOM9_ITEMS) drawWorldItem(it.id, () => room9ItemPt(it));
  live(() => { if (ROCKER.room === 'motel') drawRocker(); });     // (once he's gone up to the Top Shelf's stage, he's drawn there: gig.js)
}

// the drum kit, facing us: a bass drum with the band's name, toms, a snare, cymbals
function drawDrumKit() {
  const [cx, cy] = hallPt(MR_DRUMS.x, 0, MR_DRUMS.d), k = 1 / hallZ(MR_DRUMS.d);
  const P = (x, h) => [cx + x * k, cy - h * k];
  const stand = (x, h) => { const [a, b] = P(x, 0), [c2, d2] = P(x, h); ctx.strokeStyle = '#9a9aa4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d2); ctx.stroke(); };
  const cymbal = (x, h, r) => { stand(x, h); const [a, b] = P(x, h); ctx.fillStyle = '#d8b040'; ctx.beginPath(); ctx.ellipse(a, b, r * k, r * 0.22 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#8a6a20'; ctx.lineWidth = 1; ctx.stroke(); };
  const drumShell = (x, h, r, depth) => {
    const [a, b] = P(x, h);
    ctx.fillStyle = '#c0283c'; ctx.fillRect(a - r * k, b - depth * k, 2 * r * k, depth * k);
    ctx.fillStyle = '#e8e4dc'; ctx.beginPath(); ctx.ellipse(a, b - depth * k, r * k, r * 0.3 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 1.5; ctx.stroke();
  };
  cymbal(-70, 112, 22); cymbal(68, 124, 26);
  stand(-78, 78); { const [a, b] = P(-78, 78); ctx.fillStyle = '#d8b040'; ctx.beginPath(); ctx.ellipse(a, b, 15 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill(); }   // hi-hat
  drumShell(-16, 76, 13, 12); drumShell(18, 78, 14, 13);                       // rack toms
  drumShell(54, 46, 18, 30);                                                   // floor tom
  drumShell(-50, 56, 15, 10);                                                  // snare
  const [bx, by] = P(0, 34);                                                   // bass drum
  ctx.fillStyle = '#c0283c'; ctx.beginPath(); ctx.arc(bx, by, 36 * k, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16121e'; ctx.beginPath(); ctx.arc(bx, by, 31 * k, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 36 * k, 0, Math.PI * 2); ctx.stroke();
  glow(() => {
    ctx.fillStyle = '#ff5ad0'; ctx.font = 'bold ' + Math.round(10 * k) + 'px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('NEON', bx, by - 6 * k); ctx.fillText('THUNDER', bx, by + 7 * k);
  });
}

// the rocker: a big blond perm, a headband, shades, and a pointy electric guitar
function drawRocker() {
  const n = ROCKER;
  placeNPC(n);
  if (isKO(n)) {                                                   // out cold (knockout.js): flat on his back, guitar beside him
    const s = charScale(n), h = koHead(n, s), R = n.dims.head * s;
    for (const [ox, oy] of [[-0.9, -0.3], [-0.6, -1.1], [0.2, -1.3], [-1.3, 0.4], [0.9, -0.9]]) circle(h.x + ox * R * n.koSide, h.y + oy * R, 0.75 * R, '#e8c860');
    solid(() => drawCharacter(n, { still: true }));
    ctx.fillStyle = '#2aa0ff'; ctx.beginPath(); ctx.ellipse(n.x + 70 * s, n.y + 4 * s, 26 * s, 9 * s, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(n.x + 92 * s, n.y + 2 * s, 70 * s, 5 * s);
    return;
  }
  const d = n.dims, s = charScale(n), R = d.head * s;
  ctx.save();                                                      // (rocking out at the gig, he jumps on the beat: gig.js)
  if (n.rocking) ctx.translate(0, -Math.abs(Math.sin(tNow * Math.PI * 2.2)) * 10 * s);
  const br = idleBreath(n, { still: true }, null);
  const hx = n.x, hy = n.y - (d.footH + d.shin + d.thigh + d.body + 2 + d.head + br) * s;
  const hair = (pts, r) => { for (const [ox, oy] of pts) circle(hx + ox * R, hy + oy * R, r * R, '#e8c860'); };
  hair([[-1.2, 1.5], [1.2, 1.5], [-1.3, 0.8], [1.3, 0.8], [-1.2, 0], [1.2, 0], [-0.8, -0.8], [0.8, -0.8], [0, -1.05]], 0.72);   // behind the head, down to the shoulders
  n.pose = 'noarms';                                               // his arms go on the guitar, below
  solid(() => drawCharacter(n, { still: true }));
  n.pose = null;
  ctx.fillStyle = '#7dff4a';                                       // headband
  ctx.fillRect(hx - 0.98 * R, hy - 0.62 * R, 1.96 * R, 0.26 * R);
  hair([[-0.55, -0.9], [0, -1.0], [0.55, -0.9]], 0.42);           // fringe over the headband
  // his arms: his right hand strumming over the pickups, his left up on the neck. The neck arm goes
  // behind the guitar (only its hand comes round in front, on the neck); the strumming arm is in front.
  const arm = (side, handOnly) => solid(() => {
    ctx.save();
    ctx.translate(n.x, n.y); ctx.scale(s, s);
    const TR = torsoRadii(d), hy0 = -(d.footH + d.shin + d.thigh), shY = hy0 - TR.ry * 0.72 - br, shX = TR.rx * TR.sh + d.armW / 2 - 3;
    const [tx, ty] = side === 1 ? [-4 + Math.cos(-0.55) * 66, hy0 - 10 + Math.sin(-0.55) * 66] : [4, hy0 - 6 + Math.sin(tNow * 14) * 3];
    const [a, e] = armReach(d, side * shX, shY, tx, ty, side);
    if (handOnly) { ctx.beginPath(); ctx.arc(tx, ty, d.hand * 0.95, 0, Math.PI * 2); ctx.clip(); }
    drawArm(side * shX, shY, d, n.colors, a, e, false);
    ctx.restore();
  });
  arm(1, false);
  // the guitar, slung across him: body at his hip, neck up to our right
  const hipY = n.y - (d.footH + d.shin + d.thigh) * s;
  ctx.save();
  ctx.translate(hx - 4 * s, hipY - 10 * s);
  ctx.rotate(-0.55);
  ctx.scale(s, s);
  ctx.fillStyle = '#e8e4dc'; ctx.fillRect(10, -3.5, 86, 7);       // neck
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(14, -2.5, 80, 5);
  ctx.fillStyle = '#2aa0ff';                                      // pointy headstock
  ctx.beginPath(); ctx.moveTo(94, -5); ctx.lineTo(116, -9); ctx.lineTo(112, 4); ctx.lineTo(94, 5); ctx.closePath(); ctx.fill();
  ctx.beginPath();                                                // body with two horns
  ctx.moveTo(14, -6); ctx.quadraticCurveTo(26, -22, 4, -18); ctx.quadraticCurveTo(-20, -24, -26, -6);
  ctx.quadraticCurveTo(-34, 12, -14, 18); ctx.quadraticCurveTo(4, 22, 10, 10); ctx.quadraticCurveTo(30, 16, 14, -6);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = OUTLINE; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;               // a white lightning stripe
  ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(-6, -2); ctx.lineTo(-12, 4); ctx.lineTo(6, 12); ctx.stroke();
  ctx.fillStyle = '#16121e'; ctx.fillRect(-6, -9, 5, 14); ctx.fillRect(4, -9, 5, 14);   // pickups
  ctx.restore();
  arm(1, true);                                                    // his fretting hand, round the neck
  arm(-1, false);                                                  // and the strumming arm, in front
  // music notes drifting up
  glow(() => {
    ctx.font = 'bold ' + Math.round(18 * s) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const u = (tNow * 0.5 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.fillStyle = '#ff8ad8';
      ctx.fillText(i % 2 ? '♫' : '♪', hx + (40 + Math.sin(u * 6 + i) * 10) * s, hy - (10 + u * 70) * s);
    }
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}
// things lying around the room (x along the back wall, h = height it rests at, d = out from the wall)
const ROOM9_ITEMS = [
  { id: 'keycard', x: 232, h: 40, d: 74 },      // on the bed
  { id: 'tape', x: 716, h: 0, d: 74 },          // on the floor in front of the amp
  { id: 'hairspray', x: 645, h: 0, d: 112 },    // on the floor in front of the keyboard
  { id: 'drumstick', x: 466, h: 0, d: 106 },    // on the floor in front of the drums
  { id: 'pick', x: 735, h: 125, d: 30 },        // on top of the amp
];
function room9ItemPt(it) {
  const [x, y] = hallPt(it.x, it.h, it.d);
  return { x, y, k: 1.2 * scaleAt('motel', hallPt(it.x, 0, it.d)[1]) };   // (a bit bigger than life, so they can be spotted; drawWorldItem adds more)
}
// what the rocker calls each of them ({dude} in his lines; {Dude} at the start of a sentence)
const ROCKER_CALLS = { Dad: 'big man', Mom: 'rad mom', Anthony: 'bro', Ava: 'little rocker', Adriana: 'little dudette' };
function rockerSays(me, line, delay = 0) {
  if (isKO(ROCKER)) return;                                        // asleep (knockout.js)
  if (me && me.room !== ROCKER.room) return;                       // (he's gone up to the Top Shelf: gig.js)
  const d = ROCKER_CALLS[me && me.name] || 'dude';
  const s = line.split('{dude}').join(d).split('{Dude}').join(d[0].toUpperCase() + d.slice(1));
  if (delay) setTimeout(() => say(ROCKER, s), delay); else say(ROCKER, s);
}
const ROCKER_ON_TAKE = {
  keycard: "Oh, the keycard? Keep it, {dude}. They gave me like six of them.",
  tape: "That's my power ballads mix! ...Keep it. Spread the gospel, {dude}.",
  hairspray: "Careful with that, {dude}. That stuff holds up a LOT of hair.",
  drumstick: "Keep it! I go through ten a night.",
  pick: "Hey, my lucky pick! ...Eh, keep it. Rock and roll is about sharing.",
};
for (const id in ROCKER_ON_TAKE) ITEMS[id].onTake = me => rockerSays(me, ROCKER_ON_TAKE[id], 1300);

function motelLights(t) {
  const L = [];
  const [cx, cy] = hallPt(480, MR.H, 90);
  L.push({ x: cx, y: cy + 10, r: 620, i: 0.85, c: WARM });          // ceiling light
  const [lx, ly] = hallPt(MR_LAMP.x, 80, MR_LAMP.d);
  L.push({ x: lx, y: ly, r: 300, i: 0.9, c: WARM });                // bedside lamp
  const [wx, wy] = hallPt(MR.X0, 130, 100);
  L.push({ x: wx + 20, y: wy, r: 220, i: 0.35, c: MOON });          // night air through the window
  return L;
}
const ROCKER_TALK = [
  ["Um, hi. Have you seen a dog?", "Whoa, company! Pull up a speaker, {dude}."],
  ["We're looking for our dog. A big white Pomeranian.", "Dog... dog... OH! Little white dude? He came in here and HOWLED along to my power ballad! Perfect harmony, {dude}. Then he split."],
  ["Can you help us look?", "No can do, {dude}. Big gig tomorrow night. I gotta nail this solo."],
  ["Do you know the clerk downstairs?", "That guy? Total buzzkill. Told me to turn it DOWN. Turn it DOWN! Can you believe it?"],
  [null, "Rock on, {dude}."],
];
function talkToRocker(me) {
  const first = ROCKER.talks % ROCKER_TALK.length === 0 && me.name === 'Adriana';
  const pairs = ROCKER_TALK.map(([a, b], i) => [a, i === 0 && first ? "Whoa! {Dude} came in through the WINDOW? That is so totally metal." : b]);
  const [mine, theirs] = pairs[ROCKER.talks++ % pairs.length];
  if (mine) say(me, mine);
  rockerSays(me, theirs, mine ? 1500 : 0);
}

// The rocker's drums and keyboard. Anthony can really play them; everybody else is awful.
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function crash(ac, t, vol = 0.16) {
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noiseBuffer(ac); n.loop = true;
  f.type = 'highpass'; f.frequency.value = 5000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
  n.connect(f); f.connect(g); g.connect(ac.destination); n.start(t); n.stop(t + 1.45);
}
function drumSolo(ac) {                    // two bars of a rock beat, a fill round the toms, and a crash
  const e = 0.15, t0 = ac.currentTime + 0.05;
  for (let i = 0; i < 16; i++) {
    const t = t0 + i * e, s = i % 8;
    drum(ac, 'hat', t);
    if (s === 0 || s === 3 || s === 4) drum(ac, 'kick', t);
    if (s === 2 || s === 6) drum(ac, 'snare', t);
  }
  for (let i = 0; i < 8; i++) drum(ac, 'snare', t0 + 16 * e + i * e / 2);
  const end = t0 + 20 * e;
  drum(ac, 'kick', end); crash(ac, end);
  return end - ac.currentTime + 0.6;
}
function drumClatter(ac) {                 // no idea what they're doing
  const t0 = ac.currentTime + 0.05;
  [[0, 'snare'], [0.13, 'kick'], [0.5, 'hat'], [0.58, 'snare'], [1.05, 'kick'], [1.12, 'kick'], [1.6, 'snare']].forEach(([dt, k]) => drum(ac, k, t0 + dt));
  crash(ac, t0 + 1.9, 0.1);
}
function synthNote(ac, out, m, t, len, vol) {
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(vol, t + 0.01); env.gain.exponentialRampToValueAtTime(0.0001, t + len);
  env.connect(out);
  for (const dt of [-7, 7]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midiHz(m); o.detune.value = dt; o.connect(env); o.start(t); o.stop(t + len + 0.05); }
}
function synthOut(ac, cutoff) {
  const f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = 0.5;
  f.connect(g); g.connect(ac.destination);
  return f;
}
function synthSolo(ac) {                   // an 80s arpeggio: Am, F, C, G, and a big chord at the end
  const out = synthOut(ac, 2600), s = 0.11, t0 = ac.currentTime + 0.05;
  const chords = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]];
  chords.forEach((c, ci) => {
    const arp = [c[0], c[1], c[2], c[0] + 12, c[2], c[1], c[2], c[0] + 12];
    arp.forEach((m, i) => synthNote(ac, out, m + 12, t0 + (ci * 8 + i) * s, 0.2, 0.09));
    synthNote(ac, out, c[0] - 12, t0 + ci * 8 * s, 8 * s, 0.07);
  });
  const end = t0 + 32 * s;
  for (const m of [45, 57, 60, 64, 69]) synthNote(ac, out, m, end, 1.6, 0.06);
  return end - ac.currentTime + 1;
}
function synthMash(ac) {                   // elbows on the keys
  const out = synthOut(ac, 1500), t0 = ac.currentTime + 0.05;
  for (const m of [57, 58, 59, 61, 62]) synthNote(ac, out, m, t0, 1.3, 0.05);
  [[66, 1.4], [55, 1.65], [67, 1.75]].forEach(([m, dt]) => synthNote(ac, out, m, t0 + dt, 0.5, 0.07));
}
const ROCKER_DRUM_PRAISE = [
  "WHOA! {Dude}! You can actually PLAY! Wanna sit in at the gig tomorrow night?",
  "That fill was SICK, {dude}! Neon Thunder is shaking!",
  "Duuude. You're a natural. Don't tell my drummer.",
];
const ROCKER_KEYS_PRAISE = [
  "{Dude}... that was BEAUTIFUL. Like a laser show for my ears.",
  "Killer synth, {dude}! Very futuristic. Very, very rad.",
  "Okay, you're officially in the band. Keyboards AND backup hair.",
];
function playDrums(me) {
  const ac = getAudio();
  if (me.name === 'Anthony') {
    const dur = ac ? drumSolo(ac) : 3.6;
    say(me, "Let's see if I've still got it...");
    const i = (ROCKER.drumPraise = (ROCKER.drumPraise || 0) + 1) - 1;
    rockerSays(me, ROCKER_DRUM_PRAISE[i % 3], dur * 1000);
    if (i === 0) setTimeout(() => say(me, "Maybe. After we find our dog."), dur * 1000 + 3200);
    return;
  }
  if (ac) drumClatter(ac);
  say(me, me.name === 'Dad' ? "Ba-dum... CLANG. Wait, I had a thing." : "Ba-dum... clonk?");
  rockerSays(me, "Whoa, easy on the skins, {dude}! Those are vintage.", 2300);
}
function playKeys(me) {
  const ac = getAudio();
  if (me.name === 'Anthony') {
    const dur = ac ? synthSolo(ac) : 4.5;
    say(me, "A little something I picked up by ear.");
    const i = (ROCKER.keysPraise = (ROCKER.keysPraise || 0) + 1) - 1;
    rockerSays(me, ROCKER_KEYS_PRAISE[i % 3], dur * 1000);
    if (!state.bandInvite) bandInvite(me, dur * 1000 + 3600);   // ...and asks him up to the Top Shelf to jam (gig.js)
    return;
  }
  if (ac) synthMash(ac);
  say(me, "Is it supposed to sound like that?");
  rockerSays(me, "Whoa. That chord just made my hair go flat, {dude}.", 2200);
}

// Into Room 9: only Adriana, and only on top of the whole family, stacked under the window.
function goInWindow(me) {
  const base = stackBase(me);
  if (me.name !== 'Adriana') {
    say(me, me.carriedBy || me.carrying ? "Adriana's the lightest. She should be the one on top." : "It's way up on the second floor.");
    return;
  }
  if (!me.carriedBy) { say(me, "I can't reach it from down here."); return; }
  const missing = characters.filter(c => c !== me && stackBase(c) !== base).map(c => c.name);
  if (missing.length) {
    const names = missing.length === 1 ? missing[0] : missing.slice(0, -1).join(', ') + ' and ' + missing[missing.length - 1];
    say(me, "Almost! We need everybody. " + names + " too!");
    return;
  }
  me.carriedBy.carrying = null;
  me.carriedBy = null;
  me.room = 'motel';
  me.x = 210; me.y = 368; me.facing = 1;
  me.targetX = me.targetY = null; me.path = null;
  if (me === activeChar()) snapCamera();
  say(me, "I'm in!");
  setTimeout(() => say(ROCKER, "Whoa! Where did YOU come from?"), 1700);
}
// Room 9's door opens onto the upstairs hall, at its front-left door
function setRoom9Door(open) {
  setState({ room9DoorOpen: open });
  delete hallPics.left;                    // repaint the hall's left wall with the door open or shut
}
function room9ToHall(me) {
  const p = hallAt3('left', -130, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = 1;
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
function hallToRoom9(me) {
  me.room = 'motel';
  me.x = 850; me.y = 356; me.facing = -1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
}
// ...and back out: onto the top of the stack, if it's still waiting under the window
function goOutWindow(me) {
  const dad = characters.find(c => c.name === 'Dad');
  const underX = UPPER_WINDOWS[UPPER_OPEN] + UPPER_W / 2;
  const waiting = dad.room === 'street' && !dad.carriedBy && riderCount(dad) === characters.length - 2 && Math.abs(dad.x - underX) < 70;
  if (!waiting) { say(me, "It's way too far to jump! Everybody has to be stacked up under the window."); return; }
  me.room = 'street';
  relinkStack(dad, [...ridersOf(dad), me]);
  syncRiders();
  if (me === activeChar()) snapCamera();
  say(me, "Coming down!");
}

rooms.motel = {
  label: 'Room 9', width: W, draw: drawMotelRoom, lights: motelLights, noCache: true,   // cheap to draw: copying a cached picture costs more
  ambient: [0.36, 0.3, 0.34], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX,
           minY: x => 345 },                                     // in front of the bed and the drums
  spots: [
    ...ROOM9_ITEMS.map(it => itemSpot(it.id, () => room9ItemPt(it), () => ({ x: room9ItemPt(it).x, y: 350 }))),
    npcSpot(ROCKER, { walkX: 460, walkY: 366, gone: () => ROCKER.room !== 'motel',
      koDesc: "The rocker's out cold, still in his shades. He's air-guitaring in his sleep.",
      desc: "A guy with enormous hair, a headband and sunglasses. At night. Indoors. He's shredding.",
      verbs: { 'Talk to': talkToRocker,
               'Give': (me, item) => rockerSays(me, item === 'pick' ? "My lucky pick! ...Nah, you hang on to it, {dude}." :
                                                 item === 'hairspray' ? "Thanks, but I've got backup cans. Like, twelve." :
                                                 item === 'tape' ? "Listen to side B, {dude}. Trust me." :
                                                 item === 'duck' ? "A rubber duck! Totally metal. ...No, keep it." :
                                                 "Unless it's a guitar pick, I'm good, {dude}."),
               'Push': me => say(ROCKER, "Whoa, whoa! Not while I'm shredding!"), 'Pull': me => say(ROCKER, "Hey! Watch the hair!"),
               'Pick up': me => say(me, "He's way too big. And his hair is even bigger.") } }),
    { name: 'Drum kit', get x() { return hallPt(MR_DRUMS.x, 0, MR_DRUMS.d)[0] - 95; }, get y() { return hallPt(MR_DRUMS.x, 0, MR_DRUMS.d)[1] - 125 / hallZ(MR_DRUMS.d); },
      w: 190, get h() { return 125 / hallZ(MR_DRUMS.d); }, walkX: 560, walkY: 350,
      desc: "A sparkly red drum kit. The bass drum says NEON THUNDER.",
      suggest: () => activeChar().name === 'Anthony' ? 'Use' : 'What is',
      verbs: { 'Use': playDrums, 'Push': playDrums, 'Turn on': playDrums, 'Pull': playDrums,
               'Pick up': me => say(me, me.name === 'Ava' || me.name === 'Adriana' ? "It's a whole drum kit. Have you SEEN the size of my pockets?" : "It's a whole drum kit. It won't fit in my pockets.") } },
    { name: 'Keyboard', get x() { return mrRect(MR_KEYS.x0, MR_KEYS.x1, 0, 66, MR_KEYS.d)[0]; }, get y() { return mrRect(MR_KEYS.x0, MR_KEYS.x1, 0, 66, MR_KEYS.d)[1]; },
      get w() { return mrRect(MR_KEYS.x0, MR_KEYS.x1, 0, 66, MR_KEYS.d)[2]; }, get h() { return mrRect(MR_KEYS.x0, MR_KEYS.x1, 0, 66, MR_KEYS.d)[3]; },
      walkX: 640, walkY: 350, desc: "A synthesizer on a stand. It has about a hundred buttons.",
      suggest: () => activeChar().name === 'Anthony' ? 'Use' : 'What is',
      verbs: { 'Use': playKeys, 'Push': playKeys, 'Turn on': playKeys, 'Pick up': me => say(me, "It's heavier than it looks.") } },
    { name: 'Amp', get x() { return mrRect(MR_AMP.x0, MR_AMP.x1, 0, MR_AMP.h, MR_AMP.d1)[0]; }, get y() { return mrRect(MR_AMP.x0, MR_AMP.x1, 0, MR_AMP.h, MR_AMP.d1)[1]; },
      get w() { return mrRect(MR_AMP.x0, MR_AMP.x1, 0, MR_AMP.h, MR_AMP.d1)[2]; }, get h() { return mrRect(MR_AMP.x0, MR_AMP.x1, 0, MR_AMP.h, MR_AMP.d1)[3]; },
      walkX: 700, walkY: 384, desc: "A huge stack of amplifiers. All the knobs are turned all the way up.",
      verbs: { 'Turn on': me => say(me, "It's already on. Very on."), 'Turn off': me => rockerSays(me, "Don't you DARE, {dude}."),
               'Push': me => say(me, "It doesn't budge."), 'Pick up': me => say(me, "No way.") } },
    { name: 'Window', get poly() { const { d0, d1, h0, h1 } = MR_WIN; return [hallPt(MR.X0, h0, d0), hallPt(MR.X0, h0, d1), hallPt(MR.X0, h1, d1), hallPt(MR.X0, h1, d0)]; },
      walkX: 150, walkY: 360, suggest: 'Go',
      desc: "The window I climbed in through. Everybody's waiting down there.",
      verbs: { 'Go': goOutWindow, 'Close': me => say(me, "Then how would I get out?"), 'Open': me => say(me, "It's already open.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X1, 0, MR_DOOR.d0), hallPt(MR.X1, 0, MR_DOOR.d1), hallPt(MR.X1, MR_DOOR.h, MR_DOOR.d1), hallPt(MR.X1, MR_DOOR.h, MR_DOOR.d0)]; },
      walkX: 850, walkY: 352, suggest: () => state.room9DoorOpen ? 'Go' : 'Open',
      get desc() { return state.room9DoorOpen ? "The door's open. The upstairs hallway is right outside." : "The door to the hallway. There's a DO NOT DISTURB sign on the knob."; },
      verbs: { 'Open': me => { if (state.room9DoorOpen) { say(me, "It's already open."); return; }
                               setRoom9Door(true); rockerSays(me, "Careful out there, {dude}. That clerk prowls the halls for noise complaints."); },
               'Close': me => { if (!state.room9DoorOpen) say(me, "It's already closed."); else setRoom9Door(false); },
               'Go': me => (state.room9DoorOpen ? room9ToHall(me) : say(me, "The door is closed.")),
               'Unlock': me => say(me, "It isn't locked."),
               'Read': me => say(me, "DO NOT DISTURB. Well, too late.") } },
    ...MR_BEDS.map((b, i) => ({ name: 'Bed', get poly() { return [hallPt(b.x0, 92, 0), hallPt(b.x1, 92, 0), hallPt(b.x1 + 2, 0, MR_BED_D + 2), hallPt(b.x0 - 2, 0, MR_BED_D + 2)]; },
      walkX: (hallPt(b.x0, 0, MR_BED_D)[0] + hallPt(b.x1, 0, MR_BED_D)[0]) / 2, walkY: 350,
      desc: "A motel bed with a bedspread straight out of 1985. There's a guitar case and a pile of hairspray cans on it.",
      verbs: { 'Pick up': me => say(me, "It's a bed."), 'Push': me => say(me, "Boing. Bouncy."), 'Read': me => say(me, "Nothing to read. Unless you count the hairspray labels.") } })),
    { name: 'Lamp', get x() { return hallPt(MR_LAMP.x, 90, MR_LAMP.d)[0] - 14; }, get y() { return hallPt(MR_LAMP.x, 92, MR_LAMP.d)[1]; }, w: 28, h: 46,
      walkX: 480, walkY: 350, desc: "A bedside lamp. It's on.",
      verbs: { 'Turn off': me => say(me, "Then I'd trip over a drum."), 'Turn on': me => say(me, "It's already on.") } },
    { name: 'Painting', x: 290, y: 80, w: 190, h: 90, walkX: 385, walkY: 350,
      desc: "A neon sunset with a palm tree. Totally rad.", verbs: { 'Pick up': me => say(me, "It's screwed to the wall. Motels, man.") } },
  ],
};
