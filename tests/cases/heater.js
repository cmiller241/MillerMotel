// The water heater: turn it off and the view cuts to the lobby, where the clerk takes two angry
// calls and sends the guard down. He rides the elevator to the basement and turns it back on.
// Someone down there without a keycard gets thrown out of the motel; someone with one, he leaves
// alone, grumbles, and goes back up. While he's away, the clerk can only complain about trespassers.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true, bannedFromLobby: true });
GUARD.offDuty = false;
const [dad, mom, , ava] = characters;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const heater = rooms.basement.spots.find(s => s.name === 'Water heater');

// Dad, no keycard, turns it off
Object.assign(dad, { room: 'basement', x: 700, y: 340 }); chooseCharacter(0); snapCamera(); run(2);
out.push('suggests: ' + heater.suggest);
lines.length = 0; useSpot(dad, heater, 'Turn off', 0); until(() => lines.length, 900);
out.push('turn it off: ' + lines.join(' / ') + ' | off ' + state.heaterOff);
lines.length = 0;
until(() => cutscene && cutscene.kind === 'heater', 600);
out.push('the view cuts to: ' + viewRoomId() + ' (Dad is in ' + dad.room + ')');
until(() => !cutscene, 3000);
out.push('the call: ' + lines.join(' / '));
out.push('back to: ' + viewRoomId() + ' | guard: ' + GUARD.mode);

// Ava sneaks past the desk while he's gone
Object.assign(ava, { room: 'foyer', x: LOBBY_LIMIT_X + 120, y: 350 });
lines.length = 0;
until(() => GUARD.room === 'basement', 3000);
out.push('while he\'s on his way, the clerk: ' + lines.filter(l => l.startsWith('Clerk')).join(' / ') + ' | Ava still in the foyer: ' + (ava.room === 'foyer'));
lines.length = 0;
until(() => dad.room === 'street', 3000);
out.push('in the basement: ' + lines.filter(l => !l.startsWith('Clerk')).join(' / ') + ' | heater off ' + state.heaterOff + ' | Dad in ' + dad.room);
until(() => GUARD.mode === 'post', 3000);
out.push('guard back at his post: ' + (GUARD.mode === 'post' && GUARD.room === 'foyer'));
ava.room = 'street';

// Mom, with a keycard, turns it off: he leaves her alone
Object.assign(mom, { room: 'basement', x: 700, y: 340, items: ['keycard'] }); chooseCharacter(1); snapCamera(); run(2);
useSpot(mom, heater, 'Turn off', 0); until(() => cutscene, 900); until(() => !cutscene, 3000);
lines.length = 0;
until(() => GUARD.mode === 'h_up', 4000);
out.push('Mom, with a keycard: ' + lines.filter(l => !l.startsWith('Clerk')).join(' / ') + ' | Mom in ' + mom.room + ' | heater off ' + state.heaterOff);
until(() => GUARD.mode === 'post', 3000);
out.push('guard back at his post: ' + (GUARD.mode === 'post' && GUARD.room === 'foyer'));
say = sayWas;
return out;
}
