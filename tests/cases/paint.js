// ANTHONY PAINTS: at the easel in Room 3, Anthony (and only Anthony) paints a picture of black lines
// and primary colours. The painter's overcome, and gives him his spray paint. With it: FREE NORMAN on
// the front of the motel, and FARTLITE MOTEL on the water tower.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true });
GUARD.offDuty = true;
const [dad, , ant] = characters;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const spot = (room, n) => rooms[room].spots.find(s => s.name === n && !(s.gone && s.gone()));
const act = (me, room, n, verb, item, frames) => { lines.length = 0; useSpot(me, spot(room, n), verb, 0, item); until(() => lines.length, 900); run(frames || 120); const l = lines.join(' / '); lines.length = 0; return l; };

Object.assign(dad, { room: 'room3', x: 560, y: 352 }); chooseCharacter(0); snapCamera(); run(3);
out.push('Dad at the easel: ' + act(dad, 'room3', 'Canvas', 'Use'));
dad.room = 'street';
Object.assign(ant, { room: 'room3', x: 560, y: 352 }); chooseCharacter(2); snapCamera(); run(3);
out.push('canvas: ' + spot('room3', 'Canvas').desc);
lines.length = 0; useSpot(ant, spot('room3', 'Canvas'), 'Use', 0); until(() => hasItem(ant, 'spraypaint'), 4000); run(60);
out.push('Anthony paints: ' + lines.join(' / '));
out.push('  painted=' + state.r3Painted + ' | Anthony has: ' + ant.items.join(','));
out.push('canvas now: ' + spot('room3', 'Canvas').desc);
out.push('read it: ' + act(ant, 'room3', 'Canvas', 'Read'));
out.push('again: ' + act(ant, 'room3', 'Canvas', 'Use'));
for (const v of ['What is', 'Read', 'Use']) { ant.speech = null; useItem(ant, 'spraypaint', v); out.push('the can, ' + v + ': ' + ant.speech); }

// out front
Object.assign(ant, { room: 'street', x: 450, y: 352 }); snapCamera(); run(3);
out.push('spray the motel: ' + act(ant, 'street', 'Mansion', 'Use', 'spraypaint', 120) + ' | tagged=' + state.motelTagged);
out.push('  the motel: ' + spot('street', 'Mansion').desc);
out.push('  again: ' + act(ant, 'street', 'Mansion', 'Use', 'spraypaint', 20));

// up on the roof
Object.assign(ant, { room: 'roof', x: 1560, y: 360 }); snapCamera(); run(3);
out.push('read the tower: ' + act(ant, 'roof', 'Water tower', 'Read', undefined, 20));
out.push('spray the tower: ' + act(ant, 'roof', 'Water tower', 'Use', 'spraypaint', 120) + ' | tagged=' + state.towerTagged);
out.push('  the tower: ' + spot('roof', 'Water tower').desc);
out.push('  read it: ' + act(ant, 'roof', 'Water tower', 'Read', undefined, 20));

// back in the lobby: the clerk has words. Then the phone rings
GUARD.offDuty = false;
Object.assign(ant, { room: 'foyer', x: 300, y: 352 }); snapCamera(); lines.length = 0; run(3);
out.push('into the lobby: cutscene=' + (cutscene && cutscene.kind));
until(() => !cutscene, 4000); run(30);
out.push('the clerk: ' + lines.join(' / '));
out.push('  Anthony has: ' + ant.items.join(',') + ' | welcome=' + !!ant.welcome + ' | booked=' + state.muralBooked + ' | on the phone? ' + !!CLERK.onPhone);
Object.assign(ant, { room: 'street' }); run(3); Object.assign(ant, { room: 'foyer', x: 300, y: 352 }); lines.length = 0; run(30);
out.push('back again: cutscene=' + (cutscene && cutscene.kind) + ' | ' + (lines.join(' / ') || 'nothing'));
return out;
}
