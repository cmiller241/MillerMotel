// The upstairs hall, all the way round the stairwell.

// ---------- Upstairs: a hall that runs all the way round the stairwell ----------
// Built in 3D (person units) like the yard. The camera always looks toward the back
// wall (+z) and follows the player in depth, so walking down either side of the
// stairwell toward you pulls the camera back and shows more of the hall.
// x = across, z = into the screen. The stairs come up through a railed opening
// in the middle of the floor and arrive at its back edge.
const HALL = { HX: 150, HZ0: 0, HZ1: 520,        // the stairwell opening
               XO: 410, ZF: -260, ZB: 780,      // the outer walls (there's no front wall: we see in through it)
               H: 360, M: 34 };                 // wall picture height; how close people get to walls and rails
const HALL_D = 700;                              // how far the camera stays behind the player
const HALL_PPU = 2;                              // wall picture px per unit
const HALL_DOORS = [
  { wall: 'back', at: -260, room12: true },                    // Room 12: the movie star's (room12.js)
  { wall: 'back', at: ELEV_HALL_AT, elevator: true },            // the elevator, right of the stairs (elevator.js)
  { wall: 'left', at: 650, room7: true },                      // Room 7: the Twilight fans (room7.js)
  { wall: 'left', at: R4_HALL_AT, room4: true },               // Room 4: Harold and Gloria's (room4.js)
  { wall: 'left', at: -130, room9: true, desc: "A door with a brass 9 on it. Somebody's playing electric guitar in there." },
  { wall: 'right', at: R3_HALL_AT, room3: true },              // Room 3: the painter's (room3.js)
  { wall: 'right', at: 260, lab: true },                       // Room 2: the scientist's lab (lab.js)
  { wall: 'right', at: R6_HALL_AT, room6: true },              // Room 6: Skye Malone's, the door ajar (room6.js)
];
const HALL_SCONCES = [{ wall: 'back', at: -130 }, { wall: 'back', at: 130 }, { wall: 'left', at: 455 }, { wall: 'left', at: 65 },
                      { wall: 'right', at: 455 }, { wall: 'right', at: 65 }];
let hallCamZ = HALL.HZ1 + 40 - HALL_D;

function hallCam() { return { x: 0, z: hallCamZ, yaw: 0 }; }
function hallWallLen(w) { return w === 'back' ? 2 * HALL.XO : HALL.ZB - HALL.ZF; }
// distance along a wall's picture (from its left end, facing it) <-> where that is in the hall
function hallU(w, at) { return w === 'back' ? at + HALL.XO : w === 'left' ? at - HALL.ZF : HALL.ZB - at; }
function hallAt3(w, at, h, off = 0) {          // off: out from the wall into the hall
  if (w === 'back') return [at, h, HALL.ZB - off];
  return w === 'left' ? [-HALL.XO + off, h, at] : [HALL.XO - off, h, at];
}
function hallAlong(w) { return w === 'back' ? [1, 0, 0] : [0, 0, 1]; }

// ---- the wall pictures ----
function paintHallDoor(u, d) {
  const G = HALL.H;
  if (d && d.room3 && paintRoom3Door(u, G)) return;
  if (d && d.room4 && paintRoom4Door(u, G)) return;
  if (d && d.room6 && paintRoom6Door(u, G)) return;
  if (d && d.lab && paintLabDoor(u, G)) return;
  if (d && d.room12 && paintRoom12Door(u, G)) return;
  if (d && d.room7 && paintRoom7Door(u, G)) return;
  if (d && d.elevator) { drawElevator(u - 58, G - 218, 116, 218, 'upstairs'); return; }
  if (d && d.room9 && state.room9DoorOpen) {                 // open: Room 9's warm light and wallpaper beyond
    ctx.fillStyle = '#2a180f';
    ctx.fillRect(u - 58, G - 228, 116, 228);
    glow(() => { ctx.fillStyle = '#e8a860'; ctx.fillRect(u - 49, G - 219, 98, 219); });
    ctx.fillStyle = '#7e6284';
    for (let x = u - 44; x < u + 44; x += 18) ctx.fillRect(x, G - 219, 7, 150);
    ctx.fillStyle = '#1f4f56';
    ctx.fillRect(u - 49, G - 30, 98, 30);
    ctx.fillStyle = '#4a2c1a';                         // the door, swung open
    ctx.fillRect(u - 49, G - 219, 16, 219);
    return;
  }
  ctx.fillStyle = '#2a180f';
  ctx.fillRect(u - 58, G - 228, 116, 228);
  ctx.fillStyle = '#4a2c1a';
  ctx.fillRect(u - 49, G - 219, 98, 219);
  ctx.strokeStyle = '#3a2214';
  ctx.lineWidth = 3;
  ctx.strokeRect(u - 38, G - 206, 76, 74);
  ctx.strokeRect(u - 38, G - 120, 76, 104);
  ctx.fillStyle = '#d9b44a';
  ctx.beginPath(); ctx.arc(u + 36, G - 112, 4.5, 0, Math.PI * 2); ctx.fill();
  if (d && d.room3) drawRoom3Plate(u, G);
  if (d && d.room4) drawRoom4Plate(u, G);
  if (d && d.room7) drawRoom7Plate(u, G);
  if (d && d.room9) {                                  // a brass number plate
    ctx.fillRect(u - 10, G - 200, 20, 24);
    ctx.fillStyle = '#3a2214'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('9', u, G - 187);
  }
}
function paintHallSconce(u) {
  const G = HALL.H;
  ctx.fillStyle = '#c9a646';
  ctx.fillRect(u - 2.5, G - 192, 5, 22);
  ctx.fillRect(u - 9, G - 172, 18, 4);
  ctx.fillStyle = '#eee';
  ctx.fillRect(u - 2.5, G - 189, 5, 13);
  glow(() => {
    ctx.fillStyle = '#ffd36a';
    ctx.beginPath(); ctx.ellipse(u, G - 195, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  });
}
function paintHallWindow(u) {
  const G = HALL.H, x = u - 55, y = G - 320, w = 110, h = 190;
  ctx.fillStyle = '#2a180f';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  glow(() => { ctx.fillStyle = '#26365e'; ctx.fillRect(x, y, w, h); });
  glow(() => {
    ctx.fillStyle = '#9c9a86';
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + 40, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e6ff';
    for (const [sx, sy] of [[0.2, 0.15], [0.35, 0.4], [0.8, 0.55], [0.15, 0.7], [0.55, 0.3]]) ctx.fillRect(x + w * sx, y + h * sy, 2, 2);
  });
  solid(() => {
    ctx.fillStyle = '#2a180f';
    ctx.fillRect(x + w / 2 - 3, y, 6, h);
    for (let k = 1; k < 4; k++) ctx.fillRect(x, y + k * h / 4 - 2, w, 5);
    ctx.fillStyle = '#5a1a24';                                       // curtains
    ctx.fillRect(x - 32, y - 18, 28, h + 32);
    ctx.fillRect(x + w + 4, y - 18, 28, h + 32);
    ctx.fillStyle = '#3a1018';
    ctx.fillRect(x - 38, y - 24, w + 76, 10);
  });
}
const hallPics = {};
function hallWallPic(w) {
  if (hallPics[w]) return hallPics[w];
  const len = hallWallLen(w), G = HALL.H;
  const c = makeLayer(Math.ceil(len * HALL_PPU), G * HALL_PPU), g = makeLayer(c.width, c.height);
  drawInto(c, g, () => {
    ctx.scale(HALL_PPU, HALL_PPU);
    solid(() => { ctx.fillStyle = '#2e3b36'; ctx.fillRect(0, 0, len, G); });
    ctx.fillStyle = '#34433d';                                      // wallpaper stripes
    for (let x = 8; x < len; x += 30) ctx.fillRect(x, 0, 5, G - 100);
    ctx.fillStyle = '#33200f';                                      // panelling, rail, skirting
    ctx.fillRect(0, G - 98, len, 98);
    ctx.fillStyle = '#24150b';
    ctx.fillRect(0, G - 102, len, 6);
    ctx.fillRect(0, G - 9, len, 9);
    ctx.strokeStyle = '#24150b';
    ctx.lineWidth = 2.5;
    for (let x = 6; x + 32 < len; x += 42) ctx.strokeRect(x, G - 88, 32, 70);
    if (w === 'back') paintHallWindow(hallU('back', 0));
    for (const d of HALL_DOORS) if (d.wall === w) paintHallDoor(hallU(w, d.at), d);
    for (const sc of HALL_SCONCES) if (sc.wall === w) paintHallSconce(hallU(w, sc.at));
  });
  return (hallPics[w] = { c, g, ppu: HALL_PPU, top: 900, above: '#26302c' });
}

// ---- drawing the hall ----
function hallFace(cam, pts, color) {
  const vs = clipNear(pts.map(p => camSpace(cam, ...p)));
  if (vs.length >= 3) poly(vs.map(toScreen), color);
}
function hallRailItems(items, cam) {
  const { HX, HZ0, HZ1 } = HALL, RH = 82, o = 6, gap = 72, col = '#2a180f';
  const run = (pts) => {
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i];
      lineItem(items, cam, [x, 0, z], [x, RH, z], col, { units: 3.5 }, 1);
      if (i) lineItem(items, cam, [pts[i - 1][0], RH, pts[i - 1][1]], [x, RH, z], col, { units: 7 }, 1);
    }
  };
  const line = (x0, z0, x1, z1) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 28)), a = [];
    for (let i = 0; i <= n; i++) a.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]);
    return a;
  };
  run(line(-gap, HZ1 + o, -HX - o, HZ1 + o));          // back edge, either side of the top of the stairs
  run(line(gap, HZ1 + o, HX + o, HZ1 + o));
  run(line(-HX - o, HZ1 + o, -HX - o, HZ0 - o));       // down both sides
  run(line(HX + o, HZ1 + o, HX + o, HZ0 - o));
  run(line(-HX - o, HZ0 - o, HX + o, HZ0 - o));        // across the front
  for (const [x, z] of [[-gap, HZ1 + o], [gap, HZ1 + o], [-HX - o, HZ1 + o], [HX + o, HZ1 + o], [-HX - o, HZ0 - o], [HX + o, HZ0 - o]]) {
    lineItem(items, cam, [x, 0, z], [x, RH + 16, z], col, { units: 13 }, 1);       // newel posts
  }
}
function drawHallStairwell(cam) {
  const { HX, HZ0, HZ1 } = HALL, N = 14, RISE = 330 / N, T = (HZ1 - HZ0) / N;
  const hole = clipNear([[-HX, 0, HZ0], [HX, 0, HZ0], [HX, 0, HZ1], [-HX, 0, HZ1]].map(p => camSpace(cam, ...p))).map(toScreen);
  if (hole.length < 3) return;
  poly(hole, '#120a0a');
  ctx.save();
  ctx.beginPath(); hole.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  hallFace(cam, [[-HX, 0, HZ0], [-HX, 0, HZ1], [-HX, -400, HZ1], [-HX, -400, HZ0]], '#1c110b');   // the stairwell's sides
  hallFace(cam, [[HX, 0, HZ0], [HX, 0, HZ1], [HX, -400, HZ1], [HX, -400, HZ0]], '#1c110b');
  // the stairs, climbing away from us up to the back edge: far (top) steps first
  for (let k = 1; k < N; k++) {
    const z1 = HZ1 - (k - 1) * T, z0 = z1 - T, h = -k * RISE;
    hallFace(cam, [[-HX, h + RISE, z1], [HX, h + RISE, z1], [HX, h, z1], [-HX, h, z1]], '#3e2618');   // riser
    hallFace(cam, [[-HX * 0.62, h + RISE, z1], [HX * 0.62, h + RISE, z1], [HX * 0.62, h, z1], [-HX * 0.62, h, z1]], '#5a1820');
    hallFace(cam, [[-HX, h, z0], [HX, h, z0], [HX, h, z1], [-HX, h, z1]], '#5a3826');                  // tread
    hallFace(cam, [[-HX * 0.62, h, z0], [HX * 0.62, h, z0], [HX * 0.62, h, z1], [-HX * 0.62, h, z1]], '#7a2430');
  }
  ctx.restore();
  ctx.strokeStyle = '#24150b';
  ctx.lineWidth = 3;
  ctx.beginPath(); hole.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
}
function drawHall() {
  const cam = hallCam(), { HX, HZ0, HZ1, XO, ZF, ZB } = HALL;
  syncHallPeople();
  sceneCtx.save(); glowCtx.save();
  sceneCtx.setTransform(1, 0, 0, 1, 0, 0);
  glowCtx.setTransform(1, 0, 0, 1, 0, 0);
  ctx = sceneCtx;
  // floorboards
  groundPoly(cam, [[-XO, ZF], [XO, ZF], [XO, ZB], [-XO, ZB]], '#5e3e28');
  solid(() => {
    ctx.strokeStyle = '#4a3020';
    ctx.lineWidth = 1.5;
    for (let x = -XO; x <= XO; x += 24) lineSeg(cam, [x, 0, ZF], [x, 0, ZB]);
    for (let z = ZF + 40, r = 0; z < ZB; z += 80, r++) {
      for (let x = -XO + (r % 3) * 24; x < XO; x += 72) lineSeg(cam, [x, 0, z], [x + 24, 0, z]);
    }
  });
  // a runner all the way round
  const rug = (x0, z0, x1, z1) => {
    groundPoly(cam, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], '#5a1420');
    groundPoly(cam, [[x0 + 10, z0 + 10], [x1 - 10, z0 + 10], [x1 - 10, z1 - 10], [x0 + 10, z1 - 10]], '#7a2430');
  };
  const a = HX + 70, b = XO - 70;
  rug(-b, HZ1 + 75, b, HZ1 + 185);
  rug(-b, ZF + 75, b, ZF + 185);
  rug(-b, ZF + 75, -a, HZ1 + 185);
  rug(a, ZF + 75, b, HZ1 + 185);
  drawHallStairwell(cam);

  // people are drawn live (they move), each in their place among the walls and railings
  for (const it of hallItems(cam)) {
    if (it.person) live(() => drawHallPerson(it.person));
    else it.draw();
  }
  sceneCtx.restore(); glowCtx.restore();
  ctx = sceneCtx;
}
// everything standing in the hall, far to near; people are marked with .person
function hallItems(cam) {
  const { XO, ZF, ZB } = HALL, items = [];
  planeItems(items, cam, hallWallPic('back'), [-XO, ZB], [XO, ZB], [0, -1], 48);
  planeItems(items, cam, hallWallPic('left'), [-XO, ZF], [-XO, ZB], [1, 0], 160);
  planeItems(items, cam, hallWallPic('right'), [XO, ZB], [XO, ZF], [-1, 0], 160);
  hallRailItems(items, cam);
  for (const c of [...characters, ...NPCS]) {                    // (NPCS: Harold, passing through: harold.js)
    if (c.room !== 'upstairs' || !c.p3 || c.carriedBy) continue;
    const v = camSpace(cam, c.p3.x, 0, c.p3.z);
    if (v[2] >= NEAR) items.push({ d: v[2], person: c });
  }
  if ((state.normanFree || NORMAN.loose) && NORMAN.room === 'upstairs' && NORMAN.p3) {   // Norman, following someone (escape.js)
    const v = camSpace(cam, NORMAN.p3.x, 0, NORMAN.p3.z);
    if (v[2] >= NEAR) items.push({ d: v[2], person: NORMAN });
  }
  return items.sort((p, q) => q.d - p.d);
}
function drawHallPerson(c) {
  if (c.room !== 'upstairs' || !c.p3) return;
  const v = camSpace(hallCam(), c.p3.x, 0, c.p3.z);
  if (v[2] < NEAR) return;
  const [sx, sy] = toScreen(v), k = F / v[2];
  if (c === NORMAN) {                              // (a dog: escape.js)
    const n = NORMAN, s = k * 1.15;
    solid(() => { ctx.save(); ctx.translate(sx, sy); ctx.scale(s * n.f, s);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(2, 0, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      drawPomSide(n.phase, n.moving); ctx.restore(); });
    return;
  }
  solid(() => drawCharacter(c, { x: sx, y: sy, scale: k }));
}
// The hall's cached picture is only good while each person stays between the same
// railings: when someone passes one, the order changes and the picture is redrawn.
function hallCacheKey() {
  let key = Math.round(hallCamZ) + ':', n = 0;
  for (const it of hallItems(hallCam())) {
    if (it.person) key += it.person.name + '@' + n + ',';
    else n++;
  }
  return key;
}
function hallLights(t) {
  const cam = hallCam(), L = [];
  const add = (p, r, i, c) => {
    const v = camSpace(cam, ...p);
    if (v[2] < NEAR) return;
    const [x, y] = toScreen(v);
    L.push({ x: x + camX, y, r: r * HALL_D / v[2], i, c });
  };
  HALL_SCONCES.forEach((sc, k) => add(hallAt3(sc.wall, sc.at, 190, 4), 230, 0.8 * flicker(3 + k * 5, t), CANDLE));
  if (state.elevatorOpen === 'upstairs') add(hallAt3('back', ELEV_HALL_AT, 110, 6), 240, 0.6, WARM);
  add([0, 230, HALL.ZB - 4], 330, 0.45, MOON);
  return L;
}

// ---- people in the hall: they live on its floor (c.p3), and their screen spot follows the camera ----
function syncHallPerson(c) {
  const v = camSpace(hallCam(), c.p3.x, 0, c.p3.z);
  if (v[2] < NEAR) { c.x = -9999; c.y = SCENE_H + 500; return; }
  const [x, y] = toScreen(v);
  c.x = x + camX; c.y = y;
}
function syncHallPeople() { for (const c of characters) if (c.room === 'upstairs' && c.p3) syncHallPerson(c); }
function hallWantZ() {
  const me = activeChar(), { ZF, ZB, M } = HALL;
  return me.p3 ? clamp(me.p3.z - HALL_D, ZF + M - HALL_D, ZB - M - HALL_D) : hallCamZ;
}
function updateHallCam(dt) {
  if (activeChar().room !== 'upstairs' || turning) return;
  const want = hallWantZ();
  hallCamZ += (want - hallCamZ) * Math.min(1, dt * 4);
  if (Math.abs(want - hallCamZ) < 0.3) hallCamZ = want;
}
// a click on the screen -> a spot on the hall floor
function hallFromScreen(sx, sy) {
  const cam = hallCam(), d = F * EYE / Math.max(4, sy - OUT_VPY);
  return { x: cam.x + (sx - W / 2) * d / F, z: cam.z + d };
}
// keep a spot on the floor: inside the walls, out of the stairwell
function hallClamp(x, z) {
  const { HX, HZ0, HZ1, XO, ZF, ZB, M } = HALL;
  x = clamp(x, -XO + M, XO - M);
  z = clamp(z, ZF + M, ZB - M);
  if (Math.abs(x) < HX + M && z > HZ0 - M && z < HZ1 + M) {
    const opts = [[HX + M - Math.abs(x), 'x'], [z - (HZ0 - M), 'f'], [HZ1 + M - z, 'b']].sort((p, q) => p[0] - q[0]);
    if (opts[0][1] === 'x') x = Math.sign(x || 1) * (HX + M);
    else if (opts[0][1] === 'f') z = HZ0 - M;
    else z = HZ1 + M;
  }
  return { x, z };
}
// does a straight walk cross the stairwell (with a little room to spare)?
function hallSegBlocked(ax, az, bx, bz) {
  const { HX, HZ0, HZ1, M } = HALL, e = M - 3;
  const x0 = -HX - e, x1 = HX + e, z0 = HZ0 - e, z1 = HZ1 + e;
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
// the shortest way round the stairwell: through its corners if need be
function hallRoute(ax, az, bx, bz) {
  if (!hallSegBlocked(ax, az, bx, bz)) return [[bx, bz]];
  const { HX, HZ0, HZ1, M } = HALL, e = M + 2;
  const nodes = [[ax, az], [-HX - e, HZ0 - e], [HX + e, HZ0 - e], [HX + e, HZ1 + e], [-HX - e, HZ1 + e], [bx, bz]];
  const n = nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  dist[0] = 0;
  for (let it = 0; it < n; it++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || hallSegBlocked(nodes[u][0], nodes[u][1], nodes[v][0], nodes[v][1])) continue;
      const nd = dist[u] + Math.hypot(nodes[v][0] - nodes[u][0], nodes[v][1] - nodes[u][1]);
      if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
    }
  }
  if (prev[n - 1] < 0) return [[bx, bz]];
  const path = [];
  for (let v = n - 1; v > 0; v = prev[v]) path.unshift(nodes[v]);
  return path;
}
// A 3D room's floor plan (room.plan): how a click on the screen becomes a spot on the floor, where
// you may stand, how to get there, and how to put someone back on the screen. The hall's, here; the
// backyard has its own (yard.js). flip: its camera looks the other way (so left and right, and
// toward and away, are swapped).
const HALL_PLAN = { fromScreen: hallFromScreen, clamp: hallClamp, route: hallRoute, sync: syncHallPerson,
                    snap() { hallCamZ = hallWantZ(); syncHallPeople(); } };
function walkTo3(c, x, z, onArrive) {
  if (c.climb || isHeld(c) || isDown(c)) return;
  if (!hopDown(c)) return;
  c.danceUntil = 0;
  const P = rooms[c.room].plan;
  P.sync(c);                                 // (in case they were just put somewhere on the screen)
  const t = P.clamp(x, z);
  if (Math.hypot(t.x - c.p3.x, t.z - c.p3.z) < (P.near || 2)) {   // already there (near enough)
    c.path3 = null; c.targetX = c.targetY = null; c.onArrive = null;
    if (onArrive) onArrive();
    return;
  }
  c.path3 = P.route(c.p3.x, c.p3.z, t.x, t.z);
  c.onArrive = onArrive || null;
  c.targetX = c.targetY = 0;                 // (just marks them as walking)
}
function updatePlan(c, dt) {
  if (c.targetX === null || !c.path3) return;
  let step = (70 + c.dims.thigh * 1.6) * WALK_SPEED * dt;
  c.walkPhase += step / (c.dims.thigh * 0.55);
  const s = rooms[c.room].plan.flip ? -1 : 1;
  while (step > 0 && c.path3.length) {
    const [tx, tz] = c.path3[0], dx = tx - c.p3.x, dz = tz - c.p3.z, dist = Math.hypot(dx, dz);
    if (Math.abs(dx) > 0.3 * dist && dist > 1) c.facing = s * dx > 0 ? 1 : -1;
    if (dist > 1) c.depthDir = Math.abs(dz) > Math.abs(dx) * 1.3 ? (s * dz > 0 ? 'away' : 'toward') : null;
    if (dist <= step) { c.p3 = { x: tx, z: tz }; c.path3.shift(); step -= dist; }
    else { c.p3 = { x: c.p3.x + dx / dist * step, z: c.p3.z + dz / dist * step }; step = 0; }
  }
  if (!c.path3.length) {
    c.targetX = c.targetY = null;
    c.walkPhase = 0;
    const cb = c.onArrive;
    c.onArrive = null;
    if (cb) cb();
  }
}
function hallPoly(pts) {
  const vs = clipNear(pts.map(p => camSpace(hallCam(), ...p)));
  return vs.length >= 3 ? vs.map(v => { const [x, y] = toScreen(v); return [x + camX, y]; }) : null;
}
function hallRectPoly(w, at, half, h0, h1) {
  const [ax, , az] = hallAlong(w), base = hallAt3(w, at, 0, 1);
  const P = (s, h) => [base[0] + ax * s, h, base[2] + az * s];
  return hallPoly([P(-half, h0), P(half, h0), P(half, h1), P(-half, h1)]);
}
const hallSpots = [
  { name: 'Stairs', get poly() { const { HX, HZ0, HZ1 } = HALL; return hallPoly([[-HX, 0, HZ0], [HX, 0, HZ0], [HX, 0, HZ1], [-HX, 0, HZ1]]); },
    walk3: { x: 0, z: HALL.HZ1 + HALL.M + 6 },
    desc: "The stairs back down to the foyer.",
    verbs: { 'Go': goDownstairs } },
  ...HALL_DOORS.filter(d => d.elevator).map(d => ({
    name: 'Elevator', get poly() { return hallRectPoly(d.wall, d.at, 92, 0, 270); },
    walk3: (() => { const p = hallAt3(d.wall, d.at, 0, 70); return { x: p[0], z: p[2] }; })(),
    get desc() { return elevatorDesc('upstairs'); }, suggest: () => state.elevatorOpen === 'upstairs' ? 'Go' : 'Push',
    verbs: elevatorVerbs('upstairs') })),
  ...HALL_DOORS.filter(d => !d.elevator).map(d => ({
    name: 'Door', door: d, get poly() { return hallRectPoly(d.wall, d.at, 58, 0, 228); },
    walk3: (() => { const p = hallAt3(d.wall, d.at, 0, 70); return { x: p[0], z: p[2] }; })(),
    get desc() { return d.room3 ? room3HallDesc() : d.room4 ? room4HallDesc() : d.room6 ? room6HallDesc() : d.room9 && state.room9DoorOpen ? "Room 9's door is open. Loud guitar is pouring out." : d.desc; },
    suggest: d.room9 ? () => (state.room9DoorOpen ? 'Go' : 'Open') : d.room3 ? () => (state.room3DoorOpen ? 'Go' : 'Open') : d.room4 ? () => (state.room4DoorOpen ? 'Go' : 'Open') : d.room6 ? () => 'Go' : undefined,
    verbs: d.room3 ? room3HallVerbs() : d.room4 ? room4HallVerbs() : d.room6 ? room6HallVerbs() : d.room9 ? {
      'Open': me => { if (state.room9DoorOpen) say(me, "It's already open."); else setRoom9Door(true); },
      'Close': me => { if (!state.room9DoorOpen) say(me, "It's already closed."); else setRoom9Door(false); },
      'Go': me => (state.room9DoorOpen ? hallToRoom9(me) : say(me, "The door is closed.")),
      'Read': me => say(me, "Room 9."),
    } : { 'Open': me => say(me, d.open), 'Unlock': me => say(me, "I don't have a key."),
             'Push': me => say(me, "It's locked."), 'Pull': me => say(me, "It's locked.") } })),
  { name: 'Window', get poly() { return hallRectPoly('back', 0, 65, 130, 330); },
    walk3: { x: 0, z: HALL.ZB - 70 },
    desc: "The moon's out. It's very quiet out there.",
    verbs: { 'Open': me => say(me, "It's painted shut."), 'Pick up': me => say(me, "It's a window.") } },
  ...HALL_SCONCES.map(sc => ({
    name: 'Sconce', get poly() { return hallRectPoly(sc.wall, sc.at, 12, 165, 205); },
    walk3: (() => { const p = hallAt3(sc.wall, sc.at, 0, 70); return { x: p[0], z: p[2] }; })(),
    desc: "A little candle holder on the wall.",
    verbs: { 'Turn off': me => say(me, "I'd rather not be in the dark here."),
             'Pick up': me => say(me, "It's attached to the wall.") } })),
];

rooms.upstairs = {
  label: 'Upstairs', width: W, draw: drawHall, lights: hallLights,
  plan: HALL_PLAN, drawsPeople: true, cacheKey: hallCacheKey,                  // a 3D room: people stand on its floor plan (c.p3)
  ambient: [0.33, 0.30, 0.34], fog: 0,
  floor: { top: 0, bottom: SCENE_H, vpY: OUT_VPY },
  spots: hallSpots,
};
