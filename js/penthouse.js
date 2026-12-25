// The penthouse suite, at the top of the elevator. Two men in black sunglasses are staying up
// here, and they have the family's dog, shut in the bedroom. Nobody gets in: the elevator's
// penthouse button needs a key, and the maid only goes up with room service.
//
// The way in: hide under the room service cart in the kitchen (Go on it). Anyone can, any time,
// and the chef and the maid never notice. Once the penthouse has ordered its pot roast and
// laxative (cutscene.js), and someone has given the maid the laxative from the basement shelf
// (basement.js, kitchen.js), the moment you're under the cart she loads it up and wheels it to
// the penthouse. She leaves the cart there, and whoever is under it hears the two men talking:
// the dog ate their hard drive.
//
// The other way up: while the maid's out cold from the knockout gas (knockout.js), take her
// penthouse keycard off her belt, and the elevator's P button works. But walk out of the
// elevator in front of those two and they put you straight back in it.
//
// Someone under the cart (c.underCart) isn't drawn, and can't be clicked: you see from under the
// tablecloth (drawCartPeek), and your speech comes from the cart.
//
// Built like Room 9 (the same box, MR: hallPt, mrQuad, mrBox and friends are in room9.js).

const PH_WIN = { x0: 290, x1: 610, h0: 30, h1: 226 };      // floor-to-ceiling windows in the back wall
const PH_ELEV = { x0: 652, x1: 772, h: 180 };               // the elevator's doors, in the back wall
const PH_BEDROOM = { d0: 60, d1: 130, h: 190 };             // the bedroom door, in the left wall (the dog's behind it)
const PH_TV = { d0: 44, d1: 132, h0: 92, h1: 150 };         // a big TV, on the right wall
const PH_COUCH = { x0: 176, x1: 284, d0: 6, d1: 54 };
const PH_CONSOLE = { x0: MR.X1 - 34, x1: MR.X1, d0: PH_TV.d0 + 6, d1: PH_TV.d1 - 6, h: 44 };   // a low counter against the right wall, under the TV (the crate key's on it)
const PH_KEY = { x: MR.X1 - 18, d: (PH_TV.d0 + PH_TV.d1) / 2 + 10 };
const PH_TABLE = { x0: 330, x1: 470, d0: 100, d1: 136, h: 28 };   // a glass coffee table
const PH_BOWL = { get x() { return state.bowlMoved ? 446 : 196; }, get d() { return state.bowlMoved ? 180 : 164; } };   // by the bedroom door (till the men in black move it: feast.js)
const PH_PARK = { x: 596, d: 132 };                          // where the maid leaves the cart
const PH_LIFT = { x: 666, d: 12 };                           // ...rolling it out of the elevator

const THUG2 = {
  name: 'Short man in black', room: 'penthouse', at: { x: 300, d: 150 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#c8c8d8',
  colors: { shirt: '#141418', pants: '#141418', skin: '#c89070', shoe: '#08080a', collar: '#1e1e24', tie: '#08080a', longSleeves: true },   // the same black suit
  dims: makeDims({ head: 23, body: 46, upperArm: 26, lowerArm: 24, armW: 16, torsoW: 0.74, waist: 1.15, hand: 12,   // shorter, and wider
                   thigh: 36, shin: 34, legW: 17, footW: 26, footH: 9 }),
  face: { style: 'classic', eyes: 'open', brows: 'worried', mouth: 'frown', nose: 'big', mustache: 'bushy', shades: true,
          hair: { color: '#2a2420', kind: 'flat' } },
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(THUG2);

// ---------- the maid's penthouse keycard ----------
ITEMS.phcard = {
  name: 'Penthouse keycard', wscale: 0.4,
  desc: "The maid's keycard: black, with a big gold P. It makes the elevator go to the penthouse.",
  read: "PENTHOUSE - ROOM SERVICE. On the back, in pen: 'Knock FIRST. Trust me. - M.'",
  art() {
    roundRectPath(-17, -22, 34, 22, 3); ctx.fillStyle = '#1a1a20'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#e8c050'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('P', -6, -12);
    ctx.fillStyle = '#d9b44a'; ctx.fillRect(4, -19, 9, 6);
  },
};
KEYCARDS.push('phcard');                                     // (a staff card: it opens the outside doors too)
// her belt, while she's out cold
function takeMaidCard(me) {
  if (state.taken.phcard) { say(me, "I've already got her keycard. The rest of those keys are her business."); return; }
  say(me, "Sorry, ma'am. Just borrowing it... *unclip*");
  setTimeout(() => pickUpItem(me, 'phcard'), 1600);
}

// ---------- hiding under the cart ----------
function cartRider() { return characters.find(c => c.underCart) || null; }
function cartFrontPt() { const [x, y] = hallPt(CART.x + CART_W / 2, 0, CART.d + CART_D + 2); return [x, y]; }
function placeCartRider(c) { const [x, y] = cartFrontPt(); c.x = x; c.y = y; }
const HIDE_LINES = {
  Dad: "Somehow... I fit. Barely. Don't tell anyone.",
  Adriana: "Theory: nobody ever looks under a tablecloth.",
};
function hideUnderCart(me) {
  if (CART.room !== me.room) return;
  if (me.carrying || me.carriedBy) { say(me, "Not stacked up like this. One at a time under there."); return; }
  if (cartRider()) { say(me, "Somebody's already under there. There's only room for one."); return; }
  me.underCart = true;
  me.targetX = me.targetY = null; me.path = null; me.onArrive = null; me.walkPhase = 0;
  placeCartRider(me);
  say(me, HIDE_LINES[me.name] || "Under the tablecloth I go. Nobody'll see me in here.");
  if (laxOrdered() && !state.laxGiven && !state.deliveryDone && watching(MAID, 'kitchen'))   // (she can't go without it)
    setTimeout(() => { if (me.underCart && !state.laxGiven) say(MAID, "Roast's nearly ready, and still no laxative. Can't send it up without one."); }, 2600);
}
function leaveCart(me) {
  me.underCart = false;
  placeCartRider(me);
  me.y += 6;
  say(me, "Okay. Coming out.");
}
// On top of the cart, in the penthouse: the pot roast under its dome, and the bottle of laxative that came up with it.
// Reach up (from under the cart) and take the bottle, then use it on the roast. (Or the rat poison.)
// A bottle taken but not used goes back on the cart before the men in black want it (feast.js).
function cartTopSpots() {
  const top = (x0, x1, h) => ({ get x() { return mrRect(CART.x + x0, CART.x + x1, CART_H, CART_H + h, CART.d + CART_D / 2)[0]; },
    get y() { return mrRect(CART.x + x0, CART.x + x1, CART_H, CART_H + h, CART.d + CART_D / 2)[1]; },
    get w() { return mrRect(CART.x + x0, CART.x + x1, CART_H, CART_H + h, CART.d + CART_D / 2)[2]; },
    get h() { return mrRect(CART.x + x0, CART.x + x1, CART_H, CART_H + h, CART.d + CART_D / 2)[3]; } });
  const near = () => ({ get walkX() { return hallPt(CART.x + CART_W / 2, 0, CART.d + CART_D)[0]; }, walkY: 380 });
  const takeBottle = me => {
    if (me.items.length >= POCKETS) { say(me, "My pockets are full."); return; }
    me.items.push('laxative');
    setState({ laxTaken: true, laxFromCart: true });
    say(me, me.underCart ? "(I reach up, feel around... and grab the LAX-O-MAX off the cart.)" : "Got the laxative.");
  };
  const roast = (me, item) => {
    if (item === 'laxative') { me.items.splice(me.items.indexOf('laxative'), 1); setState({ laxFromCart: false }); spikeRoast(me, 'laxative'); return; }   // (escape.js)
    if (item === 'ratpoison') { spikeRoast(me, 'poison'); return; }
    say(me, item ? "That's not going in the pot roast." : "Pot roast, under a dome. It smells amazing. ...It'd be a shame if something got in it.");
  };
  return [
    Object.defineProperties(Object.assign({ name: 'Laxative', gone: () => CART.room !== 'penthouse' || !state.cartLoaded || state.laxTaken,
      desc: "The bottle of LAX-O-MAX that came up with the roast. 'For the dog', apparently.",
      verbs: { 'Pick up': takeBottle, 'Use': takeBottle, 'Pull': takeBottle, 'Open': takeBottle,
               'Give': me => say(me, "I'll just take the bottle.") } }), Object.assign(Object.getOwnPropertyDescriptors(near()), Object.getOwnPropertyDescriptors(top(CART_W - 40, CART_W - 12, 30)))),
    Object.defineProperties(Object.assign({ name: 'Pot roast', gone: () => CART.room !== 'penthouse' || !state.cartLoaded,
      desc: "A pot roast the size of a footstool, under a silver dome.",
      verbs: { 'Give': roast, 'Use': roast, 'Open': me => roast(me), 'Pick up': me => say(me, me.underCart ? "Too heavy to lift from under here. And they'd notice." : "It's their dinner. They'd notice."),
               'What is': me => say(me, "A pot roast the size of a footstool, under a silver dome.") } }), Object.assign(Object.getOwnPropertyDescriptors(near()), Object.getOwnPropertyDescriptors(top(6, 56, 34)))),
  ];
}
// what a click does while you're under there: look around, and (in the kitchen) come back out
function cartRiderClick(me, verb, target, spot, item) {
  if (verb === 'What is') {
    if (target) say(me, target.desc || "That's " + target.name + ".");
    else if (spot) say(me, spot.desc || "It's a " + spot.name.toLowerCase() + ".");
    return;
  }
  if (me.room === 'penthouse') {
    const name = spot && spot.name;
    if (name === 'Laxative' || name === 'Pot roast') { spot.verbs[item ? 'Give' : verb] ? spot.verbs[item ? 'Give' : verb](me, item) : say(me, "Shh. Not a sound."); return; }   // (the things on top: reach up)
    if (name === 'Room service cart' && item) { say(me, "Not the cart. Something ON the cart."); return; }
    if (name === 'Room service cart' && ['Use', 'Open', 'Pick up', 'Push', 'Pull'].includes(verb)) { say(me, state.cartLoaded ? "Up on top: the pot roast, and the laxative. I could reach up..." : "Nothing up there but a clean plate."); return; }
    if (verb === 'Go' && thugsAway()) { leaveCart(me); return; }
    say(me, verb === 'Go' ? "Not with those two right there. I'm staying under this cart." : item ? "Not that. Not from under here." : "Shh. Not a sound.");
    return;
  }
  if (verb === 'Go') leaveCart(me);
  else say(me, "Shh! I'm hiding.");
}
// where their speech balloon points: the middle of the cart's tablecloth
function cartRiderFace(c) {
  const [rx, ry, rw, rh] = mrRect(CART.x, CART.x + CART_W, 0, CART_H, CART.d + CART_D);
  return [rx - camX + rw * 0.3, ry + viewY, rx - camX + rw * 0.7, ry + rh * 0.6 + viewY];
}
// the view from under the tablecloth: it hangs across the top of the screen and down the sides
function drawCartPeek() {
  const hem = 64, side = 34;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, hem + 14);
  g.addColorStop(0, '#2a2824'); g.addColorStop(1, '#8a867a');                         // in shadow, lit a little at the hem
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, hem);
  for (let x = W; x > 0; x -= 48) ctx.quadraticCurveTo(x - 24, hem + 16, x - 48, hem);   // the hem, in soft folds
  ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) {                                                           // the sides, hanging down
    const x0 = s < 0 ? 0 : W, x1 = x0 - s * side;
    const gs = ctx.createLinearGradient(x0, 0, x1, 0);
    gs.addColorStop(0, '#24221e'); gs.addColorStop(1, '#6a665c');
    ctx.fillStyle = gs;
    ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0);
    for (let y = 0; y < SCENE_H; y += 50) ctx.quadraticCurveTo(x1 - s * 8, y + 25, x1, y + 50);
    ctx.lineTo(x0, SCENE_H); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;                             // the folds
  for (let x = 24; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, hem + 10); ctx.stroke(); }
  ctx.restore();
}

// ---------- the ride up: a cutscene ----------
// It starts when you're playing whoever is under the cart, in the kitchen, and the maid has
// everything she needs.
function deliveryReady() {
  const r = cartRider();
  return !!r && r === activeChar() && r.room === 'kitchen' && CART.room === 'kitchen'
    && laxOrdered() && state.laxGiven && !state.deliveryDone && watching(MAID, 'kitchen') && !MAID.roaming
    && !switchOpen && !elevatorPanel && !arcade && !turning;
}
function startDelivery() {
  const r = cartRider();
  giveItemId = null; currentVerb = 'Go';
  cutscene = { kind: 'delivery', step: 'load', timer: 2.4, focus: null, rider: r, talk: 0 };
}
function setMaidRoaming(on) { MAID.roaming = on; sceneChanged(); }
// she pushes the cart toward (X, d), walking behind it; true once it's there
const CART_SPEED = 95;                                       // back-wall px a second
function pushCart(X, d, dt) {
  const dx = X - CART.x, dd = d - CART.d, dist = Math.hypot(dx, dd), step = CART_SPEED * dt;
  const dir = Math.abs(dx) > 1 ? Math.sign(dx) : MAID.facing;
  if (dist <= step) { CART.x = X; CART.d = d; }
  else { CART.x += dx / dist * step; CART.d += dd / dist * step; }
  const [mx, my] = hallPt(dir > 0 ? CART.x - 24 : CART.x + CART_W + 24, 0, CART.d + CART_D * 0.6);   // behind the handle end
  const s = charScale(MAID), moved = Math.hypot(mx - MAID.x, my - MAID.y);
  MAID.x = mx; MAID.y = my; MAID.facing = dir;
  const arrived = dist <= step;
  MAID.targetX = arrived ? null : mx; MAID.targetY = arrived ? null : my;               // (drawn walking)
  MAID.walkPhase = arrived ? 0 : MAID.walkPhase + moved / (MAID.dims.thigh * 0.55 * s);
  placeCartRider(cutscene.rider);
  return arrived;
}
const DELIVERY_LINES = {
  load: "Ooh, the roast's done! One pot roast... one laxative... and off to the penthouse.",
  chef: "Go! GO! And tell them there is also SOUP.",
  arrive: "Room service! One pot roast, and one laxative. Extra strength.",
  leaveIt: "Leave it.",
  bye: "I'll just... leave the cart, then. You gentlemen enjoy your evening!",
};
// what the two of them say once she's gone (whoever's under the cart hears it all)
const PH_TALK_FOOD = [
  [() => THUG2, "Pot roast! Finally. I'm starving."],
  [() => THUG, "The pot roast is for me. The laxative is for the dog."],
];
const PH_TALK_DRIVE = [                                      // (heard already, from the vent? then they skip it: vents.js)
  [() => THUG2, "I still can't believe it. That dog ate our hard drive. The WHOLE hard drive. Right off the coffee table, like a cracker."],
  [() => THUG, "Do you understand what is ON that drive? Do you?"],
  [() => THUG2, "...Your vacation photos?"],
  [() => THUG, "GOVERNMENT SECRETS. Classified. Top secret. The kind of secrets that come in a folder stamped TOP SECRET. In RED."],
  [() => THUG, "Codes. Plans. Names. Everything we came here to sell. And right now, all of it is inside a big, white, fluffy dog."],
  [() => THUG2, "Okay, but technically it's not LOST. We know exactly where it is."],
  [() => THUG, "If we don't hand that drive over by morning, it's our heads. Do you hear me? Our HEADS. On a PLATTER."],
  [() => THUG2, "He wouldn't really..."],
  [() => THUG, "He would. He has a platter. I have SEEN the platter."],
];
const PH_TALK_PLAN = [
  [() => THUG2, "So we give the dog the laxative... and then we wait?"],
  [() => THUG, "We wait. And we watch. And when it comes out, YOU pick it up."],
  [() => THUG2, "Why me?!"],
  [() => THUG, "Because you left it on the coffee table. Next to a Pomeranian."],
];
function phTalk() { return [...PH_TALK_FOOD, ...(state.ventHeardThugs ? [] : PH_TALK_DRIVE), ...PH_TALK_PLAN]; }
const PH_WHISPER = "(Norman ate their hard drive?! Full of GOVERNMENT SECRETS?! ...Good boy, Norman.)";
const PH_WHISPER_KNEW = "(A laxative, so the drive comes out of Norman the... other way. EW. ...Hang in there, buddy.)";
function elevatorDoorPh() { const [x, y] = hallPt((PH_ELEV.x0 + PH_ELEV.x1) / 2, 0, 16); return [x, y]; }

function updateDelivery(dt) {
  const cs = cutscene, r = cs.rider;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  switch (cs.step) {
    case 'load':                                  // the roast and the bottle go on the cart
      setState({ cartLoaded: true });
      MAID.facing = -1;
      say(MAID, DELIVERY_LINES.load);
      cs.step = 'chef'; cs.timer = lineTime(DELIVERY_LINES.load);
      return;
    case 'chef':
      say(CHEF, DELIVERY_LINES.chef);
      setMaidRoaming(true);
      cs.step = 'push'; cs.timer = lineTime(DELIVERY_LINES.chef) * 0.6;
      return;
    case 'push':                                  // and off she goes, out through the door to the lobby
      if (!pushCart(KR.X1 - CART_W - 20, K_DOOR.d0 + 10, dt)) return;
      cs.step = 'ride'; cs.timer = 0.3;
      return;
    case 'ride':                                  // up in the elevator: the doors open on the penthouse
      Object.assign(CART, { room: 'penthouse', x: PH_LIFT.x - CART_W / 2, d: PH_LIFT.d });
      MAID.room = 'penthouse';
      r.room = 'penthouse';
      setElevator({ elevatorAt: 'penthouse', elevatorOpen: 'penthouse', elevatorCalledTo: null });
      playDing();
      pushCart(CART.x, CART.d, 0);
      snapCamera();
      sceneChanged();
      cs.step = 'rollIn'; cs.timer = 0.9;
      return;
    case 'rollIn':
      if (!pushCart(PH_PARK.x, PH_PARK.d, dt)) return;
      MAID.facing = -1;
      say(MAID, DELIVERY_LINES.arrive);
      cs.step = 'arrive'; cs.timer = lineTime(DELIVERY_LINES.arrive);
      return;
    case 'arrive':
      say(THUG, DELIVERY_LINES.leaveIt);
      cs.step = 'leaveIt'; cs.timer = lineTime(DELIVERY_LINES.leaveIt) + 0.4;
      return;
    case 'leaveIt':
      say(MAID, DELIVERY_LINES.bye);
      cs.step = 'bye'; cs.timer = lineTime(DELIVERY_LINES.bye);
      return;
    case 'bye': {                                 // back to the elevator, without the cart
      const [ex, ey] = elevatorDoorPh();
      if (!npcStep(MAID, ex, ey, 150, dt)) return;
      Object.assign(MAID, { room: 'kitchen', facing: -1, targetX: null, targetY: null, walkPhase: 0, depthDir: null });
      setMaidRoaming(false);
      setElevator({ elevatorOpen: null });
      cs.step = 'doors'; cs.timer = 1.0;
      return;
    }
    case 'doors':
      setElevator({ elevatorAt: 'foyer' });       // (the needle swings back down)
      cs.step = 'talk'; cs.timer = 0.4;
      return;
    case 'talk': {                                // the two of them, talking it over
      const talk = cs.lines || (cs.lines = phTalk());
      if (cs.talk >= talk.length) { const w = state.ventHeardThugs ? PH_WHISPER_KNEW : PH_WHISPER; say(r, w); cs.step = 'whisper'; cs.timer = lineTime(w); return; }
      const [who, text] = talk[cs.talk++], n = who();
      say(n, text);
      cs.timer = lineTime(text) + 0.3;
      return;
    }
    case 'whisper':
      cutscene = null;
      setState({ deliveryDone: true, deliveredAt: tNow });   // (and if nobody does anything about that roast: feast.js)
      return;
  }
}

// ---------- going up with the maid's keycard: a short cutscene ----------
// You step out of the elevator, the two men see you, and they tie you up and leave you on the floor (escape.js: tieUp).
const BOUNCE_LINES = {
  arrive: "*Beep!* The P lights up! ...The penthouse.",
  spotted: "Hey! Who let YOU up here?!",
  wrong: "Wrong floor.",
  excuse: "Uh... room service?",
  grab: "Nice try. Grab them. Use the curtain cord.",
  tie: "Hold STILL... *knot*... *knot*... and one nice clean sock, for your mouth. ...Mostly clean.",
  help: "Help! HELP! Somebody get me out of here!",
  stay: "Get comfortable. The second that dog gives us back our drive, we take care of loose ends. And you, my friend, are a loose end.",
  stay2: "Lots of people check into this motel. Not all of them check out.",
  caught: "YOU! How did YOU get in here?!",
  awayKO: "They're out cold! Snoring like two chainsaws. Okay: find the key, get Norman, get OUT.",
  awayBath: "Nobody here... and some VERY loud noises from the bathroom. Quick!",
  awayDead: "...They're still lying there. Okay. The key. Where's the key?",
  awayGone: "Nobody here. They're gone... and they left Norman behind! Okay: the key. Where's the key?",
};
function rideToPenthouse(me) {
  me.path = me.path3 = null;
  const [ex, ey] = elevatorDoorPh();
  enterRoom(me, 'penthouse', ex, ey);
  me.facing = -1; me.depthDir = 'toward';
  setElevator({ elevatorAt: 'penthouse', elevatorOpen: 'penthouse', elevatorCalledTo: null });
  playDing();
  giveItemId = null; currentVerb = 'Go';
  if (thugsAway()) {                               // (they're asleep, or busy, or worse: escape.js)
    walkTo(me, ex - 40, ey + 26);
    say(me, BOUNCE_LINES[state.thugsDead ? 'awayDead' : state.thugsGone ? 'awayGone' : THUG.room === 'phbath' ? 'awayBath' : 'awayKO']);
    return;
  }
  say(me, BOUNCE_LINES.arrive);
  cutscene = { kind: 'bounce', step: 'out', timer: 0.6, focus: null, who: me };
}
function updateBounce(dt) {
  const cs = cutscene, me = cs.who, [ex, ey] = elevatorDoorPh();
  if (cs.timer > 0) { cs.timer -= dt; return; }
  const line = (n, key, next, extra = 0) => { say(n, BOUNCE_LINES[key]); cs.step = next; cs.timer = lineTime(BOUNCE_LINES[key]) + extra; };
  switch (cs.step) {
    case 'out':                                   // a step out into the room...
      if (!npcStep(me, ex - 40, ey + 26, 110, dt)) return;
      for (const n of [THUG, THUG2]) n.facing = me.x > n.x ? 1 : -1;   // ...and they've seen you
      line(THUG2, 'spotted', 'spotted');
      return;
    case 'caught': line(THUG2, 'caught', 'wrong'); return;                // (caught out in the open: escape.js)
    case 'spotted': line(THUG, 'wrong', 'wrong'); return;
    case 'wrong': me.facing = -1; line(me, 'excuse', 'excuse'); return;
    case 'excuse': line(THUG, 'grab', 'grab'); return;
    case 'grab': line(THUG2, 'tie', 'tie', 0.4); tieUp(me); return;     // tied up, gagged, and down on the floor
    case 'tie': line(me, 'help', 'help'); return;
    case 'help': line(THUG, 'stay', 'stay'); return;
    case 'stay': line(THUG2, 'stay2', 'stay2'); return;
    case 'stay2':
      THUG.facing = -1; THUG2.facing = 1;
      setElevator({ elevatorOpen: null });
      cutscene = null;
      return;
  }
}

// ---------- drawing the penthouse ----------
function phWallQuad(X, d0, d1, h0, h1, c) { mrQuad([[X, h0, d0], [X, h0, d1], [X, h1, d1], [X, h1, d0]], c); }

function drawPenthouse() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D + 40], [X0, H, D + 40]], '#241e28');            // ceiling
  for (const X of [X0, X1]) phWallQuad(X, 0, D + 40, 0, H, '#3a2e3e');                      // walls: deep plum
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#46384a');
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;                                   // tall wall panels
  for (let x = X0 + 40; x < X1; x += 60) { const r = mrRect(x, x + 1, 10, H - 10, 0); ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0], r[1] + r[3]); ctx.stroke(); }
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#3a2418');            // a dark wood floor...
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  for (let d = 14; d < D + 40; d += 14) { const a = hallPt(X0, 0, d), b = hallPt(X1, 0, d); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  mrQuad([[PH_TABLE.x0 - 50, 0, PH_TABLE.d0 - 30], [PH_TABLE.x1 + 50, 0, PH_TABLE.d0 - 30], [PH_TABLE.x1 + 50, 0, PH_TABLE.d1 + 34], [PH_TABLE.x0 - 50, 0, PH_TABLE.d1 + 34]], '#d8ccb4');   // ...a cream rug
  { let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // white dog fur, all over it
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 40; i++) { const [px, py] = hallPt(PH_TABLE.x0 - 40 + rnd() * 220, 0, PH_TABLE.d0 - 20 + rnd() * 80); ctx.fillRect(px, py, 3, 1.5); } }

  // the windows: the town at night, and the moon
  { const { x0, x1, h0, h1 } = PH_WIN, r = mrRect(x0, x1, h0, h1, 0);
    ctx.fillStyle = '#1a1418'; ctx.fillRect(r[0] - 6, r[1] - 6, r[2] + 12, r[3] + 12);
    const g = ctx.createLinearGradient(0, r[1], 0, r[1] + r[3]);
    g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#2a2a50');
    ctx.fillStyle = g; ctx.fillRect(r[0], r[1], r[2], r[3]);
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    glow(() => { ctx.fillStyle = 'rgba(255,255,240,0.8)'; for (let i = 0; i < 30; i++) ctx.fillRect(r[0] + rnd() * r[2], r[1] + rnd() * r[3] * 0.5, 1.5, 1.5); });   // stars
    glow(() => circle(r[0] + r[2] * 0.78, r[1] + 34, 14, '#f4f0d8'));                     // the moon
    const base = r[1] + r[3];
    for (let x = r[0]; x < r[0] + r[2]; ) {                                               // the rooftops of the town, far below
      const w = 18 + rnd() * 30, h = 16 + rnd() * 50;
      ctx.fillStyle = '#121020'; ctx.fillRect(x, base - h, w, h);
      glow(() => { ctx.fillStyle = 'rgba(255,210,120,0.75)'; for (let k = 0; k < 4; k++) if (rnd() > 0.45) ctx.fillRect(x + 3 + rnd() * (w - 8), base - h + 4 + rnd() * (h - 10), 3, 3); });
      x += w + 2;
    }
    ctx.fillStyle = '#1a1418';                                                            // the window frames
    for (let x = x0 + 80; x < x1; x += 80) { const m = mrRect(x - 2, x + 2, h0, h1, 0); ctx.fillRect(m[0], m[1], m[2], m[3]); } }

  mrTrim('#1a1418', '#2a2230');
  mrCorners();

  // the bedroom door, in the left wall: shut. Scratch marks on it, low down.
  { const { d0, d1, h } = PH_BEDROOM;
    phWallQuad(X0, d0 - 6, d1 + 6, 0, h + 8, '#1a1418');
    phWallQuad(X0, d0, d1, 0, h, '#5a3a2a');
    phWallQuad(X0, d0 + 8, d1 - 8, 110, h - 14, '#4e3224');
    phWallQuad(X0, d0 + 8, d1 - 8, 14, 96, '#4e3224');
    const [kx, ky] = hallPt(X0, 92, d1 - 10); circle(kx, ky, 3.5, '#d8b050');
    ctx.strokeStyle = 'rgba(230,220,200,0.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { const a = hallPt(X0, 40 - i * 4, d0 + 18 + i * 8), b = hallPt(X0, 18 - i * 3, d0 + 22 + i * 8); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    glow(() => mrQuad([[X0, 0, d0 + 2], [X0, 0, d1 - 2], [X0 + 10, 0, d1 - 2], [X0 + 10, 0, d0 + 2]], 'rgba(255,220,150,0.25)')); }   // light under the door

  // the TV on the right wall: a cooking show, on mute
  { const { d0, d1, h0, h1 } = PH_TV;
    phWallQuad(X1, d0 - 4, d1 + 4, h0 - 4, h1 + 4, '#0a0a0c');
    live(() => glow(() => phWallQuad(X1, d0, d1, h0, h1, Math.sin(tNow * 3) > 0.6 ? '#4a6a8a' : '#3a5a7a')));
    const [cx, cy] = hallPt(X1, (h0 + h1) / 2 - 6, (d0 + d1) / 2); ctx.fillStyle = '#6a3a1a'; ctx.beginPath(); ctx.ellipse(cx, cy, 8, 10, 0, 0, Math.PI * 2); ctx.fill(); }   // (a roast, on screen)

  // the counter under it: dark wood, two drawers, and (till someone takes it) the little brass crate key on top
  { const C = PH_CONSOLE;
    mrBox(C.x0, C.x1, C.d0, C.d1, C.h, '#4a3428', '#3a2620', '#2e1e18');
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
    for (const [a, b] of [[C.d0 + 6, (C.d0 + C.d1) / 2 - 3], [(C.d0 + C.d1) / 2 + 3, C.d1 - 6]]) {
      const p = [hallPt(C.x0, 12, a), hallPt(C.x0, C.h - 8, a), hallPt(C.x0, C.h - 8, b), hallPt(C.x0, 12, b)];
      ctx.beginPath(); ctx.moveTo(...p[0]); for (const q of p.slice(1)) ctx.lineTo(...q); ctx.closePath(); ctx.stroke();
      const [kx, ky] = hallPt(C.x0, C.h / 2 + 2, (a + b) / 2); circle(kx, ky, 2, '#c9a646');
    }
    if (!state.taken.cagekey) { const [kx, ky] = hallPt(PH_KEY.x, C.h, PH_KEY.d); drawItemArt('cagekey', kx, ky, 0.5 / hallZ(PH_KEY.d)); } }

  // the elevator
  { const [ex, ey, ew, eh] = mrRect(PH_ELEV.x0, PH_ELEV.x1, 0, PH_ELEV.h, 0); drawElevator(ex, ey, ew, eh, 'penthouse'); }

  // a white leather couch, covered in white fur; a floor lamp beside it
  { const C = PH_COUCH;
    mrBox(C.x0, C.x1, C.d0, C.d0 + 16, 74, '#f2ece2', '#e2dcd2', '#d2ccc2');
    mrBox(C.x0, C.x1, C.d0 + 16, C.d1, 36, '#f6f0e6', '#e6e0d6', '#d6d0c6');
    for (const x of [C.x0, C.x1 - 12]) mrBox(x, x + 12, C.d0, C.d1, 52, '#f2ece2', '#e2dcd2', '#d2ccc2');
    const [lx, ly] = hallPt(C.x1 + 22, 0, 16), [tx, ty] = hallPt(C.x1 + 22, 150, 16);
    ctx.fillStyle = '#1a1418'; ctx.fillRect(lx - 1.5, ty, 3, ly - ty);
    glow(() => { ctx.fillStyle = '#ffe0a0'; ctx.beginPath(); ctx.moveTo(tx - 12, ty); ctx.lineTo(tx + 12, ty); ctx.lineTo(tx + 8, ty - 20); ctx.lineTo(tx - 8, ty - 20); ctx.closePath(); ctx.fill(); }); }

  // the dog's bowl, by the bedroom door
  if (!state.bowlCarried) { const [bx, by] = hallPt(PH_BOWL.x, 0, PH_BOWL.d), k = 1 / hallZ(PH_BOWL.d);
    ctx.fillStyle = '#b8302a'; ctx.beginPath(); ctx.ellipse(bx, by - 4 * k, 14 * k, 5 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a1a18'; ctx.beginPath(); ctx.ellipse(bx, by - 6 * k, 10 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill(); }

  // the glass coffee table: a laptop, a box of dog biscuits, and a cable plugged into nothing
  { const T = PH_TABLE;
    for (const [x, d] of [[T.x0 + 4, T.d0 + 4], [T.x1 - 4, T.d0 + 4], [T.x0 + 4, T.d1 - 4], [T.x1 - 4, T.d1 - 4]]) mrQuad([[x - 1.5, 0, d], [x + 1.5, 0, d], [x + 1.5, T.h, d], [x - 1.5, T.h, d]], '#b8bec4');
    mrQuad([[T.x0, T.h, T.d0], [T.x1, T.h, T.d0], [T.x1, T.h, T.d1], [T.x0, T.h, T.d1]], 'rgba(170,210,220,0.45)');
    mrQuad([[T.x0, T.h - 3, T.d1], [T.x1, T.h - 3, T.d1], [T.x1, T.h, T.d1], [T.x0, T.h, T.d1]], 'rgba(200,230,240,0.7)');
    mrBox(T.x0 + 20, T.x0 + 62, T.d0 + 8, T.d0 + 28, T.h + 2, '#3a3a40', '#2a2a30', '#2a2a30', T.h);   // the laptop's base...
    const s = mrRect(T.x0 + 20, T.x0 + 62, T.h + 2, T.h + 30, T.d0 + 8);                                // ...and its screen
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(s[0], s[1], s[2], s[3]);
    glow(() => { ctx.fillStyle = '#6a8aa8'; ctx.fillRect(s[0] + 2, s[1] + 2, s[2] - 4, s[3] - 4); });
    ctx.fillStyle = '#c83a2a'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NO DRIVE', s[0] + s[2] / 2, s[1] + s[3] / 2);
    const [c0x, c0y] = hallPt(T.x0 + 62, T.h + 2, T.d0 + 18), [c1x, c1y] = hallPt(T.x0 + 96, T.h, T.d0 + 22);
    ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c0x, c0y); ctx.quadraticCurveTo((c0x + c1x) / 2, c0y + 8, c1x, c1y); ctx.stroke();   // the cable, to nothing
    mrBox(T.x1 - 46, T.x1 - 16, T.d0 + 10, T.d0 + 24, T.h + 26, '#d8a040', '#c88a30', '#a87020', T.h);   // the dog biscuits
    const b = mrRect(T.x1 - 46, T.x1 - 16, T.h + 6, T.h + 22, T.d0 + 24);
    ctx.fillStyle = '#7a3a1a'; ctx.font = 'bold 5px sans-serif'; ctx.fillText('WOOFIES', b[0] + b[2] / 2, b[1] + b[3] / 2); }

  drawCage();                                                                              // Norman's crate (escape.js)
  if (THUG.room === 'penthouse' && !THUG.roaming) drawNPC(THUG);
  live(() => {
    MAID.behindCart = false;
    if (CART.room !== 'penthouse') return;
    if (MAID.roaming && MAID.room === 'penthouse' && MAID.y < hallPt(CART.x, 0, CART.d)[1]) {   // walking past behind the cart (back to the elevator): she's hidden by it,
      MAID.behindCart = true;                                                                  // so she's drawn here, before it, not with the people
      solid(() => drawCharacter(MAID));
    }
    drawRoomServiceCart(CART.x, CART.d, state.cartLoaded);
  });
  if (THUG2.room === 'penthouse' && !THUG2.roaming) drawNPC(THUG2);

  // a ring of little lights on the ceiling
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, [px, py] = hallPt(480 + Math.cos(a) * 60, H - 4, 100 + Math.sin(a) * 24); glow(() => circle(px, py, 3, '#fff2d0')); }
}

function penthouseLights(t) {
  const [cx, cy] = hallPt(480, MR.H - 10, 100), [lx, ly] = hallPt(PH_COUCH.x1 + 22, 160, 16), [wx, wy] = hallPt(520, 180, 0), [tx, ty] = hallPt(MR.X1, 120, 88);
  const L = [{ x: cx, y: cy, r: 460, i: 0.55, c: WARM }, { x: lx, y: ly, r: 200, i: 0.45, c: WARM },
             { x: wx, y: wy, r: 300, i: 0.3, c: MOON }, { x: tx - 20, y: ty, r: 180, i: 0.35 + 0.1 * Math.sin(t * 3), c: [0.6, 0.75, 1.0] }];
  L.push(...elevatorLight('penthouse', ...elevatorDoorPh()));
  return L;
}

// ---------- the room ----------
const phSpotRect = (o, x0, x1, h0, h1, d) => Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
  get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));
rooms.penthouse = {
  label: 'Penthouse', width: W, draw: drawPenthouse, lights: penthouseLights,
  ambient: [0.3, 0.28, 0.34], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    npcSpot(THUG, { gone: () => THUG.room !== 'penthouse', get koDesc() { return state.thugsDead ? "The big man in black, flat on the floor. He's not moving. At all." : "The big man in black, out cold on the floor, snoring like a chainsaw."; },
      koVerbs: { 'Talk to': me => state.thugsDead ? say(me, "He's not going to answer.") : say(THUG, 'Zzzz...') },
      desc: "The man in black who came down to order room service. Sunglasses on. Indoors. At night." }),
    npcSpot(THUG2, { gone: () => THUG2.room !== 'penthouse', desc: "A shorter, wider man in black, also in sunglasses. He keeps glaring at the dog crate.",
      get koDesc() { return state.thugsDead ? "The short man in black, flat on his back. He's not getting up." : "The short man in black, asleep on the floor, with his sunglasses on crooked."; },
      koVerbs: { 'Talk to': me => state.thugsDead ? say(me, "He's not going to answer.") : say(THUG2, 'Zzzz...') } }),
    ...cartTopSpots(),
    phSpotRect({ name: 'Room service cart', gone: () => CART.room !== 'penthouse',
      get desc() { return activeChar().underCart ? (state.cartLoaded ? "The room service cart. I'm under it. On top: the pot roast under its dome, and the laxative." : "The room service cart. I'm under it. Nothing left on top but a very clean plate.")
                                                 : state.cartLoaded ? "The room service cart, with the pot roast under its dome." : "The room service cart. Just an empty plate now."; },
      walkX: PH_PARK.x + 40, walkY: 380, suggest: 'Go',
      verbs: { 'Go': me => hideUnderCart(me), 'Use': (me, item) => item === 'ratpoison' ? spikeRoast(me, 'poison') : hideUnderCart(me),
               'Open': me => say(me, state.cartLoaded ? "Under the dome: a pot roast the size of a footstool." : "An empty plate.") } },
      PH_PARK.x, PH_PARK.x + CART_W, 0, CART_H + 18, PH_PARK.d + CART_D),
    { name: 'Bathroom door', walkX: 230, walkY: 380,
      verbs: { 'Open': me => say(me, THUG.room === 'phbath' ? "I am NOT opening that door. Not for anything." : "Just a bathroom. Very fancy. Gold taps."),
               'Go': me => say(me, THUG.room === 'phbath' ? "Nope. NOPE." : "I don't need to go. I need to find NORMAN."),
               'Talk to': me => say(me, THUG.room === 'phbath' ? "(From inside: a groan. A long, sad groan.)" : "Hello?") },
      get desc() { return THUG.room === 'phbath' ? "The bathroom door. Both of them are in there. The noises are... unbelievable." : "The bathroom door, with scratch marks down low. Somebody was shut in there before the crate came."; },
      get poly() { const { d0, d1, h } = PH_BEDROOM; return [hallPt(MR.X0, 0, d0), hallPt(MR.X0, 0, d1), hallPt(MR.X0, h, d1), hallPt(MR.X0, h, d0)]; } },
    phSpotRect({ name: 'Coffee table', desc: "A glass coffee table: a laptop that says NO DRIVE, a box of WOOFIES dog biscuits, and a cable plugged into nothing." },
      PH_TABLE.x0, PH_TABLE.x1, 0, PH_TABLE.h + 30, PH_TABLE.d1),
    { name: 'Dog bowl', get x() { return hallPt(PH_BOWL.x, 0, PH_BOWL.d)[0] - 18; }, get y() { return hallPt(PH_BOWL.x, 0, PH_BOWL.d)[1] - 14; }, w: 36, h: 16,
      desc: "A dog bowl. Empty. Licked clean." },
    phSpotRect({ name: 'Couch', walkX: 300, walkY: 372, desc: "A white leather couch. Covered in white fur. Lots of white fur.",
      verbs: { 'Open': me => searchCouch(me), 'Pick up': me => searchCouch(me), 'Use': me => searchCouch(me), 'Pull': me => searchCouch(me), 'Push': me => searchCouch(me) } },   // (escape.js)
      PH_COUCH.x0, PH_COUCH.x1, 0, 74, PH_COUCH.d1),
    { name: 'Counter', get poly() { const C = PH_CONSOLE; return [hallPt(C.x0, 0, C.d1), hallPt(C.x0, C.h, C.d1), hallPt(C.x0, C.h, C.d0), hallPt(C.x1, C.h, C.d0), hallPt(C.x1, 0, C.d0), hallPt(C.x0, 0, C.d0)]; },
      get walkX() { return hallPt(PH_CONSOLE.x0 - 40, 0, PH_KEY.d + 30)[0]; }, get walkY() { return hallPt(PH_CONSOLE.x0 - 40, 0, PH_KEY.d + 30)[1]; },
      get desc() { return "A low wooden counter under the TV." + (state.taken.cagekey ? "" : " There's a little brass key on top."); },
      verbs: { 'Open': me => say(me, "The drawers: takeout menus, sunglasses, more sunglasses, and a lot of dog biscuits."),
               'Pick up': me => takeCageKey(me), 'Push': me => say(me, "It's heavy. And it's holding up a TV.") } },
    { name: 'TV', get poly() { const { d0, d1, h0, h1 } = PH_TV; return [hallPt(MR.X1, h0, d0), hallPt(MR.X1, h0, d1), hallPt(MR.X1, h1, d1), hallPt(MR.X1, h1, d0)]; },
      desc: "A huge TV, on mute. A cooking show. They're making a pot roast." },
    phSpotRect({ name: 'Window', desc: "Floor-to-ceiling windows. The whole town's down there, all lit up." }, PH_WIN.x0, PH_WIN.x1, PH_WIN.h0, PH_WIN.h1, 0),
    phSpotRect({ name: 'Elevator', get desc() { return elevatorDesc('penthouse'); }, get walkX() { return elevatorDoorPh()[0]; }, get walkY() { return elevatorDoorPh()[1] + 10; },
      suggest: () => state.elevatorOpen === 'penthouse' ? 'Go' : 'Push', verbs: elevatorVerbs('penthouse') },
      PH_ELEV.x0, PH_ELEV.x1, 0, PH_ELEV.h, 0),
  ],
};
