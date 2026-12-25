// A handful of small fixes, checked together:
//  * talking to the old woman at the pool, you stand off the end of her chair, facing her (not in front of her face)
//  * a keycard used on the pool's French doors: you step over to the reader beside them, and swipe it there
//  * the painter's moldy fruit can be taken; nobody eats it, not even the starving scientist
//  * the security tape draws every clip in the real rooms, without trouble
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { for (let f = 0; f < max && !cond(); f++) run(1); };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true });
const [dad, mom] = characters;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));

// the old woman
for (const [sx, sz] of [[300, 120], [-500, 150], [100, -150]]) {
  dad.room = 'back'; placeBack(dad, NAP_LOUNGER.x + sx, NAP_LOUNGER.z + sz); chooseCharacter(0); snapCamera(); run(1);
  NAPPER.speech = null;
  useSpot(dad, spot('back', 'Old woman'), 'Talk to', 0);
  until(() => NAPPER.speech, 400);
  const nb = charBounds(NAPPER), db = charBounds(dad);
  out.push('old woman, from ' + sx + ',' + sz + ': stands ' + Math.round(dad.p3.x - NAP_LOUNGER.x) + ',' + Math.round(dad.p3.z - NAP_LOUNGER.z) +
           ' from her chair, facing her ' + ((NAPPER.x > dad.x ? 1 : -1) === dad.facing) + ', clear of her ' + (db.x + db.w <= nb.x + 10 || db.x >= nb.x + nb.w - 10) + ' | she says: ' + NAPPER.speech);
  run(200);
}

// the keycard, on the French doors
dad.room = 'back'; placeBack(dad, 700, HOUSE_BACK3 + 400); dad.items = ['poolcard']; setState({ poolDoorOpen: false }); run(1);
let swipedAt = null; const ur = useReader; useReader = function (me, which, item) { swipedAt = { x: Math.round(me.p3.x - POOL_READER.x), z: Math.round(me.p3.z - POOL_READER.z) }; return ur(me, which, item); };
useSpot(dad, spot('back', 'Back door'), 'Use', 0, 'poolcard');
until(() => swipedAt, 900);
useReader = ur;
out.push('keycard on the doors: swiped ' + (swipedAt ? swipedAt.x + ',' + swipedAt.z + ' from the reader' : 'never') + ' | doors open ' + state.poolDoorOpen);
setState({ poolDoorOpen: false });
swipedAt = null; useReader = function (me, which, item) { swipedAt = { x: Math.round(me.p3.x - POOL_READER.x), z: Math.round(me.p3.z - POOL_READER.z) }; return ur(me, which, item); };
placeBack(dad, 700, HOUSE_BACK3 + 400); run(1);
useSpot(dad, spot('back', 'Keycard reader'), 'Use', 0, 'poolcard');
until(() => swipedAt, 900);
useReader = ur;
out.push('keycard on the reader: swiped ' + (swipedAt ? swipedAt.x + ',' + swipedAt.z + ' from it' : 'never'));

// the fruit
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
Object.assign(mom, { room: 'room3', x: 600, y: 360, items: [] }); chooseCharacter(1); snapCamera(); run(2);
useSpot(mom, spot('room3', 'Fruit bowl'), 'Pick up', 0);
until(() => hasItem(mom, 'fruit'), 600); run(30);
out.push('the fruit: ' + lines.join(' / ') + ' | has it ' + hasItem(mom, 'fruit') + ' | bowl spot gone ' + !spot('room3', 'Fruit bowl'));
lines.length = 0;
setState({ labDoorOpen: true }); Object.assign(mom, { room: 'lab', x: 500, y: 360 }); snapCamera(); run(2);
useSpot(mom, spot('lab', 'Scientist'), 'Give', 0, 'fruit');
until(() => SCIENTIST.speech, 600);
out.push('to the scientist: ' + SCIENTIST.speech + ' | still has it ' + hasItem(mom, 'fruit'));
say = sayWas;

// the dryer, from across the basement (the view panned over): you walk up to it, not off somewhere else
const dryer = rooms.basement.spots.find(s => s.name === 'Dryer');
for (const x0 of [180, 800, 1200, 1500, 1850]) {
  setState({ dryerOpen: false });
  Object.assign(dad, { room: 'basement', x: x0, y: 340, targetX: null, path: null }); chooseCharacter(0); snapCamera(); run(2);
  const camWas = Math.round(camX);
  dad.speech = null; useSpot(dad, dryer, 'Open', 0);
  until(() => dad.speech && dad.targetX == null, 900);
  const dx = hallPt((LAUNDRY[2].x0 + LAUNDRY[2].x1) / 2, 0, MACHINE.d1)[0];
  out.push('the dryer, from x ' + x0 + ' (view at ' + camWas + '): ended ' + Math.round(dad.x - dx) + 'px from it, saying: ' + dad.speech);
}

// the force field
Object.assign(mom, { room: 'lab', x: 420, y: 360 }); chooseCharacter(1); snapCamera(); run(2);
lines.length = 0; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
setState({ sciFed: false });
useSpot(mom, rooms.lab.spots.find(s => s.name === 'Magnus-Matic 3000'), 'Pick up', 0);
until(() => lines.length >= 2, 900);
say = sayWas;
out.push('the Magnus-Matic: ' + lines.join(' / ') + ' | taken ' + !!state.taken.attractor);

// the maid, walking back to the elevator behind the cart she's left: hidden by it, not drawn over it
Object.assign(CART, { room: 'penthouse', x: PH_PARK.x, d: PH_PARK.d });
Object.assign(mom, { room: 'penthouse', x: 300, y: 380 }); snapCamera();
Object.assign(MAID, { room: 'penthouse', roaming: true });
const [bx, by] = hallPt(PH_PARK.x + 30, 0, PH_PARK.d - 30); MAID.x = bx; MAID.y = by; run(1);
out.push('maid behind the cart: drawn before it ' + !!MAID.behindCart + ' | with the people ' + peopleToDraw().includes(MAID));
const [fx, fy] = hallPt(PH_PARK.x + 30, 0, PH_PARK.d + 60); MAID.x = fx; MAID.y = fy; run(1);
out.push('maid in front of it: drawn before it ' + !!MAID.behindCart + ' | with the people ' + peopleToDraw().includes(MAID));
Object.assign(MAID, { room: 'kitchen', roaming: false }); CART.room = 'kitchen';

// thrown out the first time: the view goes over, and up, to the window
setState({ windowHinted: false }); Object.assign(dad, { room: 'street', x: 1200, y: 352 }); chooseCharacter(0); snapCamera();
windowHint(dad);
out.push('the window hint: ' + dad.speech + ' | the view looks at x ' + Math.round(camLook.x) + ', tilted up ' + camLook.viewY);
run(60);
out.push('a moment later: tilted up ' + Math.round(viewY));

// the tape
const errs = [];
TAPE_CLIPS.forEach(c => { for (const t of [0.1, c.dur / 2, c.dur - 0.1]) { try { c.draw(t); } catch (e) { errs.push(c.cam + ' at ' + t + ': ' + e.message); } } });
out.push('tape clips drawn: ' + TAPE_CLIPS.map(c => c.cam.replace(/\s+/g, ' ')).join(', ') + (errs.length ? ' | ERRORS: ' + errs.join('; ') : ' | no errors'));
out.push('afterwards, the crate shows Norman as the story has him: ' + (TAPE_VIEW.on === false && TAPE_VIEW.normanIn === false));
// Norman, following someone round the upstairs hall: he's there, drawn, and keeps up (not through the stairwell)
setState({ normanFree: true }); NORMAN.follow = dad; NORMAN.room = 'foyer';
dad.room = 'upstairs'; dad.p3 = { x: 0, z: HALL.HZ1 + 110 }; chooseCharacter(0); snapCamera(); run(2);
const nIn = () => hallItems(hallCam()).some(it => it.person === NORMAN);
walkTo3(dad, -330, 200); until(() => dad.targetX === null, 900); run(60);
const gapN = Math.round(Math.hypot(dad.p3.x - NORMAN.p3.x, dad.p3.z - NORMAN.p3.z));
const inWell = Math.abs(NORMAN.p3.x) < HALL.HX && NORMAN.p3.z > HALL.HZ0 && NORMAN.p3.z < HALL.HZ1;
out.push('Norman in the hall: drawn ' + nIn() + ', ' + gapN + ' units behind Dad, in the stairwell ' + inWell);
return out;
}
