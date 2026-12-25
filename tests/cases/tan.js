// The old woman's keycard: she won't let anyone take it while she's awake. Mom's spray tan kit
// is in the car; Mom tans her, she lies back down and falls asleep, and the keycard is free.
function test() {
classicStart();
let T = 0; const timers = []; setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava] = characters;
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };

// the car: open it and the kit is on the back seat
Object.assign(mom, { room: 'street', x: CAR.X + 100, y: 345 }); activeIdx = 1; snapCamera();
const st = n => rooms.street.spots.find(s => s.name === n);
const kit = st('Spray tan kit');
out.push('car closed: kit spot there=' + !kit.gone());
out.push('open the car: ' + act(mom, st('Car'), 'Open') + '  carOpen=' + state.carOpen + ', kit spot there=' + !kit.gone());
out.push('pick up the kit: ' + act(mom, kit, 'Pick up') + '  Mom has: ' + mom.items.join(','));
out.push('Mom tries it out: ' + (useItem(mom, 'spraytan', 'Turn on'), mom.speech));

// at the pool, she's awake and guarding her keycard
Object.assign(ava, { room: 'back', x: 500, y: 360 }); activeIdx = 3; snapCamera();
const bk = n => rooms.back.spots.find(s => s.name === n);
const woman = bk('Old woman');
out.push('the woman: ' + act(ava, woman, 'What is'));
out.push('suggested verb: ' + suggestVerb(woman));
NAPPER.speech = null; useSpot(ava, woman, 'Loot', 0); until(() => NAPPER.speech, 900);
out.push('Ava tries to take it: woman says "' + NAPPER.speech + '", taken=' + !!state.taken.poolcard);
ava.items.push('spraytan');
out.push('Ava tries the spray tan on her: ' + act(ava, woman, 'Give', 'spraytan'));
ava.items.length = 0;

// Mom does it properly
Object.assign(mom, { room: 'back', x: 600, y: 360 }); activeIdx = 1; snapCamera();
out.push('Mom: ' + act(mom, woman, 'Give', 'spraytan') + '  skin=' + NAPPER.colors.skin);
let f = until(() => state.napperTanned); out.push('tanned ' + f + ' frames later: skin=' + NAPPER.colors.skin + ' | woman: ' + NAPPER.speech);
f = until(() => state.napperAsleep); out.push('asleep ' + f + ' frames later | woman: ' + NAPPER.speech);
out.push('now: ' + act(mom, woman, 'What is'));
out.push('suggested verb: ' + suggestVerb(woman));
out.push('loot her keycard: ' + (act(mom, woman, 'Loot'), until(() => state.taken.poolcard, 900), mom.speech) + '  taken=' + !!state.taken.poolcard + ', Mom has ' + mom.items.join(','));
out.push('it opens doors: hasKeycard=' + hasKeycard(mom));
return out;
}
