// Room 4, upstairs: Harold the preacher. The pool lady's keycard opens it. Inside: his Bible,
// two passports with other names, handcuffs in the suitcase, photos of two men, and his phone.
function test() {
classicStart();
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava] = characters;
for (const c of characters) { c.carriedBy = null; c.carrying = null; c.room = 'street'; c.x = 300; c.y = 350; }
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
const heard = (n, max = 400) => { n.speech = null; until(() => n.speech, max); return n.speech; };
const p = hallAt3('left', R4_HALL_AT, 0, 140);
Object.assign(ava, { room: 'upstairs', p3: { x: p[0], z: p[2] } }); activeIdx = 3; snapCamera();
const door = rooms.upstairs.spots.find(s => s.name === 'Door' && /4/.test(s.desc));
out.push('Room 4 door: ' + act(ava, door, 'What is'));
out.push('open it: ' + act(ava, door, 'Open'));
ava.items.push('keycard');
out.push('with the Room 9 keycard: ' + act(ava, door, 'Use', 'keycard'));
ava.items.push('poolcard');
out.push('with the pool keycard: ' + act(ava, door, 'Use', 'poolcard') + '  open=' + state.room4DoorOpen);
out.push('read it: ' + act(ava, door, 'Read'));
useSpot(ava, door, 'Go', 0); until(() => ava.room === 'room4', 600);
out.push('goes in: ' + ava.room + ' ' + Math.round(ava.x) + ',' + Math.round(ava.y) + ', Harold: ' + heard(HAROLD));
const sp = n => rooms.room4.spots.find(s => s.name === n);
out.push('spots: ' + rooms.room4.spots.map(s => s.name).join(', '));
for (const s of rooms.room4.spots) out.push('  ' + s.name + ': ' + act(ava, s, 'What is'));
for (let i = 0; i < HAROLD_TALK.length; i++) { HAROLD.speech = null; ava.speech = null; useSpot(ava, sp('Harold'), 'Talk to', 0); let m = ''; until(() => { if (ava.speech && !m) m = ava.speech; return HAROLD.speech; }, 900); out.push('  talk: "' + m + '" / "' + HAROLD.speech + '"'); run(150); }
HAROLD.speech = null; useSpot(ava, sp('Suitcase'), 'Open', 0); until(() => HAROLD.speech, 900);
out.push('open the suitcase: ' + HAROLD.speech + '  open=' + state.r4CaseOpen);
ava.items.push('casekey');
HAROLD.speech = null; useSpot(ava, sp('Suitcase'), 'Use', 0, 'casekey'); until(() => HAROLD.speech, 900);
out.push('...even with the key: ' + HAROLD.speech + '  open=' + state.r4CaseOpen);
ava.items.pop();
setState({ r4CaseOpen: true });           // (to look inside)
out.push('open: ' + act(ava, sp('Suitcase'), 'What is'));
for (const [n, v] of [['Bible', 'Read'], ['Passports', 'Read'], ['Cellphone', 'Read'], ['Photos', 'Pick up'], ['Suitcase', 'Use'], ['Bible', 'Pick up'], ['Vanity', 'Read']]) {
  HAROLD.speech = null; ava.speech = null; useSpot(ava, sp(n), v, 0); until(() => ava.speech || HAROLD.speech, 900);
  const mine = ava.speech; const his = HAROLD.speech || heard(HAROLD, 300);
  out.push(v + ' ' + n + ': ' + (mine || '') + ' / Harold: ' + his); run(200);
}
out.push('give the spray tan: ' + (HAROLD.speech = null, useSpot(ava, sp('Harold'), 'Give', 0, 'spraytan'), until(() => HAROLD.speech, 900), HAROLD.speech));
useSpot(ava, sp('Door'), 'Go', 0); until(() => ava.room === 'upstairs', 600);
out.push('back out: ' + ava.room + ' ' + Math.round(ava.p3.x) + ',' + Math.round(ava.p3.z));
setTimeout = realTimeout;
return out;
}
