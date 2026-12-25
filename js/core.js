// The basics everything else uses: screen layout, the game state, the canvases,
// small drawing helpers, and who's being played.

// =====================================================================
//  HOW THIS IS PUT TOGETHER
//  1. The room is drawn with ordinary 2D canvas calls into a hidden
//     "scene" canvas. Anything that gives off light (lit windows, bulbs,
//     candles, the moon) is ALSO drawn into a hidden "glow" canvas.
//  2. WebGL takes both canvases as textures and runs shaders:
//     dynamic point lights, bloom (blurred glow), fog, vignette,
//     film grain and fades between rooms.
//  3. Text, the verb panel and the Switch window are drawn on a separate
//     "ui" canvas on top, so they stay crisp and aren't affected by lighting.
//  4. While nothing changes, each room is kept as a saved picture (cache.js) and
//     only the moving parts are drawn fresh each frame.
//
//  The game is split into plain scripts that share one global scope, loaded by
//  index.html in this order (a file can only use, while it loads, what earlier
//  files define; inside functions, anything goes):
//    core.js      layout, game state (state / setState), canvases, small helpers
//    cache.js     the saved room pictures
//    people.js    the family and the motel staff: looks, drawing, walking
//    stacking.js  shoulder rides          dancing.js  dance moves and music
//    sound.js     sound effects           rooms.js    what all rooms share
//    music.js     the airbud music: each of the family's own song (a MIDI file, from musicdata.js,
//                 made by tools/music.js), whoever you're playing as; after sound.js
//    foyer.js, room9.js, street.js, yard.js (side and back), hall.js: one file
//                 per place, each with its drawing, lights and clickable spots
//    pool.js      the people at the backyard pool (comes right after yard.js)
//    basement.js  the basement: the laundry, the water heater, the shelves
//    kitchen.js   the kitchen, through the staff door in the lobby: the chef and the maid (room service)
//    room3.js     Room 3 upstairs: the painter (comes right after room9.js)
//    room4.js     Room 4 upstairs: Harold the preacher, and Gloria's things (the pool keycard opens it)
//    room6.js     Room 6 upstairs: Skye Malone the volleyball star, her spare ball, and Ava hitting things with it
//    lab.js       Room 2 upstairs: the hungry scientist, and his metal attractor (after quarters.js)
//    security.js  the security room, through the green door at the side: the tapes, and what happened to Norman
//    agent.js     the other ending: Norman's "gift" in Room 4, the microchip, and who Harold really is
//    feast.js     if nobody does anything: the men in black give Norman the laxative, take their drive and leave
//    paint.js     Anthony paints at the painter's easel, gets spray paint, and tags the motel and the water tower
//    mural.js     the clerk rants about the graffiti, until an artists' society calls to book a convention
//    chandelier.js the lobby chandelier: Ava smashes it, the clerk fumes, and its candle lights your way
//    title.js     the title screen: MILLER MOTEL, THE SEARCH FOR NORMAN, press any key
//    heater.js    the water heater: turn it off, the clerk sends the guard down to the basement to fix it
//    vents.js     the air ducts: Adriana crawls in from the basement and spies on the rooms through their vents
//    harold.js    Gloria's phone at the pool: ring Harold and he walks all the way down to her, and back
//    roof.js      the roof, and its telescope: every so often the scientist goes up to look at the stars
//    piranha.js   the scientist's piranhas, in the pool: the kid gets out; and pushing the old woman in
//    room7.js     Room 7, upstairs: three Twilight fans in costume, mid-marathon (Adriana loves it)
//    room12.js    Room 12, upstairs: a movie star, and (once he's out of the pool) her son
//    items.js     things to pick up, everyone's pockets (airbuds too), the keycard readers (after rooms.js)
//    elevator.js  the elevator: its doors on three floors, calling it, the floor buttons (B, 1, 2, 3, Penthouse)
//    guard.js     the lobby guard: chasing people out
//    cutscene.js  the man from the penthouse coming down to order room service (after guard.js)
//    gig.js       the stage at the Top Shelf: Anthony and the rocker play a gig
//    escape.js    Norman's crate, the key, getting past the men in black, and getting him out: the end
//    penthouse.js the penthouse suite, and riding up to it under the room service cart
//    intro.js     the opening scene: Norman squeezes into the basement, the family pulls up
//    arcade.js    the arcade mini-games: Brick Tower, Spike!, Rainbow Dash
//    bar.js       the third floor: the Top Shelf lounge, Lou the bartender, the arcade machines
//    quarters.js  quarters lying about the motel, a quarter a play upstairs
//    knockout.js  the knockout gas: everyone indoors asleep for two minutes
//    turn.js      the camera swinging round the corner of the house
//    ui.js        the bottom panel, speech, the Switch window
//    input.js     mouse and keyboard      webgl.js    lighting shaders
//    main.js      where everyone starts, and the main loop
// =====================================================================

// ---------- Layout ----------
const W = 960, H = 600;
// what a room wants speech balloons kept off (ui.js lays them out): functions (room) =>
// [[x0, y0, x1, y1], ...] in screen space
const bubbleKeepClear = [];
const SCENE_H = 400;            // scene area (top of screen)
const SENTENCE_Y = 400;         // sentence line
const VERB_Y = 450;             // verb grid top
const STAGE_FOOT_Y = 375;       // characters are drawn at their normal size at this y

// The outside world is wider than the screen and scrolls sideways.
//   x 0 .. GATE_X        : front yard of the mansion
//   x GATE_X .. WORLD_W  : the street
const WORLD_W = 2880;
const GATE_X = 1500;           // center of the gate
const YARD_END = GATE_X + 53;  // yard ground ends at the right-hand gate pillar
const HORIZON = 232;
// Outside perspective: vanishing point height, and the ground line (back edge
// of the walkway/sidewalk) where things are drawn at their "world" x exactly.
const OUT_VPY = 100;
const PAVE_BACK = 322;
// How much something standing on the ground at height y is pulled toward the
// vanishing point (1 at the sidewalk, smaller farther back).
function depthK(y) { return (y - OUT_VPY) / (PAVE_BACK - OUT_VPY); }
// Where world x appears for something standing on the ground at y (in world draw coords).
function persp(X, y) { const vpx = camX + W / 2; return vpx + (X - vpx) * depthK(y); }
// Real-world sizes are given in "person units" (the units the family is built in:
// Dad is 171 tall). sizeAt(y) is how many screen px one person unit is at ground y.
function sizeAt(y) { return (y - OUT_VPY) / (STAGE_FOOT_Y - OUT_VPY); }
const U2X = (PAVE_BACK - OUT_VPY) / (STAGE_FOOT_Y - OUT_VPY);   // person units -> world x units
// The road stops short of the property line; a sidewalk runs between them.
const ROAD_START = YARD_END + 120;
const FOYER_VPY = 150;         // foyer vanishing point height (floor tiles AND character size use it)

// Camera (left edge of the screen, in world coordinates)
let camX = 1640;               // start looking at the family on the street
const CAM_MARGIN = 220;        // scroll when the active character gets this close to an edge
// Outside the front of the motel the view tilts up when the person you're playing
// is up high (on top of a stack of family), so you can see the second floor.
// viewY = how many px the scene is pushed down; 0 = the normal view.
let viewY = 0;
const VIEW_Y_MAX = 300;
const VIEW_FREE_Y = 110;       // a head higher on the screen than this starts the tilt...
const VIEW_TILT = 1.85;        // ...this many px of tilt per px higher (so someone very high ends up level with the windows)

// Verbs laid out in columns, Maniac Mansion style
const VERBS = [
  ['Push',  'Open',  'Go',      'Turn on',  'Loot'],
  ['Pull',  'Close', 'Pick up', 'Turn off', 'Use'],
  ['Give',  'Read',  'What is', 'Talk to',  'Fix'],
];
const VERB_ROWS = VERBS.length, VERB_COLS = VERBS[0].length;
const VERB_X = 14, VERB_COL_W = 112, VERB_ROW_H = 48;
// right-hand side of the panel: family portraits (click to switch), the Dance button, inventory
const SIDE_X = 600;
const PORTRAIT_R = 24, PORTRAIT_Y = 475, PORTRAIT_STEP = 56;
const DANCE_BTN = { x: SIDE_X + 5 * PORTRAIT_STEP + 6, y: 456, w: 62, h: 38 };
const INV = { x: SIDE_X + 2, y: 507, cols: 6, rows: 2, w: 54, h: 38, gap: 4 };
const UI_FONT = px => 'bold ' + px + 'px Georgia, "Times New Roman", serif';

// ---------- Game state ----------
// Everything about the world that can change (doors, lights, ...) lives here. Read it
// anywhere as state.x; change it only with setState({ x: ... }), so the saved pictures
// of the rooms know to redraw. (The family's own positions live on the characters.)
const state = {
  frontDoorOpen: true,        // the mansion's front door (it starts open)
  frontDoorLocked: false,     // locked from outside (the guard locks it behind him): it takes the keycard
  poolDoorOpen: false,        // the French doors from the pool into the lobby (always locked from outside)
  readerAt: null,             // the keycard reader last used ('front' or 'pool')...
  readerUsedAt: -10,          // ...when (its light flashes for a moment)...
  readerOk: false,            // ...and whether it let them in
  taken: {},                  // things that have been picked up, by item id (see items.js)
  pianoPraised: false,        // the clerk has heard Anthony play, and given him a keycard
  basementWindowOpen: true,   // the little basement window at the front of the motel (the dog squeezed in there)
  basementSlick: false,       // ...slathered in sunscreen, so a person can slide through too
  elevatorAt: 'foyer',        // which floor the elevator car is on ('basement', 'foyer', 'upstairs', or 'penthouse' after the man in black goes back up)...
  elevatorOpen: null,         // ...the floor where its doors stand open (or null)...
  elevatorCalledTo: null,     // ...and where it's on its way to, after someone pushed the button
  dryerOpen: false,           // the lint-stuffed dryer in the basement (Gus's repairman uniform is in it)
  room3KeyGiven: false,       // the clerk took Dad (in the uniform) for the help, and gave him Room 3's keycard
  room3DoorOpen: false,       // Room 3's door: the painter's room, upstairs
  ventGassed: false,          // the knockout gas has gone into the basement vent (knockout.js)
  r4CaseOpen: false,          // Harold's suitcase, unlocked with the key from his pocket
  room4DoorOpen: false,       // Room 4's door: Harold and Gloria's, upstairs (the pool keycard)
  labDoorOpen: false,         // Room 2's door: the scientist's lab (lab.js)
  sciFed: false,              // he's had the cake, and given away the Magnus-Matic
  r3Painted: false,           // Anthony's painted a picture at the painter's easel, and got his spray paint (paint.js)
  motelTagged: false,         // ...and sprayed FREE NORMAN on the front of the motel
  towerTagged: false,
  taggedBy: null,             // (who sprayed the front: the clerk wants a word with them)
  muralBooked: false,         // ...he had it, until the artists called to book a convention (mural.js)         // ...and turned the water tower's STARLITE into FARTLITE
  room7DoorOpen: false,       // Room 7, upstairs: the Twilight fans (room7.js)
  room7Seen: {},              // ...who's been in, and said so
  chandelierBroken: false,    // Ava's brought the lobby chandelier down with the volleyball (chandelier.js)
  sciGot: {},                 // after the first gas, what he's been given for a second batch: fruit, perfume, duck (lab.js)
  sciGasMade: false,          // ...and he's brewed it, and handed it over
  greenKeyTaken: false,       // the green key's off the guard's belt
  greenDoorOpen: false,       // the green door at the side of the motel (security.js)
  tapeSeen: false,            // watched the security tape
  heaterOff: false,
  pickleLooted: false,        // the pickle painting, taken off the painter while he was out cold (room3.js)           // the basement water heater's switched off (heater.js)
  ventOpen: false,            // the basement vent's grille is off: Adriana can crawl into the ducts (vents.js)
  ventSeen: {},               // rooms she's watched someone being weird in, from a vent
  ventHeardThugs: false,      // she's overheard the men in black: Norman's in a crate in the penthouse
  room6DoorOpen: false,       // Room 6's door: Skye Malone's, upstairs. Never locked: open a crack (false) or wide (true)
  vbGiven: false,             // Skye gave Ava her spare volleyball, after a rally
  r3WindowFixed: false,       // Dad (as Gus) unstuck Room 3's painted-shut window; the painter gave him the pickle painting
  carOpen: false,             // the family car's back door (Mom's spray tan kit is on the back seat)
  napperTanned: false,        // Mom has given the old woman at the pool a spray tan...
  napperAsleep: false,        // ...and she's lain back down and nodded off (so her keycard can be taken)
  poolLit: true,              // the pool's underwater light
  room9DoorOpen: false,       // Room 9's door: the same door is seen from the room and the hall
  bannedFromLobby: false,     // the guard has thrown someone out: he now chases anyone in the lobby
  reachedUpstairs: false,     // someone has gone up to the second floor (by the stairs or the elevator)...
  introDone: false,
  arcadeHi: { brick: { score: 12, who: 'LOU' }, spike: { score: 600, who: 'LOU' }, unicorn: { score: 400, who: 'LOU' } },   // (arcade.js)           // the opening scene has played (intro.js)
  roastSpiked: null,          // what's been put in the penthouse's pot roast: 'laxative' or 'poison' (escape.js)...
  roastEaten: false,          // ...and they've eaten it
  thugsDead: false,           // the rat poison: the men in black are down for good
  normanFree: false,          // Norman's out of his crate, following whoever let him out
  gameOver: false,            // the whole family tied up in the penthouse (escape.js)
  poopAt: null,               // where Norman did his business in Room 4, and the microchip came out (agent.js)
  endingKind: null,           // 'agent': Harold got the chip, and the family saved America (agent.js)
  gameWon: false,             // ...and he's out of the hotel: the end
  bandInvite: false,          // the rocker heard Anthony on the keyboard and asked him up to the Top Shelf's stage (room9.js, gig.js)...
  gigDone: false,             // ...and they've rocked out up there
  thugSceneDone: false,       // ...and the man from the penthouse has been down to order room service (cutscene.js)
  kitchenVisited: false,      // someone's been in the kitchen (the chef has had his first shout)
  laxFell: false,             // Ava's volleyball has knocked the laxative off the basement's top shelf (basement.js)...
  laxGiven: false,            // ...and someone has given it to the maid, for the penthouse's order (kitchen.js)
  cartLoaded: false,          // the pot roast and the laxative are on the room service cart (penthouse.js)...
  deliveryDone: false,        // ...and she's wheeled it up to the penthouse, with someone hidden under it
  deliveredAt: null,          // game time the men in black finished talking it over, with the cart up there (penthouse.js)
  feastDone: false,           // nobody spiked the roast in time: they gave Norman the laxative themselves, and got their drive back (feast.js)...
  laxTaken: false,            // ...(the bottle's off the cart)
  laxFromCart: false,         // ...taken off it by one of us, from under the cart (penthouse.js)
  bowlCarried: false,         // ...(Norman's bowl, on its way out into the middle of the room)
  bowlMoved: false,           // ...(and put down there)
  phPoop: null,               // ...where Norman did his business, in the penthouse
  driveStolen: false,         // ...and the metal attractor pulled the drive back out of the short one's pocket
  piranhasInPool: false,      // the scientist's piranhas are in the pool (piranha.js)...
  kidHome: false,             // ...and the kid has run up to Room 12, to his mother (room12.js)
  kidHomeSeen: false,         // ...and told her all about it
  room12DoorOpen: false,
  celebPhone: false,          // Mom offered to take Desiree's pictures, and has her phone (room12.js)...
  ringMoved: false,           // ...the ring light's been wheeled over to her...
  loungeSeen: false,          // somebody's been up to the Top Shelf lounge, and seen its arcade machines (quarters.js)
  windowHinted: false,        // the first person thrown out noticed the open window upstairs (guard.js)
  portraitSmile: false,       // somebody drew a smiley face on the painter's self-portrait (extras.js)
  mirrorFixed: false,         // ...and wrote 'AND SO IS BRAYDEN!' back on Desiree's mirror
  celebShot: false,           // ...and the photo shoot's done: posted, and Mom has a signed photo
  thugsGone: false,           // ...and they've walked out of the motel, and away down the street
};
function setState(changes) {
  Object.assign(state, changes);
  sceneChanged();
}

// ---------- Canvases ----------
const glCanvas = document.getElementById('gl');
const uiCanvas = document.getElementById('ui');
const sceneCanvas = document.createElement('canvas');
const glowCanvas = document.createElement('canvas');
sceneCanvas.width = glowCanvas.width = W;
sceneCanvas.height = glowCanvas.height = SCENE_H;
let sceneCtx = sceneCanvas.getContext('2d');
let glowCtx = glowCanvas.getContext('2d');
const uiCtx = uiCanvas.getContext('2d');
let ctx = sceneCtx;   // every drawing helper draws into whatever ctx points at

// Draw something that gives off light: it goes on the scene AND the glow layer.
function glow(fn) {
  fn();
  if (ctx !== sceneCtx) return;
  glowCtx.setTransform(sceneCtx.getTransform());
  ctx = glowCtx; fn(); ctx = sceneCtx;
}
// Draw something solid that blocks any glow behind it (a person in front of a window).
function solid(fn) {
  fn();
  if (ctx !== sceneCtx) return;
  glowCtx.setTransform(sceneCtx.getTransform());
  glowCtx.globalCompositeOperation = 'destination-out';
  ctx = glowCtx; fn(); ctx = sceneCtx;
  glowCtx.globalCompositeOperation = 'source-over';
}

// ---------- Who's being played, and what's under the mouse ----------
let activeIdx = 0;               // who you're controlling
let currentVerb = 'Go';
let hoverVerb = null;
let hoverPortrait = -1;           // a family portrait in the panel
let hoverChar = null;
let hoverSpot = null;
let mouse = { x: -1, y: -1 };

// ---------- Drawing helpers ----------
const OUTLINE = '#141018';

function part(x, y, w, h, color, dark) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  if (dark) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x, y, w, h); }
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.strokeRect(x, y, w, h);
}

function circle(x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
}

function poly(pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

// Limbs are smooth, slightly tapered pieces with rounded ends. Each limb is
// drawn in two passes: first every piece's outline, then every piece's fill,
// so where the pieces overlap at the elbow or knee you get one clean bend
// instead of a seam.
function shade(hex, k) {                     // darken a '#rrggbb' colour (k = how much is left)
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.round(v * k);
  return 'rgb(' + c(n >> 16) + ',' + c((n >> 8) & 255) + ',' + c(n & 255) + ')';
}

let tNow = 0;   // seconds, updated every frame (used for twinkling)

function activeChar() { return characters[activeIdx]; }
function currentRoom() { return rooms[viewRoomId()]; }
// the room on the screen: where the player is, unless the view has cut away somewhere else for a moment (heater.js)
let cutaway = null;          // { room }
function viewRoomId() { return cutaway ? cutaway.room : activeChar().room; }
// how fast everyone walks (the family, everyone else in the motel, and Norman keeping up): 1 = the original pace
const WALK_SPEED = 1.3;
let camLook = null;          // { x, until }: the view pans over to look at something for a moment (guard.js)
function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }

function snapCamera() {
  const room = currentRoom();
  camX = clamp(activeChar().x - W / 2, room.left || 0, Math.max(room.left || 0, room.width - W));
  if (room.plan) room.plan.snap();
}

// ---------- Lights (used by the lighting shader) ----------
// Each light: x, y in world coords, r = radius in px, i = intensity, c = [r,g,b]
function flicker(seed, t) {
  return 0.85 + 0.09 * Math.sin(t * 11 + seed) + 0.06 * Math.sin(t * 27 + seed * 2.3);
}
// A light that's on its way out: on, mostly, then now and then a stutter of quick blinks.
// seed gives each one its own timing. Returns true while it's lit.
function sputter(t, seed) {
  const p = (t + seed * 3.1) % (6 + (seed % 3)), off = [[4.6, 4.68], [4.8, 5.15], [5.3, 5.36]];
  return !off.some(([a, b]) => p > a && p < b);
}
// Moths, fluttering round a light at (x, y): n of them, darting about within roughly rad px of it.
// seed makes each light's moths their own; k scales them. Call it inside live(): they move every frame.
function drawMoths(x, y, rad, n, seed, k = 1) {
  for (let i = 0; i < n; i++) {
    const s = seed * 7.3 + i * 2.1, t = tNow;
    const mx = x + rad * (0.7 * Math.sin(t * (1.3 + i * 0.37) + s) + 0.3 * Math.sin(t * 4.1 + s * 1.7));
    const my = y + rad * 0.55 * (0.7 * Math.cos(t * (1.7 + i * 0.29) + s * 0.6) + 0.3 * Math.sin(t * 5.3 + s));
    const flap = Math.abs(Math.sin(t * 38 + s * 3)), w = 3.2 * k;
    ctx.fillStyle = 'rgba(236,226,200,0.85)';
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(mx + side * w * 0.6 * flap, my - k * 0.5, w * 0.7 * flap + 0.4 * k, w * 0.55, side * 0.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(90,76,60,0.9)'; ctx.fillRect(mx - 0.6 * k, my - 1.2 * k, 1.2 * k, 2.6 * k);
  }
}
const WARM = [1.0, 0.78, 0.48], CANDLE = [1.0, 0.7, 0.38], MOON = [0.55, 0.65, 1.0];

// Every room. Each room's file adds itself: rooms.street = { ... }.
// floor: the band of y values people can walk on, and the vanishing point used for their size
const rooms = {};
