// A SECOND BAG OF GAS: once Harold's knockout gas has gone into the vents, the scientist works out
// how to make more, from moldy fruit (Room 3), Desiree's perfume (Room 12) and a rubber duck (the
// pool). Before that, he won't take any of them. With all three, he brews a bag, and it works like
// the first.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true, sciFed: true });
GUARD.offDuty = true;
const [dad] = characters;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const go = (room, x, y) => { Object.assign(dad, { room, x, y }); chooseCharacter(0); snapCamera(); run(2); };
const doIt = (room, name, verb, item, frames) => { lines.length = 0; useSpot(dad, spot(room, name), verb, 0, item); until(() => lines.length, 900); run(frames || 200); const l = lines.join(' / '); lines.length = 0; return l; };
const talk = () => doIt('lab', 'Scientist', 'Talk to', undefined, 400);
const give = item => doIt('lab', 'Scientist', 'Give', item, 300);

// the perfume, on Desiree's dressing table
go('room12', 500, 360);
out.push('the perfume: ' + !!spot('room12', 'Perfume') + ' | ' + spot('room12', 'Perfume').desc);
out.push('take it: ' + doIt('room12', 'Perfume', 'Pick up', undefined, 400) + ' | Dad has: ' + dad.items.join(','));
dad.items.push('fruit', 'duck');

// before the gas: no thanks
go('lab', 400, 366);
out.push('talk, before: ' + talk());
for (const it of ['fruit', 'perfume', 'duck']) out.push('give the ' + it + ', before: ' + give(it));
out.push('  Dad has: ' + dad.items.join(','));

// the gas goes in (Dad's outside), and wears off
Object.assign(dad, { room: 'street', x: 1400, y: 350 });
setState({ ventGassed: true }); knockOutHotel(); koEndsAt = tNow; for (const n of [...characters, ...NPCS]) n.koUntil = null; run(2);
go('lab', 400, 366);
for (let i = 0; i < 4; i++) out.push('talk, after: ' + talk());
out.push('give the fruit: ' + give('fruit'));
out.push('talk: ' + talk());
out.push('give the duck: ' + give('duck'));
out.push('give the quarter: ' + (dad.items.push('quarter'), give('quarter')));
lines.length = 0; useSpot(dad, spot('lab', 'Scientist'), 'Give', 0, 'perfume'); until(() => hasItem(dad, 'kogas'), 2000); run(60);
out.push('give the perfume: ' + lines.join(' / '));
out.push('  Dad has: ' + dad.items.join(',') + ' | made=' + state.sciGasMade);
out.push('talk, after the brew: ' + talk());
dad.items.push('duck'); state.taken.duck = true;
out.push('another duck: ' + give('duck'));

// and it works like the first
go('basement', 300, 360);
const vent = rooms.basement.spots.find(s => /vent/i.test(s.name) && s.verbs && s.verbs.Use);
out.push('into the vent: ' + doIt('basement', vent.name, 'Use', 'kogas', 10));
until(() => isKO(SCIENTIST), 900);
out.push('asleep: scientist ' + isKO(SCIENTIST) + ', Desiree ' + isKO(CELEB) + ', Dad ' + isKO(dad) + ' | Dad has: ' + dad.items.join(','));
return out;
}
