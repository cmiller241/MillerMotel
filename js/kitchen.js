// The kitchen, through the swinging staff door in the lobby (between the elevator and the clock).
// Inside: the chef, stirring a soup nobody ordered, and the maid, who does room service. Once the
// man from the penthouse has been down (cutscene.js), the penthouse wants a pot roast and a
// laxative. The chef's on the roast, but there's no laxative in the place: the one on the basement's
// top shelf (basement.js) will do. Give it to the maid, then hide under the room service cart, and
// she wheels you up to the penthouse with the order (penthouse.js).
//
// One screen, built like Room 9 (hallPt, the camera fixed at 0; mrBox and friends are in room9.js):
// back wall from KR.X0 to KR.X1, ceiling height KR.H, side walls coming out toward us.

const KR = { X0: 130, X1: 830, H: 260, D: 200 };
const K_DOOR = { d0: 62, d1: 132, h: 192 };                  // the swinging door back to the lobby, in the right wall
const K_LIFT = { d0: 72, d1: 120, h0: 78, h1: 150 };        // a dumbwaiter hatch in the left wall
const K_FRIDGE = { x0: 146, x1: 262, d: 46, h: 214 };
const K_RANGE = { x0: 290, x1: 480, d: 58, h: 60 };
const K_COUNTER = { x0: 500, x1: 814, d: 52, h: 62 };
const K_SINK = { x0: 716, x1: 798 };
const K_SHELF = { x0: 510, x1: 700, h: 146 };               // an open shelf on the back wall over the counter
const K_RAIL = { x0: 520, x1: 690, h: 206 };                // the ticket rail, above that
const K_CART = { x0: 532, x1: 624, d0: 84, d1: 112, h: 58 };   // the room service cart
const K_TUBES = [300, 640];                                  // fluorescent tubes on the ceiling (x, along the room)

const CHEF = {
  name: 'Chef', room: 'kitchen', at: { x: 384, d: 76 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#f0a878',
  colors: { shirt: '#f2f0ea', pants: '#3a3a40', skin: '#e0ac88', shoe: '#1a1a1a' },   // whites, dark trousers
  dims: makeDims({ head: 24, body: 50, upperArm: 28, lowerArm: 26, armW: 14, torsoW: 0.7, waist: 1.1, hand: 12,   // well fed
                   thigh: 40, shin: 38, legW: 16, footW: 26, footH: 9 }),
  face: { style: 'classic', eyes: 'half', brows: 'angry', mouth: 'frown', nose: 'big', mustache: 'bushy',
          hair: { color: '#3a2a20', kind: 'flat' } },
  hat: { kind: 'toque', color: '#fafafa' },
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
const MAID = {
  name: 'Maid', room: 'kitchen', at: { x: 690, d: 96 }, x: 0, y: 0, facing: -1, talks: 0, speechColor: '#c8a8f0',
  colors: { shirt: '#22222c', pants: '#22222c', skin: '#b07850', shoe: '#141414', collar: '#f2efe6' },   // a black uniform, white collar
  dims: makeDims({ head: 22, body: 44, upperArm: 25, lowerArm: 23, armW: 11, torsoW: 0.5, hand: 10,
                   thigh: 39, shin: 37, legW: 13, footW: 23, footH: 8 }),
  face: { style: 'classic', eyes: 'open', mouth: 'smile', nose: 'button',
          hair: { color: '#2a1a14', kind: 'ponytail' } },
  hat: { kind: 'maid', color: '#f6f4ee' },
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(CHEF, MAID);

// ---------- what they say ----------
const CHEF_TALK = [
  ["Hi! Have you seen a dog?", "A DOG? A big white fluffy THIEF came through my kitchen and stole a whole string of my sausages! He got the best sausage of his life. And then he LEFT."],
  ["Something smells amazing.", "Midnight soup. Nobody ordered it. I make it anyway. That is called PASSION."],
  ["Are we allowed in here?", "You have a card? Then you are staff. Congratulations. Don't touch the soup."],
  ["Can I taste it?", "When it is ready. It will be ready in four hours. Or never. Soup decides."],
];
const CHEF_LAX = [                                            // ...once the penthouse has ordered its pot roast and laxative
  ["What's cooking?", "POT ROAST. For the penthouse. With a side of LAXATIVE. Twenty years I cook, and tonight I am a PHARMACY."],
  ["Who's it for?", "Those two upstairs. Black suits, black glasses. Every night: coffee, and DOG BISCUITS. And tonight, suddenly, pot roast."],
  ["Dog biscuits?", "I don't ask. A chef does not ask. A chef cooks. ...They don't even want the soup."],
  ["Do you have a laxative?", "Do I look like a pharmacy? I have salt. I have paprika. I have 'DO NOT'. I do not have laxative."],
];
const CHEF_DONE = [                                           // ...once it's gone up
  ["How was the pot roast?", "Gone. Up to the penthouse. No thank you, no compliments to the chef. ...They didn't even want the soup."],
  ["Is it always this busy?", "Busy? One pot roast, one laxative, and a soup NOBODY ORDERED. This is a slow night."],
];
const MAID_TALK = [
  ["Hi! We're looking for our dog.", "A dog? Oh, honey. Well... I'm not supposed to gossip about the guests."],
  ["Please? Anything at all?", "...The penthouse. Two big fellas. They won't let me in to clean. But last night? I heard barking through that door."],
  ["How do we get up there?", "The elevator won't go to the penthouse without the penthouse keycard. Room service has one. That's me. And it stays clipped to my belt, sugar."],
  ["Is it hard, working nights?", "The clerk calls me 'the help'. Chef calls me 'the soup tester'. You're the first ones to say hi."],
];
const MAID_LAX = [                                            // ...once they've ordered, while there's no laxative
  [null, "A pot roast and a laxative. For the penthouse. At midnight. I've seen a lot in this job, but I have NOT seen that."],
  ["Are you taking it up?", "Soon as Chef's roast is done. But we're clean out of laxative, and I can't send it up without one."],
  ["Where would we find one?", "Somebody keeps all kinds of junk on that tool shelf in the basement. I swear I saw a bottle way up top once. Nobody can reach it, though."],
  ["Is there a dog up there?", "Something's up there making a racket. They tell me it's 'the television'. Televisions don't whimper, honey."],
];
const MAID_READY = [                                          // ...once she has the laxative
  [null, "Laxative, check. Pot roast, any minute. Then I wheel this cart up to the penthouse."],
  ["Can I come?", "Ha! Those two won't even let ME past the door. No, sugar. Nobody goes up there but me and the cart."],
  ["Is there a dog up there?", "Something's up there making a racket. They tell me it's 'the television'. Televisions don't whimper, honey."],
];
const MAID_DONE = [                                           // ...once it's gone up
  [null, "Delivered! I left the cart up there and got out quick. Those two give me the creeps."],
  ["Did you see a dog?", "Didn't see one. Heard one, though. Whining away in that suite, behind all those big fellas."],
];
function laxOrdered() { return state.thugSceneDone; }
const CHEF_LAX_SORTED = CHEF_LAX.slice(0, 3);                  // (once the laxative's turned up, he stops being asked for one)
function chefTalk() { return state.deliveryDone ? CHEF_DONE : laxOrdered() ? (state.laxGiven ? CHEF_LAX_SORTED : CHEF_LAX) : CHEF_TALK; }
function maidTalk() { return state.deliveryDone ? MAID_DONE : state.laxGiven ? MAID_READY : laxOrdered() ? MAID_LAX : MAID_TALK; }
// giving the maid the laxative, once the penthouse has asked for one
function giveToMaid(me, item) {
  if (item !== 'laxative') { say(MAID, "Aw, that's sweet. But you hang on to it, sugar."); return; }
  if (!laxOrdered()) { say(MAID, "A laxative? Honey, nobody's ordered one of those. You hang on to it."); return; }
  me.items.splice(me.items.indexOf('laxative'), 1);
  setState({ laxGiven: true });
  say(MAID, "Oh, sugar, you're a lifesaver! The penthouse wants a laxative, and we were clean out. Now I just need Chef's pot roast, and up it goes.");
  setTimeout(() => say(CHEF, "The pot roast is NOT READY. Do not rush the pot roast!"), 5200);
}
// (when what they talk about changes, they start again from the top)
function staffTalk(me, n, pairs) { if (n.talkSet !== pairs) { n.talkSet = pairs; n.talks = 0; } converse(me, n, pairs); }

// ---------- getting in and out ----------
function intoKitchen(me) {
  enterRoom(me, 'kitchen', 880, 356, 820, 364);
  me.facing = -1;
  syncRiders();
  if (!state.kitchenVisited) {
    setState({ kitchenVisited: true });
    setTimeout(() => say(CHEF, laxOrdered() ? "Who is THAT? ...Fine. Whatever. Nobody listens to the chef." : "Who is THAT? Shut the door, you're letting the soup out!"), 900);
  }
}
function outOfKitchen(me) {
  const x = (KITCHEN_DOOR.x0 + KITCHEN_DOOR.x1) / 2;
  enterRoom(me, 'foyer', x, 306, x, 322);
  syncRiders();
}

// ---------- the door in the lobby ----------
// a swinging door with little round windows, and the bright kitchen glowing through them
function drawKitchenDoor() {
  const { x0, x1, h } = KITCHEN_DOOR, top = FOYER_FLOOR_BACK - h, mid = (x0 + x1) / 2, w = x1 - x0;
  ctx.fillStyle = '#2a180f'; ctx.fillRect(x0 - 9, top - 10, w + 18, h + 10);            // the frame
  ctx.fillStyle = '#c9a646'; ctx.fillRect(mid - 30, top - 34, 60, 16);                  // brass plate: STAFF ONLY
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('STAFF ONLY', mid, top - 26);
  for (const [a, b] of [[x0, mid - 1], [mid + 1, x1]]) {                                 // two swinging leaves
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(a, top, b - a, h);
    ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 3; ctx.strokeRect(a + 7, top + 100, b - a - 14, 70);
    ctx.fillStyle = '#b08a3a'; ctx.fillRect(a + 4, FOYER_FLOOR_BACK - 22, b - a - 8, 18);   // brass kick plates
    const cx = (a + b) / 2, cy = top + 52;                                               // round porthole windows
    circle(cx, cy, 17, '#c9a646');
    circle(cx, cy, 13, '#cfe0e4');
    glow(() => circle(cx, cy, 12, 'rgba(230,245,255,0.8)'));
  }
}
function kitchenDoorLight() {
  const { x0, x1, h } = KITCHEN_DOOR, x = (x0 + x1) / 2;
  return { x, y: FOYER_FLOOR_BACK - h + 52, r: 110, i: 0.35, c: [0.85, 0.95, 1.0] };
}
function kitchenDoorSpots() {
  const { x0, x1, h } = KITCHEN_DOOR, mid = (x0 + x1) / 2;
  return [
    { name: 'Kitchen door', x: x0 - 9, y: FOYER_FLOOR_BACK - h - 36, w: x1 - x0 + 18, h: h + 36, walkX: mid, walkY: 306,
      desc: "A swinging door with little round windows, and a brass sign: STAFF ONLY. It smells like soup.",
      suggest: 'Go',
      verbs: { 'Open': intoKitchen, 'Push': intoKitchen, 'Go': intoKitchen,
               'Pull': me => say(me, "It's a swinging door. It swings the other way."),
               'Close': me => say(me, "It swings shut by itself."),
               'Unlock': me => say(me, "It isn't locked. It just says STAFF ONLY. Very sternly."),
               'Read': me => say(me, "'STAFF ONLY.' Underneath, smaller: 'THIS MEANS YOU, GERALD.'") } },
  ];
}

rooms.foyer.spots.splice(rooms.foyer.spots.findIndex(s => s.name === 'Piano'), 0, ...kitchenDoorSpots());

// ---------- drawing the kitchen ----------
function kFloorY(d) { return FOYER_VPY + (FOYER_FLOOR_BACK - FOYER_VPY) / hallZ(d); }
function kWallQuad(X, d0, d1, h0, h1, c) { mrQuad([[X, h0, d0], [X, h0, d1], [X, h1, d1], [X, h1, d0]], c); }

function drawKitchen() {
  const { X0, X1, H, D } = KR, B = FOYER_FLOOR_BACK;
  // ceiling, side walls and the back wall: white tile
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D + 40], [X0, H, D + 40]], '#a8aea8');
  for (const X of [X0, X1]) kWallQuad(X, 0, D + 40, 0, H, '#c2c8c2');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#dde2dc');
  ctx.strokeStyle = '#c4cac4'; ctx.lineWidth = 1;
  for (let h = 12, row = 0; h < H; h += 12, row++) {                       // little rectangular tiles, staggered
    ctx.beginPath(); ctx.moveTo(X0, B - h); ctx.lineTo(X1, B - h); ctx.stroke();
    for (let x = X0 + (row % 2) * 12; x < X1; x += 24) { ctx.beginPath(); ctx.moveTo(x, B - h); ctx.lineTo(x, B - h + 12); ctx.stroke(); }
  }
  ctx.strokeStyle = '#aab0aa';
  for (const X of [X0, X1]) for (let h = 12; h < H; h += 12) {
    const a = hallPt(X, h, 0), b = hallPt(X, h, D + 40);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  ctx.fillStyle = '#3a6a6a'; ctx.fillRect(X0, B - 104, X1 - X0, 6);       // a band of green tile round the walls
  for (const X of [X0, X1]) kWallQuad(X, 0, D + 40, 98, 104, '#2e5a5a');
  // the floor: red quarry tile
  for (let d = 0, r = 0; d < D + 40; d += 20, r++) {
    for (let X = X0, k = 0; X < X1; X += 35, k++) mrQuad([[X, 0, d], [X + 35, 0, d], [X + 35, 0, d + 20], [X, 0, d + 20]], (k + r) % 2 ? '#8a3a2a' : '#7a3024');
  }
  mrTrim('#5a2a20', '#8e948e');
  mrCorners();

  // the dumbwaiter, in the left wall
  { const { d0, d1, h0, h1 } = K_LIFT;
    kWallQuad(X0, d0 - 6, d1 + 6, h0 - 6, h1 + 26, '#7a8288');
    kWallQuad(X0, d0, d1, h0, h1, '#a8b0b6');
    kWallQuad(X0, d0, d1, (h0 + h1) / 2 - 1, (h0 + h1) / 2 + 1, '#6a7278');
    kWallQuad(X0, d0 + 4, d1 - 4, h1 + 6, h1 + 20, '#2a2a30');
    const [lx, ly] = hallPt(X0, h1 + 13, (d0 + d1) / 2);
    ctx.fillStyle = '#f0d060'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ROOM SERVICE', lx, ly);
    for (const [k, c] of [[0, '#d8c060'], [1, '#d8c060'], [2, '#e05040']]) { const [bx, by] = hallPt(X0, h0 + 20 + k * 14, d1 + 10); circle(bx, by, 3.5, c); } }

  // the door back to the lobby, in the right wall: a steel swinging door with a porthole
  { const { d0, d1, h } = K_DOOR;
    kWallQuad(X1, d0 - 6, d1 + 6, 0, h + 8, '#7a8288');
    kWallQuad(X1, d0, d1, 0, h, '#a8b0b6');
    kWallQuad(X1, d0, d1, 0, 26, '#8a9298');                                 // kick plate
    const [px, py] = hallPt(X1, 130, (d0 + d1) / 2), k = 1 / hallZ((d0 + d1) / 2);
    ctx.fillStyle = '#6a7278'; ctx.beginPath(); ctx.ellipse(px, py, 12 * k * 0.55, 16 * k, 0, 0, Math.PI * 2); ctx.fill();
    glow(() => { ctx.fillStyle = '#ffcf80'; ctx.beginPath(); ctx.ellipse(px, py, 9 * k * 0.55, 12 * k, 0, 0, Math.PI * 2); ctx.fill(); });   // the warm lobby, through the window
    const [sx, sy] = hallPt(X1, h + 22, (d0 + d1) / 2);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(sx - 18, sy - 7, 36, 14);
    ctx.fillStyle = '#f0f0f0'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LOBBY', sx, sy); }

  // a sign over the sink
  ctx.fillStyle = '#f4f2e8'; ctx.fillRect(722, B - 196, 72, 30);
  ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 1; ctx.strokeRect(722, B - 196, 72, 30);
  ctx.fillStyle = '#b0302a'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('EMPLOYEES', 758, B - 188); ctx.fillText('MUST WASH', 758, B - 180); ctx.fillText('HANDS', 758, B - 172);

  // the big steel fridge
  { const F = K_FRIDGE, mid = (F.x0 + F.x1) / 2;
    mrBox(F.x0, F.x1, 0, F.d, F.h, '#aeb4ba', '#c0c6cc', '#98a0a6');
    const [rx, ry, rw, rh] = mrRect(F.x0, F.x1, 0, F.h, F.d);
    ctx.strokeStyle = '#8a9298'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rx + rw / 2, ry + 4); ctx.lineTo(rx + rw / 2, ry + rh - 4); ctx.stroke();
    for (const dx of [-8, 8]) { ctx.fillStyle = '#6a7278'; ctx.fillRect(rx + rw / 2 + dx - 2, ry + rh * 0.3, 4, rh * 0.3); }   // handles
    const [nx, ny] = hallPt(mid + 26, 150, F.d);
    ctx.fillStyle = '#f0e890'; ctx.fillRect(nx - 10, ny - 10, 20, 18);       // a sticky note
    ctx.fillStyle = '#3a3a40'; ctx.font = '5px sans-serif'; ctx.fillText('NO', nx, ny - 4); ctx.fillText('SNACKING', nx, ny + 3);
    circle(rx + 18, ry + 40, 4, '#e05040'); circle(rx + 30, ry + 58, 4, '#4080e0'); }

  // the range: burners, a stockpot of soup, a frying pan, the oven glowing, and the hood over it
  { const R = K_RANGE, mid = (R.x0 + R.x1) / 2;
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(R.x0 - 10, 20, R.x1 - R.x0 + 20, B - 214 - 20);       // the hood's duct, up to the ceiling
    mrBox(R.x0, R.x1, 0, R.d, R.h, '#2a2a30', '#3a3e44', '#24262a');
    const [ox, oy, ow, oh] = mrRect(R.x0 + 20, R.x1 - 20, 8, 44, R.d);
    ctx.fillStyle = '#1a1a1e'; ctx.fillRect(ox, oy, ow, oh);
    glow(() => { ctx.fillStyle = 'rgba(255,140,50,0.3)'; ctx.fillRect(ox + 10, oy + 8, ow - 20, oh - 16); });   // the oven window
    ctx.fillStyle = '#b8bec4'; ctx.fillRect(ox, oy - 6, ow, 3);                                  // its handle
    for (const [x, c] of [[R.x0 + 24, '#d8d8d8'], [R.x0 + 48, '#d8d8d8'], [R.x1 - 48, '#d8d8d8'], [R.x1 - 24, '#d8d8d8']]) { const [kx, ky] = hallPt(x, 52, R.d); circle(kx, ky, 3.5, c); }   // knobs
    for (const [x, d] of [[R.x0 + 46, 16], [R.x1 - 46, 16], [R.x0 + 46, 42], [R.x1 - 46, 42]]) {     // burners
      const [bx, by] = hallPt(x, R.h, d), k = 1 / hallZ(d);
      ctx.fillStyle = '#121214'; ctx.beginPath(); ctx.ellipse(bx, by, 22 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
    }
    { const [bx, by] = hallPt(R.x1 - 46, R.h, 42), k = 1 / hallZ(42);                            // a blue flame under the pan
      glow(() => { ctx.strokeStyle = '#5aa8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, by, 16 * k, 4.5 * k, 0, 0, Math.PI * 2); ctx.stroke(); }); }
    mrBox(R.x0 + 18, R.x0 + 76, 4, 32, R.h + 58, '#5a3a22', '#c8ccd0', '#a8aeb4', R.h);            // the stockpot (soup on top)
    mrQuad([[R.x0 + 18, R.h + 58, 4], [R.x0 + 76, R.h + 58, 4], [R.x0 + 76, R.h + 58, 32], [R.x0 + 18, R.h + 58, 32]], '#c8803a');
    { const [px, py] = hallPt(R.x1 - 46, R.h + 2, 42), k = 1 / hallZ(42);                         // the frying pan, with eggs
      ctx.fillStyle = '#1e1e22'; ctx.beginPath(); ctx.ellipse(px, py, 24 * k, 7 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2a2e'; ctx.fillRect(px + 22 * k, py - 2 * k, 26 * k, 4 * k);
      ctx.fillStyle = '#f8f6ee'; ctx.beginPath(); ctx.ellipse(px - 6 * k, py - 1, 8 * k, 2.6 * k, 0, 0, Math.PI * 2); ctx.fill();
      circle(px - 6 * k, py - 1.5, 2.4 * k, '#f0b020'); }
    live(() => {                                                                                 // steam off the soup
      const [sx, sy] = hallPt(R.x0 + 47, R.h + 60, 18);
      ctx.strokeStyle = 'rgba(240,240,240,0.35)'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const u = (tNow * 0.5 + i / 3) % 1;
        ctx.globalAlpha = Math.sin(u * Math.PI);
        ctx.beginPath(); ctx.moveTo(sx - 14 + i * 14, sy - u * 60);
        ctx.quadraticCurveTo(sx - 4 + i * 14 + Math.sin(tNow * 2 + i) * 8, sy - u * 60 - 16, sx - 14 + i * 14, sy - u * 60 - 30); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    const h0 = 168, h1 = 186, hb = 214, d = 50;                                                  // the hood
    mrQuad([[R.x0 - 10, h1, d], [R.x1 + 10, h1, d], [R.x1 + 10, hb, 0], [R.x0 - 10, hb, 0]], '#b8bec4');
    mrQuad([[R.x0 - 10, h0, d], [R.x1 + 10, h0, d], [R.x1 + 10, h1, d], [R.x0 - 10, h1, d]], '#9aa0a6');
    mrQuad([[R.x0 - 10, h0, d - 2], [R.x1 + 10, h0, d - 2], [R.x1 + 10, h0, 0], [R.x0 - 10, h0, 0]], '#4a4e52'); }

  // the counter: cupboards, the sink, a cutting board, the knife block, and a mountain of dishes
  { const C = K_COUNTER;
    mrBox(C.x0, C.x1, 0, C.d, C.h, '#c0c6cc', '#8e969c', '#7a8288');
    const n = 5, pw = (C.x1 - C.x0) / n;
    for (let i = 0; i < n; i++) {
      const [rx, ry, rw, rh] = mrRect(C.x0 + i * pw + 6, C.x0 + (i + 1) * pw - 6, 6, C.h - 10, C.d);
      ctx.strokeStyle = '#7a8288'; ctx.lineWidth = 2; ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = '#c0c6cc'; ctx.fillRect(rx + rw / 2 - 8, ry + 6, 16, 3);
    }
    mrQuad([[K_SINK.x0, C.h, 8], [K_SINK.x1, C.h, 8], [K_SINK.x1, C.h, 42], [K_SINK.x0, C.h, 42]], '#4a5056');   // the sink...
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(K_SINK.x0 + 36, B - C.h - 34, 6, 30);                                  // ...its tap
    ctx.fillRect(K_SINK.x0 + 36, B - C.h - 34, 22, 5);
    for (let i = 0; i < 9; i++) {                                                                                 // ...and the dishes in it
      const [px, py] = hallPt(K_SINK.x0 + 18 + (i % 3) * 22, C.h + 4 + Math.floor(i / 3) * 7, 26);
      ctx.fillStyle = i % 2 ? '#f4f2ea' : '#e2e0d8'; ctx.beginPath(); ctx.ellipse(px, py, 13, 4, (i % 3 - 1) * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a8a69e'; ctx.lineWidth = 1; ctx.stroke();
    }
    mrBox(540, 604, 14, 40, C.h + 4, '#c8945a', '#a87440', '#a87440', C.h);                                       // cutting board
    for (const [x, d] of [[556, 22], [570, 30], [584, 24]]) { const [cx, cy] = hallPt(x, C.h + 6, d); ctx.fillStyle = '#f08a2a'; ctx.fillRect(cx - 7, cy - 2, 14, 4); }   // carrots
    mrBox(640, 664, 10, 30, C.h + 34, '#3a2a1e', '#4a3424', '#3a2a1e', C.h);                                      // knife block
    ctx.fillStyle = '#2a2a2e'; for (const dx of [-7, 0, 7]) { const [kx, ky] = hallPt(652 + dx * 0.8, C.h + 34, 18); ctx.fillRect(kx - 1.5, ky - 8, 3, 8); } }

  // the shelf over the counter: jars and tins
  { const S = K_SHELF;
    mrBox(S.x0, S.x1, 0, 20, S.h, '#7a8288', '#6a7278', '#5a6268', S.h - 4);
    const things = ['#c83a2a', '#e8c040', '#5a8a3a', '#8a5a3a', '#e8e0d0', '#3a5aa8', '#c87a2a', '#6a3a6a', '#e8e0d0', '#5a8a3a'];
    things.forEach((c, i) => { const [x, y] = hallPt(S.x0 + 12 + i * 18.5, S.h, 10); ctx.fillStyle = c; ctx.fillRect(x - 5, y - 16 - (i % 3) * 3, 10, 16 + (i % 3) * 3); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x - 3, y - 12, 2, 8); }); }

  // the ticket rail: orders clipped along it. Once the penthouse has ordered, theirs is up there in red.
  { const T = K_RAIL;
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(T.x0, B - T.h - 3, T.x1 - T.x0, 5);
    const tickets = laxOrdered() ? [540, 578, 616, 656] : [548, 600, 660];
    tickets.forEach((x, i) => {
      const lax = laxOrdered() && i === 2;
      ctx.fillStyle = lax ? '#fff2f0' : '#f4f2ea'; ctx.fillRect(x - 12, B - T.h + 2, 24, lax ? 34 : 28);
      ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 1;
      for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(x - 8, B - T.h + 10 + l * 6); ctx.lineTo(x + 8 - (l % 2) * 5, B - T.h + 10 + l * 6); ctx.stroke(); }
      if (lax) { ctx.fillStyle = '#d02a2a'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PH!!', x, B - T.h + 31); }   // (the penthouse's)
    }); }

  // the fluorescent tubes on the ceiling
  for (const x of K_TUBES) {
    mrQuad([[x - 70, H, 92], [x + 70, H, 92], [x + 70, H, 108], [x - 70, H, 108]], '#8a9096');
    glow(() => mrQuad([[x - 64, H, 96], [x + 64, H, 96], [x + 64, H, 104], [x - 64, H, 104]], '#f4fbff'));
  }

  drawNPC(CHEF);
  live(() => { if (CART.room === 'kitchen') drawRoomServiceCart(CART.x, CART.d, state.cartLoaded); });   // (live: it rolls away, in penthouse.js)
  if (MAID.room === 'kitchen' && !MAID.roaming) drawNPC(MAID);                                      // (pushing the cart, she's drawn with the people)
}

// The room service cart: a white tablecloth down to the floor (room under it for someone to hide:
// penthouse.js), and a silver dome. Loaded: the pot roast under the dome, the laxative, and the ticket.
// CART says where it is: which room, and its back left corner (x along the back wall, d out from it).
const CART = { room: 'kitchen', x: K_CART.x0, d: K_CART.d0 };
const CART_W = K_CART.x1 - K_CART.x0, CART_D = K_CART.d1 - K_CART.d0, CART_H = K_CART.h;
function drawRoomServiceCart(x0, d0, loaded) {
  const C = { x0, x1: x0 + CART_W, d0, d1: d0 + CART_D, h: CART_H };
  for (const X of [C.x0 + 5, C.x1 - 5]) { const [wx, wy] = hallPt(X, 0, C.d1 - 2), k = 1 / hallZ(C.d1); circle(wx, wy - 3 * k, 4 * k, '#2a2a2e'); }   // wheels
  mrBox(C.x0, C.x1, C.d0, C.d1, C.h, '#f4f2ea', '#e4e2da', '#d4d2ca');                                                   // the tablecloth, down to the floor
  { const [rx, ry, rw, rh] = mrRect(C.x0, C.x1, 0, C.h, C.d1);                                                            // ...its folds
    ctx.strokeStyle = 'rgba(150,146,136,0.5)'; ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) { const fx = rx + rw * i / 6; ctx.beginPath(); ctx.moveTo(fx, ry + rh * 0.2); ctx.lineTo(fx + (i % 2 ? 2 : -2), ry + rh - 2); ctx.stroke(); } }
  const [dx, dy] = hallPt(C.x0 + 30, C.h, (C.d0 + C.d1) / 2), k = 1 / hallZ((C.d0 + C.d1) / 2);
  ctx.fillStyle = '#d0d6dc'; ctx.beginPath(); ctx.ellipse(dx, dy, 22 * k, 16 * k, 0, Math.PI, 0); ctx.fill();          // the dome
  ctx.strokeStyle = '#8a9096'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#e8eef4'; ctx.beginPath(); ctx.ellipse(dx - 8 * k, dy - 9 * k, 6 * k, 3 * k, -0.4, 0, Math.PI * 2); ctx.fill();
  circle(dx, dy - 17 * k, 3 * k, '#a8aeb4');
  if (!loaded) return;
  ctx.strokeStyle = 'rgba(240,240,240,0.4)'; ctx.lineWidth = 2;                                                       // a wisp of pot roast steam
  ctx.beginPath(); ctx.moveTo(dx + 14 * k, dy - 4 * k); ctx.quadraticCurveTo(dx + 22 * k, dy - 14 * k, dx + 16 * k, dy - 24 * k); ctx.stroke();
  const [bx, by] = hallPt(C.x1 - 26, C.h, (C.d0 + C.d1) / 2);                                                          // the bottle
  if (!state.laxTaken) drawItemArt('laxative', bx, by, k * 0.7);   // (unless the men in black have taken it: feast.js)
  const [tx, ty] = hallPt(C.x1 - 10, C.h, C.d1 - 4);                                                                   // the ticket, tucked under it
  ctx.fillStyle = '#fff2f0'; ctx.fillRect(tx - 8 * k, ty - 3 * k, 14 * k, 6 * k);
}

function kitchenLights(t) {
  const L = K_TUBES.map((x, k) => {
    const [lx, ly] = hallPt(x, KR.H, 100);
    return { x: lx, y: ly, r: 520, i: 0.85, c: [0.9, 0.97, 1.0] };           // (steady: no blinking)
  });
  { const [ox, oy] = hallPt((K_RANGE.x0 + K_RANGE.x1) / 2, 26, K_RANGE.d); L.push({ x: ox, y: oy, r: 120, i: 0.35, c: [1.0, 0.55, 0.2] }); }   // the oven
  return L;
}

// ---------- the room ----------
function kitchenMinX(y) { return W / 2 + (KR.X0 - W / 2) * (y - FOYER_VPY) / (FOYER_FLOOR_BACK - FOYER_VPY) + 34; }
function kitchenMaxX(y) { return W / 2 + (KR.X1 - W / 2) * (y - FOYER_VPY) / (FOYER_FLOOR_BACK - FOYER_VPY) - 34; }
const kSpotRect = (o, x0, x1, h0, h1, d) => Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
  get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));   // (keeping o's getters live)
const K_WALK_Y = 352;

rooms.kitchen = {
  label: 'Kitchen', width: W, draw: drawKitchen, lights: kitchenLights,
  ambient: [0.44, 0.46, 0.47], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: kitchenMinX, maxX: kitchenMaxX, minY: x => 345 },
  spots: [
    npcSpot(CHEF, { walkX: 400, walkY: K_WALK_Y,
      koDesc: "The chef's asleep on his feet, still holding the ladle. His hat's gone floppy.",
      desc: "The chef. A tall white hat, a big mustache, and the face of a man nobody listens to.",
      verbs: { 'Talk to': me => staffTalk(me, CHEF, chefTalk()),
               'Give': me => say(CHEF, "I don't need it. I need someone to ORDER THE SOUP."),
               'Push': me => say(CHEF, "Not near the stove! Are you crazy?"), 'Pull': me => say(CHEF, "Hands off the whites!"),
               'Pick up': me => say(me, "He's very attached to the floor. And the soup.") } }),
    npcSpot(MAID, { walkX: 660, walkY: K_WALK_Y, gone: () => MAID.room !== 'kitchen',
      get koDesc() { return "The maid's nodded off against the cart, with a little smile on her face." + (state.taken.phcard ? "" : " Her penthouse keycard is dangling off her belt."); },
      koVerbs: { 'Pick up': me => takeMaidCard(me), 'Open': me => takeMaidCard(me), 'Use': me => takeMaidCard(me), 'Loot': me => takeMaidCard(me) },   // (penthouse.js)
      lootLeft: () => !state.taken.phcard,
      get desc() { return "The night maid. She does room service, too. She's got a big ring of keys on her belt" + (state.taken.phcard ? "." : ", and a black keycard with a gold P on it."); },
      verbs: { 'Talk to': me => staffTalk(me, MAID, maidTalk()),
               'Give': giveToMaid,
               'Push': me => say(MAID, "Easy! I've got a tray to carry."), 'Pull': me => say(MAID, "Watch the uniform, honey."),
               'Pick up': me => say(me, "She'd probably carry ME, honestly. She's tough.") } }),
    kSpotRect({ name: 'Room service cart', walkX: 580, walkY: K_WALK_Y, gone: () => CART.room !== 'kitchen',
      get desc() { return !laxOrdered() ? "The room service cart: a silver dome, and a white tablecloth that hangs all the way to the floor."
                        : state.laxGiven ? "The room service cart, waiting for the penthouse's pot roast. The tablecloth hangs all the way to the floor."
                        : "The room service cart. Nothing on it yet: the penthouse's order is waiting on a pot roast and a laxative."; },
      suggest: 'Go',
      verbs: { 'Open': me => say(me, "I lift the tablecloth. Under there: a bottom shelf, and just enough room to hide a person."),
               'Go': me => hideUnderCart(me), 'Use': (me, item) => item ? say(me, item === 'laxative' ? "It's the maid's cart. I should give it to her." : "That doesn't go on the room service cart.") : hideUnderCart(me),
               'Give': (me, item) => say(me, item === 'laxative' ? "It's the maid's cart. I should give it to her." : "That doesn't go on the room service cart."),
               'Read': me => say(me, laxOrdered() ? "No ticket on it yet. The penthouse's is still up on the rail." : "Nothing to read yet."),
               'Pick up': me => say(MAID, "Hands off the room service, sugar. That's my job."),
               'Push': me => say(MAID, "Whoa there! That cart squeaks. And so do I."), 'Pull': me => say(MAID, "Whoa there! That cart squeaks. And so do I.") } },
      K_CART.x0, K_CART.x1, 0, K_CART.h + 18, K_CART.d1),
    kSpotRect({ name: 'Soup', walkX: 340, walkY: K_WALK_Y,
      desc: "A huge pot of soup, bubbling away. It smells incredible. Nobody ordered it.",
      verbs: { 'Pick up': me => say(me, "It's boiling hot. And it's the size of Adriana."), 'Use': me => say(CHEF, "Do NOT taste the soup. Soup is not ready."),
               'Open': me => say(me, "It's already open. It's soup."), 'Turn off': me => say(CHEF, "You turn off my soup, I turn off YOU."),
               'Talk to': me => say(me, "Hello, soup. ...It blooped at me.") } },
      K_RANGE.x0 + 18, K_RANGE.x0 + 76, K_RANGE.h, K_RANGE.h + 60, 32),
    kSpotRect({ name: 'Stove', walkX: 400, walkY: K_WALK_Y,
      get desc() { return laxOrdered() && !state.deliveryDone ? "A big black range. There's a pot roast in the oven, the size of a footstool. For the penthouse." : "A big black range. The oven's on, and there are eggs frying."; },
      verbs: { 'Use': (me, item) => item === 'ratpoison' ? poisonInKitchen(me) : say(me, item ? "That doesn't go in the oven." : "It's already on. Everything in here is on."),   // (escape.js)
               'Give': (me, item) => item === 'ratpoison' ? poisonInKitchen(me) : say(me, "That doesn't go in the oven."),
               'Turn on': me => say(me, "It's already on. Everything in here is on."), 'Turn off': me => say(CHEF, "DON'T. TOUCH. MY. STOVE."),
               'Open': me => say(CHEF, "You open my oven, my soufflé falls, I cry. Do you want me to cry?"), 'Pick up': me => say(me, "It's a stove.") } },
      K_RANGE.x0, K_RANGE.x1, 0, K_RANGE.h, K_RANGE.d),
    kSpotRect({ name: 'Fridge', walkX: 220, walkY: K_WALK_Y,
      desc: "A big steel fridge. A sticky note on it says NO SNACKING.",
      verbs: { 'Open': me => say(me, "Eggs, butter, about forty pounds of cheese... and one sad pickle. No dog."),
               'Read': me => say(me, "'NO SNACKING.' Under that, in different writing: 'THIS MEANS YOU, GERALD.' Who IS Gerald?"),
               'Pick up': me => say(me, "It's a fridge. A big one."), 'Close': me => say(me, "It's closed.") } },
      K_FRIDGE.x0, K_FRIDGE.x1, 0, K_FRIDGE.h, K_FRIDGE.d),
    kSpotRect({ name: 'Ticket rail', walkX: 600, walkY: K_WALK_Y,
      get desc() { return laxOrdered() ? "Orders clipped to a rail. One of them is in red ink: 'PH!!'" : "Orders clipped to a rail. Club sandwich. Club sandwich. Warm milk."; },
      verbs: { 'Read': me => say(me, laxOrdered() ? "Room 6: club sandwich. Room 12: warm milk. Penthouse: POT ROAST. LAXATIVE, STRONGEST. RUSH. ...Gross." : "Room 6: club sandwich. Room 12: warm milk. Room 6 again: another club sandwich."),
               'Pick up': me => say(CHEF, "Those are my ORDERS. Hands off.") } },
      K_RAIL.x0, K_RAIL.x1, K_RAIL.h - 36, K_RAIL.h + 4, 0),
    kSpotRect({ name: 'Shelf', walkX: 600, walkY: K_WALK_Y,
      desc: "Jars and tins: paprika, salt, salt, more salt, and something labelled 'DO NOT'.",
      verbs: { 'Pick up': me => say(me, "I don't need any salt. I've got enough on my mind."), 'Read': me => say(me, "Paprika. Salt. Salt. Salt. 'DO NOT'. Just 'DO NOT'.") } },
      K_SHELF.x0, K_SHELF.x1, K_SHELF.h - 4, K_SHELF.h + 26, 20),
    kSpotRect({ name: 'Knives', walkX: 650, walkY: K_WALK_Y,
      desc: "A block of very sharp knives.",
      verbs: { 'Pick up': me => say(me, "Nope. Mom would kill me. And then the chef would."), 'Use': me => say(me, "Nope.") } },
      640, 664, K_COUNTER.h, K_COUNTER.h + 40, 30),
    kSpotRect({ name: 'Sink', walkX: 756, walkY: K_WALK_Y,
      desc: "A sink full of dirty dishes. A sign over it says EMPLOYEES MUST WASH HANDS.",
      verbs: { 'Use': me => say(me, "*splash splash* There. Clean hands. The dishes are somebody else's problem."),
               'Turn on': me => say(me, "*splash splash* There. Clean hands. The dishes are somebody else's problem."),
               'Fix': me => say(MAID, "If you're fixing things, sweetie, those dishes need fixing."),
               'Pick up': me => say(me, "Not touching those dishes."), 'Read': me => say(me, "'EMPLOYEES MUST WASH HANDS.' I'm basically an employee.") } },
      K_SINK.x0, K_SINK.x1, K_COUNTER.h - 10, K_COUNTER.h + 40, 42),
    kSpotRect({ name: 'Counter', walkX: 600, walkY: K_WALK_Y,
      desc: "A steel counter, with a cutting board full of carrots.",
      verbs: { 'Pick up': me => say(me, "I'll leave the carrots. Chef's counting them, I can tell."), 'Open': me => say(me, "Pots, pans, and a lot of ladles.") } },
      K_COUNTER.x0, K_COUNTER.x1, 0, K_COUNTER.h, K_COUNTER.d),
    { name: 'Dumbwaiter', get poly() { const { d0, d1, h0, h1 } = K_LIFT; return [hallPt(KR.X0, h0, d0), hallPt(KR.X0, h0, d1 + 14), hallPt(KR.X0, h1 + 22, d1 + 14), hallPt(KR.X0, h1 + 22, d0)]; },
      walkX: 190, walkY: K_WALK_Y,
      desc: "A little lift in the wall, for sending trays upstairs. ROOM SERVICE. Three buttons: 2, 3 and P. The P one has a keyhole.",
      verbs: { 'Open': me => say(me, "A little steel box on a rope. Too small for a person. Probably. Definitely too small for Dad."),
               'Push': me => say(me, "The 2 button: *ding*, and it rattles up the wall and back. The P button needs a key."),
               'Use': me => say(me, "The P button needs a key."), 'Go': me => say(me, "I'd never fit. Well... maybe Adriana. No. Nobody's going in the wall."),
               'Read': me => say(me, "'ROOM SERVICE. NO PERSONS.' Somebody's scratched out PERSONS and written GERALD.") } },
    { name: 'Door', get poly() { const { d0, d1, h } = K_DOOR; return [hallPt(KR.X1, 0, d0), hallPt(KR.X1, 0, d1), hallPt(KR.X1, h, d1), hallPt(KR.X1, h, d0)]; },
      walkX: 880, walkY: 356, suggest: 'Go',
      desc: "The swinging door back out to the lobby.",
      verbs: { 'Go': outOfKitchen, 'Open': outOfKitchen, 'Push': outOfKitchen,
               'Close': me => say(me, "It swings shut by itself."), 'Read': me => say(me, "'LOBBY'. And a smudge shaped like a face.") } },
    ...K_TUBES.map(x => ({ name: 'Light', get x() { return hallPt(x - 70, KR.H, 108)[0]; }, get y() { return hallPt(x, KR.H, 92)[1] - 8; },
      get w() { return hallPt(x + 70, KR.H, 108)[0] - hallPt(x - 70, KR.H, 108)[0]; }, h: 24, walkX: x, walkY: K_WALK_Y,
      desc: "A fluorescent light. It buzzes like a bee that's given up.",
      verbs: { 'Turn off': me => say(CHEF, "Leave it! I cook by the BUZZ."), 'Fix': me => say(me, "I can't reach it."), 'Pick up': me => say(me, "I can't reach it.") } })),
  ],
};
