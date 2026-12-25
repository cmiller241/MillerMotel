// Gloria's cellphone, by her lounge chair at the pool. While she's awake she won't let you near
// it; once she's asleep you can pick it up and press 1: Harold. You say nothing. He says
// "Hello?" a lot, gets cross, decides she's sat on it again, and comes down to see: out of
// Room 4, round the hall, down the stairs, across the foyer, out the pool door and over to her
// chair. He has a word with her (what depends on how she is when he gets there), and walks all
// the way back. While he's gone, nobody's watching Room 4: the knockout gas is yours.
//
// The trip is a list of steps (HTRIP.step), run every frame by updateHarold (main.js). In the
// foyer and Room 4 he walks like the guard does (npcStep); in the hall and the yard, which are
// 3D, he walks their floor plan (c.p3, like the family: updatePlan). While he's on his way he's
// "roaming", drawn with the people wherever he is.

const GPHONE_AT = { x: NAP_LOUNGER.x - 45, h: 0, z: NAP_LOUNGER.z + 50 };   // a little side table right beside her chair, her iPhone on top
const GTABLE_H = 34;                                   // how tall the table is
let phoneCalls = 0;                                    // how many times you've rung him
// the voice on the other end: a speaker sitting on the phone, so the balloon comes from it
const PHONE_VOICE = { name: 'Phone', room: 'back', x: 0, y: 0, lift: 0, talks: 0, speech: null, speechTimer: 0,
                      speechColor: '#c8e0c8', colors: { shirt: '#c8e0c8' }, dims: { head: 5, height: 8 } };
NPCS.push(PHONE_VOICE);
function placePhoneVoice() { const p = backYardPt(GPHONE_AT.x, GTABLE_H, GPHONE_AT.z); PHONE_VOICE.x = p.x; PHONE_VOICE.y = p.y - 20 * p.k; }

// ---------- where he walks ----------
const H_R4_DOOR = [850, 356];                                                       // inside Room 4, at its door
const H_HALL_DOOR = (() => { const p = hallAt3('left', R4_HALL_AT, 0, 70); return [p[0], p[2]]; })();
const H_HALL_PATH = [[-300, HALL.HZ1 + 70], [0, HALL.HZ1 + 70], [0, HALL.HZ1 + HALL.M + 6]];   // up the side of the stairwell, to the top of the stairs
const H_FOYER_PATH = [[STAIR.cx, 350], [PIANO.x0 - 40, 378], [PIANO.x1 + 50, 378], [FOYER_W - 150, 334]];   // past the front of the piano to the pool door
const H_YARD_STAND = { x: NAP_LOUNGER.x + 150, z: NAP_LOUNGER.z - 40 };           // beside Gloria's chair
const H_YARD_PATH = [[BACK_DOOR3.x, HOUSE_BACK3 + 80], [H_YARD_STAND.x, HOUSE_BACK3 + 80], [H_YARD_STAND.x, H_YARD_STAND.z]];

let HTRIP = { step: 'home' };
function haroldAway() { return HTRIP.step !== 'home' && HTRIP.step !== 'call'; }

// ---------- the call ----------
const CALL_FIRST = [
  ['me', "*tap tap*... Favorites: 'HAROLD'. ...It's ringing."],
  ['h', "*click* Hello?"],
  ['h', "Hello? ...Gloria?"],
  ['me', "..."],
  ['h', "Gloria, is that you? I can hear the pool. I can hear you BREATHING, Gloria."],
  ['h', "Did you sit on your phone again? ...Hello? HELLO?"],
  ['me', "......"],
  ['h', "Lord, give me strength. Fine. FINE. I'm coming down there. Stay right where you are, Gloria. I'll be right there. *click*"],
];
const CALL_AGAIN = [
  ['me', "*tap tap*... It's ringing."],
  ['h', "*click* Hello? ...Gloria. AGAIN?"],
  ['me', "..."],
  ['h', "I can hear you breathing, Gloria. That's IT. I'm coming down there. Again. *click*"],
];
function phoneUse(me) {
  if (!state.napperAsleep) { say(NAPPER, napSwim ? "Don't you TOUCH my phone! I'll be out of here in a MINUTE!" : "Hands off my phone, dear! Harold might call. ...He never calls."); return; }
  if (HTRIP.step === 'call') return;
  if (haroldAway()) { say(me, "It's ringing and ringing... Nobody's picking up. He must be on his way down."); return; }
  if (HAROLD.room !== 'room4' || isKO(HAROLD)) { say(me, "It rings and rings... Nobody's picking up."); return; }
  HTRIP = { step: 'call', me, lines: (phoneCalls++ ? CALL_AGAIN : CALL_FIRST).slice(), wait: 0, last: null };
}
// a script: who says what, one after another (each waits for the one before to finish)
function runLines(T, dt, who) {
  if (T.last && T.last.speech) return false;
  if ((T.wait -= dt) > 0) return false;
  if (!T.lines.length) return true;
  const [w, text] = T.lines.shift(), c = who(w);
  if (c === PHONE_VOICE) { placePhoneVoice(); say(HAROLD, text.replace(/\*click\* ?| ?\*click\*/g, '')); }   // (he's saying it upstairs too)
  say(c, text);
  T.last = c; T.wait = 0.45;
  return false;
}

// ---------- what he says when he gets to her ----------
function visitLines() {
  const tan = state.napperTanned;
  if (napSwim) return [
    [HAROLD, "GLORIA?! What on earth are you doing in the POOL? You can't SWIM!"],
    [NAPPER, "HAROLD! Don't just STAND there!"],
    [HAROLD, "I'm praying for you, dear! ...Out loud, even!"],
    [LIFEGUARD, "Same, man. Same."],
  ];
  if (napMadUntil > tNow && !state.napperAsleep) return [
    [NAPPER, "HAROLD! Somebody pushed me in the POOL!"],
    [HAROLD, "Pushed you? Who would push a sweet old... Gloria, your LANGUAGE. I could hear it from the stairs."],
    [NAPPER, "Don't you start."],
    [HAROLD, "Did you call me, dear?"],
    [NAPPER, "I did NOT call you. I've been busy DROWNING."],
  ];
  if (!state.napperAsleep) return [
    [HAROLD, "Gloria, did you call me?"],
    [NAPPER, "Call you? I'm trying to TAN, Harold. Go away, you're blocking the moon."],
    [HAROLD, "...Yes, dear."],
  ];
  return [
    [HAROLD, "Gloria? Gloria, you called me. ...Gloria." + (tan ? " ...Why are you ORANGE?" : "")],
    [NAPPER, "Zzz... five more minutes, Harold... Zzz..."],
    [HAROLD, "She's ASLEEP. ...Then who on earth was on the phone?"],
    [LIFEGUARD, "Don't look at me, man. I don't have a phone. I have a whistle."],
    [HAROLD, "Hmph. Called me in her sleep. Forty years of marriage, and she still surprises me."],
  ];
}
const H_LINES = {
  leave: "Excuse me, friend. That was Gloria. I think she's sat on her phone again. I'd better go and see. Don't touch anything.",
  foyerDown: "Evening. Don't mind me. Just going to see about my wife.",
  foyerUp: "Goodnight, all. God bless.",
  back: "Well. Back to Leviticus.",
  home: "Ahh. Home sweet home. ...Such as it is.",
  missing: "...Hm. I could have sworn I left something on that dresser. ...The Lord giveth, and the Lord taketh away.",
};

// ---------- every frame ----------
const watchedRoom = room => activeChar().room === room;
function hWalkPlan(path, dt) {                         // along the hall's or the yard's floor plan: true once there
  const h = HAROLD;
  if (!h.path3) { h.path3 = path.map(p => p.slice()); h.targetX = h.targetY = 1; }
  updatePlan(h, dt);
  if (h.room === 'upstairs') syncHallPerson(h);
  else { const p = fromWorld3(h.p3, 'back', camX); h.x = p.x; h.y = p.y; }
  if (h.path3.length) return false;
  h.path3 = null; h.targetX = h.targetY = null;
  return true;
}
function hWalkFlat(path, dt) {                         // across the foyer or Room 4: true once there
  const T = HTRIP;
  if (T.i == null) T.i = 0;
  const p = path[T.i];
  if (!npcStep(HAROLD, p[0], p[1], 110, dt)) return false;
  if (++T.i < path.length) return false;
  T.i = null;
  return true;
}
function hInto(room, o) {
  Object.assign(HAROLD, { room, targetX: null, targetY: null, walkPhase: 0, depthDir: null, path3: null }, o);
  HTRIP.i = null;
  sceneChanged();
}
function updateHarold(dt) {
  const T = HTRIP, h = HAROLD;
  if (T.step === 'home') return;
  if (h.room === 'back' && h.p3) { const p = fromWorld3(h.p3, 'back', camX); h.x = p.x; h.y = p.y; }   // (the yard's view pans: keep his screen spot up to date)
  if (h.room === 'upstairs' && h.p3) syncHallPerson(h);
  if (T.step === 'call') {
    if (!runLines(T, dt, w => w === 'me' ? T.me : PHONE_VOICE)) return;
    T.step = 'leave'; T.wait = 1.2;
    return;
  }
  if (isKO(h) || cutscene) return;                    // (out cold: he stays where he dropped)
  switch (T.step) {
    case 'leave':                                     // up out of his chair, and over to the door
      if ((T.wait -= dt) > 0) return;
      if (!h.roaming) { placeNPC(h); h.roaming = true; sceneChanged(); if (watchedRoom('room4')) say(h, H_LINES.leave); }
      if (!hWalkFlat([H_R4_DOOR], dt)) return;
      T.shut = !state.room4DoorOpen;
      if (T.shut) setRoom4Door(true);
      hInto('upstairs', { p3: { x: H_HALL_DOOR[0], z: H_HALL_DOOR[1] } });
      T.step = 'hallDown'; T.wait = 0.8;
      return;
    case 'hallDown':                                  // round the hall to the top of the stairs (pulling the door to behind him)
      if (T.shut && (T.wait -= dt) <= 0) { T.shut = false; setRoom4Door(false); }
      if (!hWalkPlan(H_HALL_PATH, dt)) return;
      if (T.shut) { T.shut = false; setRoom4Door(false); }
      hInto('foyer', { x: STAIR.cx, y: STAIR_FOOT_Y, climb: { dir: -1, u: 0 }, p3: null });
      T.step = 'stairsDown';
      return;
    case 'stairsDown':
    case 'stairsUp':
      h.climb.u += dt / CLIMB_SECONDS; h.walkPhase += dt * 9;
      if (h.climb.u < 1) return;
      h.climb = null; h.walkPhase = 0;
      if (T.step === 'stairsDown') { h.x = STAIR.cx; h.y = STAIR_FOOT_Y; T.step = 'foyerDown'; if (watchedRoom('foyer')) say(h, H_LINES.foyerDown); }
      else { hInto('upstairs', { p3: { x: 0, z: HALL.HZ1 + HALL.M + 6 } }); T.step = 'hallUp'; }
      sceneChanged();
      return;
    case 'foyerDown':                                 // across the lobby, and out the pool door
      if (!hWalkFlat(H_FOYER_PATH, dt)) return;
      if (!state.poolDoorOpen) setState({ poolDoorOpen: true });
      hInto('back', { p3: { x: BACK_DOOR3.x, z: BACK_DOOR3.z + 30 } });
      T.step = 'yardDown';
      return;
    case 'yardDown':                                  // over to her chair
      if (!hWalkPlan(H_YARD_PATH, dt)) return;
      h.facing = 1;                                   // (toward her: the yard's x runs right to left on screen)
      Object.assign(T, { step: 'visit', lines: visitLines().map(([w, t]) => [w, t]), wait: 0.3, last: null });
      return;
    case 'visit':
      if (!runLines(T, dt, w => w)) return;
      T.step = 'linger'; T.wait = 3.5;
      return;
    case 'linger':
      if ((T.wait -= dt) > 0 || h.speech) return;
      if (watchedRoom('back')) say(h, H_LINES.back);
      T.step = 'yardUp';
      return;
    case 'yardUp':                                    // back to the French doors...
      if (!hWalkPlan([...H_YARD_PATH].reverse().slice(1).concat([[BACK_DOOR3.x, BACK_DOOR3.z + 20]]), dt)) return;
      if (!state.poolDoorOpen) setState({ poolDoorOpen: true });
      hInto('foyer', { x: FOYER_W - 150, y: 334, p3: null });
      T.step = 'foyerUp'; T.said = false;
      return;
    case 'foyerUp':                                   // ...across the lobby, and up the stairs...
      if (!T.said && watchedRoom('foyer') && h.x < FOYER_W - 400) { T.said = true; say(h, H_LINES.foyerUp); }
      if (!hWalkFlat([...H_FOYER_PATH].reverse().slice(1).concat([[STAIR.cx, STAIR_FOOT_Y]]), dt)) return;
      h.climb = { dir: 1, u: 0 };
      T.step = 'stairsUp';
      return;
    case 'hallUp':                                    // ...round the hall to his door...
      if (!hWalkPlan([...H_HALL_PATH].reverse().slice(1).concat([H_HALL_DOOR]), dt)) return;
      T.shut = !state.room4DoorOpen;
      if (T.shut) setRoom4Door(true);
      hInto('room4', { x: H_R4_DOOR[0], y: H_R4_DOOR[1], p3: null, facing: -1 });
      T.step = 'in'; T.wait = 0.8;
      return;
    case 'in': {                                      // ...and back to his chair
      if (T.shut && (T.wait -= dt) <= 0) { T.shut = false; setRoom4Door(false); }
      const [x, y] = hallPt(h.at.x, 0, h.at.d);
      if (!npcStep(h, x, y, 110, dt)) return;
      if (T.shut) setRoom4Door(false);
      Object.assign(h, { roaming: false, facing: -1 });
      sceneChanged();
      if (watchedRoom('room4')) say(h, state.taken.kogas ? H_LINES.missing : H_LINES.home);
      HTRIP = { step: 'home' };
      return;
    }
  }
}

// ---------- the phone, on a little side table by her chair ----------
function drawGloriaPhone(x, y, k) {                    // (x, y: the foot of the table; k: its size)
  const top = y - GTABLE_H * k, pk = k * 1.5;           // (the phone drawn a bit big, so you can see it)
  ctx.save();
  ctx.lineWidth = 2; ctx.strokeStyle = OUTLINE;
  ctx.fillStyle = '#d8d0c0';                                     // a little white wicker side table
  for (const sx of [-13, 11]) { ctx.fillRect(x + sx * k, top, 2.5 * k, GTABLE_H * k); ctx.strokeRect(x + sx * k, top, 2.5 * k, GTABLE_H * k); }
  ctx.beginPath(); ctx.ellipse(x, top, 21 * k, 5.5 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8c8f0';                                     // her iPhone, propped up on it, in a sparkly rhinestone case
  ctx.beginPath(); ctx.roundRect(x - 5 * pk, top - 17 * pk, 10 * pk, 17 * pk, 2 * pk); ctx.fill(); ctx.stroke();
  ctx.restore();
  glow(() => {                                                   // its screen, lit up
    ctx.save();
    ctx.fillStyle = HTRIP.step === 'call' ? '#a8ffb8' : '#9ad0ff';
    ctx.beginPath(); ctx.roundRect(x - 3.6 * pk, top - 15.6 * pk, 7.2 * pk, 14.2 * pk, 1.2 * pk); ctx.fill();
    ctx.fillStyle = '#141418'; ctx.fillRect(x - 1.5 * pk, top - 15.2 * pk, 3 * pk, 1 * pk);   // the notch
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const [dx, dy] of [[-5, -12], [5, -6], [-5, -3], [5, -15]]) ctx.fillRect(x + dx * pk - 0.6 * pk, top + dy * pk, 1.2 * pk, 1.2 * pk);   // rhinestones, glinting
    ctx.restore();
  });
}
{ const items = poolPeopleItems;                      // (pool.js: the yard's list of things to draw)
  poolPeopleItems = function (out, cam) {
    items(out, cam);
    billboard(out, cam, GPHONE_AT.x, 0, GPHONE_AT.z, 1, true, (x, y, k) => live(() => solid(() => drawGloriaPhone(x, y, k))));
  }; }
const gPhonePt = () => backYardPt(GPHONE_AT.x, GTABLE_H, GPHONE_AT.z);
rooms.back.spots.unshift({
  name: 'iPhone',
  get x() { const p = gPhonePt(); return p.x - 20 * p.k; },
  get y() { const p = gPhonePt(); return p.y - 28 * p.k; },
  get w() { return 40 * gPhonePt().k; }, get h() { return 38 * gPhonePt().k; },
  get walkX() { return gPhonePt().x; }, walkY: 340,
  walk3: { x: GPHONE_AT.x - 10, z: GPHONE_AT.z + 55 },
  get desc() { return state.napperAsleep ? "Gloria's iPhone, on the little table by her chair, in a case covered in rhinestones. She's fast asleep. No passcode, and one name in her favorites: HAROLD."
                                          : "An iPhone in a rhinestone case, on a little table by the old woman's chair. She keeps glancing at it."; },
  suggest: 'Use',
  verbs: { 'Use': phoneUse, 'Open': phoneUse, 'Push': phoneUse, 'Talk to': phoneUse, 'Turn on': phoneUse,
           'Pick up': me => state.napperAsleep ? say(me, "I'll leave it here. I only need to borrow it for a second.") : phoneUse(me),
           'Read': me => say(me, state.napperAsleep ? "The lock screen's a photo of her and Harold, both very sunburnt, somewhere tropical. No passcode. Of course there's no passcode." : "I'd have to pick it up. She'd notice.") },
});
