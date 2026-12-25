// Getting Norman out (escape.js), the knockout-gas way: the gas reaches the penthouse too and lasts five
// minutes. With the maid's keycard, ride up past the two sleeping men, find the key under the couch
// cushions, open the crate, and Norman follows you: down in the elevator and out the front door. The end.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech && !me.targetX, 900); return me.speech; };

// the gas: everyone indoors is out, the penthouse too, for five minutes
knockOutHotel();
run(2);
out.push('asleep in the penthouse: ' + [THUG, THUG2].filter(isKO).map(n => n.name).join(', ') + ' | for ' + Math.round(THUG.koUntil - tNow) + 's | countdown: ' + fmtTime(koEndsAt - tNow));
Object.assign(dad, { room: 'foyer', x: ELEV.x + ELEV.w / 2, y: 320, items: ['phcard', 'gasmask'], masked: true });   // (in the mask from security: the gas is still about) chooseCharacter(0); run(3);
dad.speech = null; rideElevator(dad, 'penthouse'); run(3);
out.push('up with the keycard: ' + dad.speech + ' | room=' + dad.room + ' | cutscene=' + (cutscene && cutscene.kind));
until(() => dad.targetX === null, 300);
out.push('the men: ' + (dad.speech = null, useSpot(dad, spot('penthouse', 'Man in black'), 'What is', 0), dad.speech));
out.push('the crate: ' + act(dad, 'penthouse', 'Dog crate', 'What is'));
out.push('open it, no key: ' + act(dad, 'penthouse', 'Dog crate', 'Open'));
out.push('the key, on the counter: ' + act(dad, 'penthouse', 'Little brass key', 'Pick up'));
until(() => hasItem(dad, 'cagekey'), 200); run(2);
out.push('  then: ' + dad.speech + ' | pockets: ' + dad.items.join(', '));
out.push('open it: ' + act(dad, 'penthouse', 'Dog crate', 'Open') + ' | normanFree=' + state.normanFree + ' | following: ' + (NORMAN.follow && NORMAN.follow.name));
run(60);
out.push('Norman: room=' + NORMAN.room + ', ' + Math.round(Math.abs(NORMAN.x - dad.x)) + 'px from Dad | drawn: ' + peopleToDraw().includes(NORMAN));
// down in the elevator, and out the front door
dad.speech = null; useSpot(dad, spot('penthouse', 'Elevator'), 'Push', 0); until(() => state.elevatorOpen === 'penthouse', 400);
out.push('called the elevator: open=' + state.elevatorOpen);
useSpot(dad, spot('penthouse', 'Elevator'), 'Go', 0); until(() => elevatorPanel, 400);
out.push('in: panel from ' + (elevatorPanel && elevatorPanel.from));
rideElevator(dad, 'foyer'); run(3);
out.push('lobby: Dad in ' + dad.room + ', Norman in ' + NORMAN.room);
goThroughFrontDoor(dad); run(3);
out.push('out the door: Dad in ' + dad.room + ', Norman in ' + NORMAN.room + ' | cutscene=' + (cutscene && cutscene.kind));
const lines = [];
const sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
until(() => state.gameWon, 900);
say = sayWas;
out.push('the end: gameWon=' + state.gameWon + ' | ' + lines.join(' | '));
setTimeout = realTimeout;
return out;
}
