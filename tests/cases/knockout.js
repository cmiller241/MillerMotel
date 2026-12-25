// The knockout gas: in Room 4 (only takeable while Harold isn't watching); into the basement
// vent; everyone indoors asleep for two minutes (the family too); things to steal meanwhile.
function test() {
classicStart();
GUARD.offDuty = false;
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
for (const c of characters) { c.carriedBy = null; c.carrying = null; c.room = 'street'; c.x = 300; c.y = 350; }
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
const r4 = n => rooms.room4.spots.find(s => s.name === n);
const asleep = () => [...characters, ...NPCS].filter(isKO).map(c => c.name).join(', ') || 'nobody';

// Room 4, with Harold there
Object.assign(ava, { room: 'room4', x: 700, y: 360 }); activeIdx = 3; snapCamera();
const gas = r4('Bag of knockout gas');
out.push('the bag: ' + act(ava, gas, 'What is'));
HAROLD.speech = null; useSpot(ava, gas, 'Pick up', 0); until(() => HAROLD.speech, 900);
out.push('take it with Harold there: ' + HAROLD.speech + '  Ava has: ' + (ava.items.join(',') || 'nothing'));
HAROLD.room = 'away'; sceneChanged();          // (how he leaves is for later)
out.push('Harold gone: spot there=' + !!rooms.room4.spots.find(s => s.name === 'Harold' && !(s.gone && s.gone())));
out.push('take it now: ' + act(ava, gas, 'Pick up') + '  Ava has: ' + ava.items.join(','));
out.push('read it: ' + (useItem(ava, 'kogas', 'Read'), ava.speech));
out.push('open it: ' + (useItem(ava, 'kogas', 'Open'), ava.speech));
HAROLD.room = 'room4'; sceneChanged();

// down to the basement, with the others spread about
Object.assign(ava, { room: 'basement', x: 1000, y: 330 }); snapCamera();
Object.assign(dad, { room: 'foyer', x: 760, y: 345 });
Object.assign(ant, { room: 'motel', x: 600, y: 360 });
Object.assign(mom, { room: 'street', x: 300, y: 350 });
Object.assign(adr, { room: 'back', x: 400, y: 350 });
const vent = rooms.basement.spots.find(s => s.name === 'Vent');
out.push('the vent: ' + act(ava, vent, 'What is'));
out.push('use the vent: ' + act(ava, vent, 'Use'));
ava.items.push('towel');
out.push('use the towel on it: ' + act(ava, vent, 'Use', 'towel'));
out.push('use the gas on it: ' + act(ava, vent, 'Use', 'kogas') + '  Ava has: ' + ava.items.join(','));
until(() => isKO(CLERK), 200);
out.push('asleep: ' + asleep());
out.push('Ava (active) clicks: ' + (ava.speech = null, sceneClick({ x: 400, y: 300 }, 'Go'), ava.speech) + '  target=' + ava.targetX);
out.push('Ava uses the towel: ' + (ava.speech = null, useItem(ava, 'towel', 'What is'), ava.speech));

// Mom comes in while they're out
activeIdx = 1;
mom.items.push('gasmask'); mom.masked = true;   // (the gas is still about: she's in the mask from security)
Object.assign(mom, { room: 'foyer', x: 400, y: 340 }); snapCamera();
const f = n => rooms.foyer.spots.find(s => s.name === n);
out.push('what is the clerk: ' + act(mom, f('Clerk'), 'What is'));
CLERK.speech = null; useSpot(mom, f('Clerk'), 'Talk to', 0); until(() => CLERK.speech, 900);
out.push('talk to the clerk: ' + CLERK.speech);
out.push('pick up the guard: ' + act(mom, f('Security guard'), 'Pick up'));
out.push('talk to Dad (asleep): ' + (mom.speech = null, (() => { const b = charBounds(dad); sceneClick({ x: b.x + b.w / 2 - camX, y: b.y + b.h / 2 }, 'Talk to'); })(), mom.speech));
walkTo(mom, 1000, 340); run(200);
out.push('walks past the desk: guard ' + GUARD.mode + ', mom in ' + mom.room);
out.push('the key rack: ' + act(mom, f('Key rack'), 'Pick up')); until(() => state.taken.roomkeys, 200);
out.push('  then: ' + mom.speech + '  Mom has: ' + mom.items.join(','));
out.push('  key rack now: ' + f('Key rack').desc);

// up in Room 4: Harold's asleep
Object.assign(mom, { room: 'room4', x: 700, y: 360 }); snapCamera();
out.push('Harold: ' + act(mom, r4('Harold'), 'What is'));
out.push('the suitcase: ' + act(mom, r4('Suitcase'), 'What is'));
out.push('open it: ' + act(mom, r4('Suitcase'), 'Open'));
out.push("Harold's pocket: " + act(mom, r4('Harold'), 'Pick up')); until(() => state.taken.casekey, 200);
out.push('  then: ' + mom.speech);
out.push('again: ' + act(mom, r4('Harold'), 'Pick up'));
out.push('unlock with the key: ' + act(mom, r4('Suitcase'), 'Use', 'casekey') + '  open=' + state.r4CaseOpen);
out.push('  inside: ' + act(mom, r4('Suitcase'), 'What is'));
for (const n of ['Cellphone', 'Passports', 'Photos', 'Handcuffs']) out.push('take the ' + n + ': ' + act(mom, r4(n), 'Pick up'));
out.push('Mom has: ' + mom.items.join(','));
out.push('suitcase now: ' + act(mom, r4('Suitcase'), 'What is'));
out.push('read the phone: ' + (useItem(mom, 'haroldphone', 'Read'), mom.speech));
out.push('push the bed: ' + act(mom, r4('Bed'), 'Push'));
out.push('room 4 spots left: ' + rooms.room4.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));

// five minutes on, everyone wakes
until(() => !isKO(CLERK), 12000);
out.push('woke after ~' + Math.round(T / 1000) + 's; asleep: ' + asleep());
out.push('  Harold: ' + HAROLD.speech);
out.push('  Ava: ' + ava.speech + '  Dad: ' + dad.speech);
out.push('  guard ' + GUARD.mode + ', clerk ' + CLERK.mode);
setTimeout = realTimeout;
return out;
}
