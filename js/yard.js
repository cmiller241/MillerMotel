// The yard in 3D: the side and back of the house. The street view and the camera
// turn use it too.

// =====================================================================
//  The yard in 3D: beside the house, and the camera turn
// =====================================================================
// To walk down the side of the house, the camera swings 90 degrees around the
// player while they walk, so the house's side wall ends up behind them.
// Everything around the side yard lives in one 3D layout, in person units
// (Dad is 171 tall):
//   x = left/right in the street view, z = distance into the street view, y = up.
// The street view is a camera at height EYE looking along +z; the side view is
// the same camera turned to look along -x. The side view, the far end of the
// side yard you can see from the street, and the turn between them are all
// drawn from this one layout, so they always agree with each other.
const F = 600;                                   // focal length: someone F units away is normal size
const EYE = STAGE_FOOT_Y - OUT_VPY;              // camera height (275)
const NEAR = 30;                                 // don't draw anything closer than this
const DP = F * EYE / (PAVE_BACK - OUT_VPY);      // distance from the street camera to the mansion's front wall
function zAt(y) { return F * EYE / (y - OUT_VPY); }      // street-view ground y -> distance
function hAt(y) { return EYE - (y - OUT_VPY) / U2X; }    // street-view y on the front wall -> height
const HOUSE_R3 = MANSION_RIGHT / U2X;            // x of the mansion's side wall
const FENCE_X3 = YARD_END / U2X;                 // x of the fence on the property line
const ROAD_X3 = ROAD_START / U2X;                // where the road ends
const SIDE_LEN = 1533;                           // length of the side wall, in side-view px
const HOUSE_BACK3 = DP + SIDE_LEN / U2X;         // z of the back of the house
const SIDE_CAM_X3 = HOUSE_R3 + DP;               // the side camera is as far from the side wall as the street one is from the front
const SIDE_CORNER = 300;                         // side-view x of the house's front corner
const SIDE_OFFSET = DP * U2X - SIDE_CORNER;      // side-view x = z * U2X - SIDE_OFFSET (along the wall)
const SIDE_W = 2300;                             // width of the side view
const PATH_X3 = SIDE_CAM_X3 - zAt(366);          // the stepping stones down the side yard
const YARD_BACK3 = 4300, YARD_WEST3 = -1800;     // tree lines: behind the house, and past its far end
// The backyard view: a camera behind the house looking back at it (along -z),
// further back than the other views so the pool fits between you and the house.
const DB = 1100, KB = F / DB;                    // distance to the back wall; screen px per unit at the wall
const BACK_CAM_Z = HOUSE_BACK3 + DB;
const BACK_X0 = FENCE_X3 + 150;                  // backyard-view x = KB * (BACK_X0 - x)
const BACK_W = 1420;                             // width of the backyard view
const POOL = { x0: 300, x1: 1100, z0: HOUSE_BACK3 + 180, z1: HOUSE_BACK3 + 410 };   // (out from the house: a patio between it and the doors)
const LOUNGERS = [{ x: 1250, z: HOUSE_BACK3 + 150 }, { x: 1250, z: HOUSE_BACK3 + 290 }];
const BACK_WINDOWS = [80, 260, 850, 1040], BACK_LIT = [false, true, true, false];
const BACK_DOOR = { x: 520, y: 100, w: 200, h: 200 };      // French doors onto the patio (picture px)
// back-view x, y of a point on the back wall's picture, and of a spot on the ground
function backPicXY(px, py) { return [KB * (BACK_X0 - HOUSE_R3) + px * KB / U2X, OUT_VPY + (py - OUT_VPY) * KB / U2X]; }
function backGroundXY(x, z) { return [KB * (BACK_X0 - x), OUT_VPY + F * EYE / (BACK_CAM_Z - z)]; }
const PAVE_FRONT3 = zAt(SCENE_H);                // the front walkway runs from here back to the house
const GATE_BACK_Z = zAt(GATE_BACK_Y), GATE_FRONT_Z = zAt(GATE_FRONT_Y);
const SIDE_WINDOWS = [110, 330, 1010, 1230], SIDE_LIT = [true, false, false, true];
const SIDE_DOOR = { x: 640, y: 112, w: 120, h: 188 };       // the green door, halfway along: the security room (security.js)
const SIDE_LANTERN = { x: 820, y: 150 };                     // a wall lantern, beside it

// The side of the mansion, in the same style as the front. Local coords: x 0..SIDE_LEN, y 0..322.
function drawMansionSide() {
  const R = SIDE_LEN, base = MANSION_BASE;
  solid(() => { ctx.fillStyle = '#585070'; ctx.fillRect(0, 0, R, base); });   // a shade darker than the front
  ctx.strokeStyle = '#504866';
  ctx.lineWidth = 2;
  for (let y = 74, row = 0; y < base; y += 28, row++) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R, y); ctx.stroke();
    for (let x = (row % 2) * 42; x < R; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
    }
  }
  for (const wx of SIDE_WINDOWS) {                    // second-floor windows peeking in at the top
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(wx - 6, 0, WIN_W + 12, 12);
    ctx.fillStyle = '#1d2340';
    ctx.fillRect(wx, 0, WIN_W, 6);
  }
  ctx.fillStyle = '#4a4260';                          // cornice
  ctx.fillRect(0, 22, R, 20);
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, 42, R, 6);

  SIDE_WINDOWS.forEach((wx, i) => bigWindow(wx, SIDE_LIT[i]));

  // the green door, with a little roof over it and a sign
  { const d = SIDE_DOOR;
    ctx.fillStyle = '#3a3448'; ctx.fillRect(d.x - 22, d.y - 28, d.w + 44, 12);
    ctx.fillStyle = '#2a2438'; ctx.fillRect(d.x - 16, d.y - 16, d.w + 32, 6);
    ctx.fillStyle = '#2a1810'; ctx.fillRect(d.x - 7, d.y - 7, d.w + 14, d.h + 7);
    if (state.greenDoorOpen) {                                       // open: the glow of the monitors inside
      glow(() => { ctx.fillStyle = '#5a8ab8'; ctx.fillRect(d.x, d.y, d.w, d.h); });
      ctx.fillStyle = '#2a3040'; ctx.fillRect(d.x, d.y + d.h - 30, d.w, 30);
      ctx.fillStyle = '#2e8a46'; ctx.fillRect(d.x + d.w - 22, d.y, 22, d.h);
    } else {
      ctx.fillStyle = '#2e8a46'; ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.strokeStyle = '#1e6a32'; ctx.lineWidth = 3;
      ctx.strokeRect(d.x + 12, d.y + 14, d.w - 24, 70); ctx.strokeRect(d.x + 12, d.y + 96, d.w - 24, 78);
      ctx.fillStyle = '#d9b44a'; ctx.beginPath(); ctx.arc(d.x + d.w - 16, d.y + 104, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1a1e'; ctx.fillRect(d.x + d.w - 19, d.y + 112, 6, 9);                  // the keyhole plate
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(d.x + 24, d.y + 34, d.w - 48, 26);                  // a sign
      ctx.fillStyle = '#1a1a1e'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('SECURITY', d.x + d.w / 2, d.y + 42); ctx.fillText('STAFF ONLY', d.x + d.w / 2, d.y + 53);
    }
    ctx.fillStyle = '#4a4440'; ctx.fillRect(d.x - 12, d.y + d.h, d.w + 24, 8); }                  // the step

  // a wall lantern
  const L = SIDE_LANTERN;
  ctx.fillStyle = '#1e1e26';
  ctx.fillRect(L.x - 3, L.y - 30, 6, 14);
  ctx.fillRect(L.x - 11, L.y - 18, 22, 5);
  ctx.fillRect(L.x - 10, L.y + 13, 20, 5);
  glow(() => { ctx.fillStyle = '#ffd36a'; ctx.fillRect(L.x - 8, L.y - 13, 16, 26); });

  // corner pilasters and the foundation
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, 48, 26, base - 48);
  ctx.fillRect(R - 26, 48, 26, base - 48);
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(0, base, R, 22);
}

// The back of the mansion: windows and French doors out to the pool.
function drawMansionBack() {
  const R = MANSION_RIGHT, base = MANSION_BASE;
  solid(() => { ctx.fillStyle = '#585070'; ctx.fillRect(0, 0, R, base); });
  ctx.strokeStyle = '#504866';
  ctx.lineWidth = 2;
  for (let y = 74, row = 0; y < base; y += 28, row++) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R, y); ctx.stroke();
    for (let x = (row % 2) * 42; x < R; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
    }
  }
  for (const wx of [...BACK_WINDOWS, 575]) {              // second-floor windows peeking in at the top
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(wx - 6, 0, WIN_W + 12, 12);
    ctx.fillStyle = '#1d2340';
    ctx.fillRect(wx, 0, WIN_W, 6);
  }
  ctx.fillStyle = '#4a4260';
  ctx.fillRect(0, 22, R, 20);
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, 42, R, 6);
  BACK_WINDOWS.forEach((wx, i) => bigWindow(wx, BACK_LIT[i]));

  // French doors: two tall glass doors with a transom, warm light inside
  const d = BACK_DOOR;
  ctx.fillStyle = '#7a7088';
  ctx.fillRect(d.x - 16, d.y - 24, d.w + 32, 14);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(d.x - 8, d.y - 8, d.w + 16, d.h + 8);
  if (state.poolDoorOpen) {                                         // open: straight into the lobby
    glow(() => { ctx.fillStyle = '#d8a860'; ctx.fillRect(d.x, d.y, d.w, d.h); });
    solid(() => {
      ctx.fillStyle = '#2a2438'; ctx.fillRect(d.x, d.y + 36, d.w, 6);
      ctx.fillStyle = '#d8d0c0'; ctx.fillRect(d.x, d.y + d.h - 30, d.w, 30);   // a peek of the lobby floor
      ctx.fillStyle = '#2a2630'; for (let x = d.x; x < d.x + d.w; x += 40) ctx.fillRect(x, d.y + d.h - 30, 20, 15), ctx.fillRect(x + 20, d.y + d.h - 15, 20, 15);
      ctx.fillStyle = '#3a3448'; ctx.fillRect(d.x, d.y + 42, 16, d.h - 42); ctx.fillRect(d.x + d.w - 16, d.y + 42, 16, d.h - 42);   // the doors, swung in
    });
  } else {
  glow(() => { ctx.fillStyle = '#c9a85a'; ctx.fillRect(d.x, d.y, d.w, d.h); });
  solid(() => {
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(d.x + d.w / 2 - 4, d.y, 8, d.h);                  // where the doors meet
    ctx.fillRect(d.x, d.y + 36, d.w, 6);                           // transom bar
    for (const k of [1, 3]) ctx.fillRect(d.x + k * d.w / 4 - 2, d.y + 42, 4, d.h - 42);
    for (let y = d.y + 82; y < d.y + d.h; y += 40) ctx.fillRect(d.x, y, d.w, 4);
  });
  ctx.fillStyle = '#d9b44a';
  ctx.fillRect(d.x + d.w / 2 - 14, d.y + 110, 6, 14);
  ctx.fillRect(d.x + d.w / 2 + 8, d.y + 110, 6, 14);
  }

  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, 48, 26, base - 48);
  ctx.fillRect(R - 26, 48, 26, base - 48);
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(0, base, R, 22);
  ctx.fillStyle = '#8c8470';
  ctx.fillRect(d.x - 30, base, d.w + 60, 12);
}

// a lounge chair by the pool, seen side on (x, y = where it stands on screen, k = scale)
function drawLounger(x, y, k) {
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = Math.max(1, 3 * k);
  for (const lx of [-72, 30]) { ctx.beginPath(); ctx.moveTo(x + lx * k, y); ctx.lineTo(x + lx * k, y - 28 * k); ctx.stroke(); }
  poly([[x - 85 * k, y - 34 * k], [x + 45 * k, y - 34 * k], [x + 45 * k, y - 25 * k], [x - 85 * k, y - 25 * k]], '#d9d4c4');
  poly([[x + 42 * k, y - 34 * k], [x + 84 * k, y - 84 * k], [x + 93 * k, y - 77 * k], [x + 52 * k, y - 27 * k]], '#d9d4c4');
  ctx.fillStyle = '#3f7fa8';                                     // striped cushion
  for (let i = 0; i < 6; i++) ctx.fillRect(x + (-82 + i * 21) * k, y - 40 * k, 11 * k, 6 * k);
}

// trees around the back and the far end of the property
const YARD_TREES = (() => {
  const r = rng(11), a = [];
  for (let z = -3000; z < YARD_BACK3; z += 150 + r() * 70) a.push({ x: YARD_WEST3 - r() * 150, z, R: 110 + r() * 90 });
  for (let x = YARD_WEST3; x < FENCE_X3 - 80; x += 140 + r() * 70) a.push({ x, z: YARD_BACK3 + r() * 150, R: 110 + r() * 90 });
  return a;
})();
// stepping stones down the side yard
const STONES = (() => {
  const r = rng(5), a = [];
  for (let z = DP + 70; z < HOUSE_BACK3 + 600; z += 136) a.push({ z, dx: (r() - 0.5) * 16, rx: 22 + r() * 6, rz: 30 + r() * 8 });
  return a;
})();
// Leafy trees around the side yard between the fence and the first house:
// a trunk with bark, and a crown of overlapping clumps of leaves (person units).
const YARD_OAKS = (() => {
  const r = rng(31), a = [];
  const add = (x, z) => {
    const s = 0.85 + r() * 0.35, blobs = [];
    for (let i = 0; i < 9; i++) {
      const ang = r() * Math.PI * 2, dist = r() * 95;
      blobs.push({ dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * 0.7, r: 60 + r() * 45, shade: r() });
    }
    blobs.sort((p, q) => p.shade - q.shade);          // darker clumps behind, lighter ones on top
    a.push({ x, z, s, lean: (r() - 0.5) * 10, blobs });
  };
  const fx = FENCE_X3 + 75, hx = HOUSES[0].x / U2X - 75;
  const houseBack = zAt(HORIZON) + 260 + HOUSES[0].d;   // 260 = its front lawn
  for (let z = zAt(HORIZON) + 120; z < YARD_BACK3 - 100; z += 300 + r() * 80) add(fx + (r() - 0.5) * 20, z);   // along the fence
  add((fx + hx) / 2 + 20, zAt(HORIZON) + 140);                                                              // out front
  for (let z = houseBack + 150; z < YARD_BACK3 - 100; z += 320 + r() * 80) add(hx + (r() - 0.5) * 20, z);   // behind the house
  add((fx + hx) / 2, YARD_BACK3 - 150);                                                                     // across the back
  return a;
})();

// trunk base at (x, y) on screen, scale k
function drawOak(t, x, y, k) {
  const s = t.s * k, trunkH = 250 * s, tw = 34 * s, topX = x + t.lean * s;
  // trunk, widening at the roots
  poly([[x - tw * 0.8, y], [x + tw * 0.8, y], [topX + tw * 0.4, y - trunkH], [topX - tw * 0.4, y - trunkH]], '#3a2a1e');
  ctx.strokeStyle = '#261a12';                         // bark furrows
  ctx.lineWidth = Math.max(1, 2.5 * s);
  for (const f of [-0.45, -0.1, 0.3]) {
    ctx.beginPath(); ctx.moveTo(x + f * tw * 1.4, y - 4 * s);
    ctx.lineTo(x + f * tw * 0.7 + t.lean * s * 0.5, y - trunkH * 0.55);
    ctx.lineTo(topX + f * tw * 0.6, y - trunkH); ctx.stroke();
  }
  ctx.fillStyle = '#4e3a2a';                           // lit edge of the bark
  ctx.fillRect(x + tw * 0.45, y - trunkH * 0.85, Math.max(1, 4 * s), trunkH * 0.8);
  ctx.strokeStyle = '#3a2a1e';                         // a couple of branches into the crown
  ctx.lineWidth = Math.max(1, 10 * s);
  ctx.beginPath(); ctx.moveTo(topX, y - trunkH * 0.85); ctx.lineTo(topX - 55 * s, y - trunkH - 40 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(topX, y - trunkH * 0.9); ctx.lineTo(topX + 50 * s, y - trunkH - 55 * s); ctx.stroke();
  // crown
  const cy = y - trunkH - 70 * s;
  for (const b of t.blobs) {
    const g = Math.round(40 + b.shade * 34);
    ctx.fillStyle = 'rgb(' + Math.round(g * 0.55) + ',' + g + ',' + Math.round(g * 0.6) + ')';
    ctx.beginPath(); ctx.arc(topX + b.dx * s, cy + b.dy * s, b.r * s, 0, Math.PI * 2); ctx.fill();
  }
}

// the yards across the street, and the trees behind them
const LOT_FRONT3 = 260;                          // front lawn between the far sidewalk and each house
const LOT_BACK3 = YARD_BACK3;                     // back yards run as far back as the mansion's
const LOT_TREES = (() => {
  const r = rng(23), a = [];
  for (let x = FENCE_X3 + 260; x < (WORLD_W + 900) / U2X + 2500; x += 140 + r() * 70) a.push({ x, z: LOT_BACK3 + r() * 120, R: 110 + r() * 90 });
  return a;
})();
const FRONT_BUSHES = [170, 350, 530, 1060, 1240];     // street-view x, along the front wall
const SIDE_BUSHES = [230, 520, 900, 1130, 1420];      // side-view px from the corner, along the side wall

// ---------- cameras ----------
function streetCam(cx) { return { x: (cx + W / 2) / U2X, z: 0, yaw: 0 }; }
function sideCam(cx) { return { x: SIDE_CAM_X3, z: (cx + W / 2 + SIDE_OFFSET) / U2X, yaw: Math.PI / 2 }; }
function backCam(cx) { return { x: BACK_X0 - (cx + W / 2) / KB, z: BACK_CAM_Z, yaw: Math.PI }; }
function viewCamera(roomId, cx) { return roomId === 'side' ? sideCam(cx) : roomId === 'back' ? backCam(cx) : streetCam(cx); }

// where a person standing in a view is in 3D, and back
function toWorld3(c, roomId, cx) {
  const cam = viewCamera(roomId, cx);
  const d = F * EYE / (c.y - OUT_VPY), lat = (c.x - cx - W / 2) * d / F;
  if (roomId === 'side') return { x: cam.x - d, z: cam.z + lat };
  if (roomId === 'back') return { x: cam.x - lat, z: cam.z - d };
  return { x: cam.x + lat, z: d };
}
function fromWorld3(p, roomId, cx) {
  const cam = viewCamera(roomId, cx);
  const d = roomId === 'side' ? cam.x - p.x : roomId === 'back' ? cam.z - p.z : p.z;
  const lat = roomId === 'side' ? p.z - cam.z : roomId === 'back' ? cam.x - p.x : p.x - cam.x;
  return { x: cx + W / 2 + lat * F / d, y: OUT_VPY + F * EYE / d };
}

// world point -> camera space [sideways, height above eye, depth]
function camSpace(cam, x, y, z) {
  if (cam._yaw !== cam.yaw) { cam._yaw = cam.yaw; cam._cy = Math.cos(cam.yaw); cam._sy = Math.sin(cam.yaw); }   // (once per camera angle)
  const dx = x - cam.x, dz = z - cam.z, cy = cam._cy, sy = cam._sy;
  return [dx * cy + dz * sy, y - EYE, -dx * sy + dz * cy];
}
function toScreen(v) { return [W / 2 + F * v[0] / v[2], OUT_VPY - F * v[1] / v[2]]; }

// cut a polygon (in camera space) so nothing is behind the camera
function clipNear(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ina = a[2] >= NEAR, inb = b[2] >= NEAR;
    if (ina) out.push(a);
    if (ina !== inb) {
      const k = (NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]);
    }
  }
  return out;
}
function groundPoly(cam, pts, color) {
  const vs = clipNear(pts.map(([x, z]) => camSpace(cam, x, 0, z)));
  if (vs.length >= 3) solid(() => poly(vs.map(toScreen), color));
}
function lineSeg(cam, a, b) {             // a, b: [x, y, z]; strokes with the current style
  let v0 = camSpace(cam, ...a), v1 = camSpace(cam, ...b);
  if (v0[2] < NEAR && v1[2] < NEAR) return;
  if (v0[2] < NEAR || v1[2] < NEAR) {
    const k = (NEAR - v0[2]) / (v1[2] - v0[2]);
    const m = [v0[0] + (v1[0] - v0[0]) * k, v0[1] + (v1[1] - v0[1]) * k, NEAR];
    if (v0[2] < NEAR) v0 = m; else v1 = m;
  }
  const [x0, y0] = toScreen(v0), [x1, y1] = toScreen(v1);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

// ---------- pictures that stand upright in the yard ----------
function makeLayer(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Run the normal drawing code into other canvases.
function drawInto(sc, gc, fn) {
  const saved = [ctx, sceneCtx, glowCtx], wasRecording = cacheRecording;
  sceneCtx = sc.getContext('2d');
  glowCtx = gc.getContext('2d');
  ctx = sceneCtx;
  cacheRecording = false;
  try { fn(); }
  finally {
    cacheRecording = wasRecording;
    sceneCtx.setTransform(1, 0, 0, 1, 0, 0);
    glowCtx.setTransform(1, 0, 0, 1, 0, 0);
    [ctx, sceneCtx, glowCtx] = saved;
  }
}
// ppu = picture pixels per unit; above/top = plain wall colour carried on up to height top
function wallPicture(w, fn, above) {
  const c = makeLayer(w, PAVE_BACK), g = makeLayer(w, PAVE_BACK);
  drawInto(c, g, fn);
  return { c, g, ppu: U2X, top: 900, above };
}
let sidePic = null, backPic = null;
function backWallPic() {                     // (repainted when the French doors open or shut)
  if (backPic && backPic.open !== state.poolDoorOpen) backPic = null;
  if (!backPic) { backPic = wallPicture(MANSION_RIGHT, drawMansionBack, '#585070'); backPic.open = state.poolDoorOpen; }
  return backPic;
}
function sideWallPic() {                     // (repainted when the green door opens or shuts)
  if (sidePic && sidePic.open !== state.greenDoorOpen) sidePic = null;
  if (!sidePic) { sidePic = wallPicture(SIDE_LEN, drawMansionSide, '#585070'); sidePic.open = state.greenDoorOpen; }
  return sidePic;
}
function housePic(h) {
  if (!h.pic) {
    const ppu = 0.6, c = makeLayer(Math.ceil((h.w + 48) * ppu), Math.ceil((h.h + h.roof) * ppu));
    const g = makeLayer(c.width, c.height);
    drawInto(c, g, () => { ctx.scale(ppu, ppu); drawHouse(h, 24, h.h + h.roof, 1); });
    h.pic = { c, g, ppu };
  }
  return h.pic;
}
let carPic = null;
function carPicture() {
  if (carPic && carPic.open !== state.carOpen) carPic = null;     // (repainted when its door opens or shuts)
  if (!carPic) {
    const c = makeLayer(450, 156), g = makeLayer(450, 156);
    drawInto(c, g, () => { ctx.translate(10, 152); drawCar(0, 0); });
    carPic = { c, g, ppu: 1, open: state.carOpen };
  }
  return carPic;
}

// A picture standing on the ground between A and B ([x, z]), cut into thin
// vertical slices. Each slice of an upright plane is just a scaled column of
// the picture, so the perspective is exact (apart from the slice width).
function planeItems(out, cam, pic, A, B, normal, n, alpha = 1) {
  const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
  if ((cam.x - mx) * normal[0] + (cam.z - mz) * normal[1] <= 0) return;   // facing away from us
  const tw = pic.c.width, th = pic.c.height, hPic = th / pic.ppu;
  let v0 = camSpace(cam, A[0], 0, A[1]);
  for (let i = 0; i < n; i++) {
    const u1 = (i + 1) / n;
    const v1 = camSpace(cam, A[0] + (B[0] - A[0]) * u1, 0, A[1] + (B[1] - A[1]) * u1);
    const a = v0, b = v1;
    v0 = v1;
    if (a[2] < NEAR || b[2] < NEAR) continue;
    const x0 = W / 2 + F * a[0] / a[2], x1 = W / 2 + F * b[0] / b[2];
    const left = Math.min(x0, x1), wdt = Math.abs(x1 - x0) + 0.8;
    if (left > W || left + wdt < 0) continue;
    const d = (a[2] + b[2]) / 2, sc = F / d, sx = i * tw / n;
    out.push({ d, draw: () => {
      const yb = OUT_VPY + EYE * sc, yt = yb - hPic * sc;
      sceneCtx.globalAlpha = glowCtx.globalAlpha = alpha;
      if (pic.above) {
        const ytop = yb - pic.top * sc;
        sceneCtx.fillStyle = pic.above;
        sceneCtx.fillRect(left, ytop, wdt, yt - ytop + 1);
        glowCtx.clearRect(left, ytop, wdt, yt - ytop + 1);
      }
      sceneCtx.drawImage(pic.c, sx, 0, tw / n, th, left, yt, wdt, yb - yt);
      glowCtx.globalCompositeOperation = 'destination-out';            // hides glow behind it
      glowCtx.drawImage(pic.c, sx, 0, tw / n, th, left, yt, wdt, yb - yt);
      glowCtx.globalCompositeOperation = 'source-over';
      glowCtx.drawImage(pic.g, sx, 0, tw / n, th, left, yt, wdt, yb - yt);
      sceneCtx.globalAlpha = glowCtx.globalAlpha = 1;
    } });
  }
}

function houseSidePic(h) {
  if (!h.sidePic) {
    const ppu = 0.6, c = makeLayer(Math.ceil(h.d * ppu), Math.ceil(h.h * ppu)), g = makeLayer(c.width, c.height);
    drawInto(c, g, () => {
      ctx.scale(ppu, ppu);
      solid(() => { ctx.fillStyle = '#181a32'; ctx.fillRect(0, 0, h.d, h.h); });
      [0.3, 0.7].forEach((f, i) => {
        const wx = h.d * f - 40, wy = h.h - 170;
        if (h.sideLit[i]) glow(() => { ctx.fillStyle = '#8a7548'; ctx.fillRect(wx, wy, 80, 95); });
        else { ctx.fillStyle = '#2a2d4a'; ctx.fillRect(wx, wy, 80, 95); }
        solid(() => {
          ctx.fillStyle = '#181a32';
          ctx.fillRect(wx + 39, wy, 2, 95);
          ctx.fillRect(wx, wy + 46, 80, 2);
        });
      });
    });
    h.sidePic = { c, g, ppu };
  }
  return h.sidePic;
}

// A tall wooden privacy fence closing off the backyard's far end: it runs from the motel's back
// corner (x = 0) straight back, past where the camera stands, so there's nothing to see round
// the other side of the motel. Drawn like a wall picture: ground along the bottom, x = 0 at the back
// of the yard, the far end toward the house.
let fencePic = null;
function privacyFencePic() {
  if (fencePic) return fencePic;
  const w = Math.round((BACK_CAM_Z + 300 - HOUSE_BACK3) * U2X), base = PAVE_BACK, top = base - 165;
  fencePic = wallPicture(w, () => solid(() => {
    ctx.fillStyle = '#4a3a2c'; ctx.fillRect(0, top, w, base - top);             // the boards
    ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 2;
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let x = 0; x < w; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, base); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,220,' + (0.03 + rnd() * 0.05).toFixed(3) + ')'; ctx.fillRect(x + 2, top, 10, base - top);
    }
    ctx.fillStyle = '#3e3024';                                                     // the rails
    for (const y of [top + 22, base - 34]) ctx.fillRect(0, y, w, 7);
    for (let x = 0; x < w; x += 112) {                                              // posts, with caps
      ctx.fillStyle = '#3a2c20'; ctx.fillRect(x, top - 8, 12, base - top + 8);
      ctx.fillStyle = '#5a4838'; ctx.fillRect(x - 3, top - 12, 18, 6);
    }
    ctx.fillStyle = '#2c2a24'; ctx.fillRect(0, base - 6, w, 6);                     // its shadow line on the ground
  }));
  return fencePic;
}

// a flat face of something in the yard (a roof slope), sorted with everything else
function faceItem(out, cam, pts, color, alpha, depth) {   // depth: sort as if this far (paths lying on the ground)
  const vs = clipNear(pts.map(p => camSpace(cam, ...p)));
  if (vs.length < 3) return;
  const d = depth ?? vs.reduce((t, v) => t + v[2], 0) / vs.length, sp = vs.map(toScreen);
  if (sp.every(p => p[0] < 0) || sp.every(p => p[0] > W)) return;
  out.push({ d, draw: () => {
    sceneCtx.globalAlpha = glowCtx.globalAlpha = alpha;
    solid(() => poly(sp, color));
    sceneCtx.globalAlpha = glowCtx.globalAlpha = 1;
  } });
}

// A house across the street: front (with its gable), both side walls, and the two roof slopes.
function houseItems(out, cam, h, alpha) {
  const x0 = h.x / U2X, x1 = x0 + h.w, z0 = zAt(HORIZON) + LOT_FRONT3, z1 = z0 + h.d;
  if (Math.abs(x0 - cam.x) > 9000) return;
  const px = x0 + h.w * h.doorAt;                                    // front path to the door
  faceItem(out, cam, [[px - 45, 0.5, zAt(HORIZON)], [px + 45, 0.5, zAt(HORIZON)], [px + 45, 0.5, z0], [px - 45, 0.5, z0]], '#4a4c5a', alpha, 1e9);
  planeItems(out, cam, housePic(h), [x0 - 24, z0], [x1 + 24, z0], [0, -1], 24, alpha);
  const side = houseSidePic(h);
  planeItems(out, cam, side, [x0, z1], [x0, z0], [-1, 0], 16, alpha);
  planeItems(out, cam, side, [x1, z0], [x1, z1], [1, 0], 16, alpha);
  const ridge = (x0 + x1) / 2, eave = h.h, top = h.h + h.roof;
  for (const [ex, dir] of [[x0 - 24, -1], [x1 + 24, 1]]) {
    // the slope faces out and up: can the camera see its top side?
    const nx = dir * h.roof, ny = Math.abs(ex - ridge);
    if ((cam.x - ex) * nx + (EYE - eave) * ny <= 0) continue;
    faceItem(out, cam, [[ex, eave, z0], [ridge, top, z0], [ridge, top, z1], [ex, eave, z1]], '#14162a', alpha);
  }
}

// Something round or thin drawn facing the camera, anchored at a 3D point.
// fn(x, y, k) draws it with (x, y) = that point on screen and k = scale.
function billboard(out, cam, x, y, z, alpha, nearFade, fn) {
  const v = camSpace(cam, x, y, z);
  if (v[2] < NEAR) return;
  const a = alpha * (nearFade ? clamp((v[2] - 150) / 200, 0, 1) : 1);
  if (a <= 0.01) return;
  const [sx, sy] = toScreen(v), k = F / v[2];
  out.push({ d: v[2], draw: () => {
    sceneCtx.globalAlpha = glowCtx.globalAlpha = a;
    fn(sx, sy, k);
    sceneCtx.globalAlpha = glowCtx.globalAlpha = 1;
  } });
}
// a line in the yard (fence bars, rails), sorted with everything else
function lineItem(out, cam, p, q, color, width, alpha) {
  const a = camSpace(cam, ...p), b = camSpace(cam, ...q);
  if (a[2] < NEAR || b[2] < NEAR) return;
  const d = (a[2] + b[2]) / 2;
  out.push({ d, draw: () => {
    sceneCtx.globalAlpha = glowCtx.globalAlpha = alpha;
    solid(() => {
      ctx.strokeStyle = color;
      ctx.lineWidth = typeof width === 'number' ? width : Math.max(1, width.units * F / d);
      lineSeg(cam, p, q);
    });
    sceneCtx.globalAlpha = glowCtx.globalAlpha = 1;
  } });
}

// iron fence on the property line between two depths
function fenceItems(out, cam, z0, z1, step, height, barW, alpha) {
  const n = Math.max(1, Math.round(Math.abs(z1 - z0) / step));
  for (let i = 0; i <= n; i++) {
    const z = z0 + (z1 - z0) * i / n;
    lineItem(out, cam, [FENCE_X3, 0, z], [FENCE_X3, height, z], '#15151c', { units: barW }, alpha);
    if (i > 0) {
      const zp = z0 + (z1 - z0) * (i - 1) / n;
      lineItem(out, cam, [FENCE_X3, height, zp], [FENCE_X3, height, z], '#15151c', 3, alpha);
      lineItem(out, cam, [FENCE_X3, 18, zp], [FENCE_X3, 18, z], '#15151c', 3, alpha);
    }
  }
}

function skyFor(cx, yaw) {
  return { off: cx * 0.15 + yaw * F * 0.6, moon: 820 - cx * 0.25 - yaw * F * 0.6 };
}

// Draw the yard from a camera, in screen space.
// o.sky: {off, moon} or null; o.backdrop: only the far part of the side yard (for the street view)
// o.front: picture of the front wall; o.street / o.fence: how visible the street and the fence are (0..1)
// o.people: [{ c, x, z, walking }]
function renderYard(cam, o) {
  sceneCtx.save(); glowCtx.save();
  const vy = o.backdrop ? Math.round(viewY) : 0;           // the street view can be tilted up
  sceneCtx.setTransform(1, 0, 0, 1, 0, vy);
  glowCtx.setTransform(1, 0, 0, 1, 0, vy);
  ctx = sceneCtx;
  if (o.sky) live(() => drawSkyAt(o.sky.off, o.sky.moon));

  // ---- ground ----
  const BIG = 9000;
  if (!o.backdrop) {
    groundPoly(cam, [[-BIG, -BIG], [BIG, -BIG], [BIG, YARD_BACK3 + 150], [-BIG, YARD_BACK3 + 150]], '#1f3b26');
    groundPoly(cam, [[YARD_WEST3 - BIG, -BIG], [FENCE_X3, -BIG], [FENCE_X3, YARD_BACK3 + 150], [YARD_WEST3 - BIG, YARD_BACK3 + 150]], '#24452a');
    groundPoly(cam, [[YARD_WEST3 - BIG, PAVE_FRONT3], [FENCE_X3, PAVE_FRONT3], [FENCE_X3, DP], [YARD_WEST3 - BIG, DP]], '#8c8470');
    // flagstone joints, the same ones the street view draws
    solid(() => {
      ctx.strokeStyle = '#6f6858';
      ctx.lineWidth = 2;
      const rowZ = r => DP * (1 - (1 - PAVE_FRONT3 / DP) * r / 3);
      for (let r = 0; r <= 3; r++) lineSeg(cam, [YARD_WEST3 - 2000, 0, rowZ(r)], [FENCE_X3, 0, rowZ(r)]);
      for (let r = 0; r < 3; r++) {
        for (let X = -2800 + (r % 2) * 35; X < YARD_END; X += 70) lineSeg(cam, [X / U2X, 0, rowZ(r)], [X / U2X, 0, rowZ(r + 1)]);
      }
    });
    if (o.street > 0) {
      const S = FENCE_X3, R0 = ROAD_X3, z1 = zAt(PAVE_BACK - 6), z2 = zAt(HORIZON + 15), z3 = zAt(HORIZON + 12), z4 = zAt(HORIZON);
      groundPoly(cam, [[S, -BIG], [BIG, -BIG], [BIG, DP], [S, DP]], '#7d7f8c');            // sidewalk
      groundPoly(cam, [[S, DP], [R0, DP], [R0, z3], [S, z3]], '#7d7f8c');                   // sidewalk where the road ends
      groundPoly(cam, [[R0, DP], [BIG, DP], [BIG, z1], [R0, z1]], '#b0b0b8');               // near curb
      groundPoly(cam, [[R0, z1], [BIG, z1], [BIG, z2], [R0, z2]], '#2a2a33');               // road
      groundPoly(cam, [[R0, z2], [BIG, z2], [BIG, z3], [R0, z3]], '#8a8c98');               // far curb
      groundPoly(cam, [[S, z3], [BIG, z3], [BIG, z4], [S, z4]], '#55576a');                 // far sidewalk
      groundPoly(cam, [[R0, z1], [R0 + 10 / U2X, z1], [R0 + 10 / U2X, z3], [R0, z3]], '#b0b0b8');   // curb at the road's end
      for (let X = ROAD_START + 60; X < WORLD_W + 600; X += 70) {                          // lane dashes
        const x = X / U2X;
        groundPoly(cam, [[x, zAt(274)], [x + 36 / U2X, zAt(274)], [x + 36 / U2X, zAt(270)], [x, zAt(270)]], '#d8c24a');
      }
    }
  }
  const lotA = o.backdrop ? 1 : (o.lot ?? o.street ?? 0);
  if (lotA > 0) groundPoly(cam, [[FENCE_X3, zAt(HORIZON)], [BIG, zAt(HORIZON)], [BIG, LOT_BACK3 + 150], [FENCE_X3, LOT_BACK3 + 150]], '#1f3b26');
  if (!o.backdrop) drawPatioAndPool(cam);
  for (const s of STONES) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      pts.push([PATH_X3 + s.dx + Math.cos(a) * s.rx, s.z + Math.sin(a) * s.rz]);
    }
    groundPoly(cam, pts, '#6f6a5c');
  }

  // ---- everything that stands up, far to near ----
  const items = [];
  if (o.front) planeItems(items, cam, o.front, [0, DP], [HOUSE_R3, DP], [0, -1], 260);
  if (!o.backdrop) {
    planeItems(items, cam, privacyFencePic(), [0, BACK_CAM_Z + 300], [0, HOUSE_BACK3], [1, 0], 40);   // the backyard's far end
    planeItems(items, cam, backWallPic(), [HOUSE_R3, HOUSE_BACK3], [0, HOUSE_BACK3], [0, 1], 260);
    for (const l of LOUNGERS) billboard(items, cam, l.x, 0, l.z, 1, true, (x, y, k) => solid(() => drawLounger(x, y, k)));
    poolPeopleItems(items, cam);                       // the lifeguard, the old woman and the kid (pool.js)
  }
  planeItems(items, cam, sideWallPic(), [HOUSE_R3, DP], [HOUSE_R3, HOUSE_BACK3], [1, 0], 260);
  for (const t of YARD_TREES) {
    billboard(items, cam, t.x, t.R * 0.5, t.z, 1, false, (x, y, k) => solid(() => {
      ctx.fillStyle = '#121828';
      ctx.beginPath(); ctx.arc(x, y, t.R * k, 0, Math.PI * 2); ctx.fill();
    }));
  }
  const bush = (x, y, k) => solid(() => {
    ctx.fillStyle = '#1b3a20';
    ctx.beginPath(); ctx.ellipse(x, y, 44 / U2X * k, 16 / U2X * k, 0, 0, Math.PI * 2); ctx.fill();
  });
  for (const bx of SIDE_BUSHES) billboard(items, cam, HOUSE_R3 + 18, 12, DP + bx / U2X, 1, false, bush);
  if (!o.backdrop) {
    for (const bx of FRONT_BUSHES) billboard(items, cam, bx / U2X, 12, DP - 18, 1, false, bush);
  }
  if (lotA > 0) {
    for (const h of HOUSES) houseItems(items, cam, h, lotA);
    for (const t of LOT_TREES) {
      billboard(items, cam, t.x, t.R * 0.5, t.z, lotA, false, (x, y, k) => solid(() => {
        ctx.fillStyle = '#121828';
        ctx.beginPath(); ctx.arc(x, y, t.R * k, 0, Math.PI * 2); ctx.fill();
      }));
    }
    for (const t of YARD_OAKS) billboard(items, cam, t.x, 0, t.z, lotA, true, (x, y, k) => solid(() => drawOak(t, x, y, k)));
    const h0 = HOUSES[0], hx0 = h0.x / U2X;                    // shrubs down the first house's side yard
    for (let z = zAt(HORIZON) + LOT_FRONT3 + 110; z < zAt(HORIZON) + LOT_FRONT3 + h0.d - 60; z += 190) billboard(items, cam, hx0 - 22, 12, z, lotA, false, bush);
  }
  if (o.backdrop) fenceItems(items, cam, zAt(HORIZON), YARD_BACK3, 36, 105, 2.5, 1);
  if (o.street > 0) {
    planeItems(items, cam, carPicture(), [CAR.X / U2X - 10, zAt(CAR.y)], [CAR.X / U2X + 440, zAt(CAR.y)], [0, -1], 40, o.street);
    for (const lx of LAMPS) {
      billboard(items, cam, lx / U2X, 0, zAt(LAMP_Y), o.street, true, (x, y, k) => solid(() => drawLampAt(x, y, k)));
    }
  }
  if (o.fence > 0) {
    const fa = o.fence;
    fenceItems(items, cam, GATE_BACK_Z + 20, YARD_BACK3, 36, 105, 2.5, fa);
    fenceItems(items, cam, GATE_BACK_Z * 1.06, GATE_BACK_Z * 1.55, 15, 150, 3, fa);    // gate leaf, swung open
    for (const z of [GATE_BACK_Z, GATE_FRONT_Z]) {
      billboard(items, cam, FENCE_X3, 0, z, fa, true, (x, y, k) => solid(() => drawPillarAt(x, y, k)));
    }
    for (let i = 0; i < 24; i++) {                                                    // arch over the gateway
      const t0 = i / 24, t1 = (i + 1) / 24;
      const p = (t) => [FENCE_X3, 172 + 62 * Math.sin(Math.PI * t), GATE_BACK_Z + (GATE_FRONT_Z - GATE_BACK_Z) * t];
      lineItem(items, cam, p(t0), p(t1), '#15151c', 4, fa);
    }
    billboard(items, cam, FENCE_X3, 250, (GATE_BACK_Z + GATE_FRONT_Z) / 2, fa, true, (x, y, k) => solid(() => {
      ctx.strokeStyle = '#15151c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 9 * k, 0, Math.PI * 2); ctx.stroke();
    }));
  }
  if (o.backPeople) { backStaticD = items.map(it => it.d); backPeopleItems(items, cam); }
  for (const p of o.people || []) {
    billboard(items, cam, p.x, 0, p.z, 1, true, (x, y, k) => solid(() =>
      drawCharacter(p.c, { x, y, scale: k, walking: !!p.walking, still: !p.walking, depth: null })));
  }
  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.draw();

  sceneCtx.restore(); glowCtx.restore();
  ctx = sceneCtx;
}

// the patio behind the house, and the pool (its water glows while the pool light is on)
function groundGlow(cam, pts, color) {
  const vs = clipNear(pts.map(([x, z]) => camSpace(cam, x, 0, z)));
  if (vs.length >= 3) glow(() => poly(vs.map(toScreen), color));
}
function drawPatioAndPool(cam) {
  const P = POOL;
  groundPoly(cam, [[-150, HOUSE_BACK3], [HOUSE_R3, HOUSE_BACK3], [HOUSE_R3, BACK_CAM_Z + 400], [-150, BACK_CAM_Z + 400]], '#8c8470');
  solid(() => {                                                    // patio flagstone joints
    ctx.strokeStyle = '#6f6858';
    ctx.lineWidth = 2;
    for (let z = HOUSE_BACK3 + 90; z < BACK_CAM_Z; z += 90) lineSeg(cam, [-150, 0, z], [HOUSE_R3, 0, z]);
    for (let x = -150; x < HOUSE_R3; x += 110) lineSeg(cam, [x, 0, HOUSE_BACK3], [x, 0, BACK_CAM_Z]);
  });
  groundPoly(cam, [[P.x0 - 40, P.z0 - 40], [P.x1 + 40, P.z0 - 40], [P.x1 + 40, P.z1 + 40], [P.x0 - 40, P.z1 + 40]], '#b4ac98');   // coping
  const water = [[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]];
  if (!state.poolLit) { groundPoly(cam, water, '#10283a'); return; }
  groundGlow(cam, water, '#1b78a8');
  // the far wall of the pool shows as a lighter band of tiles; ripples drift across the water
  groundGlow(cam, [[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z0 + 14], [P.x0, P.z0 + 14]], '#46b4dc');
  live(() => glow(() => {
    ctx.strokeStyle = 'rgba(150, 225, 255, 0.45)';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 6; k++) {
      const zc = P.z0 + 40 + k * 45;
      for (let x = P.x0 + 10; x < P.x1 - 10; x += 40) {
        const wob = xx => zc + 7 * Math.sin(xx / 55 + tNow * 1.4 + k * 1.7);
        lineSeg(cam, [x, 0, wob(x)], [x + 26, 0, wob(x + 26)]);
      }
    }
  }));
}

// lights in the yard, on screen, for a camera
function yardLights(cam, time, moonX, streetA = 1) {
  const L = [{ x: moonX, y: 60, r: 900, i: 0.14, c: MOON }];
  const add = (x, y, z, r, i, c, fadeNear) => {
    const v = camSpace(cam, x, y, z);
    if (v[2] < NEAR) return;
    const k = fadeNear ? clamp((v[2] - 250) / 250, 0, 1) : 1;
    if (k <= 0) return;
    const [sx, sy] = toScreen(v);
    L.push({ x: sx, y: sy, r: r * DP / v[2], i: i * k, c });
  };
  if (cam.z < DP) {                                         // the front of the house faces us
    MANSION_WINDOWS.forEach((wx, k) => { if (MANSION_LIT[k]) add((wx + WIN_W / 2) / U2X, hAt(200), DP, 230, 0.55, WARM); });
    if (state.frontDoorOpen) add((DOOR.x + DOOR.w / 2) / U2X, hAt(260), DP, 320, 1.0, WARM);
  }
  if (cam.x > HOUSE_R3) {                                   // so does the side
    SIDE_WINDOWS.forEach((wx, k) => { if (SIDE_LIT[k]) add(HOUSE_R3, hAt(200), DP + (wx + WIN_W / 2) / U2X, 230, 0.55, WARM); });
    add(HOUSE_R3, hAt(SIDE_LANTERN.y), DP + SIDE_LANTERN.x / U2X, 260, 0.9 * flicker(9, time), WARM);
  }
  if (cam.z > HOUSE_BACK3) {                                // and the back
    BACK_WINDOWS.forEach((wx, k) => { if (BACK_LIT[k]) add(HOUSE_R3 - (wx + WIN_W / 2) / U2X, hAt(200), HOUSE_BACK3, 230, 0.55, WARM); });
    add(HOUSE_R3 - (BACK_DOOR.x + BACK_DOOR.w / 2) / U2X, hAt(200), HOUSE_BACK3, 300, 0.7, WARM);
  }
  if (state.poolDoorOpen && cam.z > HOUSE_BACK3) add(HOUSE_R3 - (BACK_DOOR.x + BACK_DOOR.w / 2) / U2X, hAt(240), HOUSE_BACK3, 320, 0.6, WARM);
  if (state.poolLit) add((POOL.x0 + POOL.x1) / 2, 20, (POOL.z0 + POOL.z1) / 2, 520, 0.85, [0.35, 0.8, 1.0]);
  for (const lx of LAMPS) {
    add(lx / U2X, LAMP_TALL - 20, zAt(LAMP_Y), 300, 1.25 * streetA, WARM, true);
    add(lx / U2X, 0, zAt(370), 240, 0.6 * streetA, WARM, true);
  }
  return L;
}

// ---------- the side view ----------
function drawSideYard() {
  renderYard(sideCam(camX), { sky: skyFor(camX, Math.PI / 2), street: 0, fence: 0 });
}
function sideLights(t) {
  return yardLights(sideCam(camX), t, skyFor(camX, Math.PI / 2).moon).map(l => Object.assign(l, { x: l.x + camX }));
}

// ---------- the backyard view ----------
function drawBackYard() {
  syncBackPeople();
  renderYard(backCam(camX), { sky: skyFor(camX, Math.PI), street: 0, fence: 1, lot: 1, backPeople: true });
}
function backLights(t) {
  return yardLights(backCam(camX), t, skyFor(camX, Math.PI).moon, 0).map(l => Object.assign(l, { x: l.x + camX }));
}
function togglePool(me, on) {
  if (state.poolLit === on) { say(me, on ? "The pool light's already on." : "It's already off."); return; }
  setState({ poolLit: on });
  say(me, on ? "Ooh, glowy." : "Spooky.");
}

rooms.side = {
  label: 'Beside the house', width: SIDE_W, draw: drawSideYard, lights: sideLights,
  ambient: [0.30, 0.33, 0.50], fog: 1,
  floor: { top: 335, bottom: 392, vpY: OUT_VPY, minX: () => SIDE_CORNER + 220 },
  spots: [
    { name: 'Backyard', x: SIDE_CORNER + SIDE_LEN + 70, y: 100, w: SIDE_W - (SIDE_CORNER + SIDE_LEN + 70), h: 300,
      walkX: SIDE_CORNER + SIDE_LEN + 130,
      desc: "The backyard. Is that a pool glowing back there?",
      verbs: { 'Go': me => startTurn(me, 'back') } },
    { name: 'Front yard', x: 0, y: 100, w: SIDE_CORNER + 40, h: 300, walkX: SIDE_CORNER + 240,
      desc: "That way leads back around to the front of the house.",
      verbs: { 'Go': me => startTurn(me, 'street') } },
    { name: 'Green door', x: SIDE_CORNER + SIDE_DOOR.x, y: SIDE_DOOR.y, w: SIDE_DOOR.w, h: SIDE_DOOR.h,
      walkX: SIDE_CORNER + SIDE_DOOR.x + SIDE_DOOR.w / 2, walkY: 338,
      get desc() { return state.greenDoorOpen ? "The green door, open. Inside: a little room full of TV screens, flickering blue."
                                              : "A green door with a sign: 'SECURITY. STAFF ONLY.' It has a keyhole. A big one."; },
      suggest: () => state.greenDoorOpen ? 'Go' : 'Open',
      verbs: {} },                                     // (security.js fills these in)
    { name: 'Lantern', x: SIDE_CORNER + SIDE_LANTERN.x - 14, y: SIDE_LANTERN.y - 32, w: 28, h: 52,
      walkX: SIDE_CORNER + SIDE_LANTERN.x, walkY: 338,
      desc: "An old wall lantern, next to a green door. Somebody keeps it lit.",
      verbs: { 'Turn off': me => say(me, "It's too hot to touch."), 'Pick up': me => say(me, "It's bolted to the wall.") } },
    ...SIDE_WINDOWS.map((wx, i) => ({
      name: 'Window', x: SIDE_CORNER + wx, y: WIN_Y, w: WIN_W, h: WIN_H,
      walkX: SIDE_CORNER + wx + WIN_W / 2, walkY: 338,
      desc: SIDE_LIT[i] ? "There's a light on in there. Old furniture under white sheets."
                        : "It's too dark to see inside.",
      verbs: { 'Open': me => say(me, "It's locked from the inside.") },
    })),
    { name: 'Mansion', x: SIDE_CORNER, y: 0, w: SIDE_LEN, h: 322,
      desc: "The side of the house. It just keeps going." },
  ],
};

rooms.back = {
  label: 'Backyard', width: BACK_W, draw: drawBackYard, lights: backLights,
  ambient: [0.30, 0.33, 0.50], fog: 1,
  get plan() { return BACK_PLAN; }, drawsPeople: true, cacheKey: backCacheKey,             // people stand on the yard itself (c.p3), and walk round the pool
  floor: { top: 250, bottom: 392, vpY: OUT_VPY },
  spots: [
    { name: 'Side yard', x: 0, y: 100, w: 180, h: 300, walkX: 230,
      desc: "That way goes back around the side of the house.",
      verbs: { 'Go': me => startTurn(me, 'side') } },
    { name: 'Pool', get x() { return backGroundXY(POOL.x1, POOL.z0)[0]; }, get y() { return backGroundXY(0, POOL.z0)[1]; },
      get w() { return KB * (POOL.x1 - POOL.x0); }, get h() { return backGroundXY(0, POOL.z1)[1] - backGroundXY(0, POOL.z0)[1]; },
      get walkX() { return backGroundXY((POOL.x0 + POOL.x1) / 2, 0)[0]; }, walkY: 338,
      get desc() { return state.poolLit ? "A swimming pool, lit up from underneath. It's glowing." : "A swimming pool. It's pitch black now."; },
      verbs: { 'Turn off': me => togglePool(me, false), 'Turn on': me => togglePool(me, true),
               'Go': me => say(me, "It's way too cold for a swim. That kid must be part polar bear."), 'Pick up': me => say(me, "I can't pick up a pool."),
               'Open': me => say(me, "It's already open. It's a pool.") } },
    ...LOUNGERS.map(l => ({ name: 'Lounge chair', get x() { return backGroundXY(l.x, l.z)[0] - 55; }, get y() { return backGroundXY(l.x, l.z)[1] - 50; },
      w: 110, h: 54, get walkX() { return backGroundXY(l.x, l.z)[0]; }, walkY: 338,
      get desc() { return "A lounge chair. Comfy-looking."; },
      verbs: { 'Pick up': me => say(me, "Too big to carry around."), 'Push': me => say(me, "It scrapes on the stone. Nope."),
               'Pull': me => say(me, "It scrapes on the stone. Nope.") } })),
    { name: 'Back door', get x() { return backPicXY(BACK_DOOR.x, 0)[0]; }, get y() { return backPicXY(0, BACK_DOOR.y)[1]; },
      w: BACK_DOOR.w * KB / U2X, h: BACK_DOOR.h * KB / U2X,
      get walkX() { return backPicXY(BACK_DOOR.x + BACK_DOOR.w / 2, 0)[0]; }, walkY: 336,
      get desc() { return state.poolDoorOpen ? "French doors, wide open. That's the motel lobby in there." : "French doors into the motel. There's a keycard reader beside them."; },
      suggest: () => state.poolDoorOpen ? 'Go' : 'Open', walk3: { x: HOUSE_R3 - (BACK_DOOR.x + BACK_DOOR.w / 2) / U2X, z: HOUSE_BACK3 + 60 },
      verbs: poolDoorVerbs() },
    { name: 'Mansion', get x() { return backPicXY(0, 0)[0]; }, y: 0, w: MANSION_RIGHT * KB / U2X, h: 250,
      desc: "The back of the house. Even the back is fancy." },
  ],
};

// ---------- walking about in the backyard ----------
// The backyard is a 3D room, like the hall upstairs: each person's spot on the ground (c.p3) is what
// counts, and their x, y on the screen follow from it and the camera (so they stay put on the patio
// as the view pans). There's the pool in the middle of it to walk round: behind it, a strip of patio
// along the house, out to the French doors.
//
// Anything that just sets someone's x, y on the backyard screen (coming round the side of the house,
// a test) still works: if their x, y aren't what was last worked out from c.p3, that's where they are
// now, as seen with the view centred on them.
const BACK_YARD = { x0: 70, x1: 1760, z0: HOUSE_BACK3 + 45, z1: HOUSE_BACK3 + 535 };   // where you can stand (the fence, the side yard; the wall, the front)
const POOL_M = 32;                                                                     // keep this far from the water
const POOL_BLOCK = { x0: POOL.x0 - POOL_M, x1: POOL.x1 + POOL_M, z0: POOL.z0 - POOL_M, z1: POOL.z1 + POOL_M };
const backCamFor = x3 => clamp((BACK_X0 - x3) * KB - W / 2, 0, BACK_W - W);          // the view centred on someone
function placeBack(c, x, z) {                     // put someone on the yard at x, z
  c.p3 = { x, z }; c.p3back = true;
  const p = fromWorld3(c.p3, 'back', backCamFor(x));
  c.x = p.x; c.y = p.y; c.backSync = { x: c.x, y: c.y };
}
function syncBackPerson(c) {
  if (c.room !== 'back' || c.carriedBy) return;
  const placed = c.p3back && !c.backSync;                                              // (just put on the yard: placeBack, or set down off a stack)
  if (!placed && (!c.p3back || c.x !== c.backSync.x || c.y !== c.backSync.y)) {        // moved on the screen: take that as where they are
    const p = toWorld3(c, 'back', clamp(c.x - W / 2, 0, BACK_W - W));
    c.p3 = backClamp(p.x, p.z); c.p3back = true;
  }
  const p = fromWorld3(c.p3, 'back', activeChar().room === 'back' ? camX : backCamFor(c.p3.x));
  c.x = p.x; c.y = p.y; c.backSync = { x: c.x, y: c.y };
}
function syncBackPeople() { for (const c of characters) if (c.room === 'back') syncBackPerson(c); }
function backFromScreen(sx, sy) { return toWorld3({ x: sx + camX, y: Math.max(sy, OUT_VPY + 4) }, 'back', camX); }
// a spot you can stand on: in the yard, and out of the pool
function backClamp(x, z) {
  const Y = BACK_YARD, B = POOL_BLOCK;
  x = clamp(x, Y.x0, Y.x1); z = clamp(z, Y.z0, Y.z1);
  if (x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1) {
    const opts = [[x - B.x0, () => (x = B.x0)], [B.x1 - x, () => (x = B.x1)], [z - B.z0, () => (z = B.z0)], [B.z1 - z, () => (z = B.z1)]].sort((p, q) => p[0] - q[0]);
    opts[0][1]();
  }
  return { x, z };
}
// does a straight walk cut across the pool (with a little room to spare)?
function poolSegBlocked(ax, az, bx, bz) {
  const e = 3, x0 = POOL_BLOCK.x0 + e, x1 = POOL_BLOCK.x1 - e, z0 = POOL_BLOCK.z0 + e, z1 = POOL_BLOCK.z1 - e;
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return t1 - t0 > 1e-6;
}
// the shortest way round the pool: by its corners, if need be
function backRoute(ax, az, bx, bz) {
  if (!poolSegBlocked(ax, az, bx, bz)) return [[bx, bz]];
  const B = POOL_BLOCK, e = 2;
  const nodes = [[ax, az], [B.x0 - e, B.z0 - e], [B.x1 + e, B.z0 - e], [B.x1 + e, B.z1 + e], [B.x0 - e, B.z1 + e], [bx, bz]];
  const n = nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  dist[0] = 0;
  for (let it = 0; it < n; it++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || poolSegBlocked(nodes[u][0], nodes[u][1], nodes[v][0], nodes[v][1])) continue;
      const nd = dist[u] + Math.hypot(nodes[v][0] - nodes[u][0], nodes[v][1] - nodes[u][1]);
      if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
    }
  }
  if (prev[n - 1] < 0) return [[bx, bz]];
  const path = [];
  for (let v = n - 1; v > 0; v = prev[v]) path.unshift(nodes[v]);
  return path;
}
// near: a spot picked on the screen moves a little on the ground as the view pans, so this close counts as there
const BACK_PLAN = { fromScreen: backFromScreen, clamp: backClamp, route: backRoute, sync: syncBackPerson, flip: true, near: 14,
                    placed: c => { c.p3back = true; c.backSync = null; }, snap: syncBackPeople };

// ---- drawing them, each in their place among the loungers, the chair and the fence ----
let backStaticD = null;                          // how far away everything else in the picture is (for the cache key)
function backPeople() {                          // everyone standing in the yard: [who, 3D spot, how to draw them]
  const out = [];
  for (const c of characters) if (c.room === 'back' && !c.carriedBy && c.p3back) out.push([c, c.p3, () => drawBackPerson(c)]);
  const flat = n => () => { ctx.save(); ctx.translate(-camX, 0); n === NORMAN ? drawFollowNorman() : drawCharacter(n); ctx.restore(); };
  if ((state.normanFree || NORMAN.loose) && NORMAN.room === 'back') out.push([NORMAN, toWorld3(NORMAN, 'back', camX), flat(NORMAN)]);   // (Norman, following someone: escape.js)
  for (const n of NPCS) if (n.roaming && !n.behindDesk && n.room === 'back') out.push([n, toWorld3(n, 'back', camX), flat(n)]);
  return out;
}
function backPeopleItems(items, cam) {
  for (const [, p, draw] of backPeople()) {
    const v = camSpace(cam, p.x, 0, p.z);
    if (v[2] >= NEAR) items.push({ d: v[2] - 4, draw: () => live(draw) });   // (a touch nearer: in front of whatever they're standing right by)
  }
}
function drawBackPerson(c) {
  if (c.room !== 'back' || !c.p3back) return;
  const v = camSpace(backCam(camX), c.p3.x, 0, c.p3.z);
  if (v[2] < NEAR) return;
  const [sx, sy] = toScreen(v);
  solid(() => drawCharacter(c, { x: sx, y: sy, scale: F / v[2] }));
}
// The cached picture is good while everyone stays between the same things: when someone passes one,
// the order changes and the picture is redrawn.
function backCacheKey() {
  if (!backStaticD) return '';
  let key = '';
  for (const [c, p] of backPeople()) {
    const d = camSpace(backCam(camX), p.x, 0, p.z)[2] - 4;
    key += c.name + '@' + backStaticD.filter(s => s > d).length + ',';
  }
  return key;
}
