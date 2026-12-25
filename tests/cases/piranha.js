// The scientist's piranhas (piranha.js), his trips to the roof (roof.js), and Room 12 (room12.js): he won't
// let you near the fish bowl while he's there; every so often he goes up to look at the stars, and then
// you can take it. Tip it into the pool and the kid gets out and runs up to his mother, the movie star.
// Push the old woman in (asleep), with and without the piranhas: the lifeguard won't help, he can't swim.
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
const spot = (room, name) => rooms[room].spots.find(s => s.name === name && !(s.gone && s.gone()));
const act = (me, room, name, verb, item) => { me.speech = null; useSpot(me, spot(room, name), verb, 0, item); until(() => me.speech && !me.targetX, 900); return me.speech; };
const heard = (n, f) => { n.speech = null; f(); until(() => n.speech, 700); return n.speech; };
const capture = (f, cond, max) => { const lines = [], sayWas = say; say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); }; f(); until(cond, max); say = sayWas; return lines; };

// in the lab, with the scientist there
setState({ labDoorOpen: true });
Object.assign(mom, { room: 'upstairs', p3: { x: -260, z: 700 } }); chooseCharacter(1); snapCamera(); run(2);
// Room 12 is locked until the kid runs home from the pool
const locked = capture(() => { mom.speech = null; useSpot(mom, rooms.upstairs.spots.find(s => s.door && s.door.room12), 'Open', 0); }, () => !mom.targetX && mom.speech && CELEB.speech, 600);
out.push('Room 12, before: ' + locked.join(' / ') + ' | open ' + state.room12DoorOpen);
CELEB.speech = mom.speech = null;
Object.assign(mom, { room: 'upstairs', p3: { x: 300, z: 260 } }); run(2);
hallToLab(mom); run(60);
out.push('the bowl: ' + act(mom, 'lab', 'Piranhas', 'What is'));
out.push('take it: ' + heard(SCIENTIST, () => useSpot(mom, spot('lab', 'Piranhas'), 'Pick up', 0)) + ' | have it: ' + hasItem(mom, 'piranhas'));
let sciLast = null;
for (let k = 0; k < 5; k++) { mom.speech = null; SCIENTIST.speech = null; converse(mom, SCIENTIST, SCI_TALK); until(() => SCIENTIST.speech, 400); sciLast = SCIENTIST.speech; until(() => !SCIENTIST.speech, 600); }
out.push('talk about them: ' + sciLast);
// off he goes, to the roof
sciTrip.timer = 0.1; SCIENTIST.speech = null;
const leave = capture(() => {}, () => SCIENTIST.room !== 'lab', 900);
out.push('he leaves: ' + leave.join(' / ') + ' | now in ' + SCIENTIST.room);
out.push('take it now: ' + act(mom, 'lab', 'Piranhas', 'Pick up'));
until(() => hasItem(mom, 'piranhas'), 200);
out.push('  have it: ' + hasItem(mom, 'piranhas') + ' | lab spots: ' + rooms.lab.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).slice(0, 3).join(', '));
// up on the roof, by the elevator
labToHall(mom); run(2);
Object.assign(dad, { room: 'roof', x: ELEV.x + ELEV.w / 2, y: 330 }); chooseCharacter(0); snapCamera(); run(2);
out.push('roof spots: ' + rooms.roof.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
const arrive = capture(() => {}, () => sciTrip.step === 'gazing' && !SCIENTIST.speech, 1200);
out.push('he arrives: ' + arrive.join(' / ') + ' | elevator at ' + state.elevatorAt + ' | at the scope: ' + !SCIENTIST.roaming);
out.push('talk: ' + heard(SCIENTIST, () => useSpot(dad, spot('roof', 'Scientist'), 'Talk to', 0)));
out.push('telescope: ' + act(dad, 'roof', 'Telescope', 'Use')); until(() => /Saturn/.test(dad.speech || ''), 200);
out.push('  ' + dad.speech);
// the elevator panel has a Roof button now
out.push('buttons: ' + elevatorButtons().map(b => ELEV_LABEL[b.f]).join(' ') + ' | last ends at ' + Math.max(...elevatorButtons().map(b => b.y + b.h)) + ' of ' + (EP.y + EP.h));
// after a while he goes back down, and notices
sciTrip.timer = 0.1;
const back = capture(() => {}, () => sciTrip.step === 'home', 2000);
out.push('he goes home: ' + back.join(' / ') + ' | in ' + SCIENTIST.room + ' | timer ' + Math.round(sciTrip.timer));

// the backyard: the old woman, asleep (after her spray tan)
Object.assign(NAPPER.colors, { skin: NAPPER_TANNED_SKIN }); setState({ napperTanned: true, napperAsleep: true }); NAPPER.lift = -45;
Object.assign(dad, { room: 'back', x: 900, y: 340 }); Object.assign(mom, { room: 'back', x: 700, y: 340, items: ['piranhas'] }); chooseCharacter(0); snapCamera(); run(2);
out.push('push her, awake? ' + (setState({ napperAsleep: false }), act(dad, 'back', 'Old woman', 'Push')));
setState({ napperAsleep: true }); run(2);
const swim1 = capture(() => useSpot(dad, spot('back', 'Old woman'), 'Push', 0), () => napDozeAt && !napSwim && !NAPPER.speech, 2400);
out.push('push her in:'); for (const l of swim1) out.push('  ' + l);
out.push('  back on her chair: asleep=' + state.napperAsleep + ' | lift ' + NAPPER.lift + ' | push again: ' + (dad.speech = null, useSpot(dad, spot('back', 'Old woman'), 'Push', 0), dad.speech));
const doze = capture(() => {}, () => state.napperAsleep, 1500);
out.push('  later: ' + doze.join(' / '));
// the piranhas, in the pool
out.push('pool: ' + act(mom, 'back', 'Pool', 'What is'));
const fish = capture(() => useSpot(mom, spot('back', 'Pool'), 'Use', 0, 'piranhas'), () => state.kidHome, 2400);
out.push('in go the piranhas:'); for (const l of fish) out.push('  ' + l);
out.push('  kid in ' + SWIMMER.room + ' | kidHome=' + state.kidHome + ' | pool: ' + act(mom, 'back', 'Pool', 'What is'));
out.push('  spots: ' + rooms.back.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).filter(n => /Kid|Old|Life/.test(n)).join(', '));
out.push('  lifeguard: ' + heard(LIFEGUARD, () => useSpot(dad, spot('back', 'Lifeguard'), 'Talk to', 0)));
out.push('  go swimming: ' + act(dad, 'back', 'Pool', 'Go'));
const swim2 = capture(() => useSpot(dad, spot('back', 'Old woman'), 'Push', 0), () => napDozeAt && !napSwim && !NAPPER.speech, 2400);
out.push('push her in, with the piranhas:'); for (const l of swim2) out.push('  ' + l);

// Room 12
Object.assign(mom, { room: 'upstairs', p3: { x: -260, z: 700 } }); chooseCharacter(1); snapCamera(); run(2);
out.push('the door (the kid left it open, running home): ' + act(mom, 'upstairs', 'Door', 'What is'));
const opened = capture(() => { mom.speech = null; useSpot(mom, rooms.upstairs.spots.find(s => s.door && s.door.room12), 'Open', 0); }, () => !mom.targetX && mom.speech, 600);
out.push('open it: ' + opened.join(' / '));
let homeLines = 0;
const home = capture(() => hallToRoom12(mom), () => (SWIMMER.speech || CELEB.speech ? ++homeLines : homeLines) > 0 && !SWIMMER.speech && !CELEB.speech && state.kidHomeSeen, 1500);
out.push('in Room 12:'); for (const l of home) out.push('  ' + l);
out.push('spots: ' + rooms.room12.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
out.push('Desiree: ' + heard(CELEB, () => useSpot(mom, spot('room12', 'Desiree Dazzle'), 'Talk to', 0)));
out.push('the kid: ' + heard(SWIMMER, () => useSpot(mom, spot('room12', 'Kid'), 'Talk to', 0)));
out.push('back out: ' + (room12ToHall(mom), mom.room));
setTimeout = realTimeout;
return out;
}
