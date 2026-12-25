// The security room, through the green door at the side of the motel (the green key comes off the
// guard's belt, with the scientist's metal attractor: lab.js). A wall of monitors, and a control
// panel with a big REWIND button. Press it, and the tapes run back to the start of the night: Norman,
// on the motel's cameras, all the way round the motel (the basement, the lobby, Room 4, Room 6, Room 3,
// Room 9, the kitchen, the bar), and up to the penthouse, where he eats the men in black's hard drive,
// and they grab him and lock him up.
// The tape is a cutscene (cutscene.kind 'tape'), drawn over the whole screen (drawTape). Escape skips it.
// Built like Room 9 (the same box, MR). Its door is in the left wall.

const SEC_DOOR = { d0: 55, d1: 125, h: 190 };              // in the left wall: back out to the side yard
const SEC_DESK = { x0: 250, x1: 750, d0: 40, d1: 86, h: 72 };
const SEC_SCREENS = { x0: 290, w: 128, gap: 12, h0: 112, hh: 54 };   // a wall of six monitors, two rows of three, over the desk
const SEC_FEEDS = ['LOBBY', 'POOL', 'HALL 2', 'BAR', 'KITCHEN', 'PENTHOUSE'];
const SEC_REWIND = { x: 640, d: 64 };                       // the big REWIND button, on the desk
const SEC_CHAIR = { x: 480, d: 128 };

// ---------- the green door (yard.js has its spot) ----------
function setGreenDoor(open) { setState({ greenDoorOpen: open }); }
function unlockGreenDoor(me, item) {
  if (state.greenDoorOpen) { say(me, "It's already open."); return; }
  if (item && item !== 'greenkey') { say(me, "The " + ITEMS[item].name.toLowerCase() + " doesn't fit the lock."); return; }
  if (!hasItem(me, 'greenkey')) { say(me, "It's locked. It takes a key: a big one."); return; }
  setGreenDoor(true);
  playCoin();
  say(me, "*click* The green key fits the green door! Who'd have guessed.");
}
function greenDoorVerbs() {
  const locked = me => state.greenDoorOpen ? say(me, "It's already open.") : say(me, hasItem(me, 'greenkey') ? "It's locked. ...I've got a green key, though." : "It's locked. There's a big keyhole.");
  return {
    'Open': locked, 'Push': locked, 'Pull': locked,
    'Unlock': unlockGreenDoor, 'Give': unlockGreenDoor, 'Use': unlockGreenDoor,
    'Close': me => { if (!state.greenDoorOpen) say(me, "It's already closed."); else setGreenDoor(false); },
    'Read': me => say(me, "'SECURITY. STAFF ONLY.'"),
    'Go': me => {
      if (!state.greenDoorOpen) { say(me, "It's locked."); return; }
      enterRoom(me, 'security', 120, 356, 210, 362);
      syncRiders();
      if (!state.secSeen) { setState({ secSeen: true }); setTimeout(() => say(me, "Whoa. Screens everywhere. The cameras see the whole motel from in here!"), 800); }
    },
  };
}
rooms.side.spots.find(s => s.name === 'Green door').verbs = greenDoorVerbs();
function secToSide(me) {
  const x = SIDE_CORNER + SIDE_DOOR.x + SIDE_DOOR.w / 2;
  enterRoom(me, 'side', x, 338, x, 352);
  syncRiders();
}

// ---------- the room ----------
function secScreenRect(i) {
  const S = SEC_SCREENS, col = i % 3, row = Math.floor(i / 3), x0 = S.x0 + col * (S.w + S.gap), h1 = S.h0 + (2 - row) * (S.hh + S.gap) - S.gap;
  return mrRect(x0, x0 + S.w, h1 - S.hh, h1, 0);
}
function drawSecurity() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#3a3c44');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#5a5e6a');               // walls: cinder block, painted grey
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#5a5e6a');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#62667a');
  ctx.strokeStyle = 'rgba(30,30,40,0.25)'; ctx.lineWidth = 1;
  for (let h = 20; h < H; h += 20) { const [ax, ay] = hallPt(X0, h, 0), [bx] = hallPt(X1, h, 0); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, ay); ctx.stroke(); }
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#3a3e3a');       // a worn-out carpet
  mrTrim('#2a2c32', '#4a4c56');
  mrCorners();
  // the door, in the left wall: open on the night outside
  mrQuad([[X0, 0, SEC_DOOR.d0 - 5], [X0, 0, SEC_DOOR.d1 + 5], [X0, SEC_DOOR.h + 8, SEC_DOOR.d1 + 5], [X0, SEC_DOOR.h + 8, SEC_DOOR.d0 - 5]], '#2e8a46');
  mrQuad([[X0, 0, SEC_DOOR.d0], [X0, 0, SEC_DOOR.d1], [X0, SEC_DOOR.h, SEC_DOOR.d1], [X0, SEC_DOOR.h, SEC_DOOR.d0]], '#141c34');
  mrQuad([[X0, 0, SEC_DOOR.d0], [X0, 0, SEC_DOOR.d1], [X0, 30, SEC_DOOR.d1], [X0, 30, SEC_DOOR.d0]], '#1a2a1e');
  mrQuad([[X0, 0, SEC_DOOR.d0], [X0 + 60, 0, SEC_DOOR.d0], [X0 + 60, SEC_DOOR.h, SEC_DOOR.d0], [X0, SEC_DOOR.h, SEC_DOOR.d0]], '#2e8a46');
  // the wall of monitors
  { const S = SEC_SCREENS, r0 = mrRect(S.x0 - 10, S.x0 + 3 * S.w + 2 * S.gap + 10, S.h0 - 10, S.h0 + 2 * S.hh + S.gap + 10, 0);
    ctx.fillStyle = '#1a1a20'; ctx.fillRect(r0[0], r0[1], r0[2], r0[3]); }
  SEC_FEEDS.forEach((name, i) => {
    const [x, y, w, h] = secScreenRect(i);
    ctx.fillStyle = '#2a2a32'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    live(() => glow(() => drawFeed(name, x, y, w, h, i)));
  });
  // a poster on the right wall: EMPLOYEE OF THE MONTH (it's the guard. Every month)
  { const p = [hallPt(X1, 200, 60), hallPt(X1, 200, 110), hallPt(X1, 120, 110), hallPt(X1, 120, 60)];
    poly(p, '#f2efe6');
    const [cx, cy] = hallPt(X1, 150, 85);
    ctx.fillStyle = '#8d5a3c'; ctx.beginPath(); ctx.ellipse(cx, cy, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141010'; ctx.fillRect(cx - 9, cy - 13, 18, 6);
    ctx.fillStyle = '#c82a2a'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const [tx, ty] = hallPt(X1, 190, 85); ctx.fillText('EMPLOYEE OF', tx, ty); ctx.fillText('THE MONTH', tx, ty + 7); }
  // the desk: the control panel
  { const T = SEC_DESK;
    mrBox(T.x0, T.x1, T.d0, T.d1, T.h, '#3a3c46', '#2a2c34', '#22242a');
    for (let i = 0; i < 12; i++) {                                     // rows of little buttons and switches
      const [bx, by] = hallPt(T.x0 + 30 + i * 18, T.h, T.d0 + 14 + (i % 2) * 12), k = 1 / hallZ(T.d0 + 20);
      const cols = ['#e83a3a', '#3ae86a', '#f0c030', '#3a8ae8'];
      live(() => glow(() => { ctx.fillStyle = Math.floor(tNow * 2 + i * 1.7) % 3 ? cols[i % 4] : '#202024'; ctx.fillRect(bx - 3 * k, by - 2 * k, 6 * k, 3 * k); }));
    }
    { const [vx, vy] = hallPt(500, T.h, 56), k = 1 / hallZ(56);           // the tape machine
      ctx.fillStyle = '#16161a'; ctx.fillRect(vx - 42 * k, vy - 16 * k, 84 * k, 16 * k);
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(vx - 34 * k, vy - 11 * k, 40 * k, 4 * k);
      glow(() => { ctx.fillStyle = '#40f070'; ctx.font = 'bold ' + Math.round(7 * k) + 'px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('12:00', vx + 24 * k, vy - 8 * k); }); }
    { const [jx, jy] = hallPt(560, T.h, 66), k = 1 / hallZ(66);           // a joystick for the cameras
      ctx.fillStyle = '#16161a'; ctx.fillRect(jx - 8 * k, jy - 4 * k, 16 * k, 4 * k);
      ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(jx, jy - 4 * k); ctx.lineTo(jx + 3 * k, jy - 20 * k); ctx.stroke();
      circle(jx + 3 * k, jy - 22 * k, 3.5 * k, '#c82a2a'); }
    { const [rx, ry] = hallPt(SEC_REWIND.x, T.h, SEC_REWIND.d), k = 1 / hallZ(SEC_REWIND.d);   // the REWIND button
      ctx.fillStyle = '#16161a'; ctx.beginPath(); ctx.ellipse(rx, ry - 2 * k, 17 * k, 7 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d82a2a'; ctx.beginPath(); ctx.ellipse(rx, ry - 6 * k, 14 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#f2efe6';
      for (const dx of [-7, 0]) { ctx.beginPath(); ctx.moveTo(rx + (dx - 1) * k, ry - 6 * k); ctx.lineTo(rx + (dx + 7) * k, ry - 9 * k); ctx.lineTo(rx + (dx + 7) * k, ry - 3 * k); ctx.closePath(); ctx.fill(); }
      const [lx, ly] = hallPt(SEC_REWIND.x, T.h - 10, T.d1);
      ctx.fillStyle = '#f2efe6'; ctx.font = 'bold ' + Math.round(8 * k) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('REWIND', lx, ly); }
    { const [mx, my] = hallPt(712, T.h, 60), k = 1 / hallZ(60);           // a coffee mug, and a box of donuts with one left
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(mx - 5 * k, my - 12 * k, 10 * k, 12 * k); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.strokeRect(mx - 5 * k, my - 12 * k, 10 * k, 12 * k);
      ctx.fillStyle = '#e8a0b8'; const [dx, dy] = hallPt(300, T.h, 60); ctx.fillRect(dx - 20 * k, dy - 4 * k, 40 * k, 4 * k);
      ctx.fillStyle = '#d8a060'; ctx.beginPath(); ctx.ellipse(dx + 8 * k, dy - 5 * k, 6 * k, 2.5 * k, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // the chair, swivelled round to face the screens
  { const C = SEC_CHAIR;
    mrBox(C.x - 4, C.x + 4, C.d - 4, C.d + 4, 40, '#1a1a1e', '#1a1a1e', '#141416');
    mrBox(C.x - 30, C.x + 30, C.d - 26, C.d + 26, 50, '#2a2a34', '#22222a', '#1a1a22', 40);
    mrBox(C.x - 30, C.x + 30, C.d - 30, C.d - 22, 110, '#2a2a34', '#2a2a34', '#1a1a22', 50); }
}
// a security camera picture, in a little screen: grey-green, with a moving roll bar and a label
function drawFeed(name, x, y, w, h, i) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#1e3a30'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2e5446'; ctx.fillRect(x, y + h * 0.62, w, h * 0.38);                    // floor
  ctx.fillStyle = '#4a7a64';
  if (name === 'LOBBY') { ctx.fillRect(x + w * 0.2, y + h * 0.5, w * 0.35, h * 0.2); ctx.fillRect(x + w * 0.7, y + h * 0.15, w * 0.12, h * 0.55); }
  if (name === 'POOL') { ctx.fillStyle = '#5a9a8a'; ctx.fillRect(x + w * 0.15, y + h * 0.66, w * 0.7, h * 0.2); }
  if (name === 'HALL 2') { for (let k = 0; k < 4; k++) ctx.fillRect(x + w * (0.1 + k * 0.23), y + h * 0.22, w * 0.12, h * 0.42); }
  if (name === 'BAR') { ctx.fillRect(x + w * 0.1, y + h * 0.5, w * 0.8, h * 0.16); for (let k = 0; k < 6; k++) ctx.fillRect(x + w * (0.15 + k * 0.12), y + h * 0.14, w * 0.05, h * 0.2); }
  if (name === 'KITCHEN') { ctx.fillRect(x + w * 0.1, y + h * 0.4, w * 0.3, h * 0.25); ctx.fillRect(x + w * 0.6, y + h * 0.45, w * 0.3, h * 0.2); }
  if (name === 'PENTHOUSE') { ctx.fillRect(x + w * 0.25, y + h * 0.12, w * 0.5, h * 0.4); ctx.fillStyle = '#6a9a84'; ctx.fillRect(x + w * 0.4, y + h * 0.58, w * 0.2, h * 0.08); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let yy = y; yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1);   // scan lines
  const roll = y + ((tNow * 14 + i * 13) % (h + 10)) - 5;
  ctx.fillStyle = 'rgba(200,255,220,0.12)'; ctx.fillRect(x, roll, w, 5);
  ctx.fillStyle = '#c8ffd8'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText('CAM ' + (i + 1) + ' ' + name, x + 3, y + 3);
  if (Math.floor(tNow * 1.5) % 2) { ctx.fillStyle = '#ff4040'; ctx.beginPath(); ctx.arc(x + w - 7, y + 7, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function securityLights(t) {
  const [sx, sy] = hallPt(500, 140, 30), [dx, dy] = hallPt(MR.X0, 100, 90);
  return [{ x: sx, y: sy, r: 560, i: 0.85 + 0.05 * Math.sin(t * 13), c: [0.55, 0.8, 1.0] },
          { x: dx + 20, y: dy, r: 200, i: 0.3, c: MOON }];
}

rooms.security = {
  label: 'Security room', width: W, draw: drawSecurity, lights: securityLights,
  ambient: [0.26, 0.30, 0.38], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    { name: 'Rewind button', get x() { return hallPt(SEC_REWIND.x, 0, SEC_REWIND.d)[0] - 20; }, get y() { return hallPt(0, SEC_DESK.h + 14, SEC_REWIND.d)[1]; }, w: 40,
      get h() { return hallPt(0, SEC_DESK.h - 12, SEC_DESK.d1)[1] - hallPt(0, SEC_DESK.h + 14, SEC_REWIND.d)[1]; },
      walkX: SEC_REWIND.x, walkY: 356, suggest: 'Push',
      desc: "A big red button on the control panel: REWIND. It's practically begging to be pushed.",
      verbs: { 'Push': me => startTape(me), 'Use': me => startTape(me), 'Turn on': me => startTape(me),
               'Read': me => say(me, "'REWIND'. Under it, on a sticky note: 'TAPES RUN ALL NIGHT. DON'T TAPE OVER THE GAME.'"),
               'Pull': me => say(me, "It's a push kind of button.") } },
    { name: 'Monitors', get x() { return secScreenRect(3)[0] - 10; }, get y() { return secScreenRect(0)[1] - 10; },
      get w() { const a = secScreenRect(3), b = secScreenRect(5); return b[0] + b[2] - a[0] + 20; }, get h() { const a = secScreenRect(0), b = secScreenRect(3); return b[1] + b[3] - a[1] + 20; },
      walkX: 480, walkY: 352,
      desc: "Six screens: the lobby, the pool, the hall upstairs, the bar, the kitchen... and the penthouse. Everything's live. Nothing's moving.",
      verbs: { 'Turn off': me => say(me, "Then nobody's watching the motel. ...Nobody was watching it anyway."),
               'Use': me => say(me, "The controls are on the desk. That big red REWIND button looks important."),
               'Read': me => say(me, "'CAM 1 LOBBY'... 'CAM 6 PENTHOUSE'. And every one says 'REC'.") } },
    { name: 'Control panel', get poly() { const T = SEC_DESK; return [hallPt(T.x0, T.h, T.d0), hallPt(T.x1, T.h, T.d0), hallPt(T.x1, 0, T.d1), hallPt(T.x0, 0, T.d1)]; },
      walkX: 420, walkY: 356,
      desc: "The control panel: rows of blinking buttons, a joystick, a tape machine flashing 12:00, a cold cup of coffee, and one last donut. And a big red REWIND button.",
      verbs: { 'Push': me => say(me, "*click* *click*... *click*. Nothing. Except that big REWIND button. I haven't tried that one."),
               'Use': me => say(me, "So many buttons. The big red REWIND one looks the most fun."),
               'Pick up': me => say(me, "The donut? It's the guard's. I've seen his arms. I'm not touching his donut.") } },
    { name: 'Chair', get poly() { const C = SEC_CHAIR; return [hallPt(C.x - 30, 110, C.d - 30), hallPt(C.x + 30, 110, C.d - 30), hallPt(C.x + 30, 0, C.d + 26), hallPt(C.x - 30, 0, C.d + 26)]; },
      walkX: SEC_CHAIR.x + 50, walkY: 366,
      desc: "A swivel chair with a guard-shaped dent in it.",
      verbs: { 'Use': me => say(me, "*wheee*... I spun all the way round. Twice."), 'Push': me => say(me, "*rrrrrr*... It rolled into the desk."),
               'Pick up': me => say(me, "It's too heavy. And it's still warm. Somehow.") } },
    { name: 'Poster', get poly() { return [hallPt(MR.X1, 200, 60), hallPt(MR.X1, 200, 110), hallPt(MR.X1, 120, 110), hallPt(MR.X1, 120, 60)]; },
      walkX: 760, walkY: 360,
      desc: "'EMPLOYEE OF THE MONTH'. It's the guard. It's been the guard every month since 1987.",
      verbs: { 'Read': me => say(me, "'EMPLOYEE OF THE MONTH'. Under the photo, in pen: 'AGAIN.'"), 'Pick up': me => say(me, "I'd better not. He'd notice.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X0, 0, SEC_DOOR.d0), hallPt(MR.X0, 0, SEC_DOOR.d1), hallPt(MR.X0, SEC_DOOR.h, SEC_DOOR.d1), hallPt(MR.X0, SEC_DOOR.h, SEC_DOOR.d0)]; },
      walkX: 110, walkY: 352, suggest: 'Go',
      desc: "The green door, back out to the side yard.",
      verbs: { 'Go': secToSide, 'Close': me => say(me, "I'll leave it open. I don't want to get locked in with the donut.") } },
  ],
};

// =====================================================================
//  The tape: what the cameras saw
// =====================================================================
// Each clip: which camera, the time on the tape (minutes after 8 PM), how long it runs, its picture
// (draw(t), t = seconds into it), and who says what when ([t, who, words]).
// Pictures are 960 x 400, with the floor from y 250 down. People stand with their feet around y 350.
const TAPE_REWIND = 3;
const TAPE_END = 2.4;
function tapeCanvas() {
  if (!tapeCanvas.c) { tapeCanvas.c = document.createElement('canvas'); tapeCanvas.c.width = W; tapeCanvas.c.height = SCENE_H; }
  return tapeCanvas.c;
}
// a person on the tape: (x, y) their feet. o: f (facing), s (scale), walk (a walk phase: walking)
function tapePerson(n, x, y, o = {}) {
  const keep = { facing: n.facing, walkPhase: n.walkPhase, speech: n.speech, pose: n.pose, depthDir: n.depthDir, targetX: n.targetX };
  if (o.f) n.facing = o.f;
  n.speech = null; n.depthDir = null;
  if (o.pose !== undefined) n.pose = o.pose;
  if (o.walk != null) n.walkPhase = o.walk;
  try { drawCharacter(n, { x, y, scale: o.s || 1, still: o.walk == null, walking: o.walk != null, fresh: true, ko: true }); }
  finally { Object.assign(n, keep); }
}
// Norman on the tape: (x, y) his feet; f: which way he faces; ph: his stride
function tapeDog(x, y, f, ph, run, k = 1.2, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k * f, k);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(2, 0, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(tilt);
  drawPomSide(ph, run);
  ctx.restore();
}
// a plain room: wall, floor (with a few lines running back), skirting board
function tapeRoom(wall, floor, trim) {
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 250);
  ctx.fillStyle = floor; ctx.fillRect(0, 250, W, 150);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.5;
  for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(480 + k * 60, 250); ctx.lineTo(480 + k * 160, 400); ctx.stroke(); }
  for (const y of [280, 320, 370]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = trim || 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 240, W, 10);
}
const tLerp = (a, b, u) => a + (b - a) * clamp(u, 0, 1);
const tSpan = (t, t0, t1) => clamp((t - t0) / (t1 - t0), 0, 1);
// The tape shows the real rooms: each clip draws its room as the game does (the camera at cam), with
// the people in it put back the way they were at the start of the night (on their spots, awake),
// then Norman and anyone moving on top, at the room's own floor positions (P(x, d, h): a point in
// the room, and the size someone standing there is drawn). show: who the room draws on their spot,
// and how (facing, pose).
const TAPE_VIEW = { on: false, normanIn: false };          // (drawCage: is Norman in his crate yet, on the tape)
function tapeIn(roomId, cam, show, fn, st = {}) {         // st: how things were on the tape (doors open): put back after
  const keep = { camX, drawNPC, drawRocker, isKO }, stWas = {};
  for (const k of Object.keys(st)) stWas[k] = state[k];
  Object.assign(state, st);
  const was = new Map([...show.keys()].map(n => [n, { room: n.room, roaming: n.roaming, behindDesk: n.behindDesk }]));
  for (const n of show.keys()) Object.assign(n, { room: roomId, roaming: false });
  camX = cam; isKO = () => false; drawRocker = () => {}; TAPE_VIEW.on = true;
  drawNPC = n => { if (!show.has(n)) return; placeNPC(n); tapePerson(n, n.x, n.y, Object.assign({ s: scaleAt(roomId, n.y) }, show.get(n))); };
  ctx.save(); ctx.translate(-cam, 0);
  try {
    rooms[roomId].draw();
    const P = (x, d, h = 0) => { const [px, py] = hallPt(x, h, d); return { x: px, y: py, k: scaleAt(roomId, hallPt(x, 0, d)[1]) }; };
    fn(P, keep);
  } finally {
    ctx.restore();
    camX = keep.camX; drawNPC = keep.drawNPC; drawRocker = keep.drawRocker; isKO = keep.isKO; TAPE_VIEW.on = false; TAPE_VIEW.normanIn = false;
    for (const [n, v] of was) Object.assign(n, v);
    Object.assign(state, stWas);
  }
}
// a path through a room: [[t, x, d], ...] (and h, up the stairs): where he is at time t, which way he's facing, and whether he's moving
function tapePath(pts, t) {
  if (t <= pts[0][0]) return { x: pts[0][1], d: pts[0][2], h: pts[0][3] || 0, f: Math.sign(pts[1][1] - pts[0][1]) || 1, run: false };
  for (let i = 1; i < pts.length; i++) {
    const [t0, x0, d0, h0 = 0] = pts[i - 1], [t1, x1, d1, h1 = 0] = pts[i];
    if (t <= t1) { const u = tSpan(t, t0, t1); return { x: tLerp(x0, x1, u), d: tLerp(d0, d1, u), h: tLerp(h0, h1, u), f: Math.sign(x1 - x0) || (pts[i + 1] ? Math.sign(pts[i + 1][1] - x1) : 1) || 1, run: x1 !== x0 || d1 !== d0 }; }
  }
  const l = pts[pts.length - 1];
  return { x: l[1], d: l[2], h: l[3] || 0, f: Math.sign(l[1] - pts[pts.length - 2][1]) || 1, run: false };
}
const tapeDogOn = (P, path, t, ph, tilt = 0, lift = 0) => { const q = tapePath(path, t), p = P(q.x, q.d, q.h); tapeDogAt(p, q.f, q.run ? ph : 0, q.run, tilt, lift); return q; };
const DOOR_IN = d => (d.d0 + d.d1) / 2;                     // the middle of a door in a side wall
const tapeDogAt = (p, f, ph, run, tilt = 0, lift = 0) => tapeDog(p.x, p.y - lift * p.k, f, ph, run, p.k * 1.1, tilt);
const TAPE_CLIPS = [
  { cam: 'CAM 7  BASEMENT', min: 2, dur: 5.5,
    lines: [[1.3, NORMAN, "Woof!"], [3.0, NORMAN, "*sniff sniff*... *sniff*"]],
    draw(t) {
      tapeIn('basement', 0, new Map(), P => {
        const zc = (BSMT_WIN.z0 + BSMT_WIN.z1) / 2, dw = (1 - zc) / FOYER_UNIT_Z;        // the window, high in the left wall
        const [wx, wy] = sideWallPt(zc, BSMT_WIN.h0 + 6, -1), land = P(FOYER_BL + 50, dw + 30);
        if (t < 0.9) {                                                     // squeezing in through the window, and dropping
          const u = tSpan(t, 0.35, 0.9);
          tapeDog(tLerp(wx + 10, land.x, u), tLerp(wy, land.y, u * u), 1, 0, false, land.k * 1.1, u * 2);
        } else if (t < 2.2) tapeDogAt(land, 1, 0, false, Math.sin(t * 30) * 0.08 * (t < 1.6));   // a good shake
        else { const u = tSpan(t, 2.2, 5.3), q = P(tLerp(FOYER_BL + 50, 1300, u), tLerp(dw + 30, 160, u)); tapeDogAt(q, 1, t * 14, true); }   // and off, nose down
      });
    } },
  { cam: 'CAM 1  LOBBY', min: 9, dur: 6.5,
    lines: [[1.0, CLERK, "Is that... a DOG? In MY lobby?!"], [2.7, CLERK, "Security! SECURITY!"], [3.8, GUARD, "Hey! HEY! Get back here!"]],
    draw(t) {
      const lift = ELEV.x + ELEV.w / 2;
      tapeIn('foyer', 360, new Map([[CLERK, { f: 1 }]]), P => {           // (up from the basement in the elevator, out across the lobby, and up the stairs)
        const chase = tSpan(t, 3.6, 5.2), g = P(tLerp(GUARD.at.x, STAIR.cx - 60, chase), tLerp(GUARD.at.d, 100, chase));
        tapePerson(GUARD, g.x, g.y, { f: 1, s: g.k, walk: t < 3.6 || t > 5.2 ? null : t * 16 });
        if (t < 4.9) tapeDogOn(P, [[0.3, lift, 6], [1.0, lift, 40], [2.6, STAIR.cx, 96], [3.2, STAIR.cx, 92], [4.9, STAIR.cx, 10, 230]], t, t * 16);
      }, { elevatorOpen: t < 1.6 ? 'foyer' : null, elevatorAt: 'foyer' });
    } },
  { cam: 'CAM 8  ROOM 4', min: 15, dur: 6.5,
    lines: [[2.2, HAROLD, "Well, bless you, little fella. Are you lost?"], [4.3, HAROLD, "...Go in peace, little lamb. Er. Little dog."]],
    draw(t) {
      tapeIn('room4', 0, new Map([[HAROLD, { f: 1 }]]), P => {                 // (in through the door in the right wall, and back out)
        tapeDogOn(P, [[0.2, MR.X1 - 4, DOOR_IN(R4_DOOR)], [2.0, 590, 150], [4.9, 590, 150], [6.4, MR.X1 - 4, DOOR_IN(R4_DOOR)]], t, t * 15);
      }, { room4DoorOpen: true });
    } },
  { cam: 'CAM 9  ROOM 6', min: 21, dur: 9, hold: [6, 3],                   // (then whoever's watching pauses it: a camera in a ROOM?)
    lines: [[1.2, NORMAN, "Woof! Woof!"], [2.6, SKYE, "Ha! You want in on this? Sorry, pup. No paws on the ball."], [4.8, SKYE, "...Okay. ONE bump."],
            [6.15, 'watcher', "Wait... are there cameras in the rooms?"]],
    draw(t) {
      tapeIn('room6', 0, new Map([[SKYE, { f: -1, pose: 'set' }]]), P => {
        const sk = P(SKYE.at.x, SKYE.at.d), dog = P(400, 150);
        const u = (t * 0.85) % 1, top = sk.y - (SKYE.dims.height + 30) * sk.k;
        if (t < 5.2) drawVolleyball(sk.x - 6 * sk.k, top - Math.sin(u * Math.PI) * 70 * sk.k, 14 * sk.k, t * 6);
        else { const v = tSpan(t, 5.2, 6); drawVolleyball(tLerp(sk.x, dog.x, v), tLerp(top, dog.y - 60 * dog.k, v) - Math.sin(v * Math.PI) * 80 * sk.k, 14 * sk.k, t * 8); }
        if (t < 1.0) tapeDogOn(P, [[0, MR.X0 + 4, DOOR_IN(R6_DOOR)], [1.0, 400, 150]], t, t * 16);   // (in through the door)
        else tapeDogAt(dog, 1, 0, false, 0, Math.abs(Math.sin(t * 5)) * 18 * (t > 1 && t < 5));
      }, { room6DoorOpen: true });
    } },
  { cam: 'CAM 10  ROOM 3', min: 26, dur: 6.5,
    lines: [[2.0, PAINTER, "My PAINT! You... you..."], [3.8, PAINTER, "...You've made the floor a MASTERPIECE. Come back! I'll call it 'Dog'!"]],
    draw(t) {
      tapeIn('room3', 0, new Map([[PAINTER, { f: 1 }]]), P => {
        const can = P(300, 150);
        ctx.fillStyle = '#8a8a7a'; ctx.save(); ctx.translate(can.x - 24 * can.k, can.y - 4 * can.k); ctx.rotate(1.4); ctx.fillRect(-12 * can.k, -15 * can.k, 24 * can.k, 30 * can.k); ctx.restore();   // a tipped-over can...
        ctx.fillStyle = '#40c050'; ctx.beginPath(); ctx.ellipse(can.x, can.y, 36 * can.k, 9 * can.k, 0, 0, Math.PI * 2); ctx.fill();                                      // ...of green
        const path = [[0.3, MR.X0 + 4, DOOR_IN(R3_DOOR)], [1.3, 300, 150], [3.0, 640, 165], [4.0, 700, 120], [5.0, 420, 110], [6.0, MR.X0 + 4, DOOR_IN(R3_DOOR)]];   // in the door, through the paint, round the room, and out
        for (let u = 1.45; u < t - 0.12; u += 0.16) { const q = tapePath(path, u), pp = P(q.x, q.d + ((u * 6.25) % 2 < 1 ? 3 : -3)); ctx.beginPath(); ctx.ellipse(pp.x, pp.y, 5 * pp.k, 3 * pp.k, 0, 0, Math.PI * 2); ctx.fill(); }   // green paw prints
        tapeDogOn(P, path, t, t * 16);
      }, { room3DoorOpen: true });
    } },
  { cam: 'CAM 11  ROOM 9', min: 33, dur: 6,
    lines: [[0.6, ROCKER, "*WEEDLY-WEEDLY-WEEEEEEE*"], [2.2, NORMAN, "AROOOOOOOOO!"], [4.0, ROCKER, "WHOA! Harmony! Little dude, you're IN the band!"]],
    draw(t) {
      tapeIn('motel', 0, new Map(), (P, keep) => {
        const was = { room: ROCKER.room, at: ROCKER.at, speech: ROCKER.speech };
        ROCKER.room = 'motel'; ROCKER.speech = null;
        ROCKER.at = Object.assign({}, was.at, { h: Math.abs(Math.sin(t * Math.PI * 2.2)) * 10 });   // jumping about (rocking out)
        try { keep.drawRocker(); } finally { Object.assign(ROCKER, was); }
        const q = tapeDogOn(P, [[0, MR.X1 - 4, DOOR_IN(MR_DOOR)], [1.3, 280, 165]], t, t * 16, t > 2.1 && t < 3.8 ? -0.45 : 0);   // in at the door; then head back: howling
      }, { room9DoorOpen: true });
    } },
  { cam: 'CAM 5  KITCHEN', min: 40, dur: 6,
    lines: [[3.0, CHEF, "My SAUSAGES! Come back here, you fluffy little THIEF!"]],
    draw(t) {
      tapeIn('kitchen', 0, new Map([[CHEF, { f: t < 2.9 ? -1 : 1 }]]), P => {
        const grab = 2.3, path = [[0.4, KR.X1 - 4, DOOR_IN(K_DOOR)], [2.0, 640, 110], [2.6, 640, 110], [4.0, 500, 160], [5.4, KR.X1 - 4, DOOR_IN(K_DOOR)]], q = tapePath(path, t), dog = P(q.x, q.d);   // (in through the swinging door, and round the chef, and back out)
        const links = (x0, y0, dirx, k) => { ctx.fillStyle = '#b8603a'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x0 + dirx * i * 18 * k, y0 + Math.sin(i + t * 9) * 3 * k, 10 * k, 5.5 * k, 0, 0, Math.PI * 2); ctx.fill(); } };
        if (t < grab) { const c = P(600, K_COUNTER.d - 10, K_COUNTER.h); links(c.x, c.y, 1, c.k); }    // a string of sausages on the counter...
        tapeDogAt(dog, q.f, q.run ? t * 16 : 0, q.run);
        if (t >= grab) links(dog.x - q.f * 30 * dog.k, dog.y - 20 * dog.k, -q.f, dog.k);                         // ...and then in his mouth, trailing behind
      });
    } },
  { cam: 'CAM 4  BAR', min: 47, dur: 6,
    lines: [[1.0, LOU, "Sorry, pal. We don't serve your kind."], [3.0, NORMAN, "...*whine*"], [4.3, LOU, "...Okay. ONE bowl of water. On the house."]],
    draw(t) {
      tapeIn('floor3', 360, new Map([[LOU, { f: 1 }]]), P => {
        const lift = ELEV.x + ELEV.w / 2;
        tapeDogOn(P, [[0, lift, 6], [0.5, lift, 40], [1.0, 540, 130]], t, t * 16, t > 2.8 && t < 3.8 ? 0.1 : 0);   // (out of the elevator, up to the bar)
        if (t > 4.6) { const b = P(480, 136); ctx.fillStyle = '#c8c8d0'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 16 * b.k, 5 * b.k, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6ab8e8'; ctx.beginPath(); ctx.ellipse(b.x, b.y - 2 * b.k, 11 * b.k, 3 * b.k, 0, 0, Math.PI * 2); ctx.fill(); }
      }, { elevatorOpen: t < 1.3 ? 'floor3' : null, elevatorAt: 'floor3' });
    } },
  { cam: 'CAM 6  PENTHOUSE', min: 58, dur: 13,
    lines: [[0.4, THUG, "The drive is safe. Nobody will ever find it here."], [2.4, THUG2, "Government secrets, hidden in a motel. Genius, boss."],
            [5.2, NORMAN, "*GULP*"], [6.0, THUG2, "...Boss? Did that dog just EAT the drive?"], [7.6, THUG, "GET HIM!"],
            [10.0, THUG, "Lock him in the crate. NOBODY leaves this room until that drive... comes back out."]],
    draw(t) {
      const caught = t > 9.6;
      TAPE_VIEW.normanIn = caught;
      tapeIn('penthouse', 0, new Map(), P => {
        const T = PH_TABLE;
        if (t < 5.1) { const d = P(430, T.d0 + 14, T.h); ctx.fillStyle = '#16161a'; ctx.fillRect(d.x - 12 * d.k, d.y - 5 * d.k, 24 * d.k, 6 * d.k); ctx.fillStyle = '#40a0ff'; ctx.fillRect(d.x + 8 * d.k, d.y - 4 * d.k, 2 * d.k, 2 * d.k); }   // the hard drive, on the table
        const chase = tSpan(t, 8, 9.4);
        const a = caught ? P(300, 104) : t < 8 ? P(250, 150) : P(tLerp(250, 360, chase), 150);
        const b = caught ? P(380, 140) : t < 8 ? P(660, 120) : P(tLerp(660, 470, chase), tLerp(120, 150, chase));
        const walking = !caught && t > 8;
        if (!caught) {
          let x = 430, d = 150, lift = 0, run = true, ph = t * 16, f = 1;
          const lx = (PH_ELEV.x0 + PH_ELEV.x1) / 2;
          if (t < 2.4) x = null;                                                                                   // (not here yet...)
          else if (t < 3.0) { x = lx; d = tLerp(6, 40, tSpan(t, 2.4, 3.0)); }                                      // ...out of the elevator
          else if (t < 4.6) { const u = tSpan(t, 3.0, 4.6); x = tLerp(lx, 410, u); d = tLerp(40, 150, u); f = -1; }   // and over to the table
          else if (t < 5.6) { x = 410; lift = Math.sin(tSpan(t, 4.6, 5.6) * Math.PI) * 60; run = false; ph = 0; }   // up onto the table... *GULP*... and down
          else if (t < 7.8) { x = 410; run = false; ph = 0; }
          else x = 410 + Math.sin(t * 14) * 40;                                                                   // dodging about
          if (x != null) tapeDogAt(P(x, d), f, ph, run, 0, lift);
        }
        tapePerson(THUG, a.x, a.y, { f: 1, s: a.k, walk: walking ? t * 16 : null });
        tapePerson(THUG2, b.x, b.y, { f: -1, s: b.k, walk: walking ? t * 16 : null });
      }, { elevatorOpen: t > 1.9 && t < 3.8 ? 'penthouse' : null, elevatorAt: 'penthouse' });
    } },
];
const TAPE_LEN = TAPE_REWIND + TAPE_CLIPS.reduce((a, c) => a + c.dur, 0) + TAPE_END;
// a clip's hold [at, len]: the tape sits paused at 'at' for len seconds. clipTime: where the picture is
function clipTime(c, t) { const h = c.hold; return !h || t < h[0] ? t : t < h[0] + h[1] ? h[0] : t - h[1]; }
function clipPaused(c, t) { const h = c.hold; return !!h && t >= h[0] && t < h[0] + h[1]; }
function tapeWho(who) { return who === 'watcher' ? cutscene.who : who; }   // a line said by whoever pressed REWIND
function tapeAt(t) {                                    // which clip, and how far into it
  let s = t - TAPE_REWIND;
  if (s < 0) return { rewind: true, u: t / TAPE_REWIND };
  for (const c of TAPE_CLIPS) { if (s < c.dur) return { clip: c, t: s }; s -= c.dur; }
  return { end: true, t: s };
}

function startTape(me) {
  if (cutscene) return;
  me.targetX = me.targetY = null;
  cutscene = { kind: 'tape', t: 0, who: me, line: null };
  say(me, "*click*");
  playTapeRewind();
}
function updateTape(dt) {
  const cs = cutscene;
  cs.t += dt;
  const at = tapeAt(cs.t);
  if (at.clip) {
    const l = [...at.clip.lines].reverse().find(l => at.t >= l[0]);
    if (l && l !== cs.line) { cs.line = l; if (l[1] === NORMAN) playYip(l[2].startsWith('AROO') ? 4 : 2); }
  } else if (at.end && cs.line !== 'end') { cs.line = 'end'; playStatic(); }
  if (cs.t >= TAPE_LEN) endTape();
}
function skipTape() { if (cutscene && cutscene.kind === 'tape') endTape(); }
function endTape() {
  const me = cutscene.who;
  cutscene = null;
  setState({ tapeSeen: true });
  if (state.normanFree) {
    say(me, "So THAT'S what happened! Norman ate their hard drive. ...Good boy?");
    return;
  }
  say(me, "Norman ATE their hard drive?! And those two men in black locked him in a crate... up in the PENTHOUSE! That's where he is!");
  setTimeout(() => say(me, "...Oh, Norman. You'll eat anything. Hang on, buddy. We're coming."), 5200);
}
function tapeClock(min, sec) { const m = Math.floor(min), s = Math.floor(sec) % 60; return '8:' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + ' PM'; }

// over the whole screen: the tape on a monitor, and what's being said underneath
function drawTape() {
  const cs = cutscene, at = tapeAt(cs.t), tc = tapeCanvas(), saved = ctx;
  ctx = tc.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, SCENE_H);
  let label = '', clock = '';
  try {
    if (at.clip) { const ct = clipTime(at.clip, at.t); ctx.save(); at.clip.draw(ct); ctx.restore(); label = at.clip.cam; clock = tapeClock(at.clip.min + ct / 60, ct + 14); }
    else if (at.rewind) {                                // whizzing backwards: the last clip, smeared
      ctx.save(); TAPE_CLIPS[Math.floor(at.u * 9) % TAPE_CLIPS.length].draw((1 - at.u) * 5); ctx.restore();
      clock = tapeClock(59 - at.u * 57, (1 - at.u) * 3000);
    }
    // the security-camera look: drained of color, a green tint, scan lines, a rolling bar, speckles
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.65; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, SCENE_H);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; ctx.fillStyle = '#d8f4e2'; ctx.fillRect(0, 0, W, SCENE_H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < SCENE_H; y += 3) ctx.fillRect(0, y, W, 1);
    const roll = (cs.t * 60) % (SCENE_H + 80) - 40;
    ctx.fillStyle = 'rgba(220,255,230,0.07)'; ctx.fillRect(0, roll, W, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 90; k++) ctx.fillRect(Math.random() * W, Math.random() * SCENE_H, 2, 1);
    if (at.rewind || at.end) {                         // bands of static
      for (let k = 0; k < (at.end ? 60 : 14); k++) { const y = Math.random() * SCENE_H, h = 2 + Math.random() * (at.end ? 14 : 6); ctx.fillStyle = 'rgba(230,240,235,' + (0.2 + Math.random() * 0.5) + ')'; ctx.fillRect(0, y, W, h); }
    }
    const vg = ctx.createRadialGradient(W / 2, SCENE_H / 2, SCENE_H * 0.35, W / 2, SCENE_H / 2, W * 0.62);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, SCENE_H);
    // the writing on the tape
    ctx.fillStyle = '#e8fff0'; ctx.font = 'bold 20px monospace'; ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    if (at.rewind) ctx.fillText('<< REWIND', 24, 20);
    else if (at.clip) { ctx.fillText(clipPaused(at.clip, at.t) ? '|| PAUSE' : 'PLAY >', 24, 20); ctx.fillText(label, 24, 46); }
    else ctx.fillText('END OF TAPE', 24, 20);
    ctx.textAlign = 'right';
    if (clock) ctx.fillText(clock, W - 24, 20);
    if (at.clip && !clipPaused(at.clip, at.t) && Math.floor(cs.t * 2) % 2) { ctx.fillStyle = '#ff4040'; ctx.beginPath(); ctx.arc(W - 30, 62, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e8fff0'; ctx.fillText('REC', W - 44, 52); }
  } finally { ctx = saved; }
  // onto the screen, and the words underneath
  ctx.save();
  ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(tc, 0, 0);
  const l = at.clip && cs.line && cs.line !== 'end' && at.clip.lines.includes(cs.line) ? cs.line : null;
  if (l) {
    const [, w, text] = l, who = tapeWho(w);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = UI_FONT(17); ctx.fillStyle = who.speechColor || '#f4f0e6';
    ctx.fillText(who.name.toUpperCase(), W / 2, 438);
    ctx.font = UI_FONT(22); ctx.fillStyle = '#f4f0e6';
    wrapText(text, 62).forEach((line, i) => ctx.fillText(line, W / 2, 474 + i * 30));
  }
  ctx.font = UI_FONT(13); ctx.fillStyle = '#6a6878'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Esc to skip', W - 16, H - 14);
  ctx.restore();
}

// ---- sounds ----
function playTapeRewind() {                              // the whine of a tape spooling backwards
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(300, t);
  for (let k = 0; k < 6; k++) o.frequency.linearRampToValueAtTime(k % 2 ? 300 : 900, t + (k + 1) * TAPE_REWIND / 6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.2); g.gain.setValueAtTime(0.03, t + TAPE_REWIND - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + TAPE_REWIND);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + TAPE_REWIND + 0.05);
}
function playStatic() {
  const ac = getAudio();
  if (!ac) return;
  const len = 1.6, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = buf; g.gain.value = 0.08;
  src.connect(g).connect(ac.destination); src.start(ac.currentTime + 0.02);
}

// the gas mask (knockout.js), on the desk
const GASMASK_AT = { x: 300, d: 58 };
function gasMaskAt() { const [x, y] = hallPt(GASMASK_AT.x, SEC_DESK.h, GASMASK_AT.d); return { x, y, k: 1 / hallZ(GASMASK_AT.d) }; }
{ const draw = rooms.security.draw;
  rooms.security.draw = function (...a) { const r = draw.apply(this, a); drawWorldItem('gasmask', gasMaskAt); return r; };
  rooms.security.spots.unshift(itemSpot('gasmask', gasMaskAt, () => ({ x: GASMASK_AT.x, y: 356 }))); }
