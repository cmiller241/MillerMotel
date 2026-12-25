// The clerk and the "mural". Once the front of the motel's been sprayed (paint.js), the first time
// whoever did it is in the lobby with the clerk at his desk, he lets them have it, and picks up the
// phone to call the police. Before he can dial, it rings: an artists' society has seen the motel from
// the highway, loves the mural, and wants to hold its convention here next week. Suddenly the clerk
// is a great lover of the arts. And the vandal is a maestro, with a keycard (like the piano: guard.js).

const MURAL_CALL = [
  ['clerk', "YOU! Don't think I didn't see you out there! Paint up to your ELBOWS! My beautiful facade! Every colour of the rainbow! And some colours that are NOT in the rainbow!"],
  ['clerk', "Vandalism! Hooliganism! I am calling the POLICE. Right now. This very instant."],
  ['phone', true],
  ['clerk', "Nine... one..."],
  ['pause', 0.5],
  ['ring'],
  ['clerk', "*RIIING!* ...Gah! Front desk! WHAT?!"],
  ['clerk', "...The Tri-County Society of Contemporary Artists? ...You saw the motel. From the highway. ...The MURAL?"],
  ['pause', 0.7],
  ['clerk', "A convention. Here. Next week. Two hundred artists... at full price... with the breakfast package?!"],
  ['clerk', "Why, YES! Of course! I am VERY much a lover of the arts. A patron, really. Thank you! Thank YOU! Merci! Au revoir! *click*"],
  ['phone', false],
  ['pause', 1.2],
  ['clerk', "...*ahem*. Maestro. Clearly I misjudged you. A visionary! A genius of the aerosol!"],
  ['card'],
  ['clerk', "And when you have a moment... the BACK of the building could use a little genius too."],
  ['tagger', "...You're welcome?"],
];
function muralReady(c) {
  return state.motelTagged && !state.muralBooked && c && c.room === 'foyer' && !c.inVent && !isDown(c) && !c.held
    && !cutscene && !turning && !switchOpen && !elevatorPanel && !arcade
    && CLERK.room === 'foyer' && CLERK.mode === 'desk' && !isKO(CLERK) && !CLERK.onPhone
    && !['chase', 'caught', 'alert', 'huff'].includes(GUARD.mode);
}
function updateMural() {
  const c = characters.find(ch => ch.name === state.taggedBy);
  if (!muralReady(c)) return;
  setState({ muralBooked: true });
  c.targetX = c.targetY = null; c.path = null; c.onArrive = null;
  cutscene = { kind: 'mural', lines: MURAL_CALL.slice(), wait: 0.4, last: null, focus: CLERK, who: c };
}
function updateMuralCall(dt) {
  const cs = cutscene;
  if (cs.last && cs.last.speech) return;
  if ((cs.wait -= dt) > 0) return;
  if (!cs.lines.length) { cutscene = null; return; }
  const [what, arg] = cs.lines.shift();
  cs.last = null; cs.wait = 0.4;
  switch (what) {
    case 'pause': cs.wait = arg; return;
    case 'phone': CLERK.onPhone = arg; sceneChanged(); return;
    case 'ring': playDing(); return;
    case 'card': {
      const c = cs.who;
      c.welcome = true;
      if (hasKeycard(c)) { say(CLERK, "Our lobby is your lobby. Always. Anything at all, you just ring that little bell."); }
      else {
        if (c.items.length < POCKETS) c.items.push('vipcard');
        say(CLERK, "Please: accept this keycard. Our VIP card! The lobby is yours. Anything at all, you just ring that little bell.");
      }
      cs.last = CLERK;
      return;
    }
    case 'tagger': say(cs.who, arg); cs.last = cs.who; return;
    default: say(CLERK, arg); cs.last = CLERK;
  }
}
