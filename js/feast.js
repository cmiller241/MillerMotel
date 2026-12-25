// If nobody does anything. Once room service has left the cart in the penthouse (penthouse.js) and the
// two men in black have talked it over, they give it thirty seconds. If by then nobody has put anything
// in the pot roast (escape.js), they do it the way they planned: the short one pours the laxative into
// Norman's bowl, the big one lets him out of his crate to drink it, and while he does, they eat the
// roast. Norman does his business, and in it is their hard drive. The short one fishes it out (it's
// always him), Norman goes back in his crate ("later", they say, for the dog), and they're off to take
// the drive to their boss: down in the elevator, across the lobby, out of the front door, through the
// gate and away down the street.
//
// From the moment the drive is in his pocket, the metal attractor (lab.js) can pull it right back out,
// wherever they are, and they never notice. Give it to Harold (agent.js) and that's the other ending.
// Once they're gone, the penthouse is empty: get the key and Norman, and that's the usual one.

const FEAST_WAIT = 30;                  // seconds they wait, after they've finished talking, before they do it themselves

ITEMS.harddrive = {
  name: 'Hard drive', wscale: 0.45, the: 'the hard drive',
  desc: "The men in black's hard drive. It's been through Norman, and through a pocket. It's had a big night.",
  read: "A red label: 'TOP SECRET. PROPERTY OF THE UNITED STATES GOVERNMENT.' Under it, in pen: 'DO NOT LOSE.' ...Too late.",
  verbs: { 'Talk to': me => say(me, "So YOU'RE what all the fuss is about."),
           'Use': me => say(me, "I don't have anything to plug it into. Harold, in Room 4, seemed awfully interested in what those two were up to, though...") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.fillStyle = '#3a3c44'; ctx.fillRect(-18, -28, 36, 26); ctx.strokeRect(-18, -28, 36, 26);   // the case
    ctx.fillStyle = '#c83a2a'; ctx.fillRect(-14, -24, 28, 9);                                        // the red label
    ctx.fillStyle = '#fff'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TOP SECRET', 0, -19.5);
    ctx.fillStyle = '#e8c040'; for (let k = 0; k < 6; k++) ctx.fillRect(-12 + k * 4.4, -6, 2.4, 4);  // the gold contacts
    ctx.fillStyle = 'rgba(110,70,30,0.7)'; ctx.beginPath(); ctx.ellipse(11, -8, 7, 4, 0.3, 0, Math.PI * 2); ctx.fill();   // (where it's been)
  },
};

// ---------- where things happen, up there ----------
function phPt(X, d) { const [x, y] = hallPt(X, 0, d); return [x, y]; }
const cageFrontPt = () => phPt((CAGE.x0 + CAGE.x1) / 2 + 20, CAGE.d1 + 22);   // just out of the crate's door
const cageInPt = () => phPt((CAGE.x0 + CAGE.x1) / 2 - 4, (CAGE.d0 + CAGE.d1) / 2 + 6);
const cageStandPt = () => phPt(CAGE.x1 + 46, CAGE.d1 + 30);                     // the big one, beside it
const bowlNormanPt = () => phPt(PH_BOWL.x + 34, PH_BOWL.d);                     // Norman, at his bowl (it's to his left)
const bowlPourPt = () => phPt(PH_BOWL.x + 30, PH_BOWL.d + 26);
function phPoopAt() { const p = state.phPoop || { x: 0, y: 0 }; return { x: p.x, y: p.y, k: scaleAt('penthouse', p.y) }; }
function driveCarried() { return state.feastDone && state.taken.harddrive && !state.driveStolen && !state.thugsGone; }

// ---------- Norman, let out (not following anyone): he walks to NORMAN.goal ----------
function updateLooseNorman(dt) {
  const n = NORMAN;
  if (!n.goal) { n.moving = false; n.phase = 0; return; }
  const [tx, ty] = n.goal, dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy), step = 200 * WALK_SPEED * scaleAt(n.room, n.y) * dt;
  if (d <= step) {
    n.x = tx; n.y = ty; n.moving = false; n.phase = 0; n.goal = null;
    if (n.onGoal) { const f = n.onGoal; n.onGoal = null; f(); }
    return;
  }
  if (Math.abs(dx) > 1) n.f = dx > 0 ? 1 : -1;
  n.x += dx / d * step; n.y += dy / d * step; n.moving = true; n.phase += dt * 16;
}
function letNormanOut() {
  const [x, y] = cageFrontPt();
  Object.assign(NORMAN, { room: 'penthouse', x, y, f: 1, loose: true, goal: null, follow: null, phase: 0, moving: false, squat: false });
  playYip(2);
  sceneChanged();
}
function normanBackIn() {
  NORMAN.goal = cageInPt();
  NORMAN.onGoal = () => { NORMAN.loose = false; NORMAN.moving = false; sceneChanged(); say(NORMAN, "*whimper*"); };
}

// ---------- they wait thirty seconds, and then they do it themselves (a cutscene) ----------
function feastReady() {
  return state.deliveredAt != null && tNow - state.deliveredAt >= FEAST_WAIT && !state.feastDone
    && !state.roastSpiked && !state.roastEaten && CART.room === 'penthouse' && thugsWatching() && !isKO(THUG2)
    && !state.normanFree && !state.poopAt && !switchOpen && !elevatorPanel && !arcade && !turning;
}
const FEAST_LINES = {
  enough: "Enough waiting. Let's get our drive back. Bring me that laxative.",
  bottle: "One bottle of LAX-O-MAX. Extra strength. ...It says, 'Do not exceed one teaspoon.'",
  whole: "He ate a hard drive. Give him the bottle.",
  glug: "*glug glug glug glug glug*",
  click: "*click* Out. Dinner time, fluffy.",
  slurp: "*slurp slurp slurp slurp*",
  likes: "Look at him go. He LIKES it.",
  every: "He likes everything. That's how we got here.",
  roast: "And while the dog does his part... we eat. Pot roast.",
  munch: "*munch munch munch*",
  soup: "Mmm! Not bad. ...Could use some soup.",
  urp: "...urp.",
  comes: "Here it comes.",
  strain: "Hnnnnngh...",
  plop: "*PLOP*",
  there: "There it is. Pick it up.",
  why: "Why is it always ME?!",
  table: "Coffee table. Pomeranian.",
  ew: "Ew. Ew. EW. EWWWW. ...Got it.",
  hint: "(They got their drive back! And it's metal... The Magnus-Matic 3000 could pull that right out of his pocket!)",
  gone: "(They got their drive back... and now they're taking it to their boss!)",
};
function startFeast() {
  if (state.laxFromCart) {                                   // a bottle somebody reached up and took, but didn't use: it's back on the cart
    for (const c of characters) { const i = c.items.indexOf('laxative'); if (i >= 0) { c.items.splice(i, 1); break; } }
    setState({ laxTaken: false, laxFromCart: false });
  }
  for (const n of THUGS()) { placeNPC(n); n.roaming = true; }
  sceneChanged();
  if (activeChar().room !== 'penthouse') { finishFeast(true); return; }   // (nobody's watching: it just happens)
  giveItemId = null; currentVerb = 'Go';
  cutscene = { kind: 'feast', step: 'enough', timer: 0.6, focus: null };
}
// the roast's eaten, Norman's done his business, and the drive's in the short one's pocket
function finishFeast(quietly) {
  if (quietly) {
    const [x, y] = bowlNormanPt();
    setState({ bowlMoved: true, phPoop: { x: x + 34 * scaleAt('penthouse', y), y: y + 2 } });
    for (const n of THUGS()) { const [mx, my] = mealSeat(n); n.x = mx; n.y = my; }
  }
  setState({ feastDone: true, laxTaken: true, roastEaten: true, cartLoaded: false, taken: Object.assign({}, state.taken, { harddrive: true }) });
  leaving = { step: quietly ? 'pasture' : 'crate', timer: quietly ? 0 : 0.6 };
}
function updateFeast(dt) {
  const cs = cutscene, n = NORMAN;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  const line = (who, key, next, extra = 0) => { say(who, FEAST_LINES[key]); cs.step = next; cs.timer = lineTime(FEAST_LINES[key]) + extra; };
  switch (cs.step) {
    case 'enough': THUG.facing = THUG2.x > THUG.x ? 1 : -1; line(THUG, 'enough', 'fetch'); return;
    case 'fetch':                                  // the short one takes the bottle off the cart
      if (!npcStep(THUG2, ...mealSeat(THUG2), THUG_WALK, dt)) return;
      THUG2.facing = -1;
      setState({ laxTaken: true });
      line(THUG2, 'bottle', 'bottle');
      return;
    case 'bottle': line(THUG, 'whole', 'toBowl'); return;
    case 'toBowl':                                 // he fetches the dog's bowl; and the big one goes for the crate
      npcStep(THUG, ...cageStandPt(), THUG_WALK, dt);
      if (!npcStep(THUG2, ...bowlPourPt(), THUG_WALK, dt)) return;
      setState({ bowlCarried: true });
      cs.step = 'carry'; cs.timer = 0.4;
      return;
    case 'carry': {                                // ...out into the middle of the room, and pours
      if (!state.bowlMoved) setState({ bowlMoved: true });
      const a = npcStep(THUG2, ...bowlPourPt(), THUG_WALK, dt), b = npcStep(THUG, ...cageStandPt(), THUG_WALK, dt);
      if (!a || !b) return;
      setState({ bowlCarried: false });
      THUG2.facing = -1; THUG.facing = -1;
      line(THUG2, 'glug', 'glug', 0.3);
      return;
    }
    case 'glug':
      letNormanOut();
      n.goal = bowlNormanPt(); n.onGoal = () => { n.f = -1; };
      line(THUG, 'click', 'click');
      return;
    case 'click': {                              // Norman trots over, and the short one goes back to the roast
      const back = npcStep(THUG2, ...mealSeat(THUG2), THUG_WALK, dt);
      if (n.goal || !back) return;
      THUG2.facing = -1;
      line(n, 'slurp', 'slurp');
      return;
    }
    case 'slurp': line(THUG2, 'likes', 'likes'); return;
    case 'likes': line(THUG, 'every', 'every'); return;
    case 'every': line(THUG, 'roast', 'walk'); return;
    case 'walk':                                   // and while he drinks, they eat
      if (!stepBoth(mealSeat, THUG_WALK, dt)) return;
      THUG.facing = 1; THUG2.facing = -1;
      line(THUG2, 'munch', 'munch');
      return;
    case 'munch': setState({ roastEaten: true, cartLoaded: false }); line(THUG2, 'soup', 'soup'); return;
    case 'soup': line(n, 'urp', 'urp'); return;
    case 'urp': line(THUG, 'comes', 'comes'); return;
    case 'comes': n.squat = true; line(n, 'strain', 'strain', 0.6); return;
    case 'strain':
      setState({ phPoop: { x: n.x - n.f * 34 * scaleAt('penthouse', n.y), y: n.y + 2 } });
      playPlop();
      line(n, 'plop', 'plop', 0.4);
      return;
    case 'plop': n.squat = false; line(THUG, 'there', 'there'); return;
    case 'there': line(THUG2, 'why', 'why'); return;
    case 'why': line(THUG, 'table', 'fish'); return;
    case 'fish': {                                 // it's always him
      const p = phPoopAt(), side = p.x < THUG2.x ? 1 : -1;
      if (!npcStep(THUG2, p.x + side * 44 * p.k, p.y + 4, THUG_WALK, dt)) return;
      THUG2.facing = -side;
      line(THUG2, 'ew', 'grab');
      return;
    }
    case 'grab': {
      finishFeast(false);
      cutscene = null;
      const w = whoSees();
      if (w) say(w, hasItem(w, 'attractor') ? FEAST_LINES.hint : FEAST_LINES.gone);
      return;
    }
  }
}

// ---------- and off they go, with their drive (not a cutscene: you can still do things) ----------
let leaving = null;
const LEAVE_LINES = {
  back: "Back in the box, fluffy.",
  pasture: "And the dog? Do we... you know. Put him out to pasture?",
  later: "Not now. He's not going anywhere. We'll come back for the dog later.",
  boss: "Right now, that drive goes to the boss. Tonight. And then...",
  bye: "...goodbye, America. Heh. Heh heh heh.",
  checkout: "Checking out, gentlemen? I do hope your stay was... satisfactory?",
  stars: "Two stars.",
};
// where the two of them stand, side by side (the short one a step nearer us)
const liftPts = n => n === THUG ? elevatorDoorPh() : phPt((PH_ELEV.x0 + PH_ELEV.x1) / 2 + 34, 34);
const foyerPt = (x, y) => n => n === THUG ? [x, y] : [x + 64, y + 18];
function updateLeaving(dt) {
  const L = leaving;
  if (!L || isKO(THUG) || isKO(THUG2)) return;     // (gassed on the way out: they lie where they fell)
  if (L.timer > 0) { L.timer -= dt; return; }
  const line = (who, key, next, extra = 0) => { say(who, LEAVE_LINES[key]); L.step = next; L.timer = lineTime(LEAVE_LINES[key]) + extra; };
  const here = room => activeChar().room === room;
  switch (L.step) {
    case 'crate':                                  // Norman goes back in his crate
      if (!npcStep(THUG, ...cageStandPt(), THUG_WALK, dt)) return;
      THUG.facing = -1;
      NORMAN.goal = cageFrontPt();
      line(THUG, 'back', 'shut');
      return;
    case 'shut':
      if (NORMAN.goal) return;
      if (!L.inside) { L.inside = true; normanBackIn(); return; }
      if (NORMAN.loose) return;
      L.step = 'pasture'; L.timer = 0.8;
      return;
    case 'pasture': THUG2.facing = THUG.x > THUG2.x ? 1 : -1; THUG.facing = -THUG2.facing; line(THUG2, 'pasture', 'later'); return;
    case 'later': line(THUG, 'later', 'boss'); return;
    case 'boss': line(THUG, 'boss', 'bye'); return;
    case 'bye': line(THUG2, 'bye', 'toLift'); return;
    case 'toLift':                                 // to the elevator...
      if (!stepBoth(liftPts, THUG_WALK, dt)) return;
      for (const n of THUGS()) n.facing = -1;
      setElevator({ elevatorAt: 'penthouse', elevatorOpen: 'penthouse', elevatorCalledTo: null });
      if (here('penthouse')) playDing();
      L.step = 'board'; L.timer = 1.0;
      return;
    case 'board':                                  // ...in, and down
      for (const n of THUGS()) Object.assign(n, { room: 'lift', targetX: null, targetY: null, walkPhase: 0, depthDir: null });
      setElevator({ elevatorOpen: null });
      sceneChanged();
      L.step = 'down'; L.timer = 1.0;
      return;
    case 'down': setElevator({ elevatorAt: 'foyer' }); L.step = 'lobby'; L.timer = 2.2; return;
    case 'lobby': {                                // out into the lobby
      if (elevatorPanel) return;                   // (not while someone's choosing a floor)
      setElevator({ elevatorAt: 'foyer', elevatorOpen: 'foyer', elevatorCalledTo: null });
      if (here('foyer')) playDing();
      const [ex, ey] = elevatorDoorPt();
      for (const n of THUGS()) Object.assign(n, { room: 'foyer', x: ex + (n === THUG ? -24 : 24), y: ey, facing: -1, walkPhase: 0, targetX: null, targetY: null });
      sceneChanged();
      L.step = 'out'; L.timer = 0.6;
      return;
    }
    case 'out':
      if (!stepBoth(foyerPt(elevatorDoorPt()[0], 352), THUG_WALK, dt)) return;
      setElevator({ elevatorOpen: null });
      L.step = 'cross';
      return;
    case 'cross':                                  // across the lobby, past the desk
      if (!stepBoth(foyerPt(270, 352), THUG_WALK, dt)) return;
      if (watching(CLERK, 'foyer') && CLERK.mode === 'desk') { CLERK.facing = 1; line(CLERK, 'checkout', 'stars'); return; }
      L.step = 'door';
      return;
    case 'stars': THUG.facing = -1; line(THUG, 'stars', 'door', -0.6); return;
    case 'door':                                   // out of the front door
      if (!stepBoth(n => n === THUG ? [150, 334] : [196, 346], THUG_WALK, dt)) return;
      if (!state.frontDoorOpen) setState({ frontDoorOpen: true });
      for (const n of THUGS()) Object.assign(n, { room: 'street', x: DOOR.x + DOOR.w / 2 + (n === THUG ? 0 : -50), y: n === THUG ? 338 : 348, facing: 1 });
      sceneChanged();
      L.step = 'yard';
      return;
    case 'yard':
      if (!stepBoth(n => n === THUG ? [DOOR.x + DOOR.w / 2 + 60, 366] : [DOOR.x + DOOR.w / 2, 384], THUG_WALK, dt)) return;
      L.step = 'gate';
      return;
    case 'gate':                                   // through the gate, and away down the street
      if (!stepBoth(n => n === THUG ? [GATE_X, 366] : [GATE_X - 60, 384], THUG_WALK, dt)) return;
      L.step = 'away';
      return;
    case 'away':
      if (!stepBoth(n => n === THUG ? [WORLD_W + 300, 366] : [WORLD_W + 240, 384], THUG_WALK, dt)) return;
      for (const n of THUGS()) Object.assign(n, { room: 'gone', roaming: false, speech: null });
      setState({ thugsGone: true });
      leaving = null;
      return;
  }
}

// ---------- the metal attractor, on the short one's pocket (lab.js calls this) ----------
function stealDrive(me) {
  if (!driveCarried()) return;
  if (me.items.length >= POCKETS) { say(me, "My pockets are full!"); return; }
  me.items.push('harddrive');
  setState({ driveStolen: true });
  playCoin();
  say(me, "*fwip!* (The hard drive! Right out of his pocket... and he didn't feel a thing.)");
}

// ---------- what Norman left on the penthouse floor ----------
{ const draw = rooms.penthouse.draw;
  rooms.penthouse.draw = function () { draw.apply(this, arguments); if (state.phPoop) drawPoopPile(phPoopAt, 'harddrive'); }; }
rooms.penthouse.spots.unshift(
  { name: 'Poop', gone: () => !state.phPoop,
    get x() { const p = phPoopAt(); return p.x - 26 * p.k; }, get y() { const p = phPoopAt(); return p.y - 30 * p.k; },
    get w() { return 52 * phPoopAt().k; }, get h() { return 34 * phPoopAt().k; },
    get walkX() { return phPoopAt().x + 50; }, get walkY() { return phPoopAt().y + 6; },
    desc: "Norman's... gift. Minus one hard drive. Somebody went in there with their bare hands, and it wasn't me.",
    verbs: { 'Pick up': me => say(me, "Nope. The drive's not in there anymore. One of THEM already went in."),
             'Push': me => say(me, "With what? My SHOE? No."), 'Talk to': me => say(me, "...I'm not even going to dignify that.") } },
);
