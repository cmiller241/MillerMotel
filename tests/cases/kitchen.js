// The kitchen (kitchen.js): the swinging staff door in the lobby, between the elevator and the clock.
// Anyone can push through it. Inside, the chef and the maid talk, and once the man from the penthouse
// has ordered (a pot roast and a laxative), the talk changes.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);   // (the game's timers, on game time)
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const out = [];
const [dad, mom] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
Object.assign(mom, { room: 'foyer', x: 1300, y: 340, items: ['keycard'] });
activeIdx = 1; snapCamera(); run(3);
const spot = name => rooms.foyer.spots.find(s => s.name === name);
const doUse = (me, room, name, verb, item) => { me.speech = null; useSpot(me, rooms[room].spots.find(s => s.name === name), verb, 0, item); run(90); return me.speech; };

out.push('lobby width ' + rooms.foyer.width + ', kitchen door at ' + KITCHEN_DOOR.x0 + '-' + KITCHEN_DOOR.x1 + ' (elevator ends ' + (ELEV.x + ELEV.w) + ', piano starts ' + PIANO.x0 + ')');
out.push('door: ' + (doUse(mom, 'foyer', 'Kitchen door', 'What is')));
out.push('lobby spots by the door: ' + rooms.foyer.spots.filter(s => /Kitchen|reader/i.test(s.name)).map(s => s.name).join(', '));
out.push('unlock it: ' + doUse(mom, 'foyer', 'Kitchen door', 'Unlock'));
doUse(mom, 'foyer', 'Kitchen door', 'Go');
out.push('Mom goes straight in, no card: room=' + mom.room + ' | chef: ' + said(CHEF));
doUse(mom, 'kitchen', 'Door', 'Go'); run(30);

// Dad
Object.assign(dad, { room: 'foyer', x: 1300, y: 340, items: [] });
chooseCharacter(0); run(3);
doUse(dad, 'foyer', 'Kitchen door', 'Push'); run(60);
out.push('Dad pushes the door: room=' + dad.room + ' at ' + Math.round(dad.x) + ',' + Math.round(dad.y) + ' | chef: ' + said(CHEF));
out.push('spots: ' + rooms.kitchen.spots.map(s => s.name).join(', '));
doUse(dad, 'kitchen', 'Maid', 'Talk to'); run(170);
out.push('Dad: ' + said(dad) + ' | maid: ' + said(MAID));
doUse(dad, 'kitchen', 'Chef', 'Talk to'); run(170);
out.push('chef: ' + said(CHEF));
out.push('cart: ' + doUse(dad, 'kitchen', 'Room service cart', 'What is'));

out.push('lift the cloth: ' + doUse(dad, 'kitchen', 'Room service cart', 'Open'));
out.push('give the maid the duck: ' + (doUse(dad, 'kitchen', 'Maid', 'Give', 'duck'), said(MAID)));

// the penthouse has ordered: a pot roast and a laxative, and there's no laxative
setState({ thugSceneDone: true });
out.push('cart after the order: ' + doUse(dad, 'kitchen', 'Room service cart', 'What is'));
out.push('rail: ' + doUse(dad, 'kitchen', 'Ticket rail', 'Read'));
out.push('stove: ' + doUse(dad, 'kitchen', 'Stove', 'What is'));
for (let i = 0; i < 4; i++) { doUse(dad, 'kitchen', 'Chef', 'Talk to'); run(170); out.push('chef: ' + said(CHEF)); }
for (let i = 0; i < 4; i++) { doUse(dad, 'kitchen', 'Maid', 'Talk to'); run(170); out.push('maid: ' + said(MAID)); }

// back out to the lobby, by the door
doUse(dad, 'kitchen', 'Door', 'Go'); run(30);
out.push('out: room=' + dad.room + ' x=' + Math.round(dad.x) + ' camX=' + Math.round(camX));
out.push('close it from the lobby: ' + doUse(dad, 'foyer', 'Kitchen door', 'Close'));
setTimeout = realTimeout;
return out;
}

// the last thing each of the kitchen staff said (their lines come on timers, and fade)
const kitchenSaid = new Map();
function said(c) { const s = kitchenSaid.get(c) || null; kitchenSaid.delete(c); return s; }
{
  const sayWas = say;
  say = function (c, text) { if (c === CHEF || c === MAID || c === characters[0]) kitchenSaid.set(c, text); return sayWas(c, text); };
}
