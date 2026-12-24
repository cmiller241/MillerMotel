// Getting Norman out (escape.js), the rat poison way: the rat poison's on the basement's bottom shelf. The
// chef won't let anyone near his roast while he's awake; under the cart in the penthouse, sprinkle it on.
// They eat it, and they don't get up: no hurry any more.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech && !me.targetX, 900); return me.speech; };

Object.assign(mom, { room: 'basement', x: 1500, y: 350 }); chooseCharacter(1); run(3);
out.push('the shelf: ' + act(mom, 'basement', 'Rat poison', 'What is'));
out.push('take it: ' + act(mom, 'basement', 'Rat poison', 'Pick up') + ' | pockets: ' + mom.items.join(', '));
out.push('read it: ' + (mom.speech = null, useItem(mom, 'ratpoison', 'Read'), mom.speech));
setState({ thugSceneDone: true });
Object.assign(mom, { room: 'kitchen', x: 600, y: 360 }); snapCamera(); run(3);
CHEF.speech = null; useSpot(mom, spot('kitchen', 'Stove'), 'Use', 0, 'ratpoison'); until(() => CHEF.speech, 900);
out.push('on the roast, chef watching: ' + CHEF.speech + ' | spiked=' + state.roastSpiked);
// up under the cart, after the delivery
setState({ laxGiven: true, cartLoaded: true, deliveryDone: true });
Object.assign(CART, { room: 'penthouse', x: PH_PARK.x, d: PH_PARK.d });
Object.assign(mom, { room: 'penthouse', underCart: true }); placeCartRider(mom); run(3);
mom.speech = null; currentVerb = 'Use'; giveItemId = 'ratpoison'; { const [cx, cy] = spotCenter(spot('penthouse', 'Room service cart')); sceneClick({ x: cx - camX, y: cy }, 'Use'); }
out.push('sprinkle it on: ' + mom.speech + ' | spiked=' + state.roastSpiked + ' | pockets: ' + mom.items.join(', '));
const lines = [];
const sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
until(() => state.thugsDead && !cutscene, 2000);
say = sayWas;
out.push('they eat: thugsDead=' + state.thugsDead + ' | ' + lines.join(' | '));
run(3000);
out.push('much later: men in ' + THUG.room + ', still down: ' + (isKO(THUG) && isKO(THUG2)) + ' | snoring: ' + (THUG.dead ? 'no' : 'yes') + ' | cutscene=' + (cutscene && cutscene.kind));
mom.speech = null; currentVerb = 'Go'; { const [cx, cy] = spotCenter(spot('penthouse', 'Window')); sceneClick({ x: cx - camX, y: cy }, 'Go'); }
out.push('come out: ' + mom.speech + ' | underCart=' + !!mom.underCart);
out.push('the man: ' + act(mom, 'penthouse', 'Man in black', 'What is'));
setTimeout = realTimeout;
return out;
}
