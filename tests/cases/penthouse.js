// Getting to the penthouse (basement.js, kitchen.js, penthouse.js). The laxative is out of reach on
// the basement's top shelf: nobody can get it, not even from a stack, until Ava knocks it down with
// her volleyball. The penthouse orders a pot roast and a laxative; give the laxative to the maid, then
// hide under the room service cart (anyone, any time). The moment you're under it, with everything
// ready, she loads the cart and wheels you up. She leaves the cart in the penthouse, and you hear the
// two men in black: the dog ate their hard drive.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone())) || rooms[room].spots.find(s => s.name === name);
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech, 900); return me.speech; };
const heard = (n, max = 600) => { n.speech = null; until(() => n.speech, max); return n.speech; };

// the basement: the bottle on the top shelf
Object.assign(dad, { room: 'basement', x: 1400, y: 340 }); activeIdx = 0; snapCamera(); run(3);
out.push('shelf: ' + act(dad, 'basement', 'Laxative', 'What is'));
out.push('Dad picks it up: ' + act(dad, 'basement', 'Laxative', 'Pick up'));
Object.assign(ava, { room: 'basement', x: 1300, y: 350, items: ['volleyball'] });
chooseCharacter(3); run(3);
out.push('Ava picks it up: ' + act(ava, 'basement', 'Laxative', 'Pick up'));
out.push('Dad tries the volleyball: ' + (dad.speech = null, useSpot(dad, spot('basement', 'Laxative'), 'Use', 0, 'volleyball'), dad.speech));
ava.speech = null; useSpot(ava, spot('basement', 'Laxative'), 'Use', 0, 'volleyball');
until(() => ava.speech && ava.speech !== 'MINE!', 900);
out.push('Ava serves at it: ' + ava.speech + ' | fell=' + state.laxFell + ' | spots: ' + rooms.basement.spots.filter(s => s.name === 'Laxative' && !(s.gone && s.gone())).map(s => s.item ? 'on the floor' : 'on the shelf').join(', '));
until(() => ava.pose === null, 300);
out.push('pick it up: ' + act(ava, 'basement', 'Laxative', 'Pick up') + ' | pockets: ' + ava.items.join(', '));
out.push('read it: ' + (ava.speech = null, useItem(ava, 'laxative', 'Read'), ava.speech));

// the kitchen, before the order: she doesn't want it
Object.assign(ava, { room: 'kitchen', x: 800, y: 360 }); snapCamera(); run(3);
MAID.speech = null; useSpot(ava, spot('kitchen', 'Maid'), 'Give', 0, 'laxative'); until(() => MAID.speech, 900);
out.push('give it before the order: ' + MAID.speech + ' | still has it: ' + hasItem(ava, 'laxative'));
// the order: now she does
setState({ thugSceneDone: true });
MAID.speech = null; useSpot(ava, spot('kitchen', 'Maid'), 'Give', 0, 'laxative'); until(() => MAID.speech, 900);
out.push('give it after the order: ' + MAID.speech + ' | laxGiven=' + state.laxGiven + ' | still has it: ' + hasItem(ava, 'laxative'));
out.push('  chef: ' + heard(CHEF));
out.push('  maid, asked: ' + (useSpot(ava, spot('kitchen', 'Maid'), 'Talk to', 0), heard(MAID)));

// Adriana hides: she's gone from sight, and the clicks she makes go to the cart
Object.assign(adr, { room: 'kitchen', x: 700, y: 360, items: [] });
Object.assign(ava, { room: 'foyer', x: 1000, y: 360 });       // (Ava steps out, so only Adriana's in here)
chooseCharacter(4); run(3);
out.push('Adriana hides: ' + act(adr, 'kitchen', 'Room service cart', 'Go') + ' | underCart=' + !!adr.underCart + ' | visible: ' + peopleInRoom().map(c => c.name).join(',') + ' | cutscene: ' + (cutscene && cutscene.kind));

// the ride up
const lines = [];
const sayWas = say;
say = function (c, text) { if (cutscene && cutscene.kind === 'delivery') lines.push(c.name + ': ' + text); return sayWas(c, text); };
let roomsSeen = [];
const f = until(() => { if (roomsSeen[roomsSeen.length - 1] !== adr.room) roomsSeen.push(adr.room); return !cutscene && state.deliveryDone; }, 6000);
say = sayWas;
out.push('the ride: ' + f + ' frames, Adriana in ' + roomsSeen.join(' > '));
for (const l of lines) out.push('  ' + l);
out.push('after: cart in ' + CART.room + ', loaded=' + state.cartLoaded + ', maid in ' + MAID.room + ' (roaming=' + !!MAID.roaming + '), elevator at ' + state.elevatorAt + ' open=' + state.elevatorOpen);
out.push('  Adriana: room=' + adr.room + ' underCart=' + !!adr.underCart + ' | penthouse spots: ' + rooms.penthouse.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));

// up there, under the cart: she can look, but she stays put
const click = (verb, name) => { adr.speech = null; currentVerb = verb; const s = spot('penthouse', name); const [cx, cy] = spotCenter(s); sceneClick({ x: cx - camX, y: cy }, verb); return adr.speech; };
out.push('look at the bathroom door: ' + click('What is', 'Bathroom door'));
out.push('look at the coffee table: ' + click('What is', 'Coffee table'));
out.push('try to come out: ' + click('Go', 'Window'));
out.push('talk to the man: ' + click('Talk to', 'Couch'));
out.push('dance: ' + (adr.speech = null, danceVerb(adr), adr.speech));

// back in the kitchen: no cart, and the talk has moved on
Object.assign(dad, { room: 'kitchen', x: 800, y: 360 }); chooseCharacter(0); run(3);
out.push('kitchen spots now: ' + rooms.kitchen.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
out.push('maid: ' + (useSpot(dad, spot('kitchen', 'Maid'), 'Talk to', 0), heard(MAID)));
out.push('chef: ' + (useSpot(dad, spot('kitchen', 'Chef'), 'Talk to', 0), heard(CHEF)));
setTimeout = realTimeout;
return out;
}
