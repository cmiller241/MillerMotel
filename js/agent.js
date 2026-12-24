// The other ending. Norman ate the men in black's hard drive (the security tape: security.js), and
// what goes in must come out. If he's out of his crate and following someone, and they walk him into
// Room 4 while Harold's there and awake, Norman does his business right there on the carpet, and in it,
// shining: the microchip from the drive. Give it to Harold, and he isn't a preacher at all: he's a
// federal agent who's been after those two terrorists for months. The family (and Norman) saved America.

ITEMS.microchip = {
  name: 'Microchip', wscale: 0.45, the: 'the microchip',
  desc: "A tiny microchip, out of the men in black's hard drive. It says TOP SECRET on it. It is still... warm.",
  read: "In tiny letters: 'TOP SECRET. PROPERTY OF THE UNITED STATES GOVERNMENT.' ...And a little bit of Norman.",
  verbs: { 'Talk to': me => say(me, "So YOU'RE what all the fuss is about."),
           'Use': me => say(me, "I don't have anything to plug it into. Harold seemed awfully interested in Norman, though...") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.fillStyle = '#2a7a3a'; ctx.fillRect(-16, -26, 32, 22); ctx.strokeRect(-16, -26, 32, 22);   // the board
    ctx.fillStyle = '#1a1a1e'; ctx.fillRect(-8, -21, 16, 12);                                        // the chip
    ctx.fillStyle = '#e8c040';
    for (let k = 0; k < 4; k++) { ctx.fillRect(-7 + k * 4, -24, 2, 3); ctx.fillRect(-7 + k * 4, -9, 2, 3); }   // gold pins
    ctx.fillRect(-16, -8, 32, 3);
    ctx.fillStyle = 'rgba(110,70,30,0.7)'; ctx.beginPath(); ctx.ellipse(10, -8, 7, 4, 0.3, 0, Math.PI * 2); ctx.fill();   // (a smudge of where it's been)
  },
};

// ---------- the poop ----------
function poopAt() { const p = state.poopAt || { x: 0, y: 0 }; return { x: p.x, y: p.y, k: scaleAt('room4', p.y) }; }
function drawPoop() {
  if (!state.poopAt) return;
  drawPoopPile(poopAt, 'microchip');
}
// a pile, at p() ({x, y, k}), with something shiny in it (until it's taken), and the stink wafting up
function drawPoopPile(at, item) {
  const { x, y, k } = at(), s = k * 1.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
  for (const [ox, oy, rx, ry, c] of [[0, -4, 18, 7, '#5a3418'], [1, -11, 13, 6, '#6a3e1e'], [2, -17, 8, 5, '#7a4824'], [4, -22, 3.5, 3, '#7a4824']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,15,5,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.restore();
  if (!state.taken[item]) drawWorldItem(item, () => { const p = at(); return { x: p.x + 4 * p.k, y: p.y - 12 * p.k, k: p.k }; });
  live(() => {                                                       // the stink, wafting up
    const p = at();
    ctx.save(); ctx.strokeStyle = 'rgba(160,190,90,0.55)'; ctx.lineWidth = 2 * p.k;
    for (let i = 0; i < 3; i++) {
      const u = (tNow * 0.5 + i / 3) % 1, x0 = p.x + (i - 1) * 9 * p.k, y0 = p.y - (24 + u * 40) * p.k;
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.beginPath(); ctx.moveTo(x0, y0 + 10 * p.k);
      ctx.bezierCurveTo(x0 + 6 * p.k, y0 + 5 * p.k, x0 - 6 * p.k, y0 - 2 * p.k, x0, y0 - 8 * p.k); ctx.stroke();
    }
    ctx.restore();
  });
}
{ const draw = rooms.room4.draw;
  rooms.room4.draw = function () { draw.apply(this, arguments); drawPoop(); }; }
rooms.room4.spots.unshift(
  itemSpot('microchip', () => { const p = poopAt(); return { x: p.x + 4 * p.k, y: p.y - 12 * p.k, k: p.k }; }, () => ({ x: poopAt().x + 50, y: poopAt().y + 6 }), {
    gone: () => !state.poopAt || !!state.taken.microchip,
    desc: "Something small and shiny, poking out of Norman's... gift. It's a microchip!",
    verbs: { 'Pick up': me => { say(me, "Ew. Ew. EW. EWWWW. ...Okay. Got it."); setTimeout(() => pickUpItem(me, 'microchip'), 1800); },
             'Pull': me => { say(me, "Ew. Ew. EW. EWWWW. ...Okay. Got it."); setTimeout(() => pickUpItem(me, 'microchip'), 1800); } } }),
  { name: 'Poop', gone: () => !state.poopAt,
    get x() { const p = poopAt(); return p.x - 26 * p.k; }, get y() { const p = poopAt(); return p.y - 30 * p.k; },
    get w() { return 52 * poopAt().k; }, get h() { return 34 * poopAt().k; },
    get walkX() { return poopAt().x + 50; }, get walkY() { return poopAt().y + 6; },
    get desc() { return state.taken.microchip ? "Norman's... gift. Minus one microchip." : "Norman's... gift. Something in there is shining."; },
    verbs: { 'Pick up': me => say(me, state.taken.microchip ? "No. I already went in there once. ONCE." : "There's something shiny in there. ...I'm going to have to, aren't I."),
             'Push': me => say(me, "With what? My SHOE? No."), 'Talk to': me => say(me, "...I'm not even going to dignify that.") } },
);

// ---------- Norman does his business (a cutscene) ----------
const POOP_LINES = {
  bless: "Well, bless my soul! What a magnificent dog! ...Oh, dear. He's got that look.",
  no: "Norman? Norman, NO. Not here. NOT HERE!",
  strain: "Hnnnnngh...",
  plop: "*PLOP*",
  sorry: "I am SO sorry, Harold!",
  fine: "Oh, think nothing of it, friend. It's only carpet. It's seen worse. ...Not much worse.",
  shiny: "...Wait. What's that shiny thing in there?",
};
function poopReady() {
  const n = NORMAN, c = n.follow;
  return state.normanFree && !state.poopAt && !state.feastDone && c && !state.gameWon && n.room === 'room4' && c.room === 'room4' && c.targetX === null
         && !isDown(c) && watching(HAROLD, 'room4') && tNow - (n.since || 0) > 3.5 && !HAROLD.speech && !c.speech;   // (once hellos are over)
}
function startPoop() {
  giveItemId = null; currentVerb = 'Go';
  NORMAN.hold = true;
  cutscene = { kind: 'poop', step: 'bless', timer: 0.8, focus: null, who: NORMAN.follow };
}
function updatePoop(dt) {
  const cs = cutscene, n = NORMAN, me = cs.who;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  const line = (who, key, next, extra = 0) => { say(who, POOP_LINES[key]); cs.step = next; cs.timer = lineTime(POOP_LINES[key]) + extra; };
  switch (cs.step) {
    case 'bless': HAROLD.facing = n.x > HAROLD.x ? 1 : -1; line(HAROLD, 'bless', 'no'); return;
    case 'no': line(me, 'no', 'strain'); return;
    case 'strain': n.squat = true; n.moving = false; line(n, 'strain', 'plop', 0.6); return;
    case 'plop': {
      const k = scaleAt('room4', n.y);
      setState({ poopAt: { x: n.x - (n.f || 1) * 34 * k, y: n.y + 2 } });
      playPlop();
      line(n, 'plop', 'sorry', 0.4);
      return;
    }
    case 'sorry': n.squat = false; line(me, 'sorry', 'fine'); return;
    case 'fine': line(HAROLD, 'fine', 'shiny'); return;
    case 'shiny': line(me, 'shiny', 'done'); return;
    case 'done': n.hold = false; cutscene = null; return;
  }
}
function playPlop() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.3);
}

// ---------- Harold, who isn't who he says he is ----------
// [who ('me' / 'norman' / Harold), the line]: the whole monologue, one line after another
// (the hard drive, if the men in black got it back and it was pulled out of their pockets: feast.js)
function agentLines(id) {
  const drive = id === 'harddrive', it = drive ? 'drive' : 'chip';
  const L = [
    [HAROLD, "Is that... Merciful heavens. Is that the " + it.toUpperCase() + "?!"],
    ['me', drive ? "Norman ate it. Then he, um... gave it back. Then those two took it, and I took it right back off them. With a magnet."
                 : "Norman ate it. In the penthouse. And then he, um... gave it back."],
    [HAROLD, "Friend, you have no idea what you've just done. Thank you. From the bottom of my heart: thank you."],
    [HAROLD, "I suppose there's no harm in telling you now. I'm not a preacher. Harold isn't even my real name."],
    [HAROLD, "I'm a federal agent. Undercover. I've been on the trail of those two men in the penthouse for eight long months."],
    [HAROLD, "They're terrorists. The worst kind there is: the patient kind. They stole that " + it + " right out from under the government's nose."],
    [HAROLD, "Everything's on it. Codes. Plans. Names. In the wrong hands, it would have brought this whole country to its knees."],
    [HAROLD, "I've been sitting in this room for three days, praying for a chance to get it off them. " + (drive ? "And you just... pulled it right out of their pockets." : "And your dog just... carried it out of there. Inside him.")],
  ];
  if (state.ventGassed) L.push([HAROLD, "I'll be needing my knockout gas back, too. ...Though I hear it was put to very good use."]);
  L.push([HAROLD, state.thugsDead ? "There's a team on its way. As for those two upstairs... I'm told they won't be troubling anybody, ever again."
                 : state.feastDone ? "There's a team on its way. Those two walked out of here thinking they still had it. They'll lead us straight to their boss."
                                   : "There's a team on its way. Those two won't be leaving this motel, except in handcuffs."],
         [HAROLD, "You, and your family, and that magnificent, slightly smelly dog... you saved America tonight."],
         ['me', "We... saved AMERICA?! Norman, you saved AMERICA!"],
         ['norman', "WOOF! WOOF! WOOF!"],
         [HAROLD, "God bless you, friend. And God bless that dog."]);
  if (!state.normanFree) {                       // (he's still up in his crate: feast.js)
    L.splice(L.length - 4, 0, [HAROLD, "And don't you worry about your dog. My team will have him out of that penthouse in five minutes flat."]);
    L.splice(L.length - 3, 2, ['me', "We... saved AMERICA?! Wait till Norman hears about this!"]);
  }
  return L;
}
function startAgent(me, id = 'microchip') {
  me.items.splice(me.items.indexOf(id), 1);
  giveItemId = null; currentVerb = 'Go';
  NORMAN.hold = true;
  cutscene = { kind: 'agent', i: 0, timer: 0.3, focus: null, who: me, lines: agentLines(id) };
}
function updateAgent(dt) {
  const cs = cutscene;
  if (cs.timer > 0) { cs.timer -= dt; return; }
  if (cs.i >= cs.lines.length) {
    cutscene = null; NORMAN.hold = false;
    endingAt = tNow;
    setState({ gameWon: true, endingKind: 'agent' });
    return;
  }
  const [who, text] = cs.lines[cs.i++], c = who === 'me' ? cs.who : who === 'norman' ? NORMAN : who;
  say(c, text);
  if (c === NORMAN) playYip(3);
  cs.timer = lineTime(text) + 0.3;
}
