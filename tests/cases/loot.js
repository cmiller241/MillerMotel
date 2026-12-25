// LOOT (it took UNLOCK's place among the verbs): going through the pockets of someone out cold
// from the knockout gas. The guard has the green key, the maid her penthouse keycard, Harold the key
// to his suitcase, and the painter the pickle painting (he'd otherwise give it to whoever fixes his
// window). Awake, nobody lets you; anyone else asleep has nothing worth taking.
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
const [dad] = characters;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
out.push('verbs: ' + VERBS.map(r => r.join(', ')).join(' | '));
const loot = (room, name, x, y) => {
  Object.assign(dad, { room, x, y, items: [] }); chooseCharacter(0); snapCamera(); run(2);
  const sp = rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
  lines.length = 0; useSpot(dad, sp, 'Loot', 0); until(() => lines.length, 900); run(80);
  return lines.join(' / ') + ' | Dad has: ' + (dad.items.join(',') || 'nothing');
};
out.push('the guard, awake: ' + loot('foyer', 'Security guard', 300, 360));
const ko = n => { n.koUntil = tNow + 999; };
for (const n of [GUARD, MAID, HAROLD, PAINTER, SKYE]) ko(n);
const sug = (room, name) => suggestVerb(rooms[room].spots.find(s => s.name === name));
out.push('suggested for the guard, out cold: ' + sug('foyer', 'Security guard'));
out.push('the guard: ' + loot('foyer', 'Security guard', 300, 360));
out.push('  again: ' + loot('foyer', 'Security guard', 300, 360) + ' | suggested now: ' + sug('foyer', 'Security guard'));
out.push('the maid: ' + loot('kitchen', 'Maid', 500, 360));
out.push('Harold: ' + loot('room4', 'Harold', 700, 360));
out.push('the painter: ' + loot('room3', 'Painter', 600, 360));
out.push('Skye: ' + loot('room6', 'Skye', 600, 360));
for (const n of [GUARD, MAID, HAROLD, PAINTER, SKYE]) n.koUntil = null;
// the painter wakes up; Dad fixes his window: no pickle to give any more
lines.length = 0; Object.assign(dad, { room: 'room3', x: 700, y: 360, outfit: 'uniform', items: [] });
fixRoom3Window(dad); run(300);
out.push('fixing the window afterwards: ' + lines.filter(l => l.startsWith('Painter')).join(' / ') + ' | Dad has: ' + (dad.items.join(',') || 'nothing'));
say = sayWas;
return out;
}
