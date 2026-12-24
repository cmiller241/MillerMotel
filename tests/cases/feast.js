// If nobody does anything (feast.js): thirty seconds after the men in black have talked it over, with the
// cart up there and nothing in the roast, they give Norman the laxative themselves, eat the roast, get
// their drive back out of his poop, put him back in his crate and walk out of the motel with it. On the
// way, the metal attractor pulls it right out of the short one's pocket; and Harold wants it.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad] = characters, adr = characters[4];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech && !me.targetX, 900); return me.speech; };
const click = (verb, name, item) => { adr.speech = null; giveItemId = item || null; currentVerb = verb; const [cx, cy] = spotCenter(spot('penthouse', name)); sceneClick({ x: cx - camX, y: cy }, verb); return adr.speech; };
const capture = (f, cond, max) => { const lines = [], sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); }; f(); until(cond, max); say = sayWas; return lines; };

// as if Adriana's just ridden up under the cart and heard it all; Dad's down in the lobby with the attractor
setState({ thugSceneDone: true, laxGiven: true, cartLoaded: true, deliveryDone: true, deliveredAt: tNow });
Object.assign(CART, { room: 'penthouse', x: PH_PARK.x, d: PH_PARK.d });
Object.assign(adr, { room: 'penthouse', underCart: true }); placeCartRider(adr);
Object.assign(dad, { room: 'foyer', x: 520, y: 380, items: ['attractor'] });
chooseCharacter(4); run(3);
until(() => tNow - state.deliveredAt > 29, 2000);
out.push('after 29 seconds: cutscene=' + (cutscene && cutscene.kind) + ' | feastDone=' + state.feastDone);
const lines = capture(() => {}, () => state.feastDone && !cutscene, 4000);
out.push('after 30: they do it themselves (' + lines.length + ' lines)');
for (const l of lines) out.push('  ' + l);
out.push('then: roastEaten=' + state.roastEaten + ' | laxTaken=' + state.laxTaken + ' | drive taken=' + !!state.taken.harddrive + ' | carried=' + driveCarried() + ' | poop in the penthouse: ' + !!state.phPoop);
out.push('the poop: ' + click('What is', 'Poop'));
out.push('the cart: ' + click('What is', 'Room service cart'));
out.push('pour in the laxative now: ' + click('Use', 'Room service cart') + ' | spiked=' + state.roastSpiked);
out.push('try to come out: ' + click('Go', 'Window'));
const talk = capture(() => {}, () => THUG.room === 'lift', 3000);
out.push('on their way out:');
for (const l of talk) out.push('  ' + l);
out.push('Norman back in his crate: loose=' + !!NORMAN.loose + ' | normanFree=' + state.normanFree + ' | elevator open=' + state.elevatorOpen);
// down in the lobby, Dad's waiting with the Magnus-Matic
chooseCharacter(0); run(2);
const lobby = capture(() => {}, () => THUG.room === 'foyer' && THUG.x < 900, 1500);
out.push('in the lobby:');
for (const l of lobby) out.push('  ' + l);
out.push('men in ' + THUG.room + ', ' + THUG2.room + ' | elevator at ' + state.elevatorAt);
dad.speech = null; useItem(dad, 'attractor', 'Use');
out.push('the attractor: ' + dad.speech);
until(() => state.driveStolen, 120); run(3);
out.push('  then: ' + dad.speech + ' | pockets: ' + dad.items.join(', ') + ' | carried=' + driveCarried());
dad.speech = null; useItem(dad, 'attractor', 'Use'); run(30);
out.push('again: ' + dad.speech);
const rest = capture(() => {}, () => state.thugsGone, 4000);
out.push('out the door and away:');
for (const l of rest) out.push('  ' + l);
out.push('gone: ' + state.thugsGone + ' | men in ' + THUG.room + ' | front door open=' + state.frontDoorOpen + ' | thugsAway=' + thugsAway());
// Adriana can come out now
chooseCharacter(4); run(2);
out.push('Adriana comes out: ' + click('Go', 'Window') + ' | underCart=' + !!adr.underCart);
// Dad takes the drive to Harold
Object.assign(dad, { room: 'upstairs', p3: { x: -300, z: 300 } }); chooseCharacter(0); snapCamera(); run(2);
setState({ room4DoorOpen: true }); hallToRoom4(dad); run(40);
out.push('read the drive: ' + (dad.speech = null, useItem(dad, 'harddrive', 'Read'), dad.speech));
out.push('Norman poops in Room 4? ' + poopReady());
const mono = capture(() => useSpot(dad, spot('room4', 'Harold'), 'Give', 0, 'harddrive'), () => state.gameWon, 4000);
out.push('give Harold the drive:');
for (const l of mono) out.push('  ' + l);
out.push('the end: gameWon=' + state.gameWon + ' | endingKind=' + state.endingKind);
setTimeout = realTimeout;
return out;
}
