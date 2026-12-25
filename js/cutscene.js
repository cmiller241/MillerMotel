// The man from the penthouse. Once someone has been up to the second floor, the next time
// you're playing someone in the lobby the game takes over for a moment: the elevator dings,
// a big man in black sunglasses walks out (the camera follows him), and orders room service
// from the clerk: a laxative and a pot roast, for the penthouse suite. (The family's dog has
// swallowed something he wants back: penthouse.js.) The clerk grovels. On his way back to the elevator he stops in
// disgust at any of the kids he can see, then rides back up (and whoever's in the lobby wonders
// out loud whether Norman's up there too), and the clerk phones the order
// through to room service. Then the clerk looks round: anyone in sight who doesn't belong in
// the lobby gets security called on them.
//
// While it plays, `cutscene` is set: clicks and keys are ignored, the guard doesn't watch for
// trespassers, and the camera follows cutscene.focus instead of the person you're playing.

const THUG = {
  name: 'Man in black', room: 'penthouse', at: { x: 530, d: 74 }, x: 0, y: 0, facing: -1, talks: 0, speechColor: '#d8d8e4',
  roaming: false,                                                  // (up in the penthouse he stands at his spot; on his way down here he's drawn with the people)
  colors: { shirt: '#141418', pants: '#141418', skin: '#d8a888', shoe: '#08080a', longSleeves: true,   // a black suit...
            collar: '#1e1e24', tie: '#08080a' },                                     // ...black shirt, black tie
  dims: makeDims({ head: 24, body: 54, upperArm: 31, lowerArm: 29, armW: 16, torsoW: 0.66, hand: 13,   // built like a wardrobe
                   thigh: 45, shin: 43, legW: 18, footW: 28, footH: 9 }),
  face: { style: 'classic', eyes: 'open', brows: 'angry', mouth: 'frown', nose: 'big', shades: true },   // bald, in shades, indoors, at night
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(THUG);

const THUG_WALK = 130;                         // a slow, heavy walk (px a second at normal size)
const KIDS = ['Anthony', 'Ava', 'Adriana'];
const THUG_LINES = {
  order: "You. Room service. Send up a laxative. The strongest you have. And a pot roast. To the penthouse suite.",
  fawn: "Right away, sir! At once! A laxative and a pot roast for the penthouse, the very finest, delivered personally! Thank you, sir! Merci!",
  kids: "Uggh. Children.",
  wonder: "Oh, they're in the penthouse. I wonder if Norman went up there?",
  knew: "A LAXATIVE?! That's for NORMAN! He's up there in that crate right now. ...Those creeps.",   // (if we already know he's up there: the vents, the tape, the cart)
  phone: "*Ahem.* Room service? Front desk. The penthouse suite requires a pot roast. And a laxative. Yes, a LAXATIVE. The strongest we have. Chop chop!",
  hangup: "*Click.*",
};
let cutscene = null;

// how long a line stays up, less the moment at the end where they've stopped talking (see say, TALK_HOLD)
function lineTime(text) { return 2.2 + text.length * 0.05 - 1.2; }
// where things are in the lobby (these move with the camera, like everything on the foyer floor)
function elevatorDoorPt() { return [ELEV.x + ELEV.w / 2, 306]; }
function thugDeskPt() { return [hallPt(CLERK.at.x + 70, 0, DESK.d)[0], DESK_FRONT_Y + 6]; }

// the scene starts once someone has been upstairs, the first time you're playing someone in the
// lobby while things there are calm (no chase on, the clerk at his desk and awake)
function thugSceneReady() {
  const me = activeChar();
  return state.reachedUpstairs && !state.thugSceneDone && !cutscene && me.room === 'foyer'
    && !me.climb && !isHeld(me) && !turning && !switchOpen && !elevatorPanel && !arcade
    && GUARD.mode === 'post' && !GUARD.roaming && CLERK.mode === 'desk' && !isKO(CLERK);
}
function startThugScene() {
  const me = activeChar();
  me.targetX = me.targetY = null; me.path = null; me.onArrive = null; me.walkPhase = 0;   // you stop where you are
  giveItemId = null; currentVerb = 'Go';
  elevatorCaller = null;
  setElevator({ elevatorAt: 'foyer', elevatorOpen: 'foyer', elevatorCalledTo: null });
  playDing();
  const [ex, ey] = elevatorDoorPt();
  Object.assign(THUG, { room: 'foyer', roaming: true, x: ex, y: ey, facing: -1, speech: null, walkPhase: 0, targetX: null, targetY: null });
  cutscene = { step: 'doors', timer: 0.9, focus: THUG, sawKids: false, route: null };
}

// walk the route, a leg at a time (each leg a function giving the point to head for); true at the end
function thugWalk(dt) {
  const [tx, ty] = cutscene.route[0]();
  if (npcStep(THUG, tx, ty, THUG_WALK, dt)) cutscene.route.shift();
  return cutscene.route.length === 0;
}
// one of the kids where he can see them: ahead of him, or right next to him
function kidInSight() {
  return characters.find(c => KIDS.includes(c.name) && c.room === 'foyer' && !c.climb && (() => {
    const dx = c.x - THUG.x;
    return Math.abs(dx) < 150 || (Math.sign(dx) === THUG.facing && Math.abs(dx) < 520);
  })());
}

function updateCutscene(dt) {
  if (cutscene && cutscene.kind === 'intro') { updateIntro(dt); return; }   // (intro.js)
  if (cutscene && cutscene.kind === 'heater') { updateHeaterCall(dt); return; }   // (heater.js)
  if (cutscene && cutscene.kind === 'mural') { updateMuralCall(dt); return; }     // (mural.js)
  if (cutscene && cutscene.kind === 'delivery') { updateDelivery(dt); return; }   // (penthouse.js)
  if (cutscene && cutscene.kind === 'bounce') { updateBounce(dt); return; }       // (penthouse.js)
  if (cutscene && cutscene.kind === 'gig') { updateGigScene(dt); return; }        // (gig.js)
  if (cutscene && cutscene.kind === 'meal') { updateMeal(dt); return; }           // (escape.js)
  if (cutscene && cutscene.kind === 'ending') { updateEnding(dt); return; }       // (escape.js)
  if (cutscene && cutscene.kind === 'tape') { updateTape(dt); return; }           // (security.js)
  if (cutscene && cutscene.kind === 'poop') { updatePoop(dt); return; }           // (agent.js)
  if (cutscene && cutscene.kind === 'agent') { updateAgent(dt); return; }         // (agent.js)
  if (cutscene && cutscene.kind === 'feast') { updateFeast(dt); return; }         // (feast.js)
  if (!cutscene) { if (thugSceneReady()) startThugScene(); else if (deliveryReady()) startDelivery(); else if (gigReady()) startGig(); return; }
  const cs = cutscene, n = THUG;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  switch (cs.step) {
    case 'doors':                                // the doors are open: out he comes, round to the desk
      cs.route = [() => [elevatorDoorPt()[0], 352], () => [thugDeskPt()[0], 352], thugDeskPt];
      cs.step = 'toDesk';
      return;
    case 'toDesk':
      if (!thugWalk(dt)) return;
      n.facing = -1;
      say(n, THUG_LINES.order);
      cs.step = 'order'; cs.timer = lineTime(THUG_LINES.order);
      return;
    case 'order':
      say(CLERK, THUG_LINES.fawn);
      cs.step = 'fawn'; cs.timer = lineTime(THUG_LINES.fawn);
      return;
    case 'fawn':                                 // and off he goes, back to the elevator
      cs.route = [() => [thugDeskPt()[0] + 30, 352], () => [elevatorDoorPt()[0], 352], elevatorDoorPt];
      cs.step = 'leave';
      return;
    case 'leave': {
      const kid = !cs.sawKids && kidInSight();
      if (kid) {                                 // ugh
        cs.sawKids = true;
        n.targetX = n.targetY = null; n.walkPhase = 0; n.depthDir = null;
        n.facing = kid.x > n.x ? 1 : -1;
        say(n, THUG_LINES.kids);
        cs.timer = 3;
        return;
      }
      if (!thugWalk(dt)) return;
      Object.assign(n, { room: 'penthouse', roaming: false, facing: -1, walkPhase: 0, targetX: null, targetY: null });   // in, and the doors close behind him
      setElevator({ elevatorOpen: null });
      cs.focus = CLERK;
      cs.step = 'gone'; cs.timer = 0.9;
      return;
    }
    case 'gone': {
      setElevator({ elevatorAt: 'penthouse' }); // the dial swings all the way round to P
      const me = activeChar(), w = me.room === 'foyer' && !isKO(me) ? me : characters.find(c => c.room === 'foyer' && !isKO(c));
      if (w) {                                   // and whoever's in the lobby puts two and two together
        const line = state.ventHeardThugs || state.tapeSeen || state.deliveryDone ? THUG_LINES.knew : THUG_LINES.wonder;
        say(w, line);
        cs.focus = w;
        cs.step = 'wonder'; cs.timer = lineTime(line);
        return;
      }
      cs.step = 'dial'; cs.timer = 0.8;
      return;
    }
    case 'wonder':
      cs.focus = CLERK;
      cs.step = 'dial'; cs.timer = 0.4;
      return;
    case 'dial':
      CLERK.onPhone = true;                      // he picks up the phone on the counter
      playElevatorButton();
      cs.step = 'pickup'; cs.timer = 0.5;
      return;
    case 'pickup':
      say(CLERK, THUG_LINES.phone);
      cs.step = 'phone'; cs.timer = lineTime(THUG_LINES.phone);
      return;
    case 'phone':
      CLERK.onPhone = false;                     // ...and hangs up
      playElevatorButton();
      say(CLERK, THUG_LINES.hangup);
      cs.step = 'hungUp'; cs.timer = 1.2;
      return;
    case 'hungUp':
      cutscene = null;
      setState({ thugSceneDone: true });
      GUARD.lookNow = true;                      // and now the clerk looks round the lobby (guard.js)
      return;
  }
}
