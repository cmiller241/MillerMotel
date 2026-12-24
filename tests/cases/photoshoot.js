// Desiree Dazzle's photo shoot (room12.js): only Mom can offer to take her pictures. She hands over
// her phone; the ring light has to be wheeled over to her first; then three poses, she posts them,
// and Mom gets a signed photo.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad] = characters, mom = characters[1];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
sciTrip.timer = 1e9;                       // (he stays in his lab)
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const capture = (f, cond, max) => { const lines = [], sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); }; f(); until(cond, max); say = sayWas; return lines; };
let hush = 0;                              // (quiet for a moment: there's a beat between a line and the answer)
const quiet = () => (characters.every(c => !c.speech && c.targetX === null) && !CELEB.speech ? ++hush : (hush = 0)) > 25;
const doing = (who, name, verb, item, cond = quiet, max = 900) => capture(() => { useSpot(who, spot('room12', name), verb, 0, item); run(3); }, cond, max);
const show = (label, lines) => { out.push(label + ':'); for (const l of lines) out.push('  ' + l); };

setState({ room12DoorOpen: true });
CELEB.metOnce = true;
Object.assign(dad, { room: 'room12', x: 300, y: 380 });
Object.assign(mom, { room: 'room12', x: 560, y: 380 });
chooseCharacter(0); snapCamera(); run(2);
// Dad asks: no
for (let k = 0; k < 2; k++) show('Dad talks', doing(dad, 'Desiree Dazzle', 'Talk to'));
show('Dad pushes the light', doing(dad, 'Ring light', 'Push'));
// Mom offers
chooseCharacter(1); run(2);
show('Mom talks', doing(mom, 'Desiree Dazzle', 'Talk to'));
out.push('  phone: ' + hasItem(mom, 'celebphone') + ' | celebPhone=' + state.celebPhone);
show("phone, What is", capture(() => { mom.speech = null; say(mom, ITEMS.celebphone.desc); }, quiet));
show('Dad tries the phone', (mom.items.splice(mom.items.indexOf('celebphone'), 1), dad.items.push('celebphone'), doing(dad, 'Desiree Dazzle', 'Use', 'celebphone')));
dad.items.splice(dad.items.indexOf('celebphone'), 1); mom.items.push('celebphone');
show('Mom snaps one, the light is wrong', doing(mom, 'Desiree Dazzle', 'Use', 'celebphone'));
out.push('  ring light suggests: ' + spot('room12', 'Ring light').suggest);
show('wheel the light over', doing(mom, 'Ring light', 'Pull'));
out.push('  ringMoved=' + state.ringMoved + ' | ' + spot('room12', 'Ring light').desc);
const poses = [];
const shoot = capture(() => { useSpot(mom, spot('room12', 'Desiree Dazzle'), 'Use', 0, 'celebphone'); run(3); }, () => { if (CELEB.pose && poses[poses.length - 1] !== CELEB.pose) poses.push(CELEB.pose); return !shooting && quiet(); }, 3000);
show('the shoot', shoot);
out.push('  poses: ' + poses.join(', ') + ' | Mom items: ' + mom.items.join(', ') + ' | celebShot=' + state.celebShot + ' | poses now: ' + CELEB.pose + ', ' + mom.pose);
show('photo, Read', capture(() => { mom.speech = null; say(mom, ITEMS.signedphoto.read); }, quiet));
show('Mom talks after', doing(mom, 'Desiree Dazzle', 'Talk to'));
show('Dad asks after', capture(() => { CELEB.talks = 1; useSpot(dad, spot('room12', 'Desiree Dazzle'), 'Talk to', 0); run(3); }, quiet, 900));
setTimeout = realTimeout;
return out;
}
