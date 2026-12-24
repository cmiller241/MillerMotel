// The rocker in Room 9 calls each of them something different; Anthony can really play the drums
// and the keyboard, and everyone else is awful. Also the Use verb: on its own, and with an item.
function test() {
classicStart();
let T = 0;
// the rocker answers on a timer: run those timers on game time
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
const m9 = n => rooms.motel.spots.find(s => s.name === n);
const rocker = m9('Rocker');
const heard = (me, spot, verb, item) => {
  ROCKER.speech = null; me.speech = null;
  useSpot(me, spot, verb, 0, item);
  let mine = '';
  until(() => { if (me.speech && !mine) mine = me.speech; return ROCKER.speech; }, 900);
  return '"' + mine + '" / rocker: "' + ROCKER.speech + '"';
};
for (const c of [dad, mom, ant, ava, adr]) Object.assign(c, { room: 'motel', x: 500, y: 360, carriedBy: null, carrying: null });
activeIdx = 2; snapCamera();
out.push('verb grid: ' + VERBS.map(r => r.join(' | ')).join(' / '));
out.push('suggested for Anthony: drums=' + suggestVerb(m9('Drum kit')) + ', keys=' + suggestVerb(m9('Keyboard')));
for (const c of [dad, mom, ant, ava, adr]) {
  out.push(c.name + ' uses the drums: ' + heard(c, m9('Drum kit'), 'Use'));
  out.push(c.name + ' uses the keyboard: ' + heard(c, m9('Keyboard'), 'Use'));
  run(150);
}
out.push('Anthony again: ' + heard(ant, m9('Drum kit'), 'Use'));
run(200);
for (const c of [dad, mom, ava, adr]) { ROCKER.speech = null; useSpot(c, rocker, 'Talk to', 0); until(() => ROCKER.speech, 900); out.push(c.name + ' talks to him: "' + ROCKER.speech + '"'); run(100); }
out.push('anything still says little dude: ' + /little dude\b/i.test(out.join(' ')));
out.push('Use the amp (no item): ' + heard(dad, m9('Amp'), 'Use'));

// Use with an item, from the pockets
dad.items.push('tape'); activeIdx = 0;
useItem(dad, 'tape', 'Use');
out.push('Use tape: held=' + giveItemId + ' verb=' + heldVerb);
out.push('...with the rocker: ' + heard(dad, rocker, 'Use', 'tape'));
giveItemId = null;
out.push('Use a thing with nothing to do: ' + (dad.speech = null, useSpot(dad, m9('Lamp'), 'Use', 0), until(() => dad.speech, 900), dad.speech));
setTimeout = realTimeout;
return out;
}
