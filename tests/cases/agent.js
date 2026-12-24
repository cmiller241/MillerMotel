// The other ending (agent.js): with Norman out of his crate and following, walk him into Room 4 while
// Harold's there. Norman does his business on the carpet, and the microchip from the men in black's
// hard drive is in it. Give the chip to Harold: he's a federal agent, and the family saved America.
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
const capture = (f, cond, max) => { const lines = [], sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); }; f(); until(cond, max); say = sayWas; return lines; };

// Norman, out and following Dad, in the hall upstairs: nothing happens out there
Object.assign(dad, { room: 'upstairs', p3: { x: -300, z: 300 } }); chooseCharacter(0); snapCamera(); run(2);
setState({ normanFree: true });
Object.assign(NORMAN, { room: 'upstairs', x: dad.x, y: dad.y, f: 1, mode: 'follow', follow: dad, phase: 0, moving: false });
run(30);
out.push('in the hall: poopAt=' + state.poopAt + ' | cutscene=' + cutscene);
// into Room 4 (the door's open), with Harold there
setState({ room4DoorOpen: true });
const lines = capture(() => hallToRoom4(dad), () => state.poopAt && !cutscene, 2000);
out.push('Room 4: Norman in ' + NORMAN.room + ' | cutscene seen: ' + lines.length + ' lines');
for (const l of lines) out.push('  ' + l);
out.push('after: poop at ' + Math.round(state.poopAt.x) + ',' + Math.round(state.poopAt.y) + ' | Norman following again: ' + !NORMAN.hold);
out.push('spots: ' + rooms.room4.spots.filter(s => !(s.gone && s.gone())).slice(0, 3).map(s => s.name).join(', '));
out.push('the shiny thing: ' + act(dad, 'room4', 'Microchip', 'What is'));
out.push('the poop: ' + act(dad, 'room4', 'Poop', 'What is'));
out.push('pick up the chip: ' + act(dad, 'room4', 'Microchip', 'Pick up'));
until(() => hasItem(dad, 'microchip'), 200); run(3);
out.push('  then: ' + dad.speech + ' | pockets: ' + dad.items.join(', '));
out.push('the poop again: ' + act(dad, 'room4', 'Poop', 'Pick up'));
out.push('read the chip: ' + (dad.speech = null, useItem(dad, 'microchip', 'Read'), dad.speech));
// back out and in again: he doesn't do it twice
room4ToHall(dad); run(20); hallToRoom4(dad); run(60);
out.push('again: cutscene=' + cutscene);
// give it to Harold
const mono = capture(() => useSpot(dad, spot('room4', 'Harold'), 'Give', 0, 'microchip'), () => state.gameWon, 4000);
out.push('give Harold the chip:');
for (const l of mono) out.push('  ' + l);
out.push('the end: gameWon=' + state.gameWon + ' | endingKind=' + state.endingKind + ' | pockets: ' + dad.items.join(', '));
setTimeout = realTimeout;
return out;
}
