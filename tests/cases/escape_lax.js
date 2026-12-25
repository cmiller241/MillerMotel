// Getting Norman out (escape.js), the laxative way: under the room service cart in the penthouse, reach up
// and pour the laxative into the pot roast. They eat, run for the bathroom, and there's about a minute.
// Out in the open when they come back: caught, sent down, and Norman's back in his crate.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const adr = characters[4];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech && !me.targetX, 900); return me.speech; };
const click = (verb, name, item) => { adr.speech = null; giveItemId = item || null; currentVerb = verb; const [cx, cy] = spotCenter(spot('penthouse', name)); sceneClick({ x: cx - camX, y: cy }, verb); return adr.speech; };

// as if she's just ridden up under the cart and heard it all
setState({ thugSceneDone: true, laxGiven: true, cartLoaded: true, deliveryDone: true });
Object.assign(CART, { room: 'penthouse', x: PH_PARK.x, d: PH_PARK.d });
Object.assign(adr, { room: 'penthouse', underCart: true }); placeCartRider(adr); chooseCharacter(4); run(3);
out.push('try to come out: ' + click('Go', 'Window'));
out.push('the cart: ' + click('What is', 'Room service cart'));
out.push('use the cart itself: ' + click('Use', 'Room service cart') + ' | spiked=' + state.roastSpiked);
out.push('take the bottle: ' + click('Pick up', 'Laxative') + ' | has it ' + hasItem(adr, 'laxative'));
out.push('the roast: ' + click('What is', 'Pot roast'));
out.push('pour it in: ' + click('Use', 'Pot roast', 'laxative') + ' | spiked=' + state.roastSpiked + ' | still has it ' + hasItem(adr, 'laxative'));
const lines = [];
const sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const f = until(() => THUG.room === 'phbath' && !cutscene, 2000);
say = sayWas;
out.push('they eat: ' + f + ' frames | men in ' + THUG.room + ', ' + THUG2.room + ' | eaten=' + state.roastEaten + ' | countdown: ' + fmtTime(phBathUntil - tNow));
for (const l of lines) out.push('  ' + l);
out.push('come out: ' + click('Go', 'Window') + ' | underCart=' + !!adr.underCart);
run(30);
out.push('the key, on the counter: ' + act(adr, 'penthouse', 'Little brass key', 'Pick up'));
until(() => hasItem(adr, 'cagekey'), 200);
out.push('open the crate: ' + act(adr, 'penthouse', 'Dog crate', 'Open') + ' | normanFree=' + state.normanFree);
// ...and dawdle until they're back
const caught = [];
say = function (c, text) { caught.push(c.name + ': ' + text); return sayWas(c, text); };
until(() => cutscene && cutscene.kind === 'bounce', 2400);
until(() => !cutscene, 900);
say = sayWas;
out.push('caught: ' + caught.join(' | '));
out.push('after: Adriana in ' + adr.room + ' | key: ' + hasItem(adr, 'cagekey') + ' (under the cushion again: ' + !state.taken.cagekey + ') | normanFree=' + state.normanFree + ' | men in ' + THUG.room);
setTimeout = realTimeout;
return out;
}
