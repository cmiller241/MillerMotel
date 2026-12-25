// The lobby's security. Past the desk is for guests only: walk past the left edge of the
// staircase (or start up it) and the clerk calls the guard, who runs at you. If he
// catches you, you're thrown out onto the street, and from then on (state.bannedFromLobby)
// just setting foot in the lobby brings him running. They can only see the lobby up to the
// staircase's right edge: past it (by the pool door and the piano), or anywhere else in the
// motel, they can't see you. (That only stops them noticing you: once he's after you, he follows
// you anywhere in the lobby, and only gives up when you leave it.) When he goes back inside he
// shuts the front door and locks it: from then on it takes the keycard to open it from outside.
// Guests are fine: the first time someone with a keycard is spotted, the clerk starts to
// shout, notices the card, and falls over himself apologising. From then on that person is
// welcome in the lobby (c.welcome), as long as they have a keycard on them.

const LOBBY_LIMIT_X = STAIR.cx - STAIR.hw;     // the staircase's left edge: past it is guests only
const LOBBY_HIDDEN_X = STAIR.cx + STAIR.hw;    // its right edge: past it, the desk can't see you
const CLERK_DOUBLE_TAKE = 2.2;                 // seconds from his shout to noticing the keycard
const GUARD_RUN = 250, GUARD_WALK = 120;       // his speeds, in px a second at normal size
const GUARD_REACH = 34;                        // how close he has to get to grab someone
const GUARD_ALERT = 2;                         // seconds from the clerk's shout to the guard moving
const GUARD_HOLD = 2;                          // seconds he holds on to someone he's caught before throwing them out
const GUARD_SCOLD = 2.6;                       // seconds he stands over you outside before going back in

// Dad in the repairman uniform from the basement dryer is 'the help': the clerk tosses him
// Room 3's keycard (once), and nobody stops him going anywhere.
// mode: 'post' (at his spot by the desk), 'help' (the clerk's just spotted the repairman), 'alert' (the clerk has shouted), 'huff' (the clerk shouted at a guest
// with a keycard, and is about to notice), 'chase', 'caught' (holding on to someone),
// 'return' (walking back to his spot: he isn't watching yet), 'scold' (outside, telling you off), 'leaving' (back inside).
// While he's off his spot he's "roaming": drawn with the people instead of as part of the room.
GUARD.mode = 'post';
GUARD.roaming = false;
GUARD.offDuty = false;      // the tests set this to look round the lobby undisturbed

function setGuardRoaming(on) {
  GUARD.roaming = on;
  sceneChanged();           // the foyer's saved picture has him in it (or not)
}

// can the desk see them? (on the stairs, yes; past the staircase, no)
function inView(c) { return c.room === 'foyer' && (c.x < LOBBY_HIDDEN_X || !!c.climb); }
// someone in a stack (base and anyone on their shoulders) carrying a keycard
function cardHolder(base) { for (let r = base; r; r = r.carrying) if (hasKeycard(r)) return r; return null; }
function welcomeHere(base) { for (let r = base; r; r = r.carrying) if (r.welcome && hasKeycard(r)) return true; return false; }
// someone in the lobby who shouldn't be (the person at the bottom of a stack does the walking).
// anywhere: anyone in sight who isn't a guest, even by the desk (the clerk looking round after
// the man from the penthouse has gone: see cutscene.js). The person you're playing is looked at first.
function trespasser(anywhere = false) {
  const mine = stackBase(activeChar());
  for (const c of [mine, ...characters.filter(c => c !== mine)]) {
    if (c.room !== 'foyer' || c.carriedBy || !inView(c) || welcomeHere(c) || c.outfit === 'uniform') continue;   // (the help can go where they like)
    if (anywhere || state.bannedFromLobby || c.x > LOBBY_LIMIT_X || (c.climb && c.climb.dir > 0)) return c;
  }
  return null;
}

// one frame's step toward (tx, ty); true once he's there
function guardStep(tx, ty, speed, dt) { return npcStep(GUARD, tx, ty, speed, dt); }
function npcStep(g, tx, ty, speed, dt) {
  const s = charScale(g), step = speed * WALK_SPEED * s * dt;
  const dx = tx - g.x, dy = ty - g.y, dist = Math.hypot(dx, dy * 1.6);    // moving in depth is slower on screen
  if (dist <= step) {
    g.x = tx; g.y = ty;
    g.targetX = g.targetY = null; g.walkPhase = 0; g.depthDir = null;
    return true;
  }
  g.x += dx / dist * step;
  g.y += dy / dist * step;
  if (g === GUARD && g.room === 'foyer' && g.x < hallPt(DESK.x1, 0, DESK.d)[0] + 10) g.y = Math.max(g.y, DESK_FRONT_Y);   // round the desk, not through it
  g.targetX = tx; g.targetY = ty;                                          // (so he's drawn walking)
  if (Math.abs(dx) > 1) g.facing = dx > 0 ? 1 : -1;
  g.depthDir = Math.abs(dy) * 1.6 > Math.abs(dx) * 1.3 ? (dy < 0 ? 'away' : 'toward') : null;
  g.walkPhase += step / (g.dims.thigh * 0.55 * s);
  return false;
}

function updateGuard(dt) {
  const g = GUARD;
  updateClerk(dt);
  if (isKO(g)) return;                                  // out cold (knockout.js)
  if (g.mode.startsWith('h_')) { updateGuardHeater(dt); return; }   // down to the basement, to fix the water heater (heater.js)
  switch (g.mode) {
    case 'post': {
      if (cutscene) return;                              // (everyone's busy with the man from the penthouse: cutscene.js)
      const lookNow = g.lookNow; g.lookNow = false;      // ...who's just gone: the clerk looks round the whole lobby, once
      if (g.offDuty || CLERK.mode !== 'desk' || isKO(CLERK)) return;     // (no one's watching while the clerk is off on an errand)
      const gus = characters.find(c => c.room === 'foyer' && c.outfit === 'uniform' && inView(c));
      if (gus && !state.room3KeyGiven) {    // the repairman! At last
        g.target = gus; g.mode = 'help'; g.timer = 4.2;
        say(CLERK, "FINALLY, the repairman! Do you know how long I've been waiting? Room 3. The guest painted his window shut, and now he says his room smells like something died in it. Here, catch!");
        return;
      }
      const c = trespasser(lookNow);
      if (!c) return;
      const holder = cardHolder(c);
      if (holder) {                // a keycard: he's about to make a fool of himself
        g.target = holder;
        g.mode = 'huff';
        g.timer = CLERK_DOUBLE_TAKE;
        say(CLERK, state.bannedFromLobby ? "YOU again! I distinctly told you-- wait. Is that..."
                                         : "Excuse me! This lobby is for paying guests, not riff-raff like-- hold on...");
        return;
      }
      g.target = c;
      g.mode = 'alert';
      g.timer = GUARD_ALERT;
      say(CLERK, state.bannedFromLobby ? "Security! They're back!"
               : lookNow ? "And YOU! How long have you been lurking there? Eavesdropping on my guests! You're not even a guest! Security!"
                         : "Excuse me! You need a reservation to go past the desk. Security!");
      return;
    }
    case 'help':
      if ((g.timer -= dt) > 0) return;
      g.mode = 'post';
      if (g.target.items.length < POCKETS) g.target.items.push('room3card');
      setState({ room3KeyGiven: true });
      say(g.target, "Got it! ...I mean, yes. Gus. Repairman. Room 3. On it.");
      return;
    case 'huff':
      if ((g.timer -= dt) > 0) return;
      g.target.welcome = true;
      g.mode = 'post';
      say(CLERK, "A KEYCARD! A thousand pardons, most honored guest! Welcome, welcome! Anything at all, you just ring that little bell!");
      return;
    case 'alert':
      if ((g.timer -= dt) > 0) return;
      placeNPC(g);              // start from his spot
      setGuardRoaming(true);
      g.mode = 'chase';
      return;
    case 'chase': {
      let c = g.target;
      if (c.carriedBy) c = g.target = stackBase(c);              // someone picked them up: go for the bottom one
      if (c.room !== g.room) { g.mode = g.room === 'basement' ? 'h_back' : 'return'; g.step = 0; return; }   // they got away: upstairs, out a door, into the elevator (in the basement: he goes back up, heater.js)
      // (once he's after someone, ducking out of the desk's sight past the stairs doesn't shake him)
      const cl = c.climb;
      const tx = cl ? STAIR.cx : c.x, ty = cl ? STAIR_FOOT_Y : c.y;   // on the stairs: he waits at the bottom
      guardStep(tx, ty, GUARD_RUN, dt);
      const reachable = !cl || (cl.dir > 0 ? cl.u < 0.5 : cl.u > 0.5);   // too far up the stairs to grab
      if (reachable && Math.hypot(g.x - tx, (g.y - ty) * 1.6) < GUARD_REACH) grab(c);
      return;
    }
    case 'caught':
      if ((g.timer -= dt) <= 0) throwOut(g.target);
      return;
    case 'return': {
      const [px, py] = hallPt(g.at.x, 0, g.at.d);
      if (guardStep(px, py, GUARD_WALK, dt)) { g.mode = 'post'; g.facing = -1; setGuardRoaming(false); }
      return;
    }
    case 'scold':
      if ((g.timer -= dt) <= 0) g.mode = 'leaving';
      return;
    case 'leaving':
      if (guardStep(DOOR.x + DOOR.w / 2, 338, GUARD_WALK, dt)) {    // in through the front door...
        g.room = 'foyer';
        g.x = 150; g.y = 334;                                         // (where anyone coming in from the street appears)
        g.facing = 1;
        g.mode = 'return';                                          // ...and walks back to his spot (still roaming)
        setState({ frontDoorOpen: false, frontDoorLocked: true });  // shutting and locking it behind him
        playDoorSlam();
      }
      return;
  }
}

// Got them: he holds on for a moment (they can't walk away), then throws them out.
function grab(c) {
  const g = GUARD;
  if (c.climb) { c.climb = null; c.x = STAIR.cx; c.y = STAIR_FOOT_Y; c.walkPhase = 0; }   // pulled back off the stairs
  c.targetX = c.targetY = null; c.path = null; c.onArrive = null; c.walkPhase = 0; c.danceUntil = 0;
  c.held = true;
  g.targetX = g.targetY = null; g.walkPhase = 0; g.depthDir = null;
  g.facing = c.x > g.x ? 1 : -1;
  g.mode = 'caught';
  g.timer = GUARD_HOLD;
  say(g, "I caught you!");
}
// someone the guard is holding (or someone on their shoulders) can't go anywhere
function isHeld(c) { return !!stackBase(c).held; }

// Thrown out: the scene cuts to the street, where the guard tells them off.
function throwOut(c) {
  const g = GUARD, doorX = DOOR.x + DOOR.w / 2;
  c.held = false;
  c.climb = null;
  c.danceUntil = 0;
  enterRoom(c, 'street', doorX - 70, 352);      // stops their walk; anyone on their shoulders comes too
  c.facing = 1;
  syncRiders();
  if (stackBase(activeChar()) === c) snapCamera();
  g.room = 'street';
  g.x = doorX + 10; g.y = 346;
  g.facing = -1;
  g.targetX = g.targetY = null; g.walkPhase = 0; g.depthDir = null;
  g.mode = 'scold';
  g.timer = GUARD_SCOLD;
  say(g, "And don't come back inside!");
  setState({ bannedFromLobby: true });
  if (!state.windowHinted) afterSpeech(g, () => windowHint(c));
}
// The first time anyone's thrown out, they notice the open window upstairs (the way in: room9.js), and
// the view pans over to it while they say so.
const WINDOW_HINT = "Well, THAT didn't work. ...Hey, look. There's a window open, up on the second floor. I'd have to get up on something to reach it. ...Or someBODY.";
function windowHint(c) {
  if (state.windowHinted || c.room !== 'street') return;
  setState({ windowHinted: true });
  say(c, WINDOW_HINT);
  if (stackBase(activeChar()) === stackBase(c)) camLook = { x: UPPER_WINDOWS[UPPER_OPEN] + UPPER_W / 2, viewY: 200, until: tNow + c.speechTimer };   // (over, and up: it's high on the wall)
}

// ---------- the clerk at the piano ----------
// Plink on the piano without a keycard and the clerk rushes over from his desk, rants about
// your lowbrow tastes, and has you thrown out. Anthony playing for the first time brings him
// over too, to gush, and to give him a keycard of his own (and with it, a welcome).
// CLERK.mode: 'desk', 'going' (on his way over), 'there' (doing what he came for), 'back'.
// While he's away from the desk he's roaming, drawn with the people; while he's still behind
// the desk (behindDesk) he's drawn with the room, so the desk stays in front of him.
const CLERK_RUN = 330;
const CLERK_ROUTE = [[628, 50], [628, 122]];                   // out from behind the desk (x along the wall, d)
function clerkAtPiano() { return [PIANO_BENCH.x0 - 52, PIANO_STAND_D + 6]; }
CLERK.mode = 'desk';
function setClerkRoaming(on) { CLERK.roaming = on; sceneChanged(); }
function clerkErrand(kind, who) {
  const n = CLERK;
  if (n.mode !== 'desk') return false;
  placeNPC(n);
  setClerkRoaming(true);
  n.errand = { kind, who };
  n.route = [...CLERK_ROUTE, clerkAtPiano()];
  n.behindDesk = true;
  n.mode = 'going';
  n.step = 0;
  return true;
}
function clerkGoBack() {
  const n = CLERK;
  n.route = [...CLERK_ROUTE].reverse().concat([[n.at.x, n.at.d]]);
  n.mode = 'back';
}
// walk the route, one corner at a time; true when he's at the end of it
function clerkWalk(dt) {
  const n = CLERK, [X, d] = n.route[0], [tx, ty] = hallPt(X, 0, d);
  if (!npcStep(n, tx, ty, CLERK_RUN, dt)) return false;
  n.route.shift();
  n.behindDesk = n.mode === 'back' ? n.route.length === 1 : false;   // the leg along the back of the desk
  return n.route.length === 0;
}
function updateClerk(dt) {
  const n = CLERK, e = n.errand;
  if (isKO(n)) return;
  switch (n.mode) {
    case 'desk': return;
    case 'going':
      if (clerkWalk(dt)) { n.mode = 'there'; n.timer = 0; n.facing = 1; }
      return;
    case 'back':
      if (clerkWalk(dt)) { n.mode = 'desk'; n.facing = 1; n.behindDesk = false; setClerkRoaming(false); }
      return;
    case 'there':
      if ((n.timer -= dt) > 0) return;
      if (e.kind === 'scold') {
        if (n.step++ === 0) {
          say(n, "Plinking! PLONKING! On a genuine 1890s upright! Such lowbrow, working-class tastes! Security! Remove this... this PERSON!");
          n.timer = 3.6;
          return;
        }
        throwOut(stackBase(e.who));
        clerkGoBack();
        return;
      }
      // praise: wait for the tune to finish, and for the bow
      if (e.who.pianist) return;
      if (e.who.room !== 'foyer') { clerkGoBack(); return; }
      if (n.step === 0) { n.step = 1; n.timer = 1.8; return; }
      if (n.step === 1) {
        say(n, "Bravo! BRAVO! Such refinement! Such sophistication! At last, a guest of true CLASS!");
        n.step = 2; n.timer = 3.8;
        return;
      }
      if (n.step === 2) {
        say(n, "Please, maestro, accept this keycard. The piano is yours, whenever you wish. And the lobby, of course.");
        if (e.who.items.length < POCKETS) e.who.items.push('vipcard');
        e.who.welcome = true;
        setState({ pianoPraised: true });
        n.step = 3; n.timer = 4;
        return;
      }
      say(e.who, "...Thanks? I think?");
      clerkGoBack();
      return;
  }
}
