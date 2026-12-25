// The air ducts: the basement vent opens; only Adriana fits. She crawls from vent to vent
// (the arrows), watching people being weird when they think they're alone, and in the
// penthouse she overhears that the men in black have Norman. Afterwards the ride up under the
// cart skips what she's already heard. Back in the basement, she climbs out.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true });
const [dad, , , , adr] = characters;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const vent = rooms.basement.spots.find(s => s.name === 'Vent');
const act = (me, verb) => { lines.length = 0; useSpot(me, vent, verb, 0); until(() => lines.length, 900); return lines.join(' / '); };

Object.assign(dad, { room: 'basement', x: 800, y: 330 }); chooseCharacter(0); snapCamera(); run(2);
out.push('Dad, Go: ' + act(dad, 'Go'));
out.push('Dad, Open: ' + act(dad, 'Open'));
out.push('Dad, Go: ' + act(dad, 'Go'));
Object.assign(adr, { room: 'basement', x: 900, y: 330 }); chooseCharacter(4); snapCamera(); run(2);
out.push('Adriana, Go: ' + act(adr, 'Go') + ' | in the vent ' + !!adr.inVent);
out.push('  Adriana drawn: ' + peopleInRoom().includes(adr));

// a room at a time: the arrow on the right
const arrow = { x: W - 20, y: VENT_ARROWS.y + 40 };
const watch = () => {
  lines.length = 0;
  until(() => !adr.ventCrawl, 200);
  run(10); until(() => !ventScene, 4000);
  return 'Room ' + adr.room + ': ' + lines.join(' / ');
};
out.push(watch());
for (let i = 0; i < 6; i++) { ventClick(adr, 'Go', null, null, null, arrow); out.push(watch()); }
out.push('heard the men in black: ' + state.ventHeardThugs + ' | the thugs see her: ' + !!whoSees());

// trying to do things from up there
lines.length = 0; ventClick(adr, 'Pick up', null, rooms.penthouse.spots.find(s => s.name === 'Counter'), null, { x: 400, y: 200 });
out.push('picking something up: ' + lines.join(' / '));
lines.length = 0; ventClick(adr, 'Talk to', THUG, null, null, { x: 400, y: 200 });
out.push('talking: ' + lines.join(' / '));

// back round to Room 4: already seen
ventClick(adr, 'Go', null, null, null, arrow); until(() => !adr.ventCrawl, 200);
ventClick(adr, 'Go', null, null, null, arrow); out.push('again, ' + watch());

// the delivery skips the hard drive
out.push('the delivery talk: ' + phTalk().map(([w, t]) => w().name + ': ' + t.slice(0, 28)).join(' / '));

// out, back in the basement
ventClick(adr, 'Go', null, null, null, { x: 20, y: VENT_ARROWS.y + 40 }); until(() => !adr.ventCrawl, 200); run(5);
lines.length = 0; ventClick(adr, 'Go', null, null, null, { x: 400, y: 300 }); run(2);
out.push('climbing out in ' + adr.room + ': ' + lines.join(' / ') + ' | in the vent ' + !!adr.inVent + ' | drawn ' + peopleInRoom().includes(adr));
say = sayWas;
return out;
}
