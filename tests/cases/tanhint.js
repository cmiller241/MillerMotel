// The old woman at the pool (pool.js), awake, says she's working on her tan: whoever's talking to her
// says Mom could spray-tan her; Mom says where her kit is (in the car, in her pocket, or someone took it).
// Each reply waits for her to finish (converse's third part: rooms.js).
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
const [dad, mom, ant, ava] = characters;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const talk = me => {
  NAPPER.talks = 1;                                   // the "Moonbathing?" line
  lines.length = 0;
  converse(me, NAPPER, NAPPER_AWAKE_TALK);
  for (let f = 0; f < 900 && lines.length < 3; f++) run(1);
  return lines.join('\n    ');
};
out.push('Ava:\n    ' + talk(ava));
out.push('Dad:\n    ' + talk(dad));
out.push('Mom, the kit still in the car:\n    ' + talk(mom));
state.taken.spraytan = true; mom.items.push('spraytan');
out.push('Mom, with the kit:\n    ' + talk(mom));
mom.items = []; ava.items.push('spraytan');
out.push('Mom, Ava has the kit:\n    ' + talk(mom));
// she's finished before they answer
NAPPER.talks = 1; lines.length = 0;
converse(ava, NAPPER, NAPPER_AWAKE_TALK);
let overlap = false;
for (let f = 0; f < 900 && lines.length < 3; f++) { const had = lines.length; run(1); if (had === 2 && lines.length === 3) overlap = NAPPER.speech === NAPPER_AWAKE_TALK[1][1]; }
out.push('Ava answers only once the old woman has finished: ' + !overlap);
NAPPER.talks = 0; lines.length = 0;
converse(ava, NAPPER, NAPPER_AWAKE_TALK); run(400);
out.push('the other lines have no answer: ' + lines.join(' / '));
return out;
}
