// The camera swinging round the corner of the house as you walk round it.

// ---------- the turn ----------
// It's driven by the walk: the player walks a straight line in 3D, and the
// camera swings around them in step with how far they've got.
let turning = null;

function smoother(u) { return u * u * u * (u * (u * 6 - 15) + 10); }
function lerp(a, b, t) { return a + (b - a) * t; }

function startTurn(me, toRoom) {
  if (turning) return;
  const fromRoom = me.room;
  const P0 = toWorld3(me, fromRoom, camX);
  let P1, endCamX;
  if (toRoom === 'side') {
    P1 = fromRoom === 'street'
      ? { x: PATH_X3, z: zAt(336) + 360 }                     // a little way down the stepping stones
      : { x: PATH_X3, z: HOUSE_BACK3 - 60 };                  // just back round the corner
    endCamX = clamp(P1.z * U2X - SIDE_OFFSET - W / 2, 0, SIDE_W - W);
  } else if (toRoom === 'back') {
    P1 = { x: 1300, z: BACK_CAM_Z - zAt(357) };               // out on the patio, beside the pool
    endCamX = clamp(KB * (BACK_X0 - P1.x) - W / 2, 0, BACK_W - W);
  } else {
    P1 = { x: (HOUSE_R3 + FENCE_X3) / 2, z: zAt(338) };       // back out on the front walkway
    endCamX = clamp(P1.x * U2X - W / 2, 0, WORLD_W - W);
  }
  const end = fromWorld3(P1, toRoom, endCamX);
  const people = [];
  for (const c of characters) {
    if (c === me) continue;
    if (c.room === fromRoom) people.push(Object.assign({ c }, toWorld3(c, fromRoom, camX)));
    else if (c.room === toRoom) people.push(Object.assign({ c }, toWorld3(c, toRoom, endCamX)));
  }
  const len = Math.hypot(P1.x - P0.x, P1.z - P0.z) || 1;
  me.targetX = me.targetY = null;
  me.onArrive = null;
  me.danceUntil = 0;
  turning = {
    me, fromRoom, toRoom, P0, P1, len, dir: { x: (P1.x - P0.x) / len, z: (P1.z - P0.z) / len }, u: 0,
    people, endX: end.x, endY: end.y, endCamX, startCamX: camX,
    C0: viewCamera(fromRoom, camX), C1: viewCamera(toRoom, endCamX),
    front: wallPicture(MANSION_RIGHT, drawMansion, '#5d5470'),
  };
  hoverChar = hoverSpot = null;
}

function updateTurn(dt) {
  const T = turning, me = T.me;
  const speed = (70 + me.dims.thigh * 1.6) * WALK_SPEED;   // same pace as walking anywhere else
  T.u = Math.min(1, T.u + speed * dt / T.len);
  me.walkPhase += speed * dt / (me.dims.thigh * 0.55);
  // face whichever way they're moving across the screen
  const cam = turnCamera(T), P = turnPos(T);
  const a = camSpace(cam, P.x, 0, P.z), b = camSpace(cam, P.x + T.dir.x * 20, 0, P.z + T.dir.z * 20);
  if (a[2] > NEAR && b[2] > NEAR) {
    const dx = toScreen(b)[0] - toScreen(a)[0];
    if (Math.abs(dx) > 2) me.facing = dx > 0 ? 1 : -1;
  }
  if (T.u >= 1) finishTurn();
}

function finishTurn() {
  const T = turning;
  turning = null;
  const me = T.me;
  me.room = T.toRoom;
  me.x = T.endX;
  me.y = T.endY;
  me.targetX = me.targetY = null;
  me.onArrive = null;
  me.walkPhase = 0;
  camX = T.endCamX;
  shownRoom = T.toRoom;                  // no fade: the turn already got us here
}

function turnPos(T) { return { x: lerp(T.P0.x, T.P1.x, T.u), z: lerp(T.P0.z, T.P1.z, T.u) }; }

// The camera orbits the walk: it starts exactly as the first view's camera
// and ends exactly as the second's.
function turnCamera(T) {
  const s = smoother(T.u), { P0, P1, C0, C1 } = T;
  const a0 = Math.atan2(C0.z - P0.z, C0.x - P0.x), a1 = Math.atan2(C1.z - P1.z, C1.x - P1.x);
  let da = a1 - a0;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const r0 = Math.hypot(C0.x - P0.x, C0.z - P0.z), r1 = Math.hypot(C1.x - P1.x, C1.z - P1.z);
  const a = a0 + da * s, r = lerp(r0, r1, s);
  return { x: lerp(P0.x, P1.x, s) + r * Math.cos(a), z: lerp(P0.z, P1.z, s) + r * Math.sin(a), yaw: lerp(C0.yaw, C1.yaw, s) };
}
// lamps, the car and the fence melt away early in the turn, before the camera swings past them
function turnStreetAlpha(cam) { return clamp(1 - cam.yaw / (Math.PI / 2) * 2, 0, 1); }
function turnFenceAlpha(cam) { return clamp(1 - cam.yaw / (Math.PI / 2) * 2.5, 0, 1); }
// how visible the street, the fence and the neighbours are part way through a turn.
// The side camera stands outside the fence (so it's hidden there); the backyard
// camera is inside it, so the fence and the yards next door come back.
function turnAlphas(T, cam) {
  if (T.fromRoom === 'back' || T.toRoom === 'back') {
    const k = clamp(((cam.yaw - Math.PI / 2) / (Math.PI / 2)) * 2 - 1, 0, 1);
    return { street: 0, fence: k, lot: k };
  }
  const st = turnStreetAlpha(cam);
  return { street: st, fence: turnFenceAlpha(cam), lot: st };
}
function turnSkyCamX(T) { return lerp(T.startCamX, T.endCamX, smoother(T.u)); }

// The street view is drawn by hand (not from the 3D layout), so right where
// the turn leaves or reaches it, blend with the real thing for a moment.
function streetBlend(T) {
  if (T.fromRoom === 'street') return clamp(1 - T.u / 0.1, 0, 1);
  if (T.toRoom === 'street') return clamp((T.u - 0.9) / 0.1, 0, 1);
  return 0;
}

function drawTurnScene(T) {
  const cam = turnCamera(T), P = turnPos(T);
  const A = turnAlphas(T, cam);
  renderYard(cam, {
    sky: skyFor(turnSkyCamX(T), cam.yaw), front: T.front,
    street: A.street, fence: A.fence, lot: A.lot,
    people: [...T.people, { c: T.me, x: P.x, z: P.z, walking: true }],
  });
  const a = streetBlend(T);
  if (a > 0) {
    const cx = T.fromRoom === 'street' ? T.startCamX : T.endCamX;
    if (!T.layer) T.layer = { c: makeLayer(W, SCENE_H), g: makeLayer(W, SCENE_H) };
    const me = T.me, saved = [me.room, me.x, me.y, camX], p2 = fromWorld3(P, 'street', cx);
    me.room = 'street'; me.x = p2.x; me.y = p2.y; camX = cx;
    drawInto(T.layer.c, T.layer.g, () => {
      glowCtx.clearRect(0, 0, W, SCENE_H);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, SCENE_H);
      ctx.translate(-Math.round(camX), 0);
      drawWorld();
      for (const p of characters.filter(p => p.room === 'street').sort((a, b) => a.y - b.y)) {
        solid(() => drawCharacter(p, { walking: p === me }));
      }
      drawGateFront();
    });
    [me.room, me.x, me.y, camX] = saved;
    sceneCtx.globalAlpha = glowCtx.globalAlpha = a;
    sceneCtx.drawImage(T.layer.c, 0, 0);
    glowCtx.drawImage(T.layer.g, 0, 0);
    sceneCtx.globalAlpha = glowCtx.globalAlpha = 1;
  }
}

function roomLightsOnScreen(roomId, cx, t) {
  const saved = camX;
  camX = cx;
  const L = rooms[roomId].lights(t).map(l => Object.assign({}, l, { x: l.x - cx }));
  camX = saved;
  return L;
}
function turnLights(T, time) {
  const cam = turnCamera(T);
  let L = yardLights(cam, time, skyFor(turnSkyCamX(T), cam.yaw).moon, turnAlphas(T, cam).street);
  const a = streetBlend(T);
  if (a > 0) {
    const weigh = (list, w) => list.map(l => Object.assign({}, l, { i: l.i * w }));
    L = [...weigh(roomLightsOnScreen('street', T.fromRoom === 'street' ? T.startCamX : T.endCamX, time), a), ...weigh(L, 1 - a)];
  }
  return L.filter(l => l.i > 0.01 && l.x + l.r > 0 && l.x - l.r < W)
    .sort((a, b) => b.i - a.i)
    .slice(0, MAX_LIGHTS);
}
