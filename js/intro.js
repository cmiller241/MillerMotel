// The opening scene (turn it off with PLAY_INTRO in main.js). Night, in front of the motel:
// Norman, the family's big white Pomeranian, comes tearing in from the street, runs to the
// little basement window, and squeezes in: all we see is his fluffy behind and his tail,
// wiggling, until he pops through and he's gone. Then the camera pans back to the street,
// the family's car pulls up, they all pile out, and Dad says what we're all thinking.
//
// It's a cutscene (cutscene.js): clicks are ignored while it plays. Escape skips it.
// The family wait out of sight in the car (c.inCar) until they climb out.

// t: seconds in this mode. (name, room, dims, speech...: so he can bark in a speech balloon, from the
// window after he's gone in: his "head" is the window)
const NORMAN = { x: 0, y: 0, mode: null, t: 0, phase: 0, f: -1,
  name: 'Norman', room: 'street', dims: { head: 10, height: 44 }, speechColor: '#f4f0e6', speech: null, speechTimer: 0 };
const NORMAN_BARK = "Woof! Woof! WOOF!";
const INTRO_WINDOW_X = BASEMENT_WIN.x + BASEMENT_WIN.w / 2;   // where he goes in
const INTRO_NOSE_Y = 334;                                     // standing on the ground below it
const INTRO_CAR_PARK = CAR.X;                                 // where the car ends up (the usual spot)
const INTRO_CAR_FROM = WORLD_W + 600;                         // ...and where it comes in from, off to the right
const INTRO_CAR_SECS = 3.4;
const INTRO_LINE = "The dog went into the hotel! Quick, let's go and find him!";
// where they each end up on the sidewalk, from the car's back door: [dx, y]
const INTRO_SPOTS = [[-190, 352], [-110, 366], [-30, 356], [40, 370], [100, 358]];
let introDoor = false;                                        // the car's doors, open while they climb out
let carLightsOn = false;                                      // headlight beam on, while it drives in (street.js)

function startIntro() {
  for (const c of characters) Object.assign(c, { room: 'street', x: 2500, y: 336, facing: -1, inCar: true,
    carriedBy: null, carrying: null, targetX: null, targetY: null, speech: null });
  activeIdx = 0;
  CAR.X = INTRO_CAR_FROM;
  Object.assign(NORMAN, { x: INTRO_WINDOW_X + 760, y: 352, mode: 'run', t: 0, f: -1 });
  const focus = { x: INTRO_WINDOW_X + 170 };
  camX = focus.x - W / 2;
  cutscene = { kind: 'intro', step: 'run', timer: 0.6, focus, next: 0 };
  sceneChanged();
}

function introDoorX() { const c = carRect(); return c.x + c.w - CAR_SEAT * c.k; }   // the back door, on screen (the car faces left)
function introFrontDoorX() { const c = carRect(); return c.x + c.w - CAR_FRONT_SEAT * c.k; }   // the driver's door
const INTRO_FRONT = ['Dad', 'Mom'];                          // who rides up front: Dad drives, Mom slides across and out after him

function updateIntro(dt) {
  const cs = cutscene, n = NORMAN;
  n.t += dt;
  if (n.speech && (n.speechTimer -= dt) <= 0) n.speech = null;
  if (n.mode === 'run') n.phase += dt * 16;
  if (cs.carT != null) {                                     // the car rolling up to the curb, slowing to a stop
    cs.carT = Math.min(1, cs.carT + dt / INTRO_CAR_SECS);
    const e = 1 - Math.pow(1 - cs.carT, 3);
    CAR.X = INTRO_CAR_FROM + (INTRO_CAR_PARK - INTRO_CAR_FROM) * e;
  }
  if (cs.timer > 0) { cs.timer -= dt; return; }
  switch (cs.step) {
    case 'run': {                                            // across the sidewalk and up to the window
      if (!cs.yipped) { cs.yipped = true; playYip(); }
      const dx = INTRO_WINDOW_X - n.x, dy = INTRO_NOSE_Y - n.y, d = Math.hypot(dx, dy), step = 330 * dt;
      if (d > step) { n.x += dx / d * step; n.y += dy / d * step; return; }
      n.x = INTRO_WINDOW_X; n.y = INTRO_NOSE_Y; n.mode = 'sniff';
      cs.step = 'sniff'; cs.timer = 0.5;
      return;
    }
    case 'sniff':                                            // nose in, and wriggle
      n.mode = 'wiggle'; n.t = 0;
      cs.step = 'wiggle'; cs.timer = 2.8;
      return;
    case 'wiggle':
      n.mode = 'squeeze'; n.t = 0;
      cs.step = 'squeeze'; cs.timer = 0.45;
      return;
    case 'squeeze':                                          // *pop*
      n.mode = null;
      playPop();
      cs.step = 'gone'; cs.timer = 0.6;
      return;
    case 'gone':                                             // ...and from inside, he barks
      n.x = INTRO_WINDOW_X; n.y = INTRO_NOSE_Y;
      say(n, NORMAN_BARK);
      playYip(3);
      cs.step = 'barked'; cs.timer = 2;
      return;
    case 'barked':                                           // back to the street: here comes the car
      cs.focus.x = 2400;
      cs.step = 'pan'; cs.timer = 0.5;
      return;
    case 'pan':
      cs.carT = 0; carLightsOn = true;
      playCarEngine(INTRO_CAR_SECS + 0.4);
      cs.step = 'drive'; cs.timer = INTRO_CAR_SECS + 0.5;
      return;
    case 'drive':                                            // parked. Doors open...
      cs.carT = null; CAR.X = INTRO_CAR_PARK; carLightsOn = false;   // engine off, lights off
      introDoor = true; sceneChanged();
      playCarDoor();
      cs.step = 'out'; cs.timer = 0.4;
      return;
    case 'out': {                                            // ...and out they come, one at a time
      if (cs.next < characters.length) {
        const c = characters[cs.next], [ox, oy] = INTRO_SPOTS[cs.next], door = introDoorX();   // (the spots are from the back door)
        Object.assign(c, { inCar: false, x: INTRO_FRONT.includes(c.name) ? introFrontDoorX() : door, y: 336, facing: -1 });
        walkTo(c, door + ox, oy, () => { c.facing = -1; });
        cs.next++;
        cs.timer = 0.6;
        return;
      }
      if (characters.some(c => c.targetX !== null)) return;
      introDoor = false; sceneChanged();                     // *slam*
      playCarDoor();
      cs.focus.x = characters[0].x;
      cs.step = 'line'; cs.timer = 0.5;
      return;
    }
    case 'line':
      characters[0].facing = -1;
      say(characters[0], INTRO_LINE);
      cs.step = 'end'; cs.timer = lineTime(INTRO_LINE);
      return;
    case 'end':
      endIntro();
      return;
  }
}
function endIntro() {
  cutscene = null;
  NORMAN.mode = null; NORMAN.speech = null;
  setState({ introDone: true });
}
// Escape: straight to the end, everyone out on the sidewalk
function skipIntro() {
  if (!cutscene || cutscene.kind !== 'intro') return;
  CAR.X = INTRO_CAR_PARK; introDoor = false; carLightsOn = false;
  const door = introDoorX();
  characters.forEach((c, i) => Object.assign(c, { inCar: false, x: door + INTRO_SPOTS[i][0], y: INTRO_SPOTS[i][1], facing: -1,
    targetX: null, targetY: null, onArrive: null, walkPhase: 0, depthDir: null, speech: null }));
  endIntro();
  snapCamera();
}

// ---- Norman ----
// drawn in person units. A big white Pomeranian is a cloud of fur with a fox's face: the fur
// is drawn as spiky blobs, outlined only round the outside (every piece stroked thick first,
// then every piece filled over the top), with a few soft lines for the tufts inside.
const POM = { fur: '#fbfaf6', shade: '#dcd8ce', line: '#b8b2a6', nose: '#1a1414' };
// a spiky fur blob, added to the current path
function furPath(cx, cy, rx, ry, n, spike, rot) {
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
  for (let i = 0; i <= n * 2; i++) {
    const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 + spike : 1 - spike * 0.3;
    const px = Math.cos(a) * rx * r, py = Math.sin(a) * ry * r;
    const x = cx + px * c - py * s, y = cy + px * s + py * c;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
// pieces: [fn adding its path, fill colour]; outlined as one shape
function pomDraw(pieces) {
  ctx.lineJoin = 'round'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.6;
  for (const [p] of pieces) { ctx.beginPath(); p(); ctx.stroke(); }
  for (const [p, col] of pieces) { ctx.beginPath(); p(); ctx.fillStyle = col; ctx.fill(); }
}
function furLine(pts) {
  ctx.strokeStyle = POM.line; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
}
const pomLegPath = (x, y, len) => () => ctx.roundRect(x - 3.5, y, 7, len, 3.5);
// side on, running (or standing, with run false), facing right; ground at y = 0
function drawPomSide(ph, run) {
  const sw = run ? Math.sin(ph) : 0, b = run ? -Math.abs(Math.cos(ph)) * 3 : 0, tb = run ? Math.sin(ph * 0.5) * 1.5 : 0;
  pomDraw([
    [pomLegPath(-11 - sw * 5, -12 + b, 12 - b), POM.shade], [pomLegPath(15 + sw * 5, -12 + b, 12 - b), POM.shade],   // far legs
    [() => furPath(-17, -40 + b + tb, 15, 10, 9, 0.2, -0.35), POM.fur],                                            // the plume of a tail, over his back
    [() => furPath(-1, -24 + b, 23, 14, 16, 0.12), POM.fur],                                                       // body
    [pomLegPath(-16 + sw * 5, -12 + b, 12 - b), POM.fur], [pomLegPath(10 - sw * 5, -12 + b, 12 - b), POM.fur],    // near legs
    [() => furPath(15, -31 + b, 13, 14, 12, 0.16), POM.fur],                                                       // the big ruff round his neck
    [() => { ctx.moveTo(16, -42 + b); ctx.lineTo(18, -53 + b); ctx.lineTo(23, -44 + b); ctx.closePath(); }, POM.fur],   // ears
    [() => { ctx.moveTo(22, -44 + b); ctx.lineTo(26, -54 + b); ctx.lineTo(29, -43 + b); ctx.closePath(); }, POM.fur],
    [() => furPath(23, -38 + b, 9.5, 8.5, 9, 0.06), POM.fur],                                                      // head
    [() => ctx.ellipse(32, -35 + b, 6.5, 4, 0.12, 0, Math.PI * 2), POM.fur],                                       // the little fox muzzle
  ]);
  ctx.fillStyle = '#e8a0a8';                                                                                       // inside the ears
  ctx.beginPath(); ctx.moveTo(24, -45 + b); ctx.lineTo(26, -51 + b); ctx.lineTo(27.5, -44.5 + b); ctx.fill();
  furLine([[-30, -40 + b + tb], [-20, -36 + b + tb], [-9, -37 + b + tb]]);                                         // where the tail lies on his back
  furLine([[5, -18 + b], [7, -26 + b], [6, -34 + b]]);                                                             // the edge of the ruff
  furLine([[-14, -18 + b], [-10, -24 + b]]);
  if (run) { ctx.fillStyle = '#e8687a'; ctx.beginPath(); ctx.ellipse(33, -31 + b, 2.6, 2.2, 0.3, 0, Math.PI * 2); ctx.fill(); }   // tongue out
  ctx.fillStyle = POM.nose;
  ctx.beginPath(); ctx.arc(38, -35.8 + b, 2.1, 0, Math.PI * 2); ctx.fill();                                       // nose
  ctx.beginPath(); ctx.arc(26, -40 + b, 2.3, 0, Math.PI * 2); ctx.fill();                                         // a shiny black eye
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(26.8, -40.8 + b, 0.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = POM.nose; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(30, -32.5 + b); ctx.quadraticCurveTo(33, -31 + b, 36, -33 + b); ctx.stroke();   // a grin
}
// from behind, head first through a window: his fluffy rear, little back legs paddling, the
// tail going like a windshield wiper; t = seconds of wiggling
function drawPomRear(t) {
  ctx.save();
  ctx.translate(0, -10); ctx.rotate(Math.sin(t * 9) * 0.14); ctx.translate(0, 10);
  const kick = s => Math.max(0, Math.sin(t * 15 + (s > 0 ? Math.PI : 0))) * 6, wag = Math.sin(t * 20) * 0.7;
  pomDraw([
    [() => furPath(0, -36, 12, 8, 10, 0.12), POM.shade],                                                          // his back, going in the window
    [pomLegPath(-9, -12 - kick(-1), 12), POM.fur], [pomLegPath(9, -12 - kick(1), 12), POM.fur],                   // back legs, paddling
    [() => furPath(0, -22, 17, 14, 14, 0.12), POM.fur],                                                           // his behind
    [() => furPath(-9, -13, 8, 6, 7, 0.2), POM.fur], [() => furPath(9, -13, 8, 6, 7, 0.2), POM.fur],              // fluffy "pants"
  ]);
  ctx.fillStyle = '#8a8078';                                                                                      // paw pads, when a foot kicks up
  for (const s of [-1, 1]) if (kick(s) > 1) { ctx.beginPath(); ctx.ellipse(s * 9, -1.5 - kick(s), 2.6, 1.8, 0, 0, Math.PI * 2); ctx.fill(); }
  furLine([[-6, -9], [-2, -13]]); furLine([[6, -9], [2, -13]]);
  ctx.save(); ctx.translate(0, -30); ctx.rotate(wag);                                                             // the tail, wagging
  pomDraw([[() => furPath(0, -13, 10, 14, 10, 0.2), POM.fur]]);
  furLine([[0, -3], [0, -20]]);
  ctx.restore();
  ctx.restore();
}
function drawNorman() {
  const n = NORMAN;
  if (!n.mode) return;
  const k = sizeAt(n.y) * (n.mode === 'run' || n.mode === 'sniff' ? 1.15 : 1.3);   // a BIG Pomeranian (and his behind is the star of the show)
  ctx.save();
  if (n.mode === 'run' || n.mode === 'sniff') {
    ctx.translate(n.x, n.y); ctx.scale(k * n.f, k);
    drawPomSide(n.phase, n.mode === 'run');
  } else {
    const t = n.t, u = n.mode === 'squeeze' ? Math.min(1, t / 0.45) : 0;
    ctx.translate(n.x, n.y - 14 * k * u);                    // up and in, smaller and smaller
    ctx.scale(k * (1 - u * 0.85), k * (1 - u * 0.85));
    drawPomRear(n.mode === 'squeeze' ? 2.8 + t * 2 : t);
  }
  ctx.restore();
}
// in the street picture (street.js), in front of the motel and behind the near gate pillar
function drawIntroStreet() {
  if (!cutscene || cutscene.kind !== 'intro') return;
  noCache();                                                 // the car's moving, a door's opening: no saved picture
  live(() => solid(drawNorman));
}

// ---- sounds ----
function playYip(n) {                                        // quick little barks (two, or n)
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02;
  for (let i = 0; i < (n || 2); i++) {
    const dt = i * 0.24;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(900, t + dt); o.frequency.exponentialRampToValueAtTime(1500, t + dt + 0.04); o.frequency.exponentialRampToValueAtTime(700, t + dt + 0.11);
    g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.18, t + dt + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.12);
    o.connect(g).connect(ac.destination); o.start(t + dt); o.stop(t + dt + 0.14);
  }
}
function playPop() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.01, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.08);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.14);
}
function playCarEngine(secs) {                               // a low rumble that winds down as it pulls up
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02, o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(34, t + secs);
  lp.type = 'lowpass'; lp.frequency.value = 260;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.8); g.gain.setValueAtTime(0.14, t + secs * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(lp).connect(g).connect(ac.destination); o.start(t); o.stop(t + secs + 0.05);
}
function playCarDoor() {                                     // *thunk*
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02, len = 0.2, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 5);
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 400; g.gain.value = 0.7;
  src.connect(lp).connect(g).connect(ac.destination); src.start(t);
}
