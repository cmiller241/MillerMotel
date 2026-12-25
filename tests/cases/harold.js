// Gloria's phone: hands off while she's awake; once she's asleep, ring Harold and say nothing.
// He comes all the way down to the pool (Room 4, the hall, the stairs, the foyer, the yard), has
// a word with her, and walks back. While he's away, the knockout gas can be taken from Room 4.
// And the attractor pulls the key to his suitcase right out of his pocket.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true });
const [dad, mom, ant] = characters;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };

// the sunscreen is by the lifeguard's chair now
const ss = POOL_ITEMS.find(i => i.id === 'sunscreen');
out.push('sunscreen by the lifeguard: ' + (Math.hypot(ss.x - LIFEGUARD_CHAIR.x, ss.z - LIFEGUARD_CHAIR.z) < 120) + ', her iPhone on a table by her chair: ' + (Math.hypot(GPHONE_AT.x - NAP_LOUNGER.x, GPHONE_AT.z - NAP_LOUNGER.z) < 160));

// awake: hands off
dad.room = 'back'; placeBack(dad, NAP_LOUNGER.x - 80, NAP_LOUNGER.z + 120); chooseCharacter(0); snapCamera(); run(2);
setState({ napperAsleep: false });
const phone = spot('back', 'iPhone');
lines.length = 0; useSpot(dad, phone, 'Use', 0); until(() => lines.length, 900);
out.push('awake: ' + lines.join(' / '));
run(150);

// asleep: the call
setState({ napperAsleep: true }); NAPPER.lift = -45;
lines.length = 0; useSpot(dad, phone, 'Use', 0);
until(() => HTRIP.step === 'leave', 3000);
out.push('the call: ' + lines.join(' / '));

// Ant waits outside Room 4; Harold comes out, and Ant goes in for the gas
const rooms_ = [];
let f = 0;
const watchTrip = (stop, max) => { for (; f < max && !stop(); f++) { run(1); if (rooms_[rooms_.length - 1] !== HAROLD.room) rooms_.push(HAROLD.room); } };
lines.length = 0;
watchTrip(() => HAROLD.room === 'foyer', 4000);
out.push('Harold left Room 4: Room 4 watched=' + haroldHere());
Object.assign(ant, { room: 'room4', x: 700, y: 360, items: [] });
lines.length = 0; useSpot(ant, spot('room4', 'Bag of knockout gas'), 'Pick up', 0); until(() => lines.length, 900);
out.push('Ant takes the gas: ' + lines.join(' / ') + ' | Ant has: ' + ant.items.join(','));
lines.length = 0;
watchTrip(() => HTRIP.step === 'linger', 8000);
out.push('at the pool: ' + lines.filter(l => !/^(Kid|Lifeguard): (Marco|\.\.\.Polo)/.test(l)).join(' / '));
const hp = HAROLD.p3, d = Math.hypot(hp.x - H_YARD_STAND.x, hp.z - H_YARD_STAND.z);
out.push('he stands by her chair: ' + (d < 2));
lines.length = 0;
chooseCharacter(2); snapCamera();
watchTrip(() => HTRIP.step === 'home', 12000);
out.push('his trip: ' + rooms_.join(' > ') + ' (' + Math.round(f * 0.033) + 's)');
out.push('home again: ' + lines.filter(l => l.startsWith('Harold')).join(' / ') + ' | roaming ' + !!HAROLD.roaming + ' | Room 4 door open ' + !!state.room4DoorOpen);

// ring him again: shorter
dad.room = 'back'; placeBack(dad, NAP_LOUNGER.x - 80, NAP_LOUNGER.z + 120); chooseCharacter(0); snapCamera(); run(2);
lines.length = 0; useSpot(dad, spot('back', 'iPhone'), 'Use', 0);
until(() => HTRIP.step === 'leave', 3000);
out.push('again: ' + lines.join(' / '));
lines.length = 0; useSpot(dad, spot('back', 'iPhone'), 'Use', 0); until(() => lines.length, 900);
out.push('while he\'s on his way: ' + lines.join(' / '));
until(() => HTRIP.step === 'home', 15000);

// the attractor: his key, right out of his pocket
Object.assign(mom, { room: 'room4', x: 700, y: 360, items: ['attractor'] }); chooseCharacter(1); snapCamera(); run(2);
lines.length = 0; useItem(mom, 'attractor', 'Use');
until(() => lines.filter(l => l.startsWith('Harold')).length >= 2, 900);
out.push('the attractor: ' + lines.join(' / ') + ' | Mom has: ' + mom.items.join(','));
say = sayWas;
return out;
}
