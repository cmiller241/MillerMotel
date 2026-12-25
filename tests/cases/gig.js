// The gig (room9.js, gig.js). Anthony plays the rocker's keyboard in Room 9; the rocker asks him to meet
// him at the Top Shelf's stage. Once you've left Room 9, the rocker's gone up there. Bring Anthony to the
// front of the stage and they rock out for twenty seconds while the fans jump and cheer. Afterwards,
// Talk to the rocker as Anthony for an encore.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const heard = (n, max = 600) => { n.speech = null; until(() => n.speech, max); return n.speech; };

// the Top Shelf before: the fans are waiting, nobody on the stage
Object.assign(mom, { room: 'floor3', x: 900, y: 380 }); chooseCharacter(1); run(3);
out.push('floor3 spots: ' + rooms.floor3.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
out.push('stage: ' + spot('floor3', 'Stage').desc);
out.push('Tina: ' + (useSpot(mom, spot('floor3', 'Tina'), 'Talk to', 0), heard(TINA)));
out.push('Tynnifer: ' + (useSpot(mom, spot('floor3', 'Tynnifer'), 'Talk to', 0), heard(TYNNIFER)));

// Room 9: Anthony on the keyboard, and the invitation
Object.assign(ant, { room: 'motel', x: 640, y: 352 }); chooseCharacter(2); run(3);
ant.speech = null; useSpot(ant, spot('motel', 'Keyboard'), 'Use', 0);
const lines = [];
const sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
until(() => state.bandInvite, 900); run(200);
say = sayWas;
out.push('keyboard: ' + lines.join(' | ') + ' | invite=' + state.bandInvite + ' | rocker in ' + ROCKER.room);

// out of Room 9: he's gone up
Object.assign(dad, { room: 'foyer', x: 900, y: 352 }); chooseCharacter(0); run(5);
out.push('after leaving: rocker in ' + ROCKER.room + ' | Room 9 rocker spot: ' + !!spot('motel', 'Rocker') + ' | floor3 rocker spot: ' + !!spot('floor3', 'Rocker'));
chooseCharacter(1); run(3);
out.push('Tina now: ' + (useSpot(mom, spot('floor3', 'Tina'), 'Talk to', 0), heard(TINA)));
out.push('Mom talks to the rocker: ' + (useSpot(mom, spot('floor3', 'Rocker'), 'Talk to', 0), heard(ROCKER, 900)));

// Anthony comes up, away from the stage: nothing yet. Then over to it.
Object.assign(ant, { room: 'floor3', x: 1500, y: 360 }); chooseCharacter(2); run(10);
out.push('Anthony by the arcade: cutscene=' + (cutscene && cutscene.kind));
const gig = [];
say = function (c, text) { if (cutscene && cutscene.kind === 'gig') gig.push(c.name + ': ' + text); return sayWas(c, text); };
walkTo(ant, hallPt(1000, 0, 120)[0], barFloorY(120));
until(() => cutscene && cutscene.kind === 'gig', 600);
out.push('walking over: cutscene=' + (cutscene && cutscene.kind));
let onStage = false, danced = 0, rocked = false, keys = false;
const f = until(() => { if (ant.onStage) onStage = true; if (ROCKER.rocking) rocked = true; if (ant.pose === 'keys') keys = true;
  danced = Math.max(danced, [...FANS, mom].filter(c => isDancing(c)).length); return !cutscene; }, 4000);
say = sayWas;
out.push('the gig: ' + f + ' frames | Anthony on stage=' + onStage + ', playing=' + keys + ' | rocker rocking=' + rocked + ' | dancing at once: ' + danced + ' | gigDone=' + state.gigDone);
for (const l of gig) out.push('  ' + l);
out.push('after: Anthony on stage=' + !!ant.onStage + ' lift=' + (ant.stageLift || 0) + ' pose=' + ant.pose + ' | rocker rocking=' + !!ROCKER.rocking + ' | Mom dancing=' + isDancing(mom));
out.push('Tynnifer after: ' + (chooseCharacter(1), run(2), useSpot(mom, spot('floor3', 'Tynnifer'), 'Talk to', 0), heard(TYNNIFER)));

// an encore
chooseCharacter(2); run(3);
useSpot(ant, spot('floor3', 'Rocker'), 'Talk to', 0);
until(() => cutscene && cutscene.kind === 'gig', 600);
out.push('encore: cutscene=' + (cutscene && cutscene.kind) + ' | frames: ' + until(() => !cutscene, 4000));
setTimeout = realTimeout;
return out;
}
