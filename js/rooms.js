// What every room shares: default replies, conversations, going from room to room,
// finding what's under the mouse, and using it. Also the motel's front door, which
// both the street and the foyer use.

// ---------- Rooms & hotspots ----------
const DEFAULT_LINES = {
  'Push': "It won't budge.", 'Pull': "It won't budge.",
  'Give': "I don't have anything to give.",
  'Open': "I can't open that.", 'Close': "I can't close that.",
  'Read': "There's nothing to read.", 'Pick up': "I can't pick that up.",
  'Unlock': "There's nothing to unlock.",
  'Loot': "There's nothing to loot.",
  'Turn on': "It doesn't turn on.", 'Turn off': "It doesn't turn off.",
  'Fix': "It isn't broken.",
  'Talk to': "It's not much of a talker.",
  'Use': "I can't think of a way to use that.",
};
// Use, when a thing has no Use of its own: with an item it's like giving it (the spray tan to
// the old woman, a keycard to a reader); on its own it's turning it on or opening it.
function useFallback(spot, item) {
  const v = spot.verbs || {};
  if (item) return v['Give'] || v['Unlock'];
  if (v['Turn on'] || v['Open']) return v['Turn on'] || v['Open'];
  if (spot.item) return me => say(me, "I'd have to pick it up first.");
  return null;
}

// a little back-and-forth: the player says their part, the other person answers.
// pairs: [what I say (or null), what they say]; it works through them in turn.
// A pair can have a third part: what you say back, once they've finished (text, or a function of who's talking).
function converse(me, other, pairs) {
  const [mine, theirs, back] = pairs[other.talks++ % pairs.length];
  const reply = () => {
    say(other, theirs);
    const b = typeof back === 'function' ? back(me) : back;
    if (b) afterSpeech(other, () => say(me, b));
  };
  if (!mine) { setTimeout(reply, 0); return; }
  say(me, mine);
  afterSpeech(me, reply);                          // they let you finish first
}
// do something once c has finished saying what they're saying now (their balloon's gone), and a beat after
function afterSpeech(c, fn) {
  const at = c.speechAt;
  const wait = () => (c.speech && c.speechAt === at ? setTimeout(wait, 100) : setTimeout(fn, 250));
  setTimeout(wait, 100);
}

function enterRoom(c, roomId, x, y, thenX, thenY) {
  c.room = roomId;
  c.x = x;
  c.y = y;
  c.targetX = c.targetY = null;
  c.onArrive = null;
  if (c === activeChar()) snapCamera();
  if (thenX != null) walkTo(c, thenX, thenY);
}

function goThroughFrontDoor(me) {
  if (!state.frontDoorOpen) { say(me, "The door is closed."); return; }
  if (me.room === 'street') enterRoom(me, 'foyer', 150, 334, 270, 352);
  else enterRoom(me, 'street', DOOR.x + DOOR.w / 2, 338, DOOR.x + DOOR.w / 2, 360);
}

// Once the guard has thrown someone out, he locks the front door behind him: from outside it
// then takes the keycard (the reader beside it, see items.js). From inside it always opens.
function openFrontDoor(me) {
  if (state.frontDoorOpen) { say(me, "It's already open."); return; }
  if (state.frontDoorLocked && me.room === 'street') { say(me, "It's locked. There's a keycard reader next to it."); return; }
  setState({ frontDoorOpen: true });
}
const frontDoorVerbs = {
  'Open':  openFrontDoor,
  'Push':  openFrontDoor,
  'Close': me => { if (!state.frontDoorOpen) say(me, "It's already closed."); else setState({ frontDoorOpen: false }); },
  'Unlock': (me, item) => {
    if (!state.frontDoorLocked || me.room !== 'street') say(me, "It isn't locked.");
    else if (hasKeycard(me) || KEYCARDS.includes(item)) useReader(me, 'front', item);
    else say(me, "There's no keyhole. Just a keycard reader.");
  },
  'Give': (me, item) => KEYCARDS.includes(item) ? frontDoorVerbs.Unlock(me, item) : say(me, "It's a door."),
  'Go': goThroughFrontDoor,
};

function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function spotAt(wx, my) {
  if (my >= SCENE_H) return null;
  for (const s of currentRoom().spots) {
    if (s.gone && s.gone()) continue;           // something picked up, no longer there
    if (s.poly ? pointInPoly(wx, my, s.poly) : (wx >= s.x && wx <= s.x + s.w && my >= s.y && my <= s.y + s.h)) return s;
  }
  return null;
}

// item: something from their pockets, when the verb is Give (Give the towel to ...)
function useSpot(me, spot, verb, clickX, item) {
  if (item === 'volleyball' && verb === 'Use') { volleyAt(me, spot); return; }   // hit from where you stand (room6.js)
  const n = spot.npc;
  if (n && isKO(n) && verb !== 'Go') {                    // someone out cold (knockout.js)
    if (verb === 'What is') { say(me, spot.koDesc || n.name + " is out cold, snoring."); return; }
    const k = spot.koVerbs && spot.koVerbs[verb];
    walkTo(me, spot.walkX != null ? spot.walkX : clickX, spot.walkY != null ? spot.walkY : me.y,
           () => k ? k(me, item) : verb === 'Loot' ? say(me, "*pat pat*... Lint. A gum wrapper. Nothing I need. Sorry for the frisking.") : verb === 'Talk to' ? say(n, 'Zzzz...') : say(me, "I'll let " + (n.name === 'Rocker' || n.name === 'Painter' ? 'him' : n.name) + " sleep."));
    return;
  }
  let h = spot.verbs && spot.verbs[verb];
  if (!h && verb === 'Use') h = useFallback(spot, item);
  if (!h && verb === 'Loot' && n) h = me => say(me, "Go through their pockets? While they're WATCHING? ...Maybe if they were asleep.");
  const act = () => {
    if (h) h(me, item);
    else if (item) say(me, "I don't think it needs a " + ITEMS[item].name.toLowerCase() + ".");
    else if (verb !== 'Go') say(me, DEFAULT_LINES[verb] || "Nothing happens.");
  };
  if (me.carriedBy && spot.fromTop && verb !== 'What is') {   // someone up on a stack: the base walks everyone over
    walkTo(stackBase(me), spot.walkX, spot.walkY, act);
    return;
  }
  if (verb === 'What is' && !h) { say(me, spot.desc || "It's a " + spot.name.toLowerCase() + "."); return; }
  if (rooms[me.room].plan && spot.walk3) {                // (lookAt: someone to turn and face, once there)
    walkTo3(me, spot.walk3.x, spot.walk3.z, spot.lookAt ? () => { me.facing = spot.lookAt.x > me.x ? 1 : -1; me.depthDir = null; act(); } : act);
    return;
  }
  let wx = spot.walkX != null ? spot.walkX : clickX;
  const wy = spot.walkY != null ? spot.walkY : me.y;
  if (n && !n.roaming) {                                  // someone to deal with: stand beside them, not in front
    wx = besideX(me, n, wx, wy);
    walkTo(me, wx, wy, () => { me.facing = n.x > me.x ? 1 : -1; me.depthDir = null; act(); });   // turn to them
    return;
  }
  walkTo(me, wx, wy, act);
  if (spot.walkAim && me.targetX != null) me.aim = spot.walkAim;   // (keeps walkX up to date as the view pans)
}
// Where to stand to talk to someone: off to one side, so neither hides the other's face (the
// side you came from, unless that's off the room's floor).
function besideX(me, n, x, y) {
  if (n.at) placeNPC(n);
  const need = (charBounds(n).w + charBounds(me).w) / 2 * 0.9;
  if (Math.abs(x - n.x) >= need) return x;
  const fl = rooms[me.room].floor || {}, edge = (f, d) => typeof f === 'function' ? f(y) : f != null ? f : d;
  const lo = edge(fl.minX, 40) + 20, hi = edge(fl.maxX, (rooms[me.room].width || W) - 40) - 20;
  let side = Math.sign(me.x - n.x) || -1;
  if (n.x + side * need < lo || n.x + side * need > hi) side = -side;
  return n.x + side * need;
}

// people in the active room, back to front (not anyone hidden under the room service cart: penthouse.js)
function peopleInRoom() {
  const room = viewRoomId();
  return characters.filter(c => c.room === room && !c.inCar && !c.underCart && !c.inVent).sort((a, b) => (a.y - b.y) || (stackLevel(a) - stackLevel(b)));
}
// everyone to draw in the active room, back to front: the family, plus anyone on the move
// who's normally part of a room's picture (the guard, chasing someone)
function peopleToDraw() {
  const list = peopleInRoom(), room = viewRoomId();
  for (const n of NPCS) {
    if (!n.roaming || n.behindDesk || n.behindCart || n.room !== room) continue;
    const i = list.findIndex(c => c.y > n.y);
    list.splice(i < 0 ? list.length : i, 0, n);
  }
  if ((state.normanFree || NORMAN.loose) && NORMAN.room === room && !rooms[room].plan) {   // Norman, following someone (escape.js), or let out by the men in black (feast.js)
    const i = list.findIndex(c => c.y > NORMAN.y);
    list.splice(i < 0 ? list.length : i, 0, NORMAN);
  }
  return list;
}

function charAt(mx, my) {
  if (my >= SCENE_H) return null;
  const list = peopleInRoom();
  for (let i = list.length - 1; i >= 0; i--) {       // front-most first
    const b = charBounds(list[i]);
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return list[i];
  }
  return null;
}
