// The maid's penthouse keycard (kitchen.js, penthouse.js, elevator.js). While she's awake it stays
// on her belt; once the knockout gas has put her out, it can be taken. With it, the elevator's P
// button works: up you go, the two men in black see you, and they tie you up and leave you on the floor.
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
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech, 900); return me.speech; };

// the panel, with no card
Object.assign(dad, { room: 'kitchen', x: 800, y: 360 }); activeIdx = 0; snapCamera(); run(3);
out.push('maid, awake: ' + spot('kitchen', 'Maid').desc);
out.push('pick her up: ' + act(dad, 'kitchen', 'Maid', 'Pick up'));
dad.speech = null; rideElevator(dad, 'penthouse');
out.push('P, no card: ' + dad.speech + ' | room=' + dad.room);

// the gas: she's out, and the card comes off her belt
knockOutHotel();
for (const c of [...characters, THUG, THUG2]) c.koUntil = null;   // (Dad was "outside": he's fine; and say the penthouse's men have woken up)
koEndsAt = tNow;   // (and the air's cleared, so nobody else drops off)
run(3);
out.push('maid, asleep: ' + (dad.speech = null, useSpot(dad, spot('kitchen', 'Maid'), 'What is', 0), dad.speech));
out.push('take it: ' + act(dad, 'kitchen', 'Maid', 'Pick up'));
until(() => hasItem(dad, 'phcard'), 200);
run(3);
out.push('  then: ' + dad.speech + ' | pockets: ' + dad.items.join(', '));
out.push('again: ' + act(dad, 'kitchen', 'Maid', 'Pick up'));
out.push('read it: ' + (dad.speech = null, useItem(dad, 'phcard', 'Read'), dad.speech));

// up to the penthouse, and straight back down
const lines = [];
const sayWas = say;
say = function (c, text) { if (cutscene) lines.push(c.name + ': ' + text); return sayWas(c, text); };
Object.assign(dad, { room: 'foyer', x: ELEV.x + ELEV.w / 2, y: 320 }); snapCamera(); run(3);
const roomsSeen = [];
rideElevator(dad, 'penthouse');
const f = until(() => { if (roomsSeen[roomsSeen.length - 1] !== dad.room) roomsSeen.push(dad.room); return !cutscene; }, 3000);
say = sayWas;
out.push('the ride: ' + f + ' frames, Dad in ' + roomsSeen.join(' > ') + ' | now in ' + dad.room + ', elevator at ' + state.elevatorAt + ' open=' + state.elevatorOpen);
for (const l of lines) out.push('  ' + l);
out.push('still has the card: ' + hasItem(dad, 'phcard'));
setTimeout = realTimeout;
return out;
}
