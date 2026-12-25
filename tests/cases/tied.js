// Caught by the men in black (penthouse.js, escape.js): tied up with the curtain cord, gagged with a
// sock, and left lying on the penthouse floor. Gagged, everything comes out "Mmmf". Tied up, you can't
// walk, dance or get into your pockets. Someone else can untie you, once the men are out of the way.
// If the whole family ends up tied up, that's the end: CAUGHT!
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const ride = (c) => {
  Object.assign(c, { room: 'foyer', x: ELEV.x + ELEV.w / 2, y: 320, items: ['phcard'] }); chooseCharacter(characters.indexOf(c)); run(3);
  const lines = [], sayWas = say;
  say = function (who, text) { lines.push(who.name + ': ' + text); return sayWas(who, text); };
  rideElevator(c, 'penthouse'); until(() => !cutscene, 3000);
  say = sayWas;
  return lines;
};
const where = c => c.name + ' in ' + c.room + (c.tied ? ', tied up (slot ' + c.tiedSlot + ')' : '') + ' at ' + Math.round(c.x) + ',' + Math.round(c.y);

for (const l of ride(dad)) out.push('  ' + l);
out.push('after: ' + where(dad) + ' | down: ' + isDown(dad) + ' | cutscene=' + cutscene + ' | elevator open=' + state.elevatorOpen);
out.push('drawn lying down: ' + peopleToDraw().includes(dad) + ' | bounds ' + JSON.stringify(Object.values(charBounds(dad)).map(Math.round)));
// tied up: can't walk, dance, or get into pockets
const x0 = dad.x; walkTo(dad, 300, 360); run(10);
out.push('walk: moved=' + (dad.x !== x0));
dad.speech = null; useItem(dad, 'phcard', 'Read'); out.push('pockets: ' + dad.speech);
dad.speech = null; currentVerb = 'Go'; sceneClick({ x: 400, y: 330 }, 'Go'); out.push('click: ' + dad.speech);
say(dad, "WE DID IT! Norman's out!"); out.push('a line through the gag: ' + dad.speech);
run(150);
// Mom comes up too: the same
for (const l of ride(mom)) out.push('  ' + l);
out.push('after: ' + where(mom) + ' | ' + where(dad));
// Anthony, after the gas: the men are asleep. He unties them both
knockOutHotel(); for (const c of characters) c.koUntil = null;
koEndsAt = tNow;   // (and the air's cleared: the men stay out, nobody else drops)
run(2);
for (const l of ride(ant)) out.push('  ' + l);
until(() => ant.targetX === null, 300);
out.push('Anthony: ' + where(ant) + ' | caught? ' + ant.tied);
const tiedAt = (c) => [c.x - camX, c.y - 20];
const click = (verb, c) => { ant.speech = null; c.speech = null; currentVerb = verb; const [x, y] = tiedAt(c); sceneClick({ x, y }, verb); };
click('What is', dad); out.push('look at Dad: ' + ant.speech);
click('Talk to', dad); until(() => dad.speech, 200); out.push('talk: ' + ant.speech + ' | Dad: ' + dad.speech);
click('Pull', dad); until(() => !dad.tied, 600); until(() => dad.speech, 200);
out.push('untie Dad: ' + ant.speech + ' | Dad: ' + dad.speech + ' | ' + where(dad));
click('Open', mom); until(() => !mom.tied, 600); until(() => mom.speech, 200);
out.push('untie Mom: ' + mom.speech + ' | ' + where(mom));
// the men wake up: everyone out in the open gets caught again (one at a time)
THUG.koUntil = THUG2.koUntil = tNow; run(2);
const caughtLines = [], sayWas = say;
say = function (who, text) { caughtLines.push(who.name + ': ' + text); return sayWas(who, text); };
until(() => characters.filter(c => c.room === 'penthouse').every(c => c.tied) && !cutscene, 6000);
say = sayWas;
out.push('they wake up: ' + caughtLines.length + ' lines | tied: ' + characters.filter(c => c.tied).map(c => c.name + '@' + c.tiedSlot).join(', '));
// and the rest of the family, one after the other: CAUGHT!
for (const c of characters.slice(3)) ride(c);
run(3);
out.push('everyone up there: ' + characters.map(c => c.tied ? 'tied' : 'free').join(', ') + ' | gameOver=' + state.gameOver);
setTimeout = realTimeout;
return out;
}
