// The water heater in the basement can be turned off. A few seconds later, the view cuts to the
// lobby: the clerk's phone rings (a guest whose water's gone cold), rings again (another one),
// and he sends the guard down to fix it. The guard walks to the elevator, rides down to the
// basement, and turns the heater back on. Anyone of the family down there without a keycard
// gets thrown out of the motel, just like in the lobby; anyone with one, he ignores. Then he
// grumbles about the appliances and goes back up.
//
// While he's down there, nobody can throw anybody out of the lobby: the clerk can only
// complain about it.
//
// The guard's trip is his own set of modes (GUARD.mode 'h_...': guard.js hands them over to
// updateGuardHeater). The call is a cutscene (cutscene.kind 'heater'); if nobody's in the lobby
// to see it, the view cuts there for it (cutaway: core.js) and back again afterwards.

let HEAT = null;                                    // { t }: the heater's off, and the call's coming
function heaterOff(me) {
  if (state.heaterOff) { say(me, "It's already off. It's sulking."); return; }
  setState({ heaterOff: true });
  say(me, "*click* ...The rumbling stops. Somewhere upstairs, somebody's shower is about to get VERY exciting.");
  if (!GUARD.mode.startsWith('h_')) HEAT = { t: 4 };
}
function heaterOn(me) {
  if (!state.heaterOff) { say(me, "It's already on. It sounds angry about it."); return; }
  setState({ heaterOff: false });
  HEAT = null;
  say(me, "*click* *WHUMPF* Back on. Nobody needs to know.");
}
{ const sp = rooms.basement.spots.find(s => s.name === 'Water heater');
  Object.assign(sp.verbs, { 'Turn off': heaterOff, 'Turn on': heaterOn, 'Push': heaterOff, 'Use': me => (state.heaterOff ? heaterOn : heaterOff)(me) });
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return state.heaterOff ? "The rusty water heater, switched off. It's gone quiet. Too quiet." : "A rusty water heater with a DANGER sign. It's sweating. Water heaters shouldn't sweat. There's a big switch on the side."; } });
  Object.defineProperty(sp, 'suggest', { configurable: true, get() { return state.heaterOff ? 'Turn on' : 'Turn off'; } }); }

// ---------- the call ----------
const HEAT_CALL = [
  [() => CLERK, "*RIIING!* Front desk, how may I be of service? ...I'm sorry, your water is WHAT? ...Cold. Freezing cold. Mid-shampoo. I see."],
  [() => CLERK, "I'll have it seen to IMMEDIATELY, madam. My deepest apologies. *click*"],
  ['pause', 0.8],
  [() => CLERK, "*RIIING!* Front desk. ...Yes. ...Yes, ALSO cold. Yes, sir. I'm aware, sir. *click*"],
  [() => CLERK, "SECURITY! The water heater's on the blink again! Get down to that basement and FIX it!"],
  [() => GUARD, "Me? I'm security. Not a plumber."],
  [() => CLERK, "Tonight, you're a plumber. GO!"],
  [() => GUARD, "...Fine."],
];
function heaterCallReady() {
  return !cutscene && !turning && !switchOpen && !elevatorPanel && !arcade && !GUARD.offDuty
    && GUARD.mode === 'post' && !GUARD.roaming && GUARD.room === 'foyer' && !isKO(GUARD)
    && CLERK.mode === 'desk' && !isKO(CLERK);
}
function updateHeater(dt) {
  if (!HEAT) return;
  if (!state.heaterOff) { HEAT = null; return; }
  if ((HEAT.t -= dt) > 0 || !heaterCallReady()) return;
  HEAT = null;
  const me = activeChar();
  cutscene = { kind: 'heater', lines: HEAT_CALL.slice(), wait: 0.6, last: null, focus: CLERK };
  if (me.room !== 'foyer') {                         // nobody's in the lobby to see: cut to it
    cutaway = { room: 'foyer' };
    camX = clamp(CLERK.x - W / 2, 0, rooms.foyer.width - W);
  }
}
function updateHeaterCall(dt) {
  const cs = cutscene;
  if (cs.last && cs.last.speech) return;
  if ((cs.wait -= dt) > 0) return;
  if (!cs.lines.length) {                            // off he goes
    cutscene = null;
    if (cutaway) { cutaway = null; snapCamera(); sceneChanged(); }
    placeNPC(GUARD);
    setGuardRoaming(true);
    Object.assign(GUARD, { mode: 'h_toElev', step: 0, complainAt: 0 });
    return;
  }
  const [who, text] = cs.lines.shift();
  if (who === 'pause') { cs.wait = text; cs.last = null; return; }
  const n = who();
  say(n, text);
  cs.last = n; cs.wait = 0.4;
}

// ---------- the guard's trip ----------
const ELEV_DOOR_X = ELEV.x + ELEV.w / 2, ELEV_DOOR_Y = 306;
const H_LOBBY_TO_ELEV = [[700, 352], [ELEV_DOOR_X, 350], [ELEV_DOOR_X, ELEV_DOOR_Y]];   // round the front of the stairs
const heaterStand = () => [hallPt((HEATER.x0 + HEATER.x1) / 2, 0, HEATER.d + 20)[0], bsmtFloorY(HEATER.d + 20)];
const H_RIDE = 2.6;                                  // seconds in the elevator
const H_COMPLAIN = [
  "Security! SECURITY! ...Oh, for-- he's in the BASEMENT.",
  "I see you! Don't think I don't see you! I'm writing this down. In my BOOK.",
  "This lobby is for GUESTS! ...Why does nobody ever listen to me?",
  "Somebody fix that water heater! I have riff-raff in my LOBBY!",
];
// someone of the family in the basement: a stranger (no keycard), a guest, or the repairman
function basementVisitors() {
  return characters.filter(c => c.room === 'basement' && !c.carriedBy && !c.inVent && !isDown(c));
}
function hPath(path, dt) {                           // along a list of points: true once at the end
  const g = GUARD, p = path[g.step];
  const [x, y] = typeof p === 'function' ? p() : p;
  if (!npcStep(g, x, y, GUARD_WALK, dt)) return false;
  if (++g.step < path.length) return false;
  g.step = 0;
  return true;
}
function watchedHere(room) { return activeChar().room === room && !activeChar().inVent; }
function updateGuardHeater(dt) {
  const g = GUARD;
  if (g.room !== 'foyer' && CLERK.mode === 'desk' && !isKO(CLERK) && !cutscene) {   // he's away: the clerk can only complain
    const c = trespasser();
    if (c && tNow > (g.complainAt || 0) && !CLERK.speech) { say(CLERK, H_COMPLAIN[(g.complaint = ((g.complaint || 0) + 1)) % H_COMPLAIN.length]); g.complainAt = tNow + 9; }
  }
  switch (g.mode) {
    case 'h_toElev':                                 // over to the elevator...
      if (!hPath(H_LOBBY_TO_ELEV, dt)) return;
      if (watchedHere('foyer')) { setElevator({ elevatorAt: 'foyer', elevatorOpen: 'foyer', elevatorCalledTo: null }); playDing(); }
      Object.assign(g, { room: 'away', targetX: null, targetY: null, walkPhase: 0, depthDir: null, timer: H_RIDE, mode: 'h_down' });
      sceneChanged();
      return;
    case 'h_down':                                   // ...down...
      if ((g.timer -= dt) > 0 || elevatorPanel || state.elevatorCalledTo) return;
      if (state.elevatorOpen === 'foyer') setElevator({ elevatorOpen: null });
      Object.assign(g, { room: 'basement', x: ELEV_DOOR_X, y: ELEV_DOOR_Y, facing: -1, mode: 'h_toHeater', step: 0 });
      if (watchedHere('basement')) { setElevator({ elevatorAt: 'basement', elevatorOpen: 'basement' }); playDing(); }
      else setElevator({ elevatorAt: 'basement' });
      sceneChanged();
      return;
    case 'h_toHeater':                               // ...and over to the water heater
      if (!hPath([[ELEV_DOOR_X, heaterStand()[1]], heaterStand], dt)) return;
      if (state.elevatorOpen === 'basement') setElevator({ elevatorOpen: null });
      g.facing = -1;
      say(g, state.heaterOff ? "Let's see... It's OFF? Somebody turned it OFF? Who turns off a water heater?" : "It's... on. It's already on. So why'd I come all the way down here?");
      g.mode = 'h_fix'; g.timer = lineTime(g.speech) + 0.3;
      return;
    case 'h_fix': {
      if ((g.timer -= dt) > 0) return;
      if (state.heaterOff) { setState({ heaterOff: false }); say(g, "*click* *WHUMPF* There."); }
      const all = basementVisitors(), stranger = all.find(c => !cardHolder(c) && c.outfit !== 'uniform');
      if (stranger) {                                // a trespasser, down here: out you go
        say(g, "And YOU! What are you doing down here? This is STAFF ONLY!");
        g.target = stranger; g.mode = 'h_spot'; g.timer = 1.6;
        return;
      }
      const gus = all.find(c => c.outfit === 'uniform');
      g.mode = 'h_grumble'; g.timer = 1.8;
      g.aside = gus ? "Oh, the repairman's down here? You could've fixed this yourself, pal." : all.length ? "Evening. Don't mind me." : null;
      return;
    }
    case 'h_spot':
      if ((g.timer -= dt) > 0) return;
      g.mode = 'chase';                              // (the lobby chase: guard.js; he gives up if they get out of the basement)
      return;
    case 'h_grumble':
      if ((g.timer -= dt) > 0 || g.speech) return;
      if (g.aside) { say(g, g.aside); g.aside = null; g.timer = 0.4; return; }
      say(g, "Stupid broken appliances. Nothing in this dump works for more than a day.");
      g.mode = 'h_back'; g.step = 0;
      return;
    case 'h_back':                                   // back to the elevator...
      if (!hPath([[ELEV_DOOR_X, heaterStand()[1]], [ELEV_DOOR_X, ELEV_DOOR_Y]], dt)) return;
      if (watchedHere('basement')) { setElevator({ elevatorAt: 'basement', elevatorOpen: 'basement' }); playDing(); }
      Object.assign(g, { room: 'away', targetX: null, targetY: null, walkPhase: 0, depthDir: null, timer: H_RIDE, mode: 'h_up' });
      sceneChanged();
      return;
    case 'h_up':                                     // ...up...
      if ((g.timer -= dt) > 0 || elevatorPanel || state.elevatorCalledTo) return;
      if (state.elevatorOpen === 'basement') setElevator({ elevatorOpen: null });
      Object.assign(g, { room: 'foyer', x: ELEV_DOOR_X, y: ELEV_DOOR_Y, facing: -1, mode: 'h_home', step: 0 });
      if (watchedHere('foyer')) { setElevator({ elevatorAt: 'foyer', elevatorOpen: 'foyer' }); playDing(); }
      else setElevator({ elevatorAt: 'foyer' });
      sceneChanged();
      return;
    case 'h_home':                                   // ...and back to his spot, round the front of the stairs
      if (!hPath([[ELEV_DOOR_X, 350], [700, 352]], dt)) return;
      if (state.elevatorOpen === 'foyer') setElevator({ elevatorOpen: null });
      g.mode = 'return';
      return;
  }
}
