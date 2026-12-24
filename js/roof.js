// The roof, at the top of the elevator (R). Gravel, a low wall all round, a water tower, a radio
// mast with a blinking red light, the whole town spread out below, and more stars than you've ever
// seen. In the middle of it all, a brass telescope: the scientist's.
//
// Every so often the scientist (lab.js) puts down his tools, announces he's off to gaze at the stars,
// and walks out of Room 2. A little later the elevator dings up here and out he comes, to his
// telescope, talking to the stars. After a while he goes back down and back to work. While he's away,
// his lab is empty, and his fish bowl of piranhas (piranha.js) is just sitting there.
//
// Built like the Top Shelf (bar.js): the foyer's perspective (hallPt), two screens wide, with the
// elevator at the same place.

const ROOF_W = 2 * W;
const ROOF_WALL = 44;                                              // the low wall round the edge
const ROOF_SCOPE = { x: 560, d: 96 };                              // the telescope's tripod
const ROOF_CHAIR = { x: 700, d: 70 };                              // his folding chair, and a thermos
const ROOF_HUT = { x0: ELEV.x - 46, x1: ELEV.x + ELEV.w + 64, h: 268 };   // the little brick hut round the elevator
const ROOF_TANK = { x0: 1470, x1: 1650, h0: 200, h1: 330 };        // the water tower, on its legs
const ROOF_MAST = { x: 300, h: 330 };
const ROOF_AC = { x0: 1700, x1: 1800, d0: 40, d1: 100, h: 56 };    // an air conditioning unit, humming
const SCI_TRIP_HOME = 110, SCI_TRIP_ROOF = 75, SCI_TRIP_RIDE = 7;   // seconds: at his bench, up here, and in the elevator

// ---------- drawing ----------
function roofFloorY(d) { return FOYER_VPY + (FOYER_FLOOR_BACK - FOYER_VPY) / hallZ(d); }
function drawRoof() {
  const G = FOYER_FLOOR_BACK;
  { const g = ctx.createLinearGradient(0, 0, 0, G);                        // the sky
    g.addColorStop(0, '#060818'); g.addColorStop(0.7, '#141a3a'); g.addColorStop(1, '#2a2a4a');
    ctx.fillStyle = g; ctx.fillRect(-2000, 0, ROOF_W + 4000, G); }
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  glow(() => {
    ctx.fillStyle = 'rgba(150,150,220,0.07)';                             // the Milky Way, a faint band across the sky
    ctx.beginPath(); ctx.moveTo(-200, 40); ctx.quadraticCurveTo(ROOF_W / 2, 150, ROOF_W + 200, 20); ctx.lineTo(ROOF_W + 200, 70); ctx.quadraticCurveTo(ROOF_W / 2, 200, -200, 100); ctx.fill();
    for (let i = 0; i < 260; i++) { const s = rnd() < 0.1 ? 2 : 1.2; ctx.fillStyle = rnd() < 0.15 ? '#ffe8c8' : '#eef0ff'; ctx.fillRect(rnd() * ROOF_W, rnd() * (G - 60), s, s); }
    circle(ROOF_W * 0.34, 64, 22, '#f4f0d8');                             // the moon
  });
  ctx.fillStyle = 'rgba(200,196,170,0.5)'; circle(ROOF_W * 0.34 - 6, 60, 4, 'rgba(190,186,160,0.8)'); circle(ROOF_W * 0.34 + 7, 70, 3, 'rgba(190,186,160,0.8)');
  // far away: hills, and the lights of the town
  ctx.fillStyle = '#0e1024';
  ctx.beginPath(); ctx.moveTo(-200, G - ROOF_WALL - 30);
  for (let x = -200; x <= ROOF_W + 200; x += 80) ctx.lineTo(x, G - ROOF_WALL - 26 - Math.abs(Math.sin(x * 0.004)) * 30);
  ctx.lineTo(ROOF_W + 200, G); ctx.lineTo(-200, G); ctx.fill();
  glow(() => { for (let i = 0; i < 160; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,210,120,0.8)' : 'rgba(255,240,200,0.7)'; ctx.fillRect(-100 + rnd() * (ROOF_W + 200), G - ROOF_WALL - 22 + rnd() * 22, 2, 1.5); } });
  // the roof itself: tar and gravel
  poly([[0, G], [ROOF_W, G], [ROOF_W + 2000, SCENE_H], [-2000, SCENE_H]], '#3a3a42');
  ctx.fillStyle = 'rgba(160,160,170,0.18)';
  for (let i = 0; i < 500; i++) { const [px, py] = hallPt(-300 + rnd() * (ROOF_W + 600), 0, rnd() * 220); ctx.fillRect(px, py, 2, 1.5); }
  // the low wall, along the back and down both sides
  ctx.fillStyle = '#5a4038'; ctx.fillRect(-2000, G - ROOF_WALL, ROOF_W + 4000, ROOF_WALL);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let r = 0; r < 4; r++) for (let x = (r % 2) * 14 - 2000; x < ROOF_W + 2000; x += 28) ctx.strokeRect(x, G - ROOF_WALL + r * 10 + 4, 28, 10);
  ctx.fillStyle = '#8a8078'; ctx.fillRect(-2000, G - ROOF_WALL - 6, ROOF_W + 4000, 7);   // its coping
  for (const side of [-1, 1]) {
    const corner = side < 0 ? FOYER_BL : ROOF_W - FOYER_BL;
    sideQuad(1, 0.3, 0, ROOF_WALL, '#4a342e', side, corner);
    sideQuad(1, 0.3, ROOF_WALL, ROOF_WALL + 6, '#7a7068', side, corner);
  }
  // the radio mast, with its red light
  { const { x, h } = ROOF_MAST, [bx, by] = hallPt(x, 0, 4), [tx, ty] = hallPt(x, h, 4);
    ctx.strokeStyle = '#6a6a74'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + s * 16, by); ctx.lineTo(tx, ty); ctx.stroke(); }
    for (let k = 1; k < 8; k++) { const y = by + (ty - by) * k / 8, w = 16 * (1 - k / 8); ctx.beginPath(); ctx.moveTo(bx - w, y); ctx.lineTo(bx + w, y + (ty - by) / 8); ctx.stroke(); }
    live(() => { if (tNow % 1.6 < 0.8) glow(() => circle(tx, ty - 3, 4, '#ff3a2a')); else circle(tx, ty - 3, 3, '#5a1a18'); }); }
  // the water tower
  { const T = ROOF_TANK, [l0x, l0y] = hallPt(T.x0 + 20, 0, 10), [l1x] = hallPt(T.x1 - 20, 0, 10), top = hallPt(0, T.h0, 10)[1];
    ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 5;
    for (const lx of [l0x, l1x]) { ctx.beginPath(); ctx.moveTo(lx, l0y); ctx.lineTo(lx + (lx < (l0x + l1x) / 2 ? 14 : -14), top); ctx.stroke(); }
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(l0x, l0y); ctx.lineTo(l1x - 14, top); ctx.moveTo(l1x, l0y); ctx.lineTo(l0x + 14, top); ctx.stroke();
    const r = mrRect(T.x0, T.x1, T.h0, T.h1, 10);
    ctx.fillStyle = '#6a4a32'; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.strokeStyle = '#4a3020'; for (let x = r[0] + 12; x < r[0] + r[2]; x += 14) { ctx.beginPath(); ctx.moveTo(x, r[1]); ctx.lineTo(x, r[1] + r[3]); ctx.stroke(); }
    ctx.fillStyle = '#2e2018'; for (const f of [0.2, 0.8]) ctx.fillRect(r[0] - 3, r[1] + r[3] * f, r[2] + 6, 4);
    ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.moveTo(r[0] - 8, r[1]); ctx.lineTo(r[0] + r[2] / 2, r[1] - 40); ctx.lineTo(r[0] + r[2] + 8, r[1]); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MILLER MOTEL', r[0] + r[2] / 2, r[1] + r[3] / 2); }
  // the hut round the elevator, with a lamp over the doors
  { const H = ROOF_HUT, r = mrRect(H.x0, H.x1, 0, H.h, 0);
    ctx.fillStyle = '#6a4a40'; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1;
    for (let y = r[1] + 6, row = 0; y < r[1] + r[3]; y += 12, row++) for (let x = r[0] + (row % 2) * 16; x < r[0] + r[2]; x += 32) ctx.strokeRect(x, y, Math.min(32, r[0] + r[2] - x), 12);
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(r[0] - 6, r[1] - 8, r[2] + 12, 10);
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(ELEV.x + 10, r[1] + 8, ELEV.w - 20, 20);
    ctx.fillStyle = '#3a2a24'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ROOF ACCESS', ELEV.x + ELEV.w / 2, r[1] + 19);
    glow(() => circle(ELEV.x + ELEV.w + 40, ELEV.y + 20, 5, '#ffe0a0')); }
  drawElevator(ELEV.x, ELEV.y, ELEV.w, ELEV.h, 'roof');
  // the air conditioning unit
  { const A = ROOF_AC;
    mrBox(A.x0, A.x1, A.d0, A.d1, A.h, '#9aa0a8', '#8a9098', '#6a7078');
    const [fx, fy] = hallPt((A.x0 + A.x1) / 2, A.h, (A.d0 + A.d1) / 2), k = 1 / hallZ((A.d0 + A.d1) / 2);
    ctx.fillStyle = '#3a3e44'; ctx.beginPath(); ctx.ellipse(fx, fy, 30 * k, 12 * k, 0, 0, Math.PI * 2); ctx.fill();
    live(() => { ctx.strokeStyle = '#7a8088'; ctx.lineWidth = 2 * k; for (let i = 0; i < 3; i++) { const a = tNow * 12 + i * 2.1; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a) * 26 * k, fy + Math.sin(a) * 10 * k); ctx.stroke(); } }); }
  // his folding chair and his thermos
  { const C = ROOF_CHAIR, [cx, cy] = hallPt(C.x, 0, C.d), k = 1 / hallZ(C.d);
    ctx.strokeStyle = '#a8aab0'; ctx.lineWidth = 2.5 * k;
    ctx.beginPath(); ctx.moveTo(cx - 18 * k, cy); ctx.lineTo(cx + 16 * k, cy - 34 * k); ctx.moveTo(cx + 18 * k, cy); ctx.lineTo(cx - 14 * k, cy - 34 * k); ctx.stroke();
    ctx.fillStyle = '#2a6a4a'; ctx.fillRect(cx - 20 * k, cy - 38 * k, 40 * k, 7 * k); ctx.fillRect(cx + 10 * k, cy - 74 * k, 8 * k, 40 * k);
    ctx.fillStyle = '#c83a2a'; ctx.fillRect(cx - 40 * k, cy - 22 * k, 10 * k, 22 * k); ctx.fillStyle = '#e8e8e8'; ctx.fillRect(cx - 41 * k, cy - 25 * k, 12 * k, 4 * k); }
  // the telescope: a brass tube on a tripod, pointing up at the stars
  { const S = ROOF_SCOPE, [bx, by] = hallPt(S.x, 0, S.d), k = 1 / hallZ(S.d), hy = by - 92 * k;
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3 * k;
    for (const dx of [-28, 0, 26]) { ctx.beginPath(); ctx.moveTo(bx + dx * k, by + (dx === 0 ? 6 : 0) * k); ctx.lineTo(bx, hy); ctx.stroke(); }
    ctx.save(); ctx.translate(bx, hy); ctx.rotate(-0.62);
    ctx.fillStyle = '#c8963a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.fillRect(-34 * k, -7 * k, 104 * k, 14 * k); ctx.strokeRect(-34 * k, -7 * k, 104 * k, 14 * k);    // the tube
    ctx.fillStyle = '#a87a2a'; ctx.fillRect(62 * k, -9 * k, 12 * k, 18 * k); ctx.strokeRect(62 * k, -9 * k, 12 * k, 18 * k);   // its big end
    ctx.fillStyle = '#2a2420'; ctx.fillRect(-44 * k, -3 * k, 12 * k, 6 * k);                         // the eyepiece
    ctx.fillStyle = '#e8c870'; ctx.fillRect(-10 * k, -7 * k, 6 * k, 14 * k); ctx.fillRect(30 * k, -7 * k, 6 * k, 14 * k);   // brass bands
    ctx.restore();
    circle(bx, hy, 4 * k, '#4a3a2a'); }
  if (SCIENTIST.room === 'roof' && !SCIENTIST.roaming) drawNPC(SCIENTIST);
}
function roofLights(t) {
  const [sx, sy] = hallPt(ROOF_SCOPE.x, 80, ROOF_SCOPE.d), [mx, my] = hallPt(ROOF_MAST.x, ROOF_MAST.h, 4);
  const L = [{ x: ROOF_W * 0.34, y: 64, r: 900, i: 0.55, c: MOON },
             { x: sx, y: sy, r: 260, i: 0.25, c: MOON },
             { x: ELEV.x + ELEV.w + 40, y: ELEV.y + 20, r: 220, i: 0.5, c: WARM }];
  if (t % 1.6 < 0.8) L.push({ x: mx, y: my, r: 120, i: 0.5, c: [1.0, 0.3, 0.2] });
  L.push(...elevatorLight('roof', ELEV.x + ELEV.w / 2, ELEV.y + ELEV.h / 2));
  return L;
}

// ---------- the telescope ----------
const SCOPE_VIEWS = [
  "Whoa. Saturn! You can actually see the rings! ...It looks fake. It's not fake, right?",
  "The moon, up close. It's all craters. It looks like a big, bumpy cookie.",
  "A whole bunch of stars, all packed together. Like glitter somebody spilled.",
  "...Somebody's kitchen window, across town. They're eating cereal. At night. ...Okay, that's enough of that.",
];
function lookThroughScope(me) {
  if (SCIENTIST.room === 'roof' && !SCIENTIST.roaming && !isKO(SCIENTIST) && !SCIENTIST.speech) {
    say(SCIENTIST, "Ah! A fellow stargazer! Go on, go on. Mind the focus knob. It's very... focused.");
    setTimeout(() => say(me, SCOPE_VIEWS[(state.scopeLooks || 0) % SCOPE_VIEWS.length]), 2600);
  } else say(me, SCOPE_VIEWS[(state.scopeLooks || 0) % SCOPE_VIEWS.length]);
  state.scopeLooks = (state.scopeLooks || 0) + 1;
}

// ---------- the scientist's trips up here, and back ----------
// (sciTrip.step: 'home' at his bench, 'going' to his door, 'up' in the elevator, 'out' to the telescope,
//  'gazing', 'back' to the elevator, 'down' in it, 'in' through his door and back to his spot)
const sciTrip = { step: 'home', timer: SCI_TRIP_HOME, line: 0 };
const SCI_TRIP_LINES = {
  leave: "Time for my nightly observations! I'm off to the roof to gaze at the stars. Don't touch ANYTHING. ...Especially the fish.",
  arrive: "Ahh. There you are, my beauties. Good evening, Andromeda.",
  back: "Well! The universe will still be here tomorrow. Probably. Back to the lab!",
  home: "Back to work! ...Hm. Was I in the middle of something? I'm always in the middle of something.",
  fish: "...Pygocentrus? PYGOCENTRUS?! Where are my PIRANHAS?! ...Hm. They'll turn up. They always do. Usually in somebody's bathtub.",
};
const SCI_STAR_LINES = [
  "Betelgeuse. A red supergiant. One day it'll explode, and we'll see it in broad daylight. Isn't that WONDERFUL?",
  "Every one of those little lights is a sun. Billions of them. And not ONE of them has ever offered me a sandwich.",
  "Jupiter! And three... no, FOUR of its moons. Hello, Ganymede! You're looking very... round tonight.",
  "Do you know, the light from some of these stars left them before there were dinosaurs. Before there were PIRANHAS, even.",
];
const SCI_ROOF_TALK = [
  ["What are you doing up here?", "Observing! Every night, I come up here to look at the stars. It clears the head. And the lab gets a little... crackly."],
  ["Who's looking after your lab?", "My piranhas, of course! Nobody gets past THEM. ...Well. They're in a bowl. But they LOOK fierce."],
  ["What's that star?", "That one? Sirius. The Dog Star. The brightest star in the whole night sky. ...Have you lost a dog, by any chance? You have that look."],
  ["Can I look through the telescope?", "Please do! Science is for everyone. Even people who touch my things."],
];
const sciAtLabDoor = () => [110, 356];
const sciScopeAt = { x: ROOF_SCOPE.x - 70, d: ROOF_SCOPE.d + 8 };      // at the eyepiece (he faces right, along the tube)
function sciHere(room) { return SCIENTIST.room === room; }
function updateRoof(dt) {
  const s = SCIENTIST, T = sciTrip;
  if (cutscene || isKO(s)) return;                                   // (out cold: he stays put)
  const watched = room => activeChar().room === room;
  switch (T.step) {
    case 'home':
      if (s.speech || s.busy || s.room !== 'lab') return;            // (not while he's talking, or handing something over)
      if ((T.timer -= dt) > 0) return;
      say(s, SCI_TRIP_LINES.leave);
      T.step = 'going'; T.timer = lineTime(SCI_TRIP_LINES.leave);
      return;
    case 'going':                                                    // out of his door...
      if ((T.timer -= dt) > 0) return;
      if (!s.roaming) { placeNPC(s); s.roaming = true; sceneChanged(); }
      if (!npcStep(s, ...sciAtLabDoor(), 120, dt)) return;
      Object.assign(s, { room: 'away', targetX: null, targetY: null, walkPhase: 0 });
      sceneChanged();
      T.step = 'up'; T.timer = SCI_TRIP_RIDE;
      return;
    case 'up':                                                       // ...up in the elevator...
      if ((T.timer -= dt) > 0) return;
      if (elevatorPanel || state.elevatorCalledTo) return;           // (not while someone's using it)
      Object.assign(s, { room: 'roof', x: ELEV.x + ELEV.w / 2, y: 306, facing: -1, roaming: true });
      if (watched('roof')) { setElevator({ elevatorAt: 'roof', elevatorOpen: 'roof', elevatorCalledTo: null }); playDing(); }
      else setElevator({ elevatorAt: 'roof' });
      sceneChanged();
      T.step = 'out';
      return;
    case 'out': {                                                    // ...and over to his telescope
      const [x, y] = hallPt(sciScopeAt.x, 0, sciScopeAt.d);
      if (!npcStep(s, x, y, 120, dt)) return;
      s.at = sciScopeAt; s.roaming = false; s.facing = 1;
      if (state.elevatorOpen === 'roof') setElevator({ elevatorOpen: null });
      sceneChanged();
      if (watched('roof')) say(s, SCI_TRIP_LINES.arrive);
      T.step = 'gazing'; T.timer = SCI_TRIP_ROOF; T.next = 9;
      return;
    }
    case 'gazing':
      if (s.speech || characters.some(c => c.room === 'roof' && c.speech)) return;   // (he finishes what he's saying, and lets you finish too)
      if ((T.next -= dt) <= 0) { T.next = 15; if (watched('roof')) say(s, SCI_STAR_LINES[T.line++ % SCI_STAR_LINES.length]); return; }
      if ((T.timer -= dt) > 0) return;
      if (watched('roof')) say(s, SCI_TRIP_LINES.back);
      placeNPC(s); s.roaming = true; sceneChanged();
      T.step = 'back';
      return;
    case 'back':                                                     // back to the elevator...
      if (!npcStep(s, ELEV.x + ELEV.w / 2, 306, 120, dt)) return;
      if (elevatorPanel || state.elevatorCalledTo) return;
      if (watched('roof')) { setElevator({ elevatorAt: 'roof', elevatorOpen: 'roof' }); playDing(); }
      Object.assign(s, { room: 'away', targetX: null, targetY: null, walkPhase: 0 });
      sceneChanged();
      T.step = 'down'; T.timer = SCI_TRIP_RIDE;
      return;
    case 'down':                                                     // ...down, and in through his door
      if ((T.timer -= dt) > 0) return;
      if (state.elevatorOpen === 'roof') setElevator({ elevatorOpen: null });
      setElevator({ elevatorAt: 'upstairs' });
      Object.assign(s, { room: 'lab', at: { x: 476, d: 118 }, x: sciAtLabDoor()[0], y: sciAtLabDoor()[1], facing: 1, roaming: true });
      sceneChanged();
      T.step = 'in';
      return;
    case 'in': {
      const [x, y] = hallPt(s.at.x, 0, s.at.d);
      if (!npcStep(s, x, y, 120, dt)) return;
      s.roaming = false; s.facing = -1;
      sceneChanged();
      if (state.taken.piranhas && !state.sciMissedFish) { setState({ sciMissedFish: true }); say(s, SCI_TRIP_LINES.fish); }
      else if (watched('lab')) say(s, SCI_TRIP_LINES.home);
      T.step = 'home'; T.timer = SCI_TRIP_HOME;
      return;
    }
  }
}

// ---------- the room ----------
const roofSpot = (o, x0, x1, h0, h1, d) => Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
  get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));
rooms.roof = {
  label: 'Roof', width: ROOF_W, draw: drawRoof, lights: roofLights,
  ambient: [0.24, 0.26, 0.40], fog: 0,
  floor: { top: 298, bottom: 394, vpY: FOYER_VPY, minX: foyerMinX, maxX: hallMaxX(ROOF_W), minY: () => 300 },
  spots: [
    npcSpot(SCIENTIST, { walkX: ROOF_SCOPE.x + 60, walkY: roofFloorY(ROOF_SCOPE.d + 30), gone: () => SCIENTIST.room !== 'roof' || SCIENTIST.roaming,
      koDesc: "The scientist's asleep with his eye still on the telescope.",
      desc: "The scientist, bent over his telescope, muttering to the stars.",
      verbs: { 'Talk to': me => converse(me, SCIENTIST, SCI_ROOF_TALK),
               'Give': (me, item) => giveToScientist(me, item),
               'Push': me => say(SCIENTIST, "Careful! We're on a ROOF!"), 'Pull': me => say(SCIENTIST, "Careful! We're on a ROOF!"),
               'Pick up': me => say(SCIENTIST, "Please, no lifting. Not up here.") } }),
    roofSpot({ name: 'Telescope', walkX: ROOF_SCOPE.x - 60, walkY: roofFloorY(ROOF_SCOPE.d + 20), suggest: 'Use',
      get desc() { return SCIENTIST.room === 'roof' ? "A big brass telescope on a tripod. The scientist has his eye glued to it." : "A big brass telescope on a tripod, pointed at the sky. A tag on it says 'PROPERTY OF ROOM 2. DO NOT ADJUST.'"; },
      verbs: { 'Use': lookThroughScope, 'Go': lookThroughScope, 'Push': lookThroughScope,
               'Read': me => say(me, "'PROPERTY OF ROOM 2. DO NOT ADJUST.' Somebody's added, in pencil: 'PLEASE.'"),
               'Pick up': me => say(me, "It's bolted to its tripod. And the tripod's bolted to the roof. He really likes this telescope."),
               'Turn on': lookThroughScope, 'Fix': me => say(me, "It says DO NOT ADJUST. So I'm not adjusting.") } },
      ROOF_SCOPE.x - 50, ROOF_SCOPE.x + 60, 0, 150, ROOF_SCOPE.d),
    { name: 'Elevator', x: ELEV.x - 16, y: ELEV.y - 44, w: ELEV.w + 56, h: ELEV.h + 44, walkX: ELEV.x + ELEV.w / 2, walkY: 306,
      get desc() { return elevatorDesc('roof'); }, suggest: () => state.elevatorOpen === 'roof' ? 'Go' : 'Push',
      verbs: elevatorVerbs('roof') },
    roofSpot({ name: 'Folding chair', walkX: ROOF_CHAIR.x + 50, walkY: roofFloorY(ROOF_CHAIR.d + 30),
      desc: "A folding chair, and a red thermos. The thermos says 'WORLD'S OKAYEST SCIENTIST'.",
      verbs: { 'Pick up': me => say(me, "The thermos is empty. Of course it is."), 'Go': me => say(me, "I'd better not. It's his thinking chair."),
               'Open': me => say(me, "Empty. Not even a drop of cocoa.") } },
      ROOF_CHAIR.x - 44, ROOF_CHAIR.x + 24, 0, 80, ROOF_CHAIR.d),
    roofSpot({ name: 'Water tower', walkX: (ROOF_TANK.x0 + ROOF_TANK.x1) / 2, walkY: 312,
      desc: "A big wooden water tower, with MILLER MOTEL painted on it. It's dripping a little.",
      verbs: { 'Go': me => say(me, "There's no ladder. And I am NOT climbing that."), 'Read': me => say(me, "'MILLER MOTEL'. Somebody's scratched 'LOU WAS HERE' under it.") } },
      ROOF_TANK.x0, ROOF_TANK.x1, 0, ROOF_TANK.h1 + 40, 10),
    roofSpot({ name: 'Radio mast', walkX: ROOF_MAST.x + 40, walkY: 312,
      desc: "A tall radio mast, with a little red light on top. Blink. Blink. Blink.",
      verbs: { 'Go': me => say(me, "Climb THAT? In the dark? Absolutely not."), 'Turn off': me => say(me, "That light is there so planes don't hit us. I'm leaving it on.") } },
      ROOF_MAST.x - 20, ROOF_MAST.x + 20, 0, ROOF_MAST.h, 4),
    roofSpot({ name: 'Air conditioner', walkX: ROOF_AC.x0 - 30, walkY: roofFloorY(ROOF_AC.d1),
      desc: "A big air conditioning unit, humming away. It's blowing warm air out the top.",
      verbs: { 'Turn off': me => say(me, "Then the whole motel would cook. Better not."), 'Pick up': me => say(me, "It's the size of a car.") } },
      ROOF_AC.x0, ROOF_AC.x1, 0, ROOF_AC.h + 20, ROOF_AC.d1),
    { name: 'Edge of the roof', x: -400, y: FOYER_FLOOR_BACK - ROOF_WALL - 10, w: ROOF_W + 800, h: ROOF_WALL + 12, walkX: 900, walkY: 304,
      desc: "The low wall round the edge of the roof. Way down below: the street, the pool glowing in the backyard, and our car.",
      verbs: { 'Go': me => say(me, "Nope. Nope nope nope. I'm staying right here in the middle."),
               'Push': me => say(me, "It's a wall. A very important wall.") } },
  ],
};
