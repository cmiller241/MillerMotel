// The repairman uniform: in the basement's lint dryer. Only Dad can wear it; in it, the clerk
// takes him for the help and tosses him Room 3's keycard, and the guard lets him be. Room 3,
// upstairs, is the painter's.
function test() {
classicStart();
GUARD.offDuty = false;
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const where = c => c.room + ' ' + (c.room === 'upstairs' ? Math.round(c.p3.x) + ',' + Math.round(c.p3.z) : Math.round(c.x) + ',' + Math.round(c.y));
const out = [];
const [dad, mom, ant, ava] = characters;
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
for (const c of characters) { c.carriedBy = null; c.carrying = null; c.room = 'street'; c.x = 300; c.y = 350; }
Object.assign(ava, { room: 'basement', x: 700, y: 340 }); activeIdx = 3; snapCamera();
const bs = n => rooms.basement.spots.filter(s => s.name === n);
const dryer = bs('Dryer')[0], uni = rooms.basement.spots.find(s => s.item === 'uniform');
out.push('the dryer: ' + act(ava, dryer, 'What is') + '  uniform spot there=' + !uni.gone());
out.push('open it: ' + act(ava, dryer, 'Open') + '  uniform spot there=' + !uni.gone());
out.push('pick it up: ' + act(ava, uni, 'Pick up') + '  Ava has: ' + ava.items.join(','));
out.push('Ava tries it on: ' + (useItem(ava, 'uniform', 'Use'), ava.speech));
Object.assign(dad, { room: 'basement', x: 760, y: 345 });
handOver(ava, dad, 'uniform'); run(60);
out.push('she gives it to Dad: Dad has ' + dad.items.join(','));
activeIdx = 0;
useItem(dad, 'uniform', 'Use');
out.push('Dad puts it on: ' + dad.speech + '  outfit=' + dad.outfit + ' shirt=' + dad.colors.shirt + ' hat=' + (dad.hat && dad.hat.kind));
out.push('what is Dad: ' + dad.desc);
handOver(dad, ava, 'uniform');
out.push('try to hand it back while wearing it: ' + dad.speech);

// up in the lobby, in view of the desk
Object.assign(dad, { room: 'foyer', x: 760, y: 345 }); snapCamera(); CLERK.speech = null;
until(() => CLERK.speech, 200);
out.push('the clerk sees him: ' + CLERK.speech + '  guard ' + GUARD.mode);
until(() => state.room3KeyGiven, 400);
out.push('Dad: ' + dad.speech + '  has ' + dad.items.join(',') + ', guard ' + GUARD.mode);
walkTo(dad, 870, 330); run(120);
out.push('walks past the desk: guard ' + GUARD.mode + ', clerk says ' + CLERK.speech);
const clerkSpot = rooms.foyer.spots.find(s => s.name === 'Clerk');
CLERK.talks = 0; CLERK.speech = null; dad.speech = null; useSpot(dad, clerkSpot, 'Talk to', 0); let mine = ''; until(() => { if (dad.speech && !mine) mine = dad.speech; return CLERK.speech; }, 900);
out.push('talks to the clerk: "' + mine + '" / "' + CLERK.speech + '"');

// Room 3, upstairs
const p = hallAt3('right', R3_HALL_AT, 0, 140);
Object.assign(dad, { room: 'upstairs', p3: { x: p[0], z: p[2] } }); snapCamera();
const r3 = rooms.upstairs.spots.find(s => s.name === 'Door' && /3/.test(s.desc));
out.push('Room 3 door: ' + act(dad, r3, 'What is'));
mom.items.push('keycard'); Object.assign(mom, { room: 'upstairs', p3: { x: p[0], z: p[2] - 40 } });
out.push('Mom tries her Room 9 keycard: ' + act(mom, r3, 'Use', 'keycard'));
out.push('Mom opens it: ' + act(mom, r3, 'Open'));
out.push('Dad opens it: ' + act(dad, r3, 'Open') + '  open=' + state.room3DoorOpen);
useSpot(dad, r3, 'Go', 0); until(() => dad.room === 'room3', 600); PAINTER.speech = null; until(() => PAINTER.speech, 200);
out.push('goes in: ' + where(dad) + ', painter: ' + PAINTER.speech);
const sp = n => rooms.room3.spots.find(s => s.name === n);
out.push('room 3 spots: ' + rooms.room3.spots.map(s => s.name).join(', '));
for (const n of ['Painter', 'Canvas', 'Canvases', 'Self-portrait', 'Paint table']) out.push('  ' + n + ': ' + act(dad, sp(n), 'What is'));
for (let i = 0; i < 5; i++) { PAINTER.speech = null; dad.speech = null; useSpot(dad, sp('Painter'), 'Talk to', 0); let m = ''; until(() => { if (dad.speech && !m) m = dad.speech; return PAINTER.speech; }, 900); out.push('  talk: "' + m + '" / "' + PAINTER.speech + '"'); run(150); }
dad.items.push('duck');
out.push('give him the duck: ' + (PAINTER.speech = null, useSpot(dad, sp('Painter'), 'Give', 0, 'duck'), until(() => PAINTER.speech, 900), PAINTER.speech));
for (const n of ['Paw prints', 'Fruit bowl', 'Window']) out.push('  ' + n + ': ' + act(dad, sp(n), 'What is'));
out.push('fruit, push: ' + (PAINTER.speech = null, useSpot(dad, sp('Fruit bowl'), 'Push', 0), until(() => PAINTER.speech, 900), PAINTER.speech));
out.push('window suggests ' + sp('Window').suggest() + '; open it: ' + act(dad, sp('Window'), 'Open'));
Object.assign(ava, { room: 'room3', x: 700, y: 360 });
out.push('Ava fixes it: ' + act(ava, sp('Window'), 'Fix') + '  fixed=' + state.r3WindowFixed);
out.push('Dad fixes it: ' + act(dad, sp('Window'), 'Fix') + '  fixed=' + state.r3WindowFixed);
for (let i = 0; i < 2; i++) { const said = PAINTER.speech; until(() => PAINTER.speech && PAINTER.speech !== said, 400); out.push('  painter: ' + PAINTER.speech); }
until(() => dad.speech && /pickle/.test(dad.speech), 400);
out.push('Dad: ' + dad.speech + '  has ' + dad.items.join(','));
out.push('the painting: ' + ITEMS.picklepainting.desc);
out.push('window now: ' + sp('Window').desc + ' / fix again: ' + act(dad, sp('Window'), 'Fix'));
useItem(dad, 'uniform', 'Use');
out.push('takes the uniform off: ' + dad.speech + '  outfit=' + dad.outfit + ' shirt=' + dad.colors.shirt);
useSpot(dad, sp('Door'), 'Go', 0); until(() => dad.room === 'upstairs', 600);
out.push('back out: ' + where(dad));
setTimeout = realTimeout;
return out;
}
