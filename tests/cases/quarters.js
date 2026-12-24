// Quarters (quarters.js): one in each of eight places around the motel. Walk to each and pick
// it up; they pile into one pocket slot with a count. Give hands over one at a time.
function test() {
classicStart();
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
for (const c of characters) { c.carriedBy = c.carrying = null; c.room = 'street'; c.x = 300; c.y = 350; }
activeIdx = 3;

for (const q of QUARTERS) {
  const room = rooms[q.room], s = room.spots.find(s => s.item === q.id);
  Object.assign(ava, { room: q.room, x: s.walkX + 80, y: s.walkY, targetX: null, targetY: null }); snapCamera();
  out.push(q.room + ': ' + s.name + ' "' + s.desc + '"');
  ava.speech = null; useSpot(ava, s, 'Pick up', 0); const f = until(() => ava.speech, 900);
  out.push('  picked up (' + f + ' frames): "' + ava.speech + '"  gone ' + s.gone() + ', count ' + ava.quarters);
}
out.push('pockets: [' + ava.items.join(',') + '] ' + ava.quarters + ' quarters; "' + ITEMS.quarter.desc + '"');
out.push('again: "' + (ava.speech = null, pickUpItem(ava, 'quarter_bsmt'), ava.speech) + '" count ' + ava.quarters);

// give one to Adriana, standing right there
Object.assign(adr, { room: ava.room, x: ava.x + 30, y: ava.y });
giveQuarter(ava, adr);
out.push('gave one: Ava ' + ava.quarters + ', Adriana ' + adr.quarters + ' [' + adr.items.join(',') + '] "' + adr.speech + '"');
while (ava.quarters) handOver(ava, adr, 'quarter');
out.push('gave them all: Ava ' + ava.quarters + ' [' + ava.items.join(',') + '], Adriana ' + adr.quarters + ' "' + adr.speech + '"');
return out;
}
