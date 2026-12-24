// The man from the penthouse (cutscene.js): once someone has been upstairs, the next time you play
// someone in the lobby he comes down in the elevator and orders a laxative for the penthouse. He
// sneers at any kids he can see, rides back up, and the clerk phones the order through. Then the
// clerk looks round, and anyone in sight who isn't a guest gets thrown out. It only happens once.
// Also: the elevator's new buttons (3 is closed, the penthouse needs a key).
function test() {
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350 }); }
Object.assign(mom, { room: 'foyer', x: 300, y: 360 });
Object.assign(ava, { room: 'foyer', x: 1000, y: 365 });
Object.assign(adr, { room: 'upstairs', p3: { x: -200, z: 200 } });
activeIdx = 1; snapCamera(); run(3);
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };

// nobody has been upstairs yet (Adriana was just put there): nothing happens
run(60); out.push('before anyone goes upstairs: cutscene=' + !!cutscene + ', man in ' + THUG.room);

// the elevator's buttons
{ const was = { room: mom.room, x: mom.x, y: mom.y }, lift = { elevatorAt: state.elevatorAt, elevatorOpen: state.elevatorOpen, elevatorCalledTo: state.elevatorCalledTo };
  mom.speech = null; rideElevator(mom, 'floor3'); out.push('3: ' + mom.speech + ' (now in ' + mom.room + ')');
  Object.assign(mom, was); setElevator(lift); snapCamera(); }   // (and back, as she was, for the rest)
mom.speech = null; rideElevator(mom, 'penthouse'); out.push('P: ' + mom.speech + ' (still in ' + mom.room + ')');
out.push('buttons: ' + elevatorButtons().map(b => ELEV_LABEL[b.f]).join(' '));

// Ava goes up in the elevator (from beside it, out of the desk's sight)
activeIdx = 3; rideElevator(ava, 'upstairs'); run(5);
out.push('Ava upstairs: reachedUpstairs=' + state.reachedUpstairs + ', cutscene=' + !!cutscene + ' (playing Ava, upstairs)');
Object.assign(ava, { room: 'foyer', x: 1000, y: 365, climb: null, targetX: null, targetY: null });   // (back down, out of the way)
chooseCharacter(1); run(1);   // playing Mom, in the lobby: it starts straight away
out.push('switch to Mom in the lobby: cutscene ' + (cutscene && cutscene.step) + ', man in ' + THUG.room + ' at ' + Math.round(THUG.x) + ', elevator open=' + state.elevatorOpen);

// clicks do nothing while it plays
const mx = mom.x; listeners.click({ clientX: 600, clientY: 360 }); run(20);
out.push('click to walk during the scene: mom walking=' + (mom.targetX !== null) + ', moved=' + (Math.round(mom.x) !== Math.round(mx)));

// what everyone says, in order
const f = until(() => !cutscene && state.thugSceneDone, 4000);
out.push('scene over after ' + f + ' more frames');
for (const s of thugLog) out.push('  ' + s);
out.push('after: man in ' + THUG.room + ', elevator at ' + state.elevatorAt + ', open=' + state.elevatorOpen + ', clerk on phone=' + !!CLERK.onPhone);

// the clerk looks round: Mom's no guest, so the guard throws her out
const g = until(() => mom.room === 'street');
out.push('Mom thrown out ' + g + ' frames later | clerk said: ' + CLERK_LOOK);
out.push('banned=' + state.bannedFromLobby);

// it only happens once
until(() => GUARD.mode === 'post');
Object.assign(dad, { room: 'foyer', x: 300, y: 360, items: ['keycard'], welcome: true });
chooseCharacter(0); run(30);
out.push('Dad (a guest) in the lobby later: cutscene=' + !!cutscene + ', guard ' + GUARD.mode);
return out;
}

// a log of who said what during the scene (filled in as frames run)
const thugLog = [];
let CLERK_LOOK = null;
{
  const sayWas = say;
  say = function (c, text) {
    if (cutscene && [THUG, CLERK].includes(c)) thugLog.push(c.name + ': ' + text);
    if (!cutscene && c === CLERK && state.thugSceneDone && !CLERK_LOOK) CLERK_LOOK = text;
    return sayWas(c, text);
  };
}
