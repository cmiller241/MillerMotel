// The lobby guard: going past the stairs gets you chased and thrown out; after that, any
// visit to the lobby does. Upstairs (the hall, Room 9) is safe.
function test() {
setState({ thugSceneDone: true });   // (the man from the penthouse has been and gone: see thug.js)
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350 }); }
Object.assign(mom, { room: 'foyer', x: 400, y: 360 });
setState({ frontDoorOpen: true });
activeIdx = 1; snapCamera(); run(3);
const where = c => c.room + ' ' + Math.round(c.x) + ',' + Math.round(c.y);
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };

// standing by the desk is fine
run(60); out.push('by the desk: guard ' + GUARD.mode + ', clerk says ' + CLERK.speech);

// walking toward the stairs: the clerk shouts, the guard runs and catches her
walkTo(mom, 880, 360);
let f = until(() => CLERK.speech); out.push('past the stairs after ' + f + ' frames: mom at ' + where(mom) + ' | clerk: ' + CLERK.speech);
f = until(() => GUARD.mode === 'chase'); out.push('guard sets off after ' + f + ' more frames, roaming=' + GUARD.roaming);
f = until(() => GUARD.mode === 'caught'); out.push('grabbed after ' + f + ' frames: mom at ' + where(mom) + ' | guard: ' + GUARD.speech);
walkTo(mom, 300, 360); out.push('trying to walk away while held: walking=' + (mom.targetX !== null));
f = until(() => mom.room === 'street'); out.push('thrown out ' + f + ' frames later: mom at ' + where(mom) + ', guard at ' + where(GUARD) + ' | guard: ' + GUARD.speech);
out.push('banned=' + state.bannedFromLobby + ', camera follows mom: ' + (currentRoom() === rooms.street));
f = until(() => GUARD.mode === 'post'); out.push('guard back inside after ' + f + ' frames: ' + GUARD.room + ', roaming=' + GUARD.roaming);

// he shut and locked the front door behind him: it takes the keycard now
out.push('front door open=' + state.frontDoorOpen + ', locked=' + state.frontDoorLocked);
mom.speech = null; openFrontDoor(mom); out.push('mom tries the door: ' + mom.speech);
mom.items.push('keycard'); useReader(mom, 'front'); out.push('with the keycard: ' + mom.speech + ' open=' + state.frontDoorOpen);
mom.items.length = 0;      // (she hands it back: she's not a guest yet)
// back in through the front door: chased straight away
CLERK.speech = null;
goThroughFrontDoor(mom);
f = until(() => CLERK.speech); out.push('back inside after ' + f + ' frames | clerk: ' + CLERK.speech);
f = until(() => mom.room === 'street'); out.push('thrown out again after ' + f + ' frames: mom at ' + where(mom));
until(() => GUARD.mode === 'post');

// upstairs is safe: Ava in the hall and Room 9
Object.assign(ava, { room: 'upstairs', p3: { x: -200, z: 200 } }); activeIdx = 3; snapCamera();
walkTo3(ava, 200, 100); run(200);
Object.assign(adr, { room: 'motel', x: 400, y: 370 }); run(100);
out.push('upstairs: ava ' + ava.room + ', adriana ' + adr.room + ', guard ' + GUARD.mode + ' in ' + GUARD.room);

// coming down the stairs into the lobby while banned: caught at the bottom
const down = rooms.upstairs.spots.find(s => s.name === 'Stairs');
CLERK.speech = null; useSpot(ava, down, 'Go', 0);
let heard = null; f = until(() => { heard = heard || CLERK.speech; return ava.room === 'street'; });
out.push('ava down the stairs: thrown out after ' + f + ' frames, at ' + where(ava) + ' | clerk said: ' + heard);
until(() => GUARD.mode === 'post');

// a first-timer can escape up the stairs: the guard can only grab them on the bottom half
setState({ bannedFromLobby: false });
Object.assign(ant, { room: 'foyer', x: 600, y: 360 }); activeIdx = 2; snapCamera(); run(3);
const stairs = rooms.foyer.spots.find(s => s.name === 'Staircase');
useSpot(ant, stairs, 'Go', 0);
let grabbed = false; f = until(() => { grabbed = grabbed || GUARD.mode === 'caught'; return ant.room !== 'foyer'; });
out.push('anthony runs up the stairs: grabbed=' + grabbed + ', ends in ' + where(ant) + ' after ' + f + ' frames, guard now: ' + GUARD.mode);
f = until(() => GUARD.mode === 'post'); out.push('guard back at his spot after ' + f + ' frames, roaming=' + GUARD.roaming);
until(() => GUARD.mode === 'post');

// a whole stack walking in gets thrown out together
setState({ bannedFromLobby: true, frontDoorOpen: true });
for (const c of characters) { c.carrying = c.carriedBy = null; c.room = 'street'; c.x = 740; c.y = 352; c.targetX = null; }
relinkStack(dad, [mom, ava]); activeIdx = 3; snapCamera(); run(3);
goThroughFrontDoor(dad);
f = until(() => dad.room === 'street' && GUARD.mode === 'scold'); run(2);
out.push('stack thrown out after ' + f + ' frames: ' + [dad, mom, ava].map(c => c.name + '@' + c.room).join(' ') + ', view: ' + currentRoom().label);
until(() => GUARD.mode === 'post');

// past the staircase the desk can't see you: no one comes, even banned
for (const c of characters) { c.carrying = c.carriedBy = null; c.room = 'street'; c.x = 1400; c.y = 350; c.targetX = null; }
Object.assign(ant, { room: 'foyer', x: 1500, y: 350 }); activeIdx = 2; snapCamera(); CLERK.speech = null;
run(150); out.push('Anthony by the pool door, out of sight: guard ' + GUARD.mode + ', clerk says ' + CLERK.speech);
walkTo(ant, 860, 350);
f = until(() => CLERK.speech); out.push('walks into view: clerk after ' + f + ' frames: ' + CLERK.speech);
until(() => GUARD.mode === 'chase'); walkTo(ant, 1500, 350);
f = until(() => GUARD.mode === 'return' || GUARD.mode === 'caught'); out.push('runs back out of sight: guard ' + GUARD.mode + ' after ' + f + ' frames (he keeps after him), Anthony at ' + where(ant));
until(() => GUARD.mode === 'post' && !GUARD.roaming);
// ...but leaving the lobby does shake him: here, into the elevator
for (const c of characters) { c.carrying = c.carriedBy = null; c.room = 'street'; c.x = 1400; c.y = 350; c.targetX = null; }
Object.assign(ant, { room: 'foyer', x: 1500, y: 350 }); activeIdx = 2; snapCamera(); CLERK.speech = null;
walkTo(ant, 860, 350); until(() => GUARD.mode === 'chase'); walkTo(ant, ELEV.x + ELEV.w / 2, 306);
until(() => GUARD.x > LOBBY_HIDDEN_X); setState({ elevatorOpen: 'foyer' }); rideElevator(ant, 'upstairs'); run(2);
out.push('chased past the stairs, takes the elevator up: guard ' + GUARD.mode + ', Anthony ' + ant.room);
until(() => GUARD.mode === 'post' && !GUARD.roaming);

// a keycard: the clerk starts to shout, notices, and grovels. After that, they're welcome
Object.assign(ant, { room: 'street', x: 1400 });
dad.items.push('keycard'); Object.assign(dad, { room: 'street', x: DOOR.x + DOOR.w / 2, y: 340 }); activeIdx = 0; snapCamera();
setState({ frontDoorOpen: true }); CLERK.speech = null;
goThroughFrontDoor(dad);
f = until(() => CLERK.speech); out.push('Dad walks in with the keycard: after ' + f + ' frames, guard ' + GUARD.mode + ' | clerk: ' + CLERK.speech);
CLERK.speech = null;
f = until(() => CLERK.speech); out.push('...' + f + ' frames later: guard ' + GUARD.mode + ', Dad welcome=' + !!dad.welcome + ' | clerk: ' + CLERK.speech);
walkTo(dad, 860, 350); run(300);
out.push('Dad strolls past the desk: guard ' + GUARD.mode + ', Dad at ' + where(dad));
dad.speech = null; talkToClerk(dad); out.push('talking to the clerk: ' + dad.speech);
dad.items.length = 0; CLERK.speech = null; run(3);
f = until(() => CLERK.speech); out.push('without the keycard he is just a trespasser again: ' + CLERK.speech + ' (guard ' + GUARD.mode + ')');
return out;
}
