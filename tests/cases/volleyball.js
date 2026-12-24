// Room 6, upstairs: Skye Malone, the volleyball star. Her door's ajar. She gives her spare
// volleyball to whoever can keep a rally going with her: only Ava can. With it, Ava hits
// things from wherever she stands; nobody else can use it.
function test() {
classicStart();
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava] = characters;
for (const c of characters) { c.carriedBy = null; c.carrying = null; c.room = 'street'; c.x = 300; c.y = 350; }
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
const heard = (n, max = 400) => { n.speech = null; until(() => n.speech, max); return n.speech; };
const p = hallAt3('right', R6_HALL_AT, 0, 140);
Object.assign(dad, { room: 'upstairs', p3: { x: p[0], z: p[2] } }); activeIdx = 0; snapCamera();
const door = rooms.upstairs.spots.find(s => s.name === 'Door' && /Room 6/.test(s.desc));
out.push('Room 6 door: ' + act(dad, door, 'What is'));
out.push('unlock it: ' + act(dad, door, 'Unlock'));
out.push('read it: ' + act(dad, door, 'Read'));
useSpot(dad, door, 'Go', 0); until(() => dad.room === 'room6', 600);
out.push('Dad goes in: ' + dad.room + ' ' + Math.round(dad.x) + ',' + Math.round(dad.y) + '  door open=' + state.room6DoorOpen + ', Skye: ' + heard(SKYE));
const sp = n => rooms.room6.spots.find(s => s.name === n);
out.push('spots: ' + rooms.room6.spots.map(s => s.name).join(', '));
for (const s of rooms.room6.spots) out.push('  ' + s.name + ': ' + act(dad, s, 'What is'));
for (let i = 0; i < SKYE_TALK.length; i++) { SKYE.speech = null; dad.speech = null; useSpot(dad, sp('Skye'), 'Talk to', 0); let m = ''; until(() => { if (dad.speech && !m) m = dad.speech; return SKYE.speech; }, 900); out.push('  talk: "' + m + '" / "' + SKYE.speech + '"'); run(150); }
// Dad tries for the spare: it bonks off him
SKYE.speech = null; useSpot(dad, sp('Volleyball'), 'Pick up', 0); until(() => SKYE.speech, 900);
out.push('Dad picks up the ball: Skye: ' + SKYE.speech + '  rally=' + VB.rally);
dad.speech = null; until(() => dad.speech, 900); out.push('  Dad: ' + dad.speech + '  pose=' + dad.pose);
SKYE.speech = null; until(() => SKYE.speech, 900); out.push('  Skye: ' + SKYE.speech + '  rally=' + VB.rally + ' pose=' + dad.pose + '  has ball: ' + hasItem(dad, 'volleyball'));
// Ava comes in, and keeps it going
Object.assign(ava, { room: 'upstairs', p3: { x: p[0], z: p[2] } }); activeIdx = 3; snapCamera();
useSpot(ava, door, 'Go', 0); until(() => ava.room === 'room6', 600);
out.push('Ava goes in: ' + ava.room);
SKYE.speech = null; useSpot(ava, sp('Volleyball'), 'Pick up', 0); until(() => SKYE.speech, 900);
out.push('Ava picks up the ball: Skye: ' + SKYE.speech);
const said = [];
until(() => { if (ava.speech && said[said.length - 1] !== ava.speech) said.push(ava.speech); return state.vbGiven; }, 900);
out.push('  Ava, in the rally: ' + said.join(' / ') + '  touches flown');
out.push('  Skye: ' + SKYE.speech);
until(() => hasItem(ava, 'volleyball'), 400);
out.push('  Ava: ' + ava.speech + '  has ball: ' + hasItem(ava, 'volleyball') + '  taken: ' + !!state.taken.volleyball);
out.push('ball gone from the floor: ' + !!sp('Volleyball').gone());
out.push('talk again (Ava): ' + (SKYE.speech = null, useSpot(ava, sp('Skye'), 'Talk to', 0), until(() => SKYE.speech, 900), SKYE.speech));
run(200);
// hitting things from across the room: she doesn't walk over
const x0 = Math.round(ava.x);
ava.speech = null; useSpot(ava, sp('Poster'), 'Use', 0, 'volleyball'); run(3);
out.push('Ava hits the poster: ' + ava.speech + ' pose=' + ava.pose + ' flying=' + VB.flights.length);
ava.speech = null; until(() => ava.speech, 300); out.push('  ' + ava.speech);
until(() => !VB.flights.length, 300);
out.push('  ball back: pose=' + ava.pose + '  walked: ' + (Math.round(ava.x) !== x0));
SKYE.speech = null; useSpot(ava, sp('Skye'), 'Use', 0, 'volleyball'); until(() => SKYE.speech, 300);
out.push('Ava hits Skye: ' + SKYE.speech); until(() => !VB.flights.length, 300);
out.push('give it back to Skye: ' + (SKYE.speech = null, useSpot(ava, sp('Skye'), 'Give', 0, 'volleyball'), until(() => SKYE.speech, 900), SKYE.speech));
// nobody else can use it
ava.items.splice(ava.items.indexOf('volleyball'), 1); dad.items.push('volleyball');
out.push('Dad tries it: ' + act(dad, sp('Poster'), 'Use', 'volleyball') + '  flying=' + VB.flights.length);
dad.items.pop(); ava.items.push('volleyball');
// in the hall, at a door far down the hall
useSpot(ava, sp('Door'), 'Go', 0); until(() => ava.room === 'upstairs', 600);
const far = rooms.upstairs.spots.find(s => s.name === 'Window');
ava.speech = null; useSpot(ava, far, 'Use', 0, 'volleyball'); run(2);
out.push('in the hall, at the window: ' + ava.speech + '  flying=' + VB.flights.length);
until(() => !VB.flights.length, 300); out.push('  ' + ava.speech);
setTimeout = realTimeout;
return out;
}
