// The scientist in Room 2 (lab.js), the metal attractor, the green key and the security tape
// (security.js): the moldy birthday cake from the basement shelf feeds the starving scientist, who gives
// you the Magnus-Matic 3000. Used in a room with quarters, it pulls them all in (if there's pocket room);
// in the lobby, it pulls the green key off the guard's belt. The green key opens the green door at the
// side of the motel: the security room. Its REWIND button plays the tape: what happened to Norman.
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
const heard = (n, f) => { n.speech = null; f(); until(() => n.speech, 400); return n.speech; };

// the cake, in the basement
Object.assign(mom, { room: 'basement', x: 1450, y: 350 }); chooseCharacter(1); run(3);
out.push('the cake: ' + act(mom, 'basement', 'Moldy birthday cake', 'What is'));
out.push('take it: ' + act(mom, 'basement', 'Moldy birthday cake', 'Pick up') + ' | pockets: ' + mom.items.join(', '));
out.push('eat it: ' + (mom.speech = null, useItem(mom, 'cake', 'Use'), mom.speech));

// upstairs: Room 2's door, and the scientist
const door = rooms.upstairs.spots.find(s => s.door && s.door.lab);
Object.assign(mom, { room: 'upstairs', p3: { x: 300, z: 260 } }); snapCamera(); run(3);
out.push('the door: ' + door.desc);
mom.speech = null; useSpot(mom, door, 'Open', 0); until(() => mom.speech || state.labDoorOpen, 600);
out.push('open it: open=' + state.labDoorOpen + ' | ' + mom.speech);
useSpot(mom, door, 'Go', 0); until(() => mom.room === 'lab', 900);
out.push('in: ' + mom.room + ' | ' + (until(() => SCIENTIST.speech, 200), SCIENTIST.speech));
out.push('him: ' + act(mom, 'lab', 'Scientist', 'What is'));
for (let k = 0; k < 3; k++) out.push('talk: ' + heard(SCIENTIST, () => useSpot(mom, spot('lab', 'Scientist'), 'Talk to', 0)));
out.push('the gadget: ' + heard(SCIENTIST, () => useSpot(mom, spot('lab', 'Magnus-Matic 3000'), 'Pick up', 0)));
out.push('read the cake: ' + (mom.speech = null, useItem(mom, 'cake', 'Read'), mom.speech));
const lines = [];
const sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
useSpot(mom, spot('lab', 'Scientist'), 'Give', 0, 'cake'); until(() => hasItem(mom, 'attractor'), 900); run(5);
say = sayWas;
out.push('give him the cake: ' + lines.join(' | '));
out.push('  pockets: ' + mom.items.join(', ') + ' | fed=' + state.sciFed + ' | gadget on the bench: ' + !!spot('lab', 'Magnus-Matic 3000'));
out.push('him now: ' + spot('lab', 'Scientist').desc);
out.push('use it in the lab: ' + heard(SCIENTIST, () => useItem(mom, 'attractor', 'Use')));

// quarters: Room 6 has one (on the dresser)
Object.assign(mom, { room: 'room6', x: 300, y: 360 }); snapCamera(); run(3);
mom.speech = null; useItem(mom, 'attractor', 'Use'); run(3);
out.push('in Room 6: ' + mom.speech + ' | pulling: ' + PULLS.length);
until(() => !PULLS.length, 200); run(2);
out.push('  then: quarters=' + mom.quarters + ' | taken=' + !!state.taken.quarter_r6 + ' | pockets: ' + mom.items.join(', '));
out.push('again: ' + (mom.speech = null, useItem(mom, 'attractor', 'Use'), mom.speech));
// pockets full, and no quarter slot: Dad, in the kitchen (one quarter on the counter)
Object.assign(dad, { room: 'kitchen', x: 600, y: 360, items: ['attractor', 'duck', 'uniform', 'kogas', 'volleyball', 'laxative', 'ratpoison', 'phcard', 'cagekey', 'poolcard', 'vipcard', 'keycard'].slice(0, POCKETS) });
chooseCharacter(0); run(3);
out.push('pockets full, in the kitchen: ' + (dad.speech = null, useItem(dad, 'attractor', 'Use'), dad.speech) + ' | quarter there: ' + !state.taken.quarter_kitchen);
dad.items = ['attractor'];

// the guard, in the lobby: the green key comes off his belt
Object.assign(mom, { room: 'foyer', x: 700, y: 360 }); chooseCharacter(1); run(3);
out.push('the guard: ' + spot('foyer', 'Security guard').desc);
const lobby = [];
say = function (c, text) { lobby.push(c.name + ': ' + text); return sayWas(c, text); };
useItem(mom, 'attractor', 'Use'); until(() => hasItem(mom, 'greenkey'), 200); run(260);
say = sayWas;
out.push('in the lobby: ' + lobby.join(' | '));
out.push('  pockets: ' + mom.items.join(', ') + ' (' + mom.quarters + ' quarters) | greenKeyTaken=' + state.greenKeyTaken);
out.push('  the guard now: ' + spot('foyer', 'Security guard').desc);
out.push('the key: ' + (mom.speech = null, useItem(mom, 'greenkey', 'What is'), mom.speech));
out.push('again, in the lobby: ' + (mom.speech = null, useItem(mom, 'attractor', 'Use'), mom.speech));

// the green door, at the side of the motel
Object.assign(mom, { room: 'side', x: SIDE_CORNER + 560, y: 350 }); snapCamera(); run(3);
out.push('side yard spots: ' + rooms.side.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
out.push('the door: ' + act(mom, 'side', 'Green door', 'What is'));
out.push('go in, locked: ' + act(mom, 'side', 'Green door', 'Go'));
out.push('unlock with the duck: ' + (mom.items.push('duck'), act(mom, 'side', 'Green door', 'Unlock', 'duck')));
out.push('unlock with the key: ' + act(mom, 'side', 'Green door', 'Unlock', 'greenkey') + ' | open=' + state.greenDoorOpen);
mom.speech = null; useSpot(mom, spot('side', 'Green door'), 'Go', 0); until(() => mom.room === 'security', 900); until(() => mom.speech, 200);
out.push('in: ' + mom.room + ' | ' + mom.speech);
out.push('security spots: ' + rooms.security.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
out.push('the screens: ' + act(mom, 'security', 'Monitors', 'What is'));
out.push('the button: ' + act(mom, 'security', 'Rewind button', 'What is'));

// REWIND: the whole tape
mom.speech = null; useSpot(mom, spot('security', 'Rewind button'), 'Push', 0); until(() => cutscene, 900);
out.push('rewind: cutscene=' + (cutscene && cutscene.kind) + ' | tape is ' + Math.round(TAPE_LEN) + 's long');
const seen = [];
let lastLine = null, lastCam = null;
until(() => {
  if (!cutscene) return true;
  const at = tapeAt(cutscene.t);
  const cam = at.rewind ? '<< REWIND' : at.end ? 'END OF TAPE' : at.clip.cam;
  if (cam !== lastCam) { seen.push('[' + cam + ']'); lastCam = cam; }
  if (cutscene.line && cutscene.line !== lastLine && cutscene.line !== 'end') { lastLine = cutscene.line; seen.push('  ' + lastLine[1].name + ': ' + lastLine[2]); }
  return false;
}, 3000);
for (const l of seen) out.push(l);
until(() => mom.speech, 100);
out.push('after: tapeSeen=' + state.tapeSeen + ' | ' + mom.speech);
run(200); out.push('  then: ' + mom.speech);
// once more, skipped with Escape
useSpot(mom, spot('security', 'Rewind button'), 'Push', 0); until(() => cutscene, 900); run(10);
skipTape();
out.push('skipped: cutscene=' + cutscene + ' | ' + mom.speech);
// and back out
useSpot(mom, spot('security', 'Door'), 'Go', 0); until(() => mom.room === 'side', 900);
out.push('out: ' + mom.room + ' x=' + Math.round(mom.x - SIDE_CORNER));
setTimeout = realTimeout;
return out;
}
