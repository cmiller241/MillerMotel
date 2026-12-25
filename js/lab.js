// Room 2, upstairs: the lab. A scientist has turned his motel room into a laboratory, and he's been
// at his workbench for three days straight. He's starving. Give him something to eat (the moldy
// birthday cake from the basement shelf: he's past caring) and he'll give you his invention, the
// Magnus-Matic 3000: a metal attractor, patent pending.
// Use it, and every loose bit of metal in the room comes flying to you: the quarters lying about
// (quarters.js), if there's room in your pockets for them, and, in the lobby, the green key off the
// security guard's belt. (The green key opens the green door at the side of the motel: security.js.)
// Once the knockout gas has gone into the vents (knockout.js), he works out what it was, and how to make
// more: moldy fruit (Room 3), perfume (Desiree's, in Room 12) and a rubber duck (the pool). Bring him all
// three and he brews you a second bag. Not before: until then, he's no use for any of it.
// Its door is on the hall's right wall, so (like Room 6) the door is in this room's left wall.
// Built like Room 9 (the same box, MR).

const R2_DOOR = { d0: 55, d1: 125, h: 190 };               // in the left wall
const R2_HALL_AT = 260;                                     // its door along the hall's right wall (hall.js)
const R2_BENCH = { x0: 232, x1: 432, d0: 0, d1: 42, h: 82 };       // the workbench, against the back wall
const R2_BOARD = { x0: 452, x1: 606, h0: 112, h1: 214 };           // the chalkboard
const R2_COIL = { x: 640, d: 26 };                                  // a Tesla coil, crackling away
const R2_BED = { x0: 676, x1: 790, d: 100 };                        // the bed, buried in blueprints
const R2_GADGET = { x: 392, d: 22 };                                // the Magnus-Matic, on the bench
const SCIENTIST = {
  name: 'Scientist', room: 'lab', at: { x: 476, d: 118 }, x: 0, y: 0, facing: -1, talks: 0, speechColor: '#b8f0a0',
  colors: { shirt: '#4a6a8a', pants: '#3a3a46', coat: '#f2f2ee', skin: '#e8c4a0', shoe: '#2a2018', tie: '#8a2a2a' },   // a lab coat over a blue shirt and tie
  dims: makeDims({ head: 24, body: 46, upperArm: 27, lowerArm: 25, armW: 11, torsoW: 0.5, waist: 0.86, hand: 10,
                   thigh: 42, shin: 40, legW: 13, footW: 24, footH: 9 }),
  face: { style: 'classic', eyes: 'open', brows: 'worried', mouth: 'o', nose: 'big', glasses: true,
          hair: { color: '#f2f2f4', kind: 'wild' } },                                      // bald on top, white tufts sticking out every which way
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(SCIENTIST);

// ---------- his invention, and the key it gets you ----------
// On the bench it's under a force field: a shimmering blue dome. Only he can switch it off (he does, when he's fed).
function drawForceField(x, y, k) {
  const rx = 30 * k, ry = 34 * k, t = tNow;
  glow(() => {
    ctx.fillStyle = 'rgba(120,210,255,' + (0.16 + 0.05 * Math.sin(t * 3)).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(170,235,255,0.75)'; ctx.lineWidth = 1.5 * k;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, rx, 5 * k, 0, 0, Math.PI * 2); ctx.stroke();                 // its base, a ring on the bench
    ctx.strokeStyle = 'rgba(200,245,255,0.5)'; ctx.lineWidth = 1 * k;                             // a band of light, sweeping up and over
    const u = (t * 0.6) % 1, by = y - ry * u;
    const half = rx * Math.sqrt(Math.max(0, 1 - u * u));
    ctx.beginPath(); ctx.ellipse(x, by, half, 3 * k * (1 - u), 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 5; i++) {                                                                   // a few sparks
      const a = Math.PI + ((t * 0.7 + i / 5) % 1) * Math.PI;
      ctx.fillStyle = 'rgba(220,250,255,0.8)'; ctx.fillRect(x + Math.cos(a) * rx - k, y + Math.sin(a) * ry - k, 2 * k, 2 * k);
    }
  });
}
ITEMS.attractor = {
  name: 'Metal attractor', wscale: 0.6, the: 'the Magnus-Matic 3000',
  desc: "The Magnus-Matic 3000: a metal attractor. PATENT PENDING. Point it, press the button, and every loose bit of metal in the room comes flying.",
  read: "'MAGNUS-MATIC 3000. PATENT PENDING. DO NOT POINT AT FILLINGS.'",
  verbs: { 'Use': me => useAttractor(me), 'Turn on': me => useAttractor(me), 'Push': me => useAttractor(me),
           'Turn off': me => say(me, "It's off. It only goes when I press the button.") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.fillStyle = '#5a5a66'; roundRectPath(-6, -14, 12, 14, 2); ctx.fill(); ctx.stroke();   // the handle
    ctx.fillStyle = '#d83a2a';                                                                  // a horseshoe magnet
    ctx.beginPath(); ctx.moveTo(14, -40); ctx.lineTo(14, -26); ctx.arc(0, -26, 14, 0, Math.PI); ctx.lineTo(-14, -40); ctx.lineTo(-7, -40); ctx.lineTo(-7, -26);
    ctx.arc(0, -26, 7, Math.PI, 0, true); ctx.lineTo(7, -40); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d8dce4'; ctx.fillRect(-14, -44, 7, 5); ctx.fillRect(7, -44, 7, 5);       // its silver tips
    ctx.strokeRect(-14, -44, 7, 5); ctx.strokeRect(7, -44, 7, 5);
    circle(0, -8, 2.5, '#40e070');                                                             // the button
  },
};
ITEMS.greenkey = {
  name: 'Green key', wscale: 0.5, the: 'a green key',
  desc: "A big key, painted bright green. It flew right off the security guard's belt. Green, like... a green door?",
  read: "Stamped on it: 'SEC'.",
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.fillStyle = '#3ac85a';
    ctx.beginPath(); ctx.arc(-12, -16, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#16121e'; ctx.beginPath(); ctx.arc(-12, -16, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3ac85a'; ctx.fillRect(-4, -19, 24, 6); ctx.strokeRect(-4, -19, 24, 6);
    ctx.fillRect(12, -13, 4, 7); ctx.strokeRect(12, -13, 4, 7); ctx.fillRect(18, -13, 3, 5); ctx.strokeRect(18, -13, 3, 5);
  },
};

// ---- things flying through the air to you ----
// each: the room, where it starts (from(): { x, y, k }), the item it looks like, when it set off, and what happens when it lands
const PULLS = [];
const PULL_SECS = 0.75;
function pullTo(me, from, id, delay, onLand) { PULLS.push({ room: me.room, me, from: from(), id, t0: tNow + delay, onLand }); }
function updatePulls() {
  for (const p of PULLS.slice()) if (tNow - p.t0 >= PULL_SECS) { PULLS.splice(PULLS.indexOf(p), 1); p.onLand(); }
}
function pullHand(me) { const s = charScale(me); return { x: me.x + (me.facing || 1) * 22 * s, y: me.y - me.dims.height * 0.5 * s, k: s }; }
function drawPulls(room) {
  for (const p of PULLS) {
    if (p.room !== room || tNow < p.t0) continue;
    const u = clamp((tNow - p.t0) / PULL_SECS, 0, 1), e = u * u, to = pullHand(p.me);     // slow at first, then faster and faster: *THWACK*
    const x = p.from.x + (to.x - p.from.x) * e, y = p.from.y + (to.y - p.from.y) * e - Math.sin(u * Math.PI) * 30;
    ctx.save(); ctx.translate(x, y); ctx.rotate(u * 9);
    drawItemArt(p.id, 0, 12, (p.from.k + (to.k - p.from.k) * e) * ITEMS[p.id].wscale * ITEM_BOOST);
    ctx.restore();
  }
}
// in pockets: one slot for the quarters (if there isn't one yet), one for anything else
function useAttractor(me) {
  if (PULLS.some(p => p.me === me)) return;
  playWhirr();
  const room = me.room, pulls = [];
  let free = POCKETS - me.items.length, full = [];
  const coins = QUARTERS.filter(q => q.room === room && !state.taken[q.id]);
  if (coins.length) {
    if (!hasItem(me, 'quarter') && free < 1) full.push('the quarters');
    else {
      if (!hasItem(me, 'quarter')) free--;
      coins.forEach((q, i) => pulls.push(() => pullTo(me, q.at, q.id, i * 0.15, () => {
        if (state.taken[q.id]) return;
        setState({ taken: Object.assign({}, state.taken, { [q.id]: true }) });
        addQuarters(me, 1); playCoin();
      })));
    }
  }
  const guardHere = GUARD.room === room && !state.greenKeyTaken && room === 'foyer';
  if (guardHere) {
    if (free < 1) full.push('something on the guard\'s belt');
    else pulls.push(() => pullTo(me, () => { if (!GUARD.roaming) placeNPC(GUARD); const s = charScale(GUARD); return { x: GUARD.x, y: GUARD.y - GUARD.dims.height * 0.42 * s, k: s }; },
      'greenkey', 0.3, () => {
        if (me.items.length >= POCKETS) { say(me, "My pockets are full!"); return; }
        me.items.push('greenkey');
        setState({ greenKeyTaken: true });
        playCoin();
        say(me, "*THWACK!* Whoa! A green key just shot right off the guard's belt!");
        if (!isKO(GUARD)) {
          setTimeout(() => say(GUARD, "...Huh? My key ring just-- HEY. Where'd my green key go?"), 2600);
          setTimeout(() => say(GUARD, "...Eh. Nobody ever goes in that side door anyway."), 5800);
        }
      }));
  }
  const driveHere = driveCarried() && THUG2.room === room;          // the men in black, off with their drive (feast.js)
  if (driveHere) {
    if (free < 1) full.push("something in that man's pocket");
    else { free--; pulls.push(() => pullTo(me, () => { const s = charScale(THUG2); return { x: THUG2.x, y: THUG2.y - THUG2.dims.height * 0.4 * s, k: s }; }, 'harddrive', 0.7, () => stealDrive(me))); }
  }
  const haroldKey = HAROLD.room === room && !state.taken.casekey;    // the little brass key in Harold's pocket (his suitcase: room4.js)
  if (haroldKey) {
    if (free < 1) full.push("something in Harold's pocket");
    else { free--; pulls.push(() => pullTo(me, () => { if (!HAROLD.roaming) placeNPC(HAROLD); const s = charScale(HAROLD); return { x: HAROLD.x, y: HAROLD.y - HAROLD.dims.height * 0.45 * s, k: s }; },
      'casekey', 0.3, () => {
        if (state.taken.casekey) return;
        if (me.items.length >= POCKETS) { say(me, "My pockets are full!"); return; }
        me.items.push('casekey');
        setState({ taken: Object.assign({}, state.taken, { casekey: true }) });
        playCoin();
        say(me, "*THWACK!* Whoa! A little brass key just shot right out of Harold's pocket!");
        if (!isKO(HAROLD)) {
          setTimeout(() => say(HAROLD, "Goodness! What on earth-- ...Was that my KEY? Did my key just jump into your HAND?"), 2600);
          setTimeout(() => say(HAROLD, "...The Lord works in mysterious ways. Just... don't go opening anything, friend."), 6400);
        }
      })); }
  }
  if (full.length) {
    say(me, "*WHIRRRR*... " + full.join(' and ').replace(/^./, ch => ch.toUpperCase()) + (full.length > 1 ? " are" : full[0] === 'the quarters' ? " are" : " is") + " tugging toward me... but my pockets are full.");
    if (!pulls.length) return;
  }
  if (!pulls.length) {
    if (room === 'lab' && watching(SCIENTIST, 'lab')) say(SCIENTIST, "Not in HERE! Everything in my lab is bolted down. I learned that the hard way.");
    else say(me, "*WHIRRRR*... Nothing. No loose metal around here.");
    return;
  }
  for (const go of pulls) go();
  if (driveHere && !full.length) say(me, "*WHIRRRR*...");
  else if (!full.length && !guardHere && !haroldKey) say(me, coins.length > 1 ? "*WHIRRRR*... *clink! clink!* Ha! Quarters!" : "*WHIRRRR*... *CLINK!* Ha! A quarter! It works!");
  else if (!full.length) say(me, "*WHIRRRR*...");
}
// a rising electric hum
function playWhirr() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.9);
  o2.type = 'square'; o2.frequency.setValueAtTime(93, t); o2.frequency.exponentialRampToValueAtTime(426, t + 0.9);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.1); g.gain.setValueAtTime(0.05, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  o.connect(g); o2.connect(g); g.connect(ac.destination); o.start(t); o2.start(t); o.stop(t + 1.15); o2.stop(t + 1.15);
}

// ---------- the scientist ----------
const SCI_TALK = [
  ["Hi! Have you seen a dog? Big, white, fluffy?", "A dog? I haven't seen anything but this workbench in three days. And I haven't eaten in two."],
  ["What are you working on?", "The Magnus-Matic 3000! A metal attractor. PATENT PENDING. Press the button and every loose bit of metal in the room comes flying to you. Coins! Keys! Spoons! Even drives and microchips!"],
  ["Are you okay? You look a little pale.", "I'm STARVING. I'd trade anything for a bite of food. Anything! ...Even the Magnus-Matic."],
  ["Why don't you just go get something to eat?", "And leave my work? The only time I leave this room is to go up on the roof and look at the stars. Besides, the vending machine ate my last dollar. Out of spite, I think."],
  ["What's in the fish bowl?", "Pygocentrus nattereri! The red-bellied piranha. Forty-one teeth apiece, interlocking, like a zipper. They replace them a quarter at a time, all their lives. MAGNIFICENT."],
];
const SCI_TALK_FED = [
  ["How's the cake sitting?", "Like a brick. A fuzzy, delicious brick. Thank you again!"],
  ["Any tips for the Magnus-Matic?", "Just press the button. It pulls in every loose bit of metal in the room. Keys come right off a key ring! Drives and microchips, too: anything with metal in it. Mind your fillings."],
  ["Have you seen a dog?", "Still no. But if he's wearing a metal tag, you'll know about it. Ha!"],
  ["Tell me about the piranhas.", "Contrary to popular belief, Pygocentrus doesn't strip a cow to the bone in seconds. It takes MINUTES. ...They're mostly scavengers. Mostly."],
  ["Do they bite?", "Their bite force, for their size, is among the strongest of any bony fish. So: yes. Enthusiastically."],
];
// after the first gas, and till he's made the second: what he needs, and what he's got so far
const SCI_INGREDIENTS = [['fruit', 'something moldy'], ['perfume', 'the perfume'], ['duck', 'a rubber duck']];
function sciStillNeeds() { return SCI_INGREDIENTS.filter(([id]) => !state.sciGot[id]).map(([, n]) => n); }
function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function sciTalkGas() {
  const got = SCI_INGREDIENTS.filter(([id]) => state.sciGot[id]).length;
  return [
    ["Are you okay? Did you get sleepy a while ago?", "Sleepy?! I woke up face down on a blueprint with lavender up my nose! Somebody pumped a sedative through the vents. Diethyl-lavendrine, if my nose is right. And my nose is ALWAYS right."],
    ["Could you make more of it?", "More? Child's play! Three things. Spores: something good and moldy, fruit ideally. A carrier: perfume, the stronger the better. And rubber, to seal it in: a rubber duck. Don't ask why a duck. It's ALWAYS a duck."],
    ["Where would I find all that?", "Mold? Somebody up here hasn't thrown anything out since spring: I can smell it through the wall. Perfume? The movie star in Room 12 wears enough for a whole cinema. And a duck... try the pool. There's always a duck at a pool."],
    ["How's the recipe coming?", got === 0 ? "Coming? It hasn't STARTED. I need something moldy, the perfume and a rubber duck. Bring them here and stand back."
                                           : "So far, so smelly. I still need " + andList(sciStillNeeds()) + "."],
  ].concat(state.sciFed ? [] : SCI_TALK.slice(1, 3));     // (and he's still starving, if nobody's fed him)
}
function talkToScientist(me) {
  const mode = state.ventGassed && !state.sciGasMade ? 'gas' : state.sciFed ? 'fed' : 'hungry';
  if (SCIENTIST.talkMode !== mode) { SCIENTIST.talkMode = mode; SCIENTIST.talks = 0; }   // (a new subject starts from its first line)
  converse(me, SCIENTIST, mode === 'gas' ? sciTalkGas() : mode === 'fed' ? SCI_TALK_FED : SCI_TALK);
}
const SCI_NOT_FOOD = {
  quarter: "Money! ...For the vending machine that hates me? No thank you.",
  volleyball: "Is it edible? No? Then I'm not interested.",
  ratpoison: "I'm hungry, not DESPERATE. ...Well. Not THAT desperate.",
  laxative: "I'm hungry, not DESPERATE.",
  get fruit() { return "Fruit! ...No. That fruit is ALIVE. It's more alive than I am. Even I have standards." + (state.sciFed ? "" : " I need CAKE."); },
  attractor: "That's yours now! A deal's a deal.",
  perfume: "Perfume? ...Are you saying I smell? I've been in here three days. Don't answer that.",
  duck: "A rubber duck! I had one just like him as a boy. ...No, I've got no use for a duck. Who has a use for a duck?",
};
const SCI_TAKES = {
  fruit: "Oh, that is GLORIOUS mold. Look at it! It's practically waving. Perfect spores.",
  perfume: "'Dazzle No. 1'. *sniff* ...AUGH. My eyes. Perfect. Nothing carries a gas up your nose like a movie star's perfume.",
  duck: "A rubber duck! *squeak* ...Good thick latex. He'll make a lovely seal. Sorry, little fella. It's for science.",
};
function sciTakeIngredient(me, item) {
  if (state.sciGasMade) { say(SCIENTIST, "Another batch? That was my only flask that doesn't leak. You'll have to make that bag count."); return; }
  me.items.splice(me.items.indexOf(item), 1);
  setState({ sciGot: Object.assign({}, state.sciGot, { [item]: true }) });
  const left = sciStillNeeds();
  if (left.length) { say(SCIENTIST, SCI_TAKES[item] + " Now I just need " + andList(left) + "."); return; }
  SCIENTIST.busy = true;                                // (he won't wander off to the roof mid-brew: roof.js)
  say(SCIENTIST, SCI_TAKES[item] + " ...And that's everything! Stand back. Further. FURTHER.");
  setTimeout(() => { playWhirr(); say(SCIENTIST, "Mold in the flask... a squirt of perfume... *bubble bubble*... seal it up with a duck... *FWOOOSH*"); }, 5200);
  setTimeout(() => say(SCIENTIST, "*cough cough* HA! One bag of knockout gas. Same as the first, only a little more... floral. Don't sniff it. I mean it."), 10600);
  setTimeout(() => {
    me.items.push('kogas');
    SCIENTIST.busy = false;
    setState({ sciGasMade: true });
    say(me, "Got another bag of knockout gas!");
  }, 16400);
}
function giveToScientist(me, item) {
  if (state.ventGassed && SCI_TAKES[item]) { sciTakeIngredient(me, item); return; }   // (only once Harold's gas has been used)
  if (state.sciGot[item]) return;
  if (item !== 'cake') { say(SCIENTIST, SCI_NOT_FOOD[item] || "Is it edible? No? Then I'm not interested. Unless it's cake. I dream about cake."); return; }
  me.items.splice(me.items.indexOf('cake'), 1);
  setState({ sciFed: true });
  SCIENTIST.busy = true;                                // (he won't wander off to the roof mid-handover: roof.js)
  say(SCIENTIST, "CAKE?! For ME?! ...It's a little fuzzy. ...FUZZY IS JUST EXTRA FLAVOR! *nom nom nom*");
  setTimeout(() => say(SCIENTIST, "Mmmf. Best cake I ever had. *click* There: force field's off. Take the Magnus-Matic 3000! Press the button, and every loose bit of metal in the room comes flying straight to you! Coins, keys, even drives and microchips!"), 4200);
  setTimeout(() => {
    me.items.push('attractor');
    SCIENTIST.busy = false;
    setState({ taken: Object.assign({}, state.taken, { attractor: true }) });
    say(me, "Got the Magnus-Matic 3000! ...A metal attractor. Neat!");
  }, 9400);
}

// ---------- the room ----------
function drawLab() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#55605a');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#7a9484');               // walls: institutional green
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#7a9484');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#86a090');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#c8c8bc');       // linoleum, black and white
  for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) {
    const x0 = X0 + i * (X1 - X0) / 16, x1 = x0 + (X1 - X0) / 16, d0 = j * (D + 40) / 6, d1 = d0 + (D + 40) / 6;
    mrQuad([[x0, 0, d0], [x1, 0, d0], [x1, 0, d1], [x0, 0, d1]], '#3a3c40');
  }
  { const [ax, ay] = hallPt(X0 + 40, 0, 160), [bx, by] = hallPt(X1 - 30, 0, 60);         // a tangle of extension cords across the floor
    ctx.strokeStyle = '#e8a020'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.bezierCurveTo(ax + 180, ay - 40, bx - 220, by + 50, bx, by); ctx.stroke();
    ctx.strokeStyle = '#1a1a1e'; ctx.beginPath(); ctx.moveTo(ax + 30, ay + 6); ctx.bezierCurveTo(ax + 240, ay + 10, bx - 120, by + 70, bx - 60, by + 4); ctx.stroke(); }
  mrTrim('#3a4a40', '#d8e0d8');
  mrCorners();
  // the door to the hall, in the left wall
  mrQuad([[X0, 0, R2_DOOR.d0 - 5], [X0, 0, R2_DOOR.d1 + 5], [X0, R2_DOOR.h + 8, R2_DOOR.d1 + 5], [X0, R2_DOOR.h + 8, R2_DOOR.d0 - 5]], '#d8cfc0');
  mrQuad([[X0, 0, R2_DOOR.d0], [X0, 0, R2_DOOR.d1], [X0, R2_DOOR.h, R2_DOOR.d1], [X0, R2_DOOR.h, R2_DOOR.d0]], '#2e3b36');
  mrQuad([[X0, 0, R2_DOOR.d0], [X0, 0, R2_DOOR.d1], [X0, 98, R2_DOOR.d1], [X0, 98, R2_DOOR.d0]], '#33200f');
  mrQuad([[X0, 0, R2_DOOR.d0], [X0 + 66, 0, R2_DOOR.d0], [X0 + 66, R2_DOOR.h, R2_DOOR.d0], [X0, R2_DOOR.h, R2_DOOR.d0]], '#7a5030');

  // the workbench: beakers bubbling, a burner, wires everywhere, and the Magnus-Matic
  { const B = R2_BENCH;
    mrBox(B.x0, B.x1, B.d0, B.d1, B.h, '#3a3a40', '#5a4a3a', '#4a3a2c');
    for (const x of [B.x0 + 6, B.x1 - 12]) mrBox(x, x + 6, B.d1 - 6, B.d1, B.h - 4, '#3a2c20', '#3a2c20', '#2a2018');
    const flasks = [[B.x0 + 26, '#40e070', 18], [B.x0 + 58, '#e040c0', 26], [B.x0 + 90, '#40b0ff', 14], [B.x0 + 128, '#f0d040', 22]];
    for (const [x, col, hgt] of flasks) {
      const [fx, fy] = hallPt(x, B.h, 22), k = 1 / hallZ(22);
      ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(fx - 3 * k, fy - hgt * k); ctx.lineTo(fx - 3 * k, fy - hgt * 0.45 * k); ctx.lineTo(fx - 9 * k, fy); ctx.lineTo(fx + 9 * k, fy); ctx.lineTo(fx + 3 * k, fy - hgt * 0.45 * k); ctx.lineTo(fx + 3 * k, fy - hgt * k); ctx.stroke();
      glow(() => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx - 5 * k, fy - hgt * 0.3 * k); ctx.lineTo(fx - 8 * k, fy - 1); ctx.lineTo(fx + 8 * k, fy - 1); ctx.lineTo(fx + 5 * k, fy - hgt * 0.3 * k); ctx.closePath(); ctx.fill(); });
      live(() => {                                                       // bubbles rising out of the top
        for (let i = 0; i < 3; i++) {
          const u = ((tNow * 0.7 + i / 3 + x * 0.013) % 1), bx = fx + Math.sin((tNow + i) * 3 + x) * 3 * k, by = fy - hgt * k - u * 26 * k;
          ctx.globalAlpha = 1 - u; glow(() => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, by, (1.5 + u * 2) * k, 0, Math.PI * 2); ctx.fill(); }); ctx.globalAlpha = 1;
        }
      });
    }
    { const [px, py] = hallPt(B.x0 + 168, B.h, 20), k = 1 / hallZ(20);            // a soldering iron in its stand, and a coil of wire
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(px - 8 * k, py - 4 * k, 16 * k, 4 * k);
      ctx.strokeStyle = '#c87a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px + 18 * k, py - 4 * k, 7 * k, 3 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (!state.taken.attractor) { const [gx, gy] = hallPt(R2_GADGET.x, B.h, R2_GADGET.d), k = 1 / hallZ(R2_GADGET.d); drawItemArt('attractor', gx, gy, k * 0.7);
      if (!state.sciFed) live(() => drawForceField(gx, gy, k)); }                     // (under a force field, till he hands it over)
    // a sign taped to the front of the bench
    { const r = mrRect(B.x0 + 60, B.x0 + 150, 46, 66, B.d1); ctx.fillStyle = '#f2efe6'; ctx.fillRect(r[0], r[1], r[2], r[3]);
      ctx.fillStyle = '#c82a2a'; ctx.font = 'bold ' + Math.round(r[3] * 0.36) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('DO NOT TOUCH', r[0] + r[2] / 2, r[1] + r[3] * 0.33); ctx.fillText('(GENIUS AT WORK)', r[0] + r[2] / 2, r[1] + r[3] * 0.72); }
  }
  // the chalkboard: a magnet, a coin flying at it, and a great deal of math
  { const C = R2_BOARD, r = mrRect(C.x0, C.x1, C.h0, C.h1, 0);
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(r[0] - 5, r[1] - 5, r[2] + 10, r[3] + 10);
    ctx.fillStyle = '#26362c'; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.strokeStyle = 'rgba(240,240,230,0.85)'; ctx.fillStyle = 'rgba(240,240,230,0.85)'; ctx.lineWidth = 1.5;
    ctx.font = '9px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ['F = q(v x B)', 'B = u0 I / 2r', '3000 > 2999 !!', 'COIN  -->  ME'].forEach((t, i) => ctx.fillText(t, r[0] + 8, r[1] + 14 + i * 16));
    const mx = r[0] + r[2] - 34, my = r[1] + 40;                         // the magnet...
    ctx.beginPath(); ctx.arc(mx, my, 12, Math.PI * 0.1, Math.PI * 0.9, true); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx - 26, my + 34, 5, 0, Math.PI * 2); ctx.stroke();      // ...and a coin, with speed lines
    for (const dy of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(mx - 46, my + 36 + dy); ctx.lineTo(mx - 34, my + 34 + dy); ctx.stroke(); }
    ctx.font = 'bold 10px sans-serif'; ctx.fillText('PATENT PENDING', r[0] + 8, r[1] + r[3] - 10); }
  // the Tesla coil, crackling
  { const [cx, cy] = hallPt(R2_COIL.x, 0, R2_COIL.d), k = 1 / hallZ(R2_COIL.d), top = cy - 150 * k;
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(cx - 16 * k, cy - 14 * k, 32 * k, 14 * k);
    ctx.fillStyle = '#c87a3a'; ctx.fillRect(cx - 8 * k, cy - 130 * k, 16 * k, 116 * k);
    ctx.strokeStyle = '#8a4a1a'; ctx.lineWidth = 1; for (let h = 18; h < 130; h += 5) { ctx.beginPath(); ctx.moveTo(cx - 8 * k, cy - h * k); ctx.lineTo(cx + 8 * k, cy - (h + 2) * k); ctx.stroke(); }
    ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.ellipse(cx, top, 22 * k, 10 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.stroke();
    live(() => {                                                          // little lightning bolts, now and then
      const phase = Math.floor(tNow * 7);
      if (phase % 3 === 2) return;
      let seed = phase * 977 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      glow(() => {
        ctx.strokeStyle = '#c8b8ff'; ctx.lineWidth = 1.6;
        for (let b = 0; b < 2; b++) {
          const ang = -Math.PI * (0.15 + rnd() * 0.7);
          let x = cx, y = top; ctx.beginPath(); ctx.moveTo(x, y);
          for (let s = 0; s < 5; s++) { x += Math.cos(ang) * 9 * k + (rnd() - 0.5) * 10 * k; y += Math.sin(ang) * 9 * k + (rnd() - 0.5) * 10 * k; ctx.lineTo(x, y); }
          ctx.stroke();
        }
      });
    });
  }
  // the bed, buried in blueprints
  mrBox(R2_BED.x0, R2_BED.x1, 0, 6, 90, '#4a3a2a', '#5a4632', '#3a2c20');
  mrBox(R2_BED.x0 - 2, R2_BED.x1 + 2, 6, R2_BED.d, 40, '#e8e4dc', '#7a6a5a', '#6a5a4a');
  for (const [x0, d0, w, d] of [[R2_BED.x0 + 6, 12, 60, 40], [R2_BED.x0 + 40, 40, 64, 46], [R2_BED.x0 + 10, 58, 50, 36]]) {
    mrQuad([[x0, 41, d0], [x0 + w, 41, d0], [x0 + w, 41, d0 + d], [x0, 41, d0 + d]], '#3a6ab8');
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
    const [ax, ay] = hallPt(x0 + 8, 41, d0 + d / 2), [bx, by] = hallPt(x0 + w - 8, 41, d0 + d / 2); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  // empty pizza boxes and wrappers by the bench
  { for (const [x, d, h] of [[300, 70, 0], [312, 72, 5], [306, 70, 10]]) mrBox(x - 26, x + 26, d, d + 40, h + 5, '#d8b888', '#c8a878', '#b89868', h);
    for (const [x, d, col] of [[360, 96, '#e83a3a'], [250, 104, '#3a8ae8'], [410, 84, '#f0c030']]) { const [px, py] = hallPt(x, 0, d); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(px, py, 7, 3, 0.3, 0, Math.PI * 2); ctx.fill(); } }

  if (SCIENTIST.room === 'lab' && !SCIENTIST.roaming) {           // (on his way in or out, he's drawn with the people: roof.js)
    live(() => {
      placeNPC(SCIENTIST);
      const fed = state.sciFed;
      SCIENTIST.face.mouth = fed ? 'grin' : 'o';
      SCIENTIST.face.brows = fed ? null : 'worried';
      solid(() => drawCharacter(SCIENTIST, { still: true, fresh: true }));
      if (!fed && watching(SCIENTIST, 'lab') && Math.floor(tNow / 4) % 3 === 0) {       // his stomach, growling
        const s = charScale(SCIENTIST), u = (tNow % 4) / 4;
        ctx.globalAlpha = 1 - u; ctx.fillStyle = '#f2efe6'; ctx.font = 'italic bold ' + Math.round(13 * s) + 'px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText('grrrowl...', SCIENTIST.x + 40 * s, SCIENTIST.y - 70 * s - u * 18 * s); ctx.globalAlpha = 1;
      }
    });
  }
}
function labLights(t) {
  const [lx, ly] = hallPt(480, 230, 100), [cx, cy] = hallPt(R2_COIL.x, 150, R2_COIL.d), [bx, by] = hallPt(R2_BENCH.x0 + 80, R2_BENCH.h + 20, 22);
  return [{ x: lx, y: ly, r: 620, i: 0.75, c: [0.85, 1.0, 0.9] },
          { x: cx, y: cy, r: 200, i: 0.4 + 0.3 * (Math.floor(t * 7) % 3 !== 2), c: [0.75, 0.7, 1.0] },
          { x: bx, y: by, r: 180, i: 0.35, c: [0.6, 1.0, 0.7] }];
}

// ---- the door, from the hall and from inside ----
function setLabDoor(open) {
  setState({ labDoorOpen: open });
  delete hallPics.right;                    // repaint the hall's right wall
}
function hallToLab(me) {
  if (!state.labDoorOpen) { say(me, "The door is closed."); return; }
  me.room = 'lab';
  me.x = 110; me.y = 356; me.facing = 1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
  if (!SCIENTIST.metOnce && watching(SCIENTIST, 'lab')) {
    SCIENTIST.metOnce = true;
    setTimeout(() => say(SCIENTIST, "Visitors! Come in, come in! Mind the wires. And the coil. And the floor."), 900);
  }
}
function labToHall(me) {
  const p = hallAt3('right', R2_HALL_AT, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = -1;
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
function labHallVerbs() {
  const open = me => {
    if (state.labDoorOpen) { say(me, "It's already open."); return; }
    setLabDoor(true);
    if (watching(SCIENTIST, 'lab')) say(me, "*knock knock*... It's not locked.");
  };
  return {
    'Open': open, 'Push': open,
    'Close': me => { if (!state.labDoorOpen) say(me, "It's already closed."); else setLabDoor(false); },
    'Unlock': me => say(me, "It isn't locked."),
    'Go': hallToLab,
    'Read': me => say(me, "Room 2. A sign hangs from the knob: 'DO NOT DISTURB. SCIENCE IN PROGRESS.'"),
    'Talk to': me => say(me, "*knock knock* Hello?"),
  };
}
function labHallDesc() {
  return state.labDoorOpen ? "Room 2's door is open. There's a green glow in there, and a lot of crackling."
                           : "Room 2. A sign on the knob: 'DO NOT DISTURB. SCIENCE IN PROGRESS.' Something in there goes *bzzzt*.";
}
function paintLabDoor(u, G) {                         // on the hall's wall picture
  ctx.fillStyle = '#2a180f'; ctx.fillRect(u - 58, G - 228, 116, 228);
  if (state.labDoorOpen) {
    glow(() => { ctx.fillStyle = '#b8e8c8'; ctx.fillRect(u - 49, G - 219, 98, 219); });
    ctx.fillStyle = '#3a3c40'; ctx.fillRect(u - 49, G - 30, 98, 30);
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u + 33, G - 219, 16, 219); return true;
  }
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u - 49, G - 219, 98, 219);
  ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 3;
  ctx.strokeRect(u - 38, G - 206, 76, 74); ctx.strokeRect(u - 38, G - 120, 76, 104);
  ctx.fillStyle = '#d9b44a'; ctx.beginPath(); ctx.arc(u + 36, G - 112, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(u - 10, G - 200, 20, 24);
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('2', u, G - 187);
  ctx.fillStyle = '#f2efe6'; ctx.fillRect(u + 22, G - 104, 26, 34);                // the sign on the knob
  ctx.fillStyle = '#c82a2a'; ctx.font = 'bold 6px sans-serif';
  ctx.fillText('DO NOT', u + 35, G - 95); ctx.fillText('DISTURB', u + 35, G - 87); ctx.fillText('SCIENCE!', u + 35, G - 77);
  glow(() => { ctx.fillStyle = '#9ef0b0'; ctx.fillRect(u - 49, G - 4, 98, 4); });   // a green glow under the door
  return true;
}
// the hall's door spot for Room 2 (hall.js makes a plain one for each door: this makes it Room 2's)
{ const sp = rooms.upstairs.spots.find(s => s.door && s.door.lab);
  Object.defineProperty(sp, 'desc', { get: labHallDesc, configurable: true });
  sp.suggest = () => (state.labDoorOpen ? 'Go' : 'Open');
  sp.verbs = labHallVerbs(); }

rooms.lab = {
  label: 'Room 2', width: W, draw: drawLab, lights: labLights,
  ambient: [0.34, 0.38, 0.36], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    npcSpot(SCIENTIST, { walkX: 400, walkY: 366, gone: () => SCIENTIST.room !== 'lab',
      koDesc: "The scientist's out cold, face down on a blueprint. He's drooling on the patent.",
      koVerbs: { 'Pick up': me => say(me, "He's surprisingly heavy for a man who hasn't eaten in two days.") },
      get desc() { return state.sciFed ? "A scientist in a white lab coat. Bald on top, with wild white tufts sticking out over his ears. He looks a LOT happier. There's frosting in his eyebrows."
                                        : "A scientist in a white lab coat. Bald on top, with wild white tufts sticking out over his ears. He looks pale and shaky. His stomach is growling like a bear."; },
      verbs: { 'Talk to': talkToScientist, 'Give': giveToScientist,
               'Pick up': me => say(SCIENTIST, "Please, no lifting. I'm running on fumes as it is."),
               'Push': me => say(SCIENTIST, "Whoa! Careful! I'm very low on blood sugar!"),
               'Pull': me => say(SCIENTIST, "Whoa! Careful! I'm very low on blood sugar!"),
               'Fix': me => say(SCIENTIST, "The only thing that needs fixing around here is my lunch.") } }),
    { name: 'Magnus-Matic 3000', gone: () => !!state.taken.attractor,
      get x() { return hallPt(R2_GADGET.x, 0, R2_GADGET.d)[0] - 18; }, get y() { return hallPt(0, R2_BENCH.h + 40, R2_GADGET.d)[1]; }, w: 36, get h() { return hallPt(0, R2_BENCH.h, R2_GADGET.d)[1] - hallPt(0, R2_BENCH.h + 40, R2_GADGET.d)[1]; },
      walkX: R2_GADGET.x, walkY: 352,
      desc: "A horseshoe magnet on a handle, with a big green button, under a shimmering blue force field. A label: 'MAGNUS-MATIC 3000. PATENT PENDING.'",
      verbs: { 'Pick up': me => { say(me, "*BZZT!* OW! ...It's under a force field."); if (watching(SCIENTIST, 'lab')) setTimeout(() => say(SCIENTIST, "Ah-ah-ah! Force field. Also patent pending. Nobody touches the Magnus-Matic without my say-so."), 2200); },
               'Use': me => say(me, "I can't get at the button. There's a force field in the way."), 'Push': me => say(me, "*BZZT!* My hand bounces right off. Force field."),
               'Fix': me => say(me, "The force field's working fine. That's the problem."), 'Turn off': me => say(me, "There's no switch. I bet he's got the off button."),
               'Read': me => say(me, "'MAGNUS-MATIC 3000. PATENT PENDING. DO NOT POINT AT FILLINGS.'") } },
    { name: 'Workbench', get poly() { const B = R2_BENCH; return [hallPt(B.x0, B.h, B.d0), hallPt(B.x1, B.h, B.d0), hallPt(B.x1, 0, B.d1), hallPt(B.x0, 0, B.d1)]; },
      walkX: 300, walkY: 352,
      desc: "A workbench, covered in bubbling flasks, wires and a soldering iron. A sign: 'DO NOT TOUCH (GENIUS AT WORK)'.",
      verbs: { 'Pick up': me => say(me, "I'm not touching anything that bubbles."), 'Use': me => say(me, "I don't know what any of this does. That's how I know not to touch it."),
               'Read': me => say(me, "'DO NOT TOUCH (GENIUS AT WORK)'.") } },
    { name: 'Chalkboard', get x() { return mrRect(R2_BOARD.x0, R2_BOARD.x1, R2_BOARD.h0, R2_BOARD.h1, 0)[0]; }, get y() { return mrRect(R2_BOARD.x0, R2_BOARD.x1, R2_BOARD.h0, R2_BOARD.h1, 0)[1]; },
      get w() { return mrRect(R2_BOARD.x0, R2_BOARD.x1, R2_BOARD.h0, R2_BOARD.h1, 0)[2]; }, get h() { return mrRect(R2_BOARD.x0, R2_BOARD.x1, R2_BOARD.h0, R2_BOARD.h1, 0)[3]; },
      walkX: 530, walkY: 352,
      desc: "A chalkboard full of math. In the corner, a drawing of a magnet with a coin flying at it. 'PATENT PENDING'.",
      verbs: { 'Read': me => say(me, "'F = q(v x B)'. '3000 > 2999!!'. 'COIN --> ME'. ...I understood that last one."),
               'Pick up': me => say(me, "It's screwed to the wall.") } },
    { name: 'Tesla coil', get x() { return hallPt(R2_COIL.x, 0, R2_COIL.d)[0] - 26; }, get y() { return hallPt(0, 160, R2_COIL.d)[1]; }, w: 52, get h() { return hallPt(0, 0, R2_COIL.d)[1] - hallPt(0, 160, R2_COIL.d)[1]; },
      walkX: R2_COIL.x, walkY: 352,
      desc: "A Tesla coil, crackling with little purple lightning bolts. All my hair is standing up.",
      verbs: { 'Pick up': me => say(me, "*BZZT!* OW! Nope."), 'Turn off': me => watching(SCIENTIST, 'lab') ? say(SCIENTIST, "Leave it on! It keeps the room cozy.") : say(me, "I can't find the switch. I'm not feeling around for it, either."),
               'Use': me => say(me, "*BZZT!* OW! Nope.") } },
    { name: 'Bed', get poly() { return [hallPt(R2_BED.x0, 90, 0), hallPt(R2_BED.x1, 90, 0), hallPt(R2_BED.x1 + 2, 0, R2_BED.d), hallPt(R2_BED.x0 - 2, 0, R2_BED.d)]; },
      walkX: 700, walkY: 352,
      desc: "A bed, buried under blueprints. Nobody's slept in it. Possibly ever.",
      verbs: { 'Read': me => say(me, "Blueprints: 'MAGNUS-MATIC 3000'. Then 'MAGNUS-MATIC 4000: NOW WITH SNACK DISPENSER'."),
               'Pick up': me => say(me, "I'd better leave his blueprints alone.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X0, 0, R2_DOOR.d0), hallPt(MR.X0, 0, R2_DOOR.d1), hallPt(MR.X0, R2_DOOR.h, R2_DOOR.d1), hallPt(MR.X0, R2_DOOR.h, R2_DOOR.d0)]; },
      walkX: 110, walkY: 352, suggest: 'Go',
      desc: "The door back out to the hall.",
      verbs: { 'Go': labToHall, 'Close': me => say(me, "I'd rather keep it open. In case something explodes.") } },
  ],
};
