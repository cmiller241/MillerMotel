// Getting Norman out. He's in a dog crate in the penthouse, by the couch, padlocked; the little key
// is on the counter under the TV (penthouse.js). Open the crate and he follows whoever let him out, from room
// to room (up and down in the elevator too). Get him out of the hotel, and that's the game.
//
// But the two men in black are always in the penthouse. Three ways to get them out of the way:
//   * The knockout gas (knockout.js) reaches the penthouse too, and lasts five minutes. Take the
//     maid's keycard while she's asleep (penthouse.js), ride up, and walk right past them.
//   * Hide under the room service cart (penthouse.js), and once she's left it up there, reach up and
//     pour the laxative into the pot roast. They eat, and run for the bathroom: about a minute.
//   * Rat poison, from the basement (basement.js): on the roast (from under the cart, or in the
//     kitchen while the chef's asleep), and they eat, and they don't get up again. No hurry then.
// If they're up and about and see you out in the penthouse, they put you back in the elevator (and
// Norman back in his crate, and take the key back).
//
// Countdowns for the gas and the bathroom are shown at the top of the screen (drawCountdowns).

const CAGE = { x0: 182, x1: 262, d0: 72, d1: 118, h: 54 };
const BATH_SECONDS = 60;
let phBathUntil = 0, endingAt = 0;

ITEMS.cagekey = {
  name: 'Little brass key', wscale: 0.4, the: 'a little brass key',
  desc: "A little brass key, with a tag: 'CRATE'. It's covered in white dog hair.",
  read: "The tag says 'CRATE'. On the back, in tiny letters: 'DO NOT LOSE. - THE BOSS'.",
  art() {
    ctx.strokeStyle = '#c9a646'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-10, -12, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d9b44a'; ctx.fillRect(-4, -14, 22, 4); ctx.fillRect(12, -10, 3, 5); ctx.fillRect(16, -10, 3, 4);
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(-20, -6, 10, 7); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.strokeRect(-20, -6, 10, 7);   // the tag
  },
};

// ---------- the men in black ----------
const THUGS = () => [THUG, THUG2];
function thugsAway() { return state.thugsDead || state.thugsGone || THUG.room === 'phbath' || (isKO(THUG) && isKO(THUG2)); }
function thugsWatching() { return THUG.room === 'penthouse' && !state.thugsDead && !isKO(THUG) && !THUG.roaming; }
function placeThugs() { for (const n of THUGS()) { n.roaming = false; n.room = 'penthouse'; n.targetX = n.targetY = null; n.walkPhase = 0; n.depthDir = null; placeNPC(n); } sceneChanged(); }

// ---------- putting something in the roast ----------
const SPIKE_LINES = {
  laxative: "(I reach up and pour the WHOLE bottle of LAX-O-MAX into the pot roast. *glug glug glug*)",
  poison: "(A big sprinkle of RAT-B-GONE all over the pot roast. ...Enjoy your dinner, gentlemen.)",
  kitchen: "(While the chef snores, a big sprinkle of RAT-B-GONE goes on the pot roast.)",
};
function spikeRoast(me, what, line) {
  if (state.roastEaten) { say(me, "There's nothing left of the pot roast. Just a very clean plate."); return; }
  if (state.roastSpiked) { say(me, "It's already... seasoned. Very seasoned."); return; }
  if (what === 'poison') me.items.splice(me.items.indexOf('ratpoison'), 1);
  setState({ roastSpiked: what });
  say(me, line || SPIKE_LINES[what]);
}
// in the kitchen: the rat poison on the roast in the oven, if the chef isn't looking
function poisonInKitchen(me) {
  if (!laxOrdered() || state.deliveryDone || state.cartLoaded) { say(me, "There's nothing in the oven I want to poison. Just eggs."); return; }
  if (watching(CHEF, 'kitchen')) { say(CHEF, "Hands OFF my pot roast! NOBODY seasons it but ME!"); return; }
  spikeRoast(me, 'poison', SPIKE_LINES.kitchen);
}

// ---------- they eat it: a cutscene ----------
function mealReady() {
  return state.roastSpiked && !state.roastEaten && state.deliveryDone && CART.room === 'penthouse' && thugsWatching()
    && !isKO(THUG2) && !switchOpen && !elevatorPanel && !arcade && !turning;
}
const MEAL_LINES = {
  hungry: "Enough talking. Pot roast.",
  munch: "*munch munch munch*",
  taste: { laxative: "Mmf. A little... chalky.", poison: "Hm. Tastes a little... ratty." },
  uhoh: "...Uh oh.", UHOH: "UH OH.", first: "MOVE! ME FIRST!",
  minute: "They're in the bathroom! I've only got about a minute to find the key and get Norman out of here!",
  sick: "...I don't feel so good.", sick2: "Me neither...",
  gone: "Whoa. ...They're not getting up. Okay. Now, where's that key?",
};
function startMeal() {
  for (const n of THUGS()) { placeNPC(n); n.roaming = true; }
  sceneChanged();
  if (activeChar().room !== 'penthouse') { finishMeal(true); return; }   // (nobody's watching: it just happens)
  cutscene = { kind: 'meal', step: 'hungry', timer: 0.8, focus: null };
}
function mealSeat(n) { const [x, y] = hallPt(n === THUG ? CART.x - 22 : CART.x + CART_W + 22, 0, CART.d + CART_D * 0.6); return [x, y]; }
function bathDoorPt() { const [x, y] = hallPt(MR.X0 + 34, 0, (PH_BEDROOM.d0 + PH_BEDROOM.d1) / 2 + 14); return [x, y]; }
function stepBoth(pt, speed, dt) { let done = true; for (const n of THUGS()) { const [x, y] = pt(n); if (!npcStep(n, x, y, speed, dt)) done = false; } return done; }
function whoSees() { return cartRider() && cartRider().room === 'penthouse' ? cartRider() : characters.find(c => c.room === 'penthouse' && !isDown(c) && !c.inVent); }
function finishMeal(quietly) {                     // eaten: off to the bathroom, or down for good
  setState({ roastEaten: true, cartLoaded: false });
  if (state.roastSpiked === 'laxative') {
    for (const n of THUGS()) { n.room = 'phbath'; n.roaming = false; }
    phBathUntil = tNow + BATH_SECONDS;
  } else {
    for (const n of THUGS()) { n.dead = true; n.koUntil = Infinity; n.koSide = n === THUG ? -1 : 1; n.speech = null; n.targetX = n.targetY = null; n.walkPhase = 0; }
    setState({ thugsDead: true });
  }
  sceneChanged();
  if (quietly) return;
}
function updateMeal(dt) {
  const cs = cutscene;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  const line = (n, text, next, extra = 0) => { say(n, text); cs.step = next; cs.timer = lineTime(text) + extra; };
  switch (cs.step) {
    case 'hungry': line(THUG, MEAL_LINES.hungry, 'walk'); return;
    case 'walk':
      if (!stepBoth(mealSeat, 110, dt)) return;
      THUG.facing = 1; THUG2.facing = -1;
      line(THUG2, MEAL_LINES.munch, 'taste');
      return;
    case 'taste': line(THUG, MEAL_LINES.taste[state.roastSpiked], state.roastSpiked === 'laxative' ? 'uhoh' : 'sick', 0.6); return;
    case 'uhoh': line(THUG2, MEAL_LINES.uhoh, 'UHOH'); return;
    case 'UHOH': line(THUG, MEAL_LINES.UHOH, 'run', -0.6); say(THUG2, MEAL_LINES.first); return;
    case 'run':                                    // to the bathroom, as fast as they can
      if (!stepBoth(bathDoorPt, 260, dt)) return;
      finishMeal();
      cs.step = 'minute'; cs.timer = 0.8;
      return;
    case 'minute': { const w = whoSees(); if (w) say(w, MEAL_LINES.minute); cutscene = null; return; }
    case 'sick': line(THUG, MEAL_LINES.sick, 'sick2'); return;
    case 'sick2': line(THUG2, MEAL_LINES.sick2, 'fall'); return;
    case 'fall':                                   // *thud* *thud*
      finishMeal();
      cs.step = 'gone'; cs.timer = 1.6;
      return;
    case 'gone': { const w = whoSees(); if (w) say(w, MEAL_LINES.gone); cutscene = null; return; }
  }
}

// ---------- caught: they put you back in the elevator ----------
function startCaught(me) {
  if (state.normanFree && NORMAN.room === 'penthouse') {          // and Norman goes back in his crate
    setState({ normanFree: false });
    NORMAN.follow = null; NORMAN.speech = null;
  }
  for (const c of characters) if (hasItem(c, 'cagekey') && (c === me || c.room === 'penthouse')) {   // ...and they take their key back
    c.items.splice(c.items.indexOf('cagekey'), 1);
    setState({ taken: Object.assign({}, state.taken, { cagekey: false }) });
  }
  me.targetX = me.targetY = null; me.path = null; me.onArrive = null;
  setElevator({ elevatorAt: 'penthouse', elevatorOpen: 'penthouse', elevatorCalledTo: null });
  for (const n of THUGS()) n.facing = me.x > n.x ? 1 : -1;
  giveItemId = null; currentVerb = 'Go';
  cutscene = { kind: 'bounce', step: 'caught', timer: 0.3, focus: null, who: me, caught: true };
}

// ---------- tied up ----------
// Caught (penthouse.js: updateBounce), they're tied up with the curtain cord, gagged with a sock, and
// left lying on the floor, in a row along the front of the room. Anyone else can untie them, once the
// men are out of the way (asleep, in the bathroom, or worse), or they'd be tied up next.
const TIED_SPOTS = [560, 680, 450, 760, 340];
const TIED_D = 160;
function tieUp(me) {
  if (me.carrying) unstack(me);
  const used = characters.filter(c => c.tied && c.room === 'penthouse').map(c => c.tiedSlot);
  const slot = TIED_SPOTS.findIndex((x, i) => !used.includes(i));
  Object.assign(me, { tied: true, tiedSlot: slot, koSide: 1, targetX: null, targetY: null, path: null, path3: null, onArrive: null,
                      walkPhase: 0, depthDir: null, danceUntil: 0, pose: null });
  [me.x, me.y] = hallPt(TIED_SPOTS[Math.max(0, slot)], 0, TIED_D);
  playRope();
  sceneChanged();
}
function untie(me, other) {
  const go = () => {
    if (!other.tied) return;
    other.tied = false; other.tiedSlot = null;
    other.y -= 4;
    sceneChanged();
    say(me, "Hold still... there! You're free!");
    setTimeout(() => say(other, { Dad: "Thanks! Ugh. That sock tasted like a foot. A big foot.", Mom: "Thank you! I am going to need a LOT of mouthwash.",
      Anthony: "Thanks! I've been humming the same three notes for an hour.", Ava: "Thank you! My nose itched the WHOLE time.",
      Adriana: "Thanks! Theory: that was not a clean sock." }[other.name] || "Thanks!"), 1800);
  };
  if (Math.abs(me.x - other.x) < 70 * charScale(other) && Math.abs(me.y - other.y) < 30) { go(); return; }
  walkTo(me, other.x + (me.x < other.x ? -70 : 70) * charScale(other), other.y + 6, go);
}
function tiedClick(me, other, verb) {
  if (verb === 'What is') { say(me, "Tied up with curtain cord, with a sock stuffed in their mouth, lying on the floor."); return; }
  if (verb === 'Talk to') { say(me, "Are you okay?"); setTimeout(() => say(other, "Get me out of these ropes!"), 1300); return; }
  if (['Open', 'Pull', 'Use', 'Pick up', 'Fix', 'Unlock', 'Loot', 'Push'].includes(verb)) { untie(me, other); return; }
  if (verb === 'Go') { walkTo(me, other.x + (me.x < other.x ? -70 : 70) * charScale(other), other.y + 6); return; }
  say(me, "They need untying, not that.");
}
function playRope() {                                              // *zzzip* ...*zzzip*
  const ac = getAudio();
  if (!ac) return;
  for (const t0 of [0, 0.35, 0.7]) {
    const len = 0.22, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1800; g.gain.value = 0.25;
    src.connect(bp).connect(g).connect(ac.destination); src.start(ac.currentTime + 0.02 + t0);
  }
}
function drawGameOver() {
  const u = Math.min(1, (tNow - endingAt) / 1.5);
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,16,' + (0.85 * u) + ')'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = u; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = UI_FONT(56); ctx.fillStyle = '#ff8a6a'; ctx.fillText('CAUGHT!', W / 2, H / 2 - 90);
  ctx.font = UI_FONT(24); ctx.fillStyle = '#f4f0e6'; ctx.fillText("The whole family's tied up in the penthouse.", W / 2, H / 2 - 20);
  ctx.font = UI_FONT(18); ctx.fillStyle = '#c8c0d8'; ctx.fillText("Nobody's left to untie anybody. Poor Norman.", W / 2, H / 2 + 20);
  if (tNow - endingAt > 2) { ctx.font = UI_FONT(16); ctx.fillStyle = '#a8a0b8'; ctx.fillText('Click to try again', W / 2, H - 40); }
  ctx.restore();
}

// the key's spot, on the counter under the TV (in front of the counter's own spot)
rooms.penthouse.spots.splice(rooms.penthouse.spots.findIndex(s => s.name === 'Counter'), 0,
  itemSpot('cagekey', () => { const [x, y] = hallPt(PH_KEY.x, PH_CONSOLE.h, PH_KEY.d); return { x, y, k: 1 / hallZ(PH_KEY.d) }; },
    () => { const [x, y] = hallPt(PH_CONSOLE.x0 - 40, 0, PH_KEY.d + 30); return { x, y }; }, { verbs: { 'Pick up': me => takeCageKey(me) } }));

// ---------- the crate, the key and Norman ----------
function searchCouch(me) {
  say(me, "Under the cushions: white fur, a TV remote, and half a dog biscuit. SO much fur.");
}
// the key, on the counter under the TV
function takeCageKey(me) {
  if (state.taken.cagekey) { say(me, "There's nothing else on the counter."); return; }
  pickUpItem(me, 'cagekey');
}
function openCage(me, item) {
  if (state.normanFree) { say(me, "It's open. Norman's out!"); return; }
  if (item && item !== 'cagekey') { say(me, "That won't open the padlock."); return; }
  if (!hasItem(me, 'cagekey')) { say(me, "It's padlocked. The key's got to be around here somewhere."); return; }
  setState({ normanFree: true });
  const [x, y] = hallPt((CAGE.x0 + CAGE.x1) / 2 + 20, 0, CAGE.d1 + 22);
  Object.assign(NORMAN, { room: 'penthouse', x, y, f: 1, mode: 'follow', follow: me, phase: 0, moving: false });
  playYip(3);
  say(me, "*Click!* NORMAN! Come on, buddy. Let's get you out of here!");
  setTimeout(() => say(NORMAN, "WOOF! WOOF! WOOF!"), 1600);
}
function talkToNormanCaged(me) {
  say(me, "Norman! It's okay, buddy. We're getting you out of there!");
  setTimeout(() => { say(NORMAN, "Woof!"); playYip(1); }, 1500);
}
// following: a little way behind whoever let him out, wherever they go
function updateNorman(dt) {
  const n = NORMAN;
  if (n.speech && (n.speechTimer -= dt) <= 0) n.speech = null;
  if (n.loose) { updateLooseNorman(dt); return; }   // (out of his crate for a while, with the men in black: feast.js)
  if (!state.normanFree || !n.follow) return;
  if (n.hold) { n.moving = false; return; }       // (staying put: agent.js)
  const c = n.follow;
  const behind = () => { const s = charScale(c), f = c.facing || 1; return [c.x - f * 58 * s, c.y + 5]; };
  if (c.inVent) { n.moving = false; return; }    // (Adriana's up in the air ducts: he waits for her: vents.js)
  if (n.room !== c.room) {                        // they've gone through a door, or up or down in the elevator: so has he
    n.room = c.room;
    n.since = tNow;                               // (when he came in: agent.js)
    [n.x, n.y] = behind();
    if (c.room === 'upstairs') { const p = c.p3 || { x: 0, z: HALL.HZ1 + 110 }, { x, z } = hallClamp(p.x - 50, p.z - 40); n.p3 = { x, z }; n.moving = false; syncHallPerson(n); }
    return;
  }
  if (c.room === 'upstairs') { followInHall(n, c, dt); return; }   // (the hall's 3D: he walks its floor plan)
  const [tx, ty] = behind(), dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
  const step = Math.min((240 + 80 * Math.min(1, d / 200)) * WALK_SPEED * charScale(c), d * 5) * dt;   // (easing in as he closes up: he keeps pace, not dashing and stopping)
  // (steady, not jittery: he sets off once he's dropped a little way behind, and keeps going till he's caught up;
  // his legs go round with the ground he covers; and he only turns round for a real change of direction)
  if (!n.moving && d > 16) n.moving = true;
  if (n.moving && d < 2) { n.moving = false; n.phase = 0; }
  if (!n.moving) { if (Math.abs(c.x - n.x) > 12) n.f = c.x > n.x ? 1 : -1; return; }   // (stood still: looking at them)
  const moved = Math.min(d, step);
  if (Math.abs(dx) > 10 && Math.abs(dx) > moved * 0.5) n.f = dx > 0 ? 1 : -1;
  if (d <= step) { n.x = tx; n.y = ty; } else { n.x += dx / d * step; n.y += dy / d * step; }
  n.phase += moved / (5 * scaleAt(n.room, n.y) * 1.15);
}
// in the hall upstairs: he trots after them on its floor plan (n.p3), staying a little way behind
function followInHall(n, c, dt) {
  if (!c.p3 || !n.p3) return;
  const dx = c.p3.x - n.p3.x, dz = c.p3.z - n.p3.z, d = Math.hypot(dx, dz), gap = 60;
  if (!n.moving && d > gap + 20) n.moving = true;
  if (n.moving && d <= gap) { n.moving = false; n.phase = 0; }
  if (n.moving) {
    const moved = Math.min(d - gap, (260 + 80 * Math.min(1, d / 200)) * WALK_SPEED * dt);
    const { x, z } = hallClamp(n.p3.x + dx / d * moved, n.p3.z + dz / d * moved);    // (round the stairwell, not across it)
    n.p3 = { x, z };
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dz) * 0.3) n.f = dx > 0 ? 1 : -1;
    n.phase += moved / (5 * 1.15);
  } else if (Math.abs(dx) > 12) n.f = dx > 0 ? 1 : -1;
  syncHallPerson(n);                              // (his screen spot, for his barks)
}
function drawFollowNorman() {
  const n = NORMAN, k = scaleAt(n.room, n.y) * 1.15;
  ctx.save();
  ctx.translate(n.x, n.y); ctx.scale(k * n.f, k);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(2, 0, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (n.squat) { ctx.translate(Math.sin(tNow * 40) * 0.8, 5); ctx.scale(1.04, 0.86); }   // hunched over, straining (agent.js)
  drawPomSide(n.phase, n.moving);
  ctx.restore();
}

// ---------- the crate, drawn in the penthouse (drawPenthouse calls this) ----------
function drawCage() {
  const C = CAGE;
  if (typeof TAPE_VIEW !== 'undefined' && TAPE_VIEW.on ? TAPE_VIEW.normanIn : !state.normanFree && !NORMAN.loose) {   // Norman, inside, looking out at us (on the security tape: once he's caught)
    const [nx, ny] = hallPt((C.x0 + C.x1) / 2 - 4, 0, (C.d0 + C.d1) / 2 + 6), k = scaleAt('penthouse', ny) * 1.05;
    ctx.save(); ctx.translate(nx - 24 * k, ny); ctx.scale(k, k); drawPomSide(0, false); ctx.restore();
  }
  mrQuad([[C.x0, 0, C.d0], [C.x1, 0, C.d0], [C.x1, 0, C.d1], [C.x0, 0, C.d1]], 'rgba(60,60,70,0.6)');   // its tray
  ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 2;
  const bar = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  for (let x = C.x0; x <= C.x1 + 0.1; x += (C.x1 - C.x0) / 8) { bar(hallPt(x, 0, C.d1), hallPt(x, C.h, C.d1)); bar(hallPt(x, C.h, C.d0), hallPt(x, C.h, C.d1)); }   // the front, and the roof
  for (let d = C.d0; d <= C.d1 + 0.1; d += (C.d1 - C.d0) / 5) bar(hallPt(C.x1, 0, d), hallPt(C.x1, C.h, d));                                                    // the side we can see
  for (const h of [0, C.h * 0.5, C.h]) { bar(hallPt(C.x0, h, C.d1), hallPt(C.x1, h, C.d1)); bar(hallPt(C.x1, h, C.d0), hallPt(C.x1, h, C.d1)); }
  const dx0 = C.x0 + 22, dx1 = C.x1 - 22;                                                                                                            // the door
  if (state.normanFree && !(typeof TAPE_VIEW !== 'undefined' && TAPE_VIEW.on)) {                                                                     // ...swung open
    ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 2.5;
    const a = hallPt(dx1, 0, C.d1), b = hallPt(dx1, C.h - 6, C.d1), c2 = hallPt(dx1 + 18, C.h - 6, C.d1 + 26), d2 = hallPt(dx1 + 18, 0, C.d1 + 26);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath(); ctx.stroke();
  } else {
    ctx.strokeStyle = '#4a4a56'; ctx.lineWidth = 3;
    const [rx, ry, rw, rh] = mrRect(dx0, dx1, 2, C.h - 6, C.d1); ctx.strokeRect(rx, ry, rw, rh);
    const [px, py] = hallPt(dx1 - 4, C.h * 0.5, C.d1 + 2), k = 1 / hallZ(C.d1);   // the padlock
    ctx.fillStyle = '#d9b44a'; ctx.fillRect(px - 5 * k, py - 2 * k, 10 * k, 9 * k);
    ctx.strokeStyle = '#a8842a'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(px, py - 2 * k, 3.5 * k, Math.PI, 0); ctx.stroke();
  }
}

// ---------- the countdowns, at the top of the screen ----------
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function drawCountdowns() {
  const lines = [];
  if (tNow < koEndsAt) lines.push(['Knockout gas wears off in ' + fmtTime(koEndsAt - tNow), '#a8e890']);
  if (THUG.room === 'phbath') lines.push(['The men come out of the bathroom in ' + fmtTime(phBathUntil - tNow), '#ffb070']);
  lines.forEach(([text, col], i) => {
    ctx.save();
    ctx.font = UI_FONT(16); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 28, x = W / 2 - w / 2, y = 8 + i * 34;
    panelRRect(ctx, x, y, w, 28, 8); ctx.fillStyle = 'rgba(16,12,24,0.82)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = col; ctx.fillText(text, W / 2, y + 15);
    ctx.restore();
  });
}

// ---------- out of the hotel: the end ----------
const END_LINES = { out: "WE DID IT! Norman's out!", woof: "WOOF! WOOF! WOOF!", home: "Come on, everybody. Let's go home." };
function startEnding(c) {
  giveItemId = null; currentVerb = 'Go';
  cutscene = { kind: 'ending', step: 'out', timer: 0.6, focus: null, who: c };
}
function updateEnding(dt) {
  const cs = cutscene;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  switch (cs.step) {
    case 'out': say(cs.who, END_LINES.out); cs.step = 'woof'; cs.timer = lineTime(END_LINES.out); return;
    case 'woof': say(NORMAN, END_LINES.woof); playYip(3); cs.step = 'home'; cs.timer = lineTime(END_LINES.woof); return;
    case 'home': say(cs.who, END_LINES.home); cs.step = 'end'; cs.timer = lineTime(END_LINES.home); return;
    case 'end': cutscene = null; endingAt = tNow; setState({ gameWon: true }); return;
  }
}
function drawEnding() {
  const u = Math.min(1, (tNow - endingAt) / 1.5);
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,16,' + (0.85 * u) + ')'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = u; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = UI_FONT(64); ctx.fillStyle = '#ffd36a'; ctx.fillText('THE END', W / 2, H / 2 - 110);
  const agent = state.endingKind === 'agent';                       // (Harold got the chip: agent.js)
  ctx.font = UI_FONT(26); ctx.fillStyle = '#f4f0e6'; ctx.fillText(agent ? "Norman saved America!" : "Norman is safe, and on his way home.", W / 2, H / 2 - 40);
  ctx.font = UI_FONT(18); ctx.fillStyle = '#c8c0d8';
  ctx.fillText(agent ? (state.thugsDead ? "(The two men in black never left the penthouse. Norman got a medal. He ate that, too.)"
                       : state.feastDone ? "(The two men in black led the agents straight to their boss. Norman got a medal. He ate that, too.)"
                       : "(The two men in black left the motel in handcuffs. Norman got a medal. He ate that, too.)")
              : state.feastDone ? (state.driveStolen ? "(Those two men in black are in for a BIG surprise when they get to their boss.)" : "(The two men in black got away with their hard drive. Somewhere out there, America is in big trouble.)")
              : "(And those two men in black never did get their hard drive back.)", W / 2, H / 2);
  ctx.save(); ctx.translate(W / 2 - 30, H / 2 + 120); ctx.scale(1.6, 1.6); drawPomSide(tNow * 8, true); ctx.restore();   // a happy dog, running home
  if (tNow - endingAt > 2) { ctx.font = UI_FONT(16); ctx.fillStyle = '#a8a0b8'; ctx.fillText('Click to play again', W / 2, H - 40); }
  ctx.restore();
}
function endingClick() { if (tNow - endingAt > 2 && typeof location !== 'undefined' && location.reload) location.reload(); }

// ---------- every frame ----------
function updateEscape(dt) {
  updateNorman(dt);
  if (state.gameWon || state.gameOver || cutscene) return;
  if (characters.every(c => c.tied)) { setState({ gameOver: true }); endingAt = tNow; return; }   // nobody left to untie anybody
  if (poopReady()) { startPoop(); return; }                           // Norman, meeting Harold (agent.js)
  if (THUG.room === 'phbath' && tNow >= phBathUntil) {                // out of the bathroom, a little pale
    placeThugs();
    if (activeChar().room === 'penthouse') say(THUG, "...We will never speak of this.");
  }
  if (mealReady()) { startMeal(); return; }
  if (feastReady()) { startFeast(); return; }                         // nobody did anything about that roast (feast.js)
  updateLeaving(dt);                                                  // ...and off they go, with their drive
  if (thugsWatching()) {                                              // anyone out in the open up there gets caught
    const me = characters.find(c => c.room === 'penthouse' && !c.underCart && !c.inVent && !isDown(c));
    if (me) { startCaught(me); return; }
  }
  if (state.normanFree && NORMAN.follow && !HOTEL_ROOMS.includes(NORMAN.room) && rooms[NORMAN.room]) startEnding(NORMAN.follow);
}

// ---------- the spots ----------
rooms.penthouse.spots.unshift(
  { name: 'Dog crate', get x() { return mrRect(CAGE.x0, CAGE.x1 + 10, 0, CAGE.h + 4, CAGE.d1)[0]; }, get y() { return mrRect(CAGE.x0, CAGE.x1, 0, CAGE.h + 4, CAGE.d1)[1]; },
    get w() { return mrRect(CAGE.x0, CAGE.x1 + 10, 0, CAGE.h + 4, CAGE.d1)[2]; }, get h() { return mrRect(CAGE.x0, CAGE.x1, 0, CAGE.h + 4, CAGE.d1)[3]; },
    get walkX() { return hallPt((CAGE.x0 + CAGE.x1) / 2 + 30, 0, CAGE.d1 + 30)[0]; }, get walkY() { return hallPt(0, 0, CAGE.d1 + 30)[1]; },
    suggest: () => state.normanFree ? 'What is' : 'Open',
    get desc() { return state.normanFree ? "The dog crate. Empty, and the door's wide open." : "A dog crate, with a padlock on the door. And inside... NORMAN! He's wagging so hard his whole back end is going."; },
    verbs: { 'Open': openCage, 'Unlock': openCage, 'Use': openCage, 'Pull': openCage,
             'Talk to': me => state.normanFree ? say(me, "He's out! He's right here!") : talkToNormanCaged(me),
             'Pick up': me => say(me, state.normanFree ? "It's just a crate now." : "With Norman in it? He weighs as much as a bowling ball. A big, fluffy bowling ball."),
             'Push': me => say(me, "It's too heavy to move. I need to get it OPEN.") } },
);
