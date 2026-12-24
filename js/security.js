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
const TAPE_CLIPS = [
  { cam: 'CAM 7  BASEMENT', min: 2, dur: 5.5,
    lines: [[1.3, NORMAN, "Woof!"], [3.0, NORMAN, "*sniff sniff*... *sniff*"]],
    draw(t) {
      tapeRoom('#4e4e48', '#3a3a36');
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1;
      for (let y = 20; y < 240; y += 28) for (let x = (y / 28 % 2) * 40; x < W; x += 80) ctx.strokeRect(x, y, 80, 28);   // cinder blocks
      ctx.fillStyle = '#1e2a4a'; ctx.fillRect(120, 40, 140, 56); ctx.strokeStyle = '#2a2a26'; ctx.lineWidth = 5; ctx.strokeRect(120, 40, 140, 56);   // the little window
      ctx.fillStyle = '#d8d8d0'; ctx.fillRect(620, 170, 90, 100); ctx.fillRect(720, 170, 90, 100);                                          // washer, dryer
      ctx.fillStyle = '#5a5a60'; ctx.beginPath(); ctx.arc(665, 220, 26, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(765, 220, 26, 0, Math.PI * 2); ctx.fill();
      if (t < 0.9) {                                                     // squeezing in through the window, and dropping
        const u = tSpan(t, 0.35, 0.9);
        tapeDog(190, tLerp(96, 350, u * u), 1, 0, false, 1.2, u * 2);
        if (t < 0.35) { ctx.fillStyle = '#fbfaf6'; ctx.beginPath(); ctx.ellipse(190, 84, 30, 14, 0, 0, Math.PI * 2); ctx.fill(); }
      } else if (t < 2.2) tapeDog(190, 350, 1, 0, false, 1.2, Math.sin(t * 30) * 0.08 * (t < 1.6));   // a good shake
      else tapeDog(tLerp(190, 1040, tSpan(t, 2.2, 5.3)), 350, 1, t * 14, true);
    } },
  { cam: 'CAM 1  LOBBY', min: 9, dur: 6.5,
    lines: [[1.0, CLERK, "Is that... a DOG? In MY lobby?!"], [2.7, CLERK, "Security! SECURITY!"], [3.8, GUARD, "Hey! HEY! Get back here!"]],
    draw(t) {
      tapeRoom('#5a2a34', '#2a2228', '#2a1418');
      ctx.fillStyle = '#7a1a2a'; for (let x = 10; x < W; x += 36) ctx.fillRect(x, 0, 8, 240);           // wallpaper stripes
      ctx.fillStyle = '#c9a646'; ctx.fillRect(470, 20, 20, 60); circle(480, 90, 16, '#ffd36a');         // a chandelier
      tapePerson(CLERK, 430, 300, { f: 1, s: 0.85 });
      ctx.fillStyle = '#4a2c1a'; ctx.fillRect(300, 250, 300, 70); ctx.fillStyle = '#5e3a22'; ctx.fillRect(292, 244, 316, 12);   // the desk, in front of him
      const gx = t < 3.6 ? 760 : tLerp(760, 1180, tSpan(t, 3.6, 6.3));
      tapePerson(GUARD, gx, 342, { f: 1, s: 0.95, walk: t < 3.6 ? null : t * 16 });
      tapeDog(tLerp(-80, 1080, tSpan(t, 0.3, 4.2)), 372, 1, t * 16, true);
    } },
  { cam: 'CAM 8  ROOM 4', min: 15, dur: 6.5,
    lines: [[2.2, HAROLD, "Well, bless you, little fella. Are you lost?"], [4.3, HAROLD, "...Go in peace, little lamb. Er. Little dog."]],
    draw(t) {
      tapeRoom('#8a7a5a', '#5a4a3a');
      ctx.fillStyle = '#e8e4dc'; ctx.fillRect(660, 200, 240, 80); ctx.fillStyle = '#7a3a3a'; ctx.fillRect(660, 230, 240, 60);   // the bed
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(420, 70, 70, 90); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(452, 82, 6, 66); ctx.fillRect(432, 104, 46, 6);   // a picture: a cross
      tapePerson(HAROLD, 560, 345, { f: -1 });
      const dx = t < 4.9 ? tLerp(-80, 440, tSpan(t, 0.2, 2.0)) : tLerp(440, -100, tSpan(t, 4.9, 6.4));
      tapeDog(dx, 365, t < 4.9 ? 1 : -1, t * 15, t < 2.0 || t > 4.9);
    } },
  { cam: 'CAM 9  ROOM 6', min: 21, dur: 6,
    lines: [[1.2, NORMAN, "Woof! Woof!"], [2.6, SKYE, "Ha! You want in on this? Sorry, pup. No paws on the ball."], [4.8, SKYE, "...Okay. ONE bump."]],
    draw(t) {
      tapeRoom('#8a9eb6', '#4a5a52');
      ctx.fillStyle = '#1a2a4a'; ctx.fillRect(140, 60, 80, 110); ctx.fillStyle = '#f2c83a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SKY HIGH', 180, 80);   // her poster
      tapePerson(SKYE, 560, 345, { f: -1, pose: 'set' });
      const u = (t * 0.85) % 1, by = 345 - 175 - Math.sin(u * Math.PI) * 70;
      if (t < 5.2) drawVolleyball(552, by, 14, t * 6);
      else { const v = tSpan(t, 5.2, 6); drawVolleyball(tLerp(552, 420, v), tLerp(170, 300, v) - Math.sin(v * Math.PI) * 80, 14, t * 8); }
      tapeDog(420, 362 - Math.abs(Math.sin(t * 5)) * 18 * (t > 1 && t < 5), 1, 0, false);
    } },
  { cam: 'CAM 10  ROOM 3', min: 26, dur: 6.5,
    lines: [[2.0, PAINTER, "My PAINT! You... you..."], [3.8, PAINTER, "...You've made the floor a MASTERPIECE. Come back! I'll call it 'Dog'!"]],
    draw(t) {
      tapeRoom('#d8d0c0', '#7a6a5a');
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(640, 120, 8, 200); ctx.fillRect(700, 120, 8, 200); ctx.fillStyle = '#f2efe6'; ctx.fillRect(610, 110, 130, 110);   // easel and canvas
      ctx.fillStyle = '#16161a'; ctx.fillRect(630, 130, 90, 70);                                                                    // (it's all black)
      tapePerson(PAINTER, 780, 345, { f: -1 });
      ctx.fillStyle = '#8a8a7a'; ctx.save(); ctx.translate(300, 368); ctx.rotate(1.4); ctx.fillRect(-16, -20, 32, 40); ctx.restore();   // a tipped-over can...
      ctx.fillStyle = '#40c050'; ctx.beginPath(); ctx.ellipse(330, 372, 46, 12, 0, 0, Math.PI * 2); ctx.fill();                      // ...of green
      const dx = tLerp(-80, 1060, tSpan(t, 0.4, 5.6));
      ctx.fillStyle = '#40c050';
      for (let px = 380; px < dx - 30; px += 34) { ctx.beginPath(); ctx.ellipse(px, 372 + ((px / 34) % 2 ? 5 : -5), 6, 4, 0, 0, Math.PI * 2); ctx.fill(); }   // green paw prints
      tapeDog(dx, 372, 1, t * 16, true);
    } },
  { cam: 'CAM 11  ROOM 9', min: 33, dur: 6,
    lines: [[0.6, ROCKER, "*WEEDLY-WEEDLY-WEEEEEEE*"], [2.2, NORMAN, "AROOOOOOOOO!"], [4.0, ROCKER, "WHOA! Harmony! Little dude, you're IN the band!"]],
    draw(t) {
      tapeRoom('#5e4664', '#1f4f56');
      ctx.fillStyle = '#7e6284'; for (let x = 20; x < W; x += 40) ctx.fillRect(x, 0, 14, 240);
      ctx.fillStyle = '#16161a'; ctx.fillRect(700, 210, 110, 130); ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.arc(755, 270, 36, 0, Math.PI * 2); ctx.fill();   // the amp
      const jump = Math.abs(Math.sin(t * Math.PI * 2.2)) * 10;
      { const R = ROCKER.dims.head, hx = 560, hy = 345 - jump - (ROCKER.dims.height - R); for (const [ox, oy] of [[-1.2, 1.4], [1.2, 1.4], [-1.3, 0.6], [1.3, 0.6], [-1, -0.6], [1, -0.6], [0, -1]]) circle(hx + ox * R, hy + oy * R, 0.7 * R, '#e8c860'); }
      tapePerson(ROCKER, 560, 345 - jump, { f: -1 });
      ctx.save(); ctx.translate(556, 345 - jump - 110); ctx.rotate(-0.5); ctx.fillStyle = '#2aa0ff'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#5a3a22'; ctx.fillRect(-90, -3, 80, 6); ctx.restore();   // his guitar
      tapeDog(400, 362, 1, 0, false, 1.2, t > 2.1 && t < 3.8 ? -0.45 : 0);                                                         // head back: howling
    } },
  { cam: 'CAM 5  KITCHEN', min: 40, dur: 6,
    lines: [[3.0, CHEF, "My SAUSAGES! Come back here, you fluffy little THIEF!"]],
    draw(t) {
      tapeRoom('#d8d4c8', '#4a4a4e');
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1; for (let y = 10; y < 240; y += 24) for (let x = 0; x < W; x += 24) ctx.strokeRect(x, y, 24, 24);   // tiles
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(240, 230, 180, 90); ctx.fillStyle = '#8a8a92'; ctx.fillRect(280, 196, 70, 34);       // the stove, a pot
      ctx.fillStyle = '#b8b0a0'; ctx.fillRect(600, 250, 240, 70);                                                                     // the counter
      tapePerson(CHEF, 340, 345, { f: t < 2.9 ? -1 : 1 });
      const grab = 2.3, dx = t < grab ? tLerp(1060, 700, tSpan(t, 0.4, 2.0)) : tLerp(700, -160, tSpan(t, 2.6, 5.0));
      const links = (x0, y0, dirx) => { ctx.fillStyle = '#b8603a'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(x0 + dirx * k * 20, y0 + Math.sin(k + t * 9) * 3, 11, 6, 0, 0, Math.PI * 2); ctx.fill(); } };
      if (t < grab) links(640, 244, 1);                                                                                              // a string of sausages on the counter...
      tapeDog(dx, 372, t < grab ? -1 : -1, t * 16, t < 2.0 || t > 2.6);
      if (t >= grab) links(dx - 30, 352, 1);                                                                                         // ...and then in his mouth, trailing behind
    } },
  { cam: 'CAM 4  BAR', min: 47, dur: 6,
    lines: [[1.0, LOU, "Sorry, pal. We don't serve your kind."], [3.0, NORMAN, "...*whine*"], [4.3, LOU, "...Okay. ONE bowl of water. On the house."]],
    draw(t) {
      tapeRoom('#2a1824', '#1a1418');
      for (let k = 0; k < 12; k++) { ctx.fillStyle = ['#c83a3a', '#3ac86a', '#e8c040', '#3a8ae8'][k % 4]; ctx.fillRect(290 + k * 34, 110, 12, 40); }   // bottles on the shelf
      ctx.fillStyle = '#4a2c1a'; ctx.fillRect(250, 130, 480, 8);
      tapePerson(LOU, 480, 300, { f: 1, s: 0.9 });
      ctx.fillStyle = '#5a3420'; ctx.fillRect(250, 255, 480, 80); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(240, 248, 500, 12);       // the bar
      tapeDog(560, 375, -1, 0, false, 1.2, t > 2.8 && t < 3.8 ? 0.1 : 0);
      if (t > 4.6) { ctx.fillStyle = '#c8c8d0'; ctx.beginPath(); ctx.ellipse(500, 386, 18, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6ab8e8'; ctx.beginPath(); ctx.ellipse(500, 384, 13, 3.5, 0, 0, Math.PI * 2); ctx.fill(); }
    } },
  { cam: 'CAM 6  PENTHOUSE', min: 58, dur: 13,
    lines: [[0.4, THUG, "The drive is safe. Nobody will ever find it here."], [2.4, THUG2, "Government secrets, hidden in a motel. Genius, boss."],
            [5.2, NORMAN, "*GULP*"], [6.0, THUG2, "...Boss? Did that dog just EAT the drive?"], [7.6, THUG, "GET HIM!"],
            [10.0, THUG, "Lock him in the crate. NOBODY leaves this room until that drive... comes back out."]],
    draw(t) {
      tapeRoom('#2a2a3a', '#3a3030');
      ctx.fillStyle = '#0e1430'; ctx.fillRect(300, 30, 360, 170);                                                                   // the big window, the city at night
      ctx.fillStyle = '#1a1a2a'; for (const [x, w, h] of [[310, 40, 90], [360, 30, 120], [400, 50, 70], [470, 36, 130], [520, 44, 100], [580, 60, 80]]) ctx.fillRect(x, 200 - h, w, h);
      ctx.fillStyle = '#ffd36a'; for (let k = 0; k < 20; k++) ctx.fillRect(316 + (k * 47) % 330, 120 + (k * 31) % 70, 3, 3);
      ctx.fillStyle = '#2a2018'; ctx.fillRect(420, 300, 140, 12); ctx.fillRect(430, 312, 8, 28); ctx.fillRect(542, 312, 8, 28);   // the coffee table
      if (t < 5.1) { ctx.fillStyle = '#16161a'; ctx.fillRect(476, 288, 30, 12); ctx.fillStyle = '#40a0ff'; ctx.fillRect(500, 291, 3, 3); }   // the hard drive
      const caught = t > 9.6;
      const t1x = caught ? 380 : t < 8 ? 280 : tLerp(280, 430, tSpan(t, 8, 9.4)), t2x = caught ? 640 : t < 8 ? 700 : tLerp(700, 540, tSpan(t, 8, 9.4));
      if (caught) {                                                                                                                 // the crate, Norman inside
        tapeDog(500, 368, 1, 0, false, 1.1);
        ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 3;
        for (let x = 440; x <= 570; x += 13) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 372); ctx.stroke(); }
        ctx.strokeRect(440, 300, 130, 72);
      }
      tapePerson(THUG, t1x, 345, { f: 1, walk: !caught && t > 8 ? t * 16 : null });
      tapePerson(THUG2, t2x, 350, { f: -1, walk: !caught && t > 8 ? t * 16 : null });
      if (!caught) {
        let dx, dy = 372, run = true, ph = t * 16;
        if (t < 3.2) dx = -100;
        else if (t < 4.6) dx = tLerp(-100, 470, tSpan(t, 3.2, 4.6));
        else if (t < 5.6) { dx = 470; dy = 372 - Math.sin(tSpan(t, 4.6, 5.6) * Math.PI) * 70; run = false; ph = 0; }   // up onto the table... *GULP*... and down
        else if (t < 7.8) { dx = 470; run = false; ph = 0; }
        else dx = 470 + Math.sin(t * 14) * 40;                                                                       // dodging about
        tapeDog(dx, dy, 1, ph, run);
      }
    } },
];
const TAPE_LEN = TAPE_REWIND + TAPE_CLIPS.reduce((a, c) => a + c.dur, 0) + TAPE_END;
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
  say(me, "Norman ATE their hard drive?! THAT'S why those two men in black have got him locked up in the penthouse!");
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
    if (at.clip) { ctx.save(); at.clip.draw(at.t); ctx.restore(); label = at.clip.cam; clock = tapeClock(at.clip.min + at.t / 60, at.t + 14); }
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
    else if (at.clip) { ctx.fillText('PLAY >', 24, 20); ctx.fillText(label, 24, 46); }
    else ctx.fillText('END OF TAPE', 24, 20);
    ctx.textAlign = 'right';
    if (clock) ctx.fillText(clock, W - 24, 20);
    if (at.clip && Math.floor(cs.t * 2) % 2) { ctx.fillStyle = '#ff4040'; ctx.beginPath(); ctx.arc(W - 30, 62, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e8fff0'; ctx.fillText('REC', W - 44, 52); }
  } finally { ctx = saved; }
  // onto the screen, and the words underneath
  ctx.save();
  ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(tc, 0, 0);
  const l = at.clip && cs.line && cs.line !== 'end' && at.clip.lines.includes(cs.line) ? cs.line : null;
  if (l) {
    const [, who, text] = l;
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
