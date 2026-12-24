// Room 12, upstairs: the door at the back of the hall, with a gold star on it. Desiree Dazzle lives
// here, star of 'Moonlight Kiss' (one, two and three), and she cares a great deal more about being
// a star than about her son. Her son is the kid in the pool (pool.js), who won't get out: until
// somebody tips the scientist's piranhas in there (piranha.js), and he runs all the way up here
// yelling for her. She doesn't look up from her mirror.
// Its door is in the hall's back wall; inside, (like Room 2) the door is in this room's left wall.
// Built like Room 9 (the same box, MR).

const R12_DOOR = { d0: 55, d1: 125, h: 190 };              // in the left wall
const R12_HALL_AT = -260;                                   // its door along the hall's back wall (hall.js)
const R12_VANITY = { x0: 196, x1: 324, d0: 0, d1: 30, h: 70, m0: 96, m1: 204 };   // the dressing table, and its mirror (m0..m1 up the wall)
const R12_POSTERS = [{ x0: 360, x1: 452, title: 'MOONLIGHT', sub: 'KISS' }, { x0: 472, x1: 564, title: 'MOONLIGHT', sub: 'KISS II' }];
const R12_AWARD = { x0: 588, x1: 632, d0: 4, d1: 30, h: 88 };     // a pedestal, with her award on it
const R12_RING = { x: 650, d: 64 };                                // a ring light, on a stand
const R12_BED = { x0: 672, x1: 790, d: 100 };
const R12_BAG = { x0: 560, x1: 680, d0: 150, d1: 178 };            // the kid's sleeping bag, on the floor
const KID_HOME_AT = { x: 520, d: 152 };

const CELEB = {
  name: 'Desiree Dazzle', room: 'room12', at: { x: 350, d: 62 }, x: 0, y: 0, facing: -1, talks: 0, speechColor: '#ff9ad8',
  colors: { shirt: '#e8306a', pants: '#e8306a', robe: '#f8e0ec', robeTrim: '#f0a8c8', skin: '#f0c8b0', shoe: '#e8306a' },   // a fluffy pink robe over a sequined gown
  dims: makeDims({ head: 22, body: 46, upperArm: 26, lowerArm: 24, armW: 10, torsoW: 0.54, waist: 0.8, hand: 9,
                   thigh: 44, shin: 42, legW: 12, footW: 20, footH: 8 }),
  face: { style: 'classic', eyes: 'half', mouth: 'smirk', nose: 'button', shades: true, hair: { color: '#f4d870', kind: 'big' } },   // sunglasses, indoors, at night
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(CELEB);

const CELEB_TALK = [
  ["Hi! Have you seen a dog?", "A dog? Darling, I haven't noticed anything since 1998 that wasn't a camera. Do you want an autograph? Of course you do."],
  ["Who are you?", "WHO AM I?! I'm Desiree Dazzle! 'Moonlight Kiss'? 'Moonlight Kiss II'? 'Moonlight Kiss III: The Kissening'? ...Ugh. Children."],
  ["Is that your son down in the pool?", "Is he still down there? Good for him. He's very independent. I made sure of it. I was busy."],
  ["Isn't it a bit late for him to be swimming?", "Rules are for people who haven't been on the cover of a magazine, darling."],
  [null, "Do you think this light is flattering? Be honest. Actually, don't be honest. Be flattering."],
];
const CELEB_TALK_KID = [
  ["Your son nearly got eaten by piranhas!", "Mm-hm. Was there a photographer? No? Then it didn't really happen, did it, darling."],
  ["Aren't you worried about him?", "Of course I'm worried. I'm worried this robe makes me look like a pillow."],
  ["He's right there. He's scared.", "Sweetie, Mommy's rehearsing her surprised face. ...Was that it? Was THAT my surprised face? Oh, that was GOOD."],
  [null, "'I'd like to thank the Academy... my agent... and ME. Mostly me.'"],
];
const KID_HOME_TALK = [
  ["Are you okay?", "There were PIRANHAS in the pool! Real ones! With TEETH! And Mom didn't even look up."],
  ["What's your name?", "Brayden. Mom calls me 'Sweetie'. I think she forgot the other one."],
  ["Are you going back in the pool?", "NEVER. ...Okay, maybe tomorrow. If somebody takes the fish out."],
  [null, "Marco! ...Mom? MOM. Say Polo. ...She never says Polo."],
];
const KID_HOME_LINES = [
  [() => SWIMMER, "MOM! MOM! There are PIRANHAS in the POOL! Real ones! They almost ATE me!"],
  [() => CELEB, "Not now, sweetie. Mommy's rehearsing her acceptance speech. ...'I'd like to thank... ME.'"],
  [() => SWIMMER, "But they had TEETH!"],
  [() => CELEB, "So do I, darling. Very expensive ones. Now go sit on your sleeping bag. Mommy's working."],
];
// the kid has run all the way up here (piranha.js): he tells her about it, if anyone's here to see,
// or else the next time someone comes in
function kidGotHome() { if (activeChar().room === 'room12') playKidHome(); }
function playKidHome() {
  if (state.kidHomeSeen) return;
  setState({ kidHomeSeen: true });
  let t = 700;
  for (const [who, text] of KID_HOME_LINES) { setTimeout(() => { const n = who(); if (!isKO(n)) say(n, text); }, t); t += lineTime(text) * 1000 + 300; }
}

// ---------- the room ----------
function drawRoom12() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#5a3a48');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#8a4a62');               // walls: hot pink, gone dusky
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#8a4a62');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#9a5670');
  ctx.fillStyle = 'rgba(255,220,240,0.06)';                                           // a damask pattern, faintly
  for (let x = X0 + 20; x < X1; x += 40) for (let h = 30; h < H; h += 44) { const [px, py] = hallPt(x, h, 0); ctx.beginPath(); ctx.ellipse(px, py, 7, 10, 0, 0, Math.PI * 2); ctx.fill(); }
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#ece2e6');       // a white shag carpet
  { let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.fillStyle = 'rgba(200,180,190,0.5)'; for (let i = 0; i < 260; i++) { const [px, py] = hallPt(X0 + rnd() * (X1 - X0), 0, rnd() * (D + 40)); ctx.fillRect(px, py, 2, 2); } }
  mrTrim('#5a2a3a', '#f0d0dc');
  mrCorners();
  // the door to the hall, in the left wall
  mrQuad([[X0, 0, R12_DOOR.d0 - 5], [X0, 0, R12_DOOR.d1 + 5], [X0, R12_DOOR.h + 8, R12_DOOR.d1 + 5], [X0, R12_DOOR.h + 8, R12_DOOR.d0 - 5]], '#f0d8e0');
  mrQuad([[X0, 0, R12_DOOR.d0], [X0, 0, R12_DOOR.d1], [X0, R12_DOOR.h, R12_DOOR.d1], [X0, R12_DOOR.h, R12_DOOR.d0]], '#2e3b36');
  mrQuad([[X0, 0, R12_DOOR.d0], [X0, 0, R12_DOOR.d1], [X0, 98, R12_DOOR.d1], [X0, 98, R12_DOOR.d0]], '#33200f');
  mrQuad([[X0, 0, R12_DOOR.d0], [X0 + 66, 0, R12_DOOR.d0], [X0 + 66, R12_DOOR.h, R12_DOOR.d0], [X0, R12_DOOR.h, R12_DOOR.d0]], '#7a5030');
  // the dressing table, and its mirror, ringed with bulbs
  { const V = R12_VANITY, r = mrRect(V.x0 + 10, V.x1 - 10, V.m0, V.m1, 0);
    ctx.fillStyle = '#e8d8c0'; ctx.fillRect(r[0] - 10, r[1] - 10, r[2] + 20, r[3] + 20);
    const g = ctx.createLinearGradient(0, r[1], 0, r[1] + r[3]); g.addColorStop(0, '#b8c4d0'); g.addColorStop(1, '#8a96a4');
    ctx.fillStyle = g; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(r[0] + 12, r[1]); ctx.lineTo(r[0] + 40, r[1]); ctx.lineTo(r[0] + 8, r[1] + r[3]); ctx.lineTo(r[0], r[1] + r[3]); ctx.fill();
    for (let i = 0; i <= 5; i++) for (const y of [r[1] - 5, r[1] + r[3] + 5]) glow(() => circle(r[0] + r[2] * i / 5, y, 4, '#fff4d0'));
    for (let i = 1; i < 4; i++) for (const x of [r[0] - 5, r[0] + r[2] + 5]) glow(() => circle(x, r[1] + r[3] * i / 4, 4, '#fff4d0'));
    mrBox(V.x0, V.x1, V.d0, V.d1, V.h, '#f4ecf0', '#e8dce2', '#d8ccd2');
    for (const [x, col, h] of [[V.x0 + 20, '#e83a6a', 16], [V.x0 + 36, '#c8a0e8', 12], [V.x0 + 52, '#f0d040', 20], [V.x0 + 96, '#2a2a30', 10]]) {   // bottles, jars and a lipstick
      const [bx, by] = hallPt(x, V.h, 14), k = 1 / hallZ(14); ctx.fillStyle = col; ctx.fillRect(bx - 4 * k, by - h * k, 8 * k, h * k); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.strokeRect(bx - 4 * k, by - h * k, 8 * k, h * k);
    }
    const [hx, hy] = hallPt(V.x1 - 40, V.h, 15), k = 1 / hallZ(15);   // a hand mirror, face down
    ctx.fillStyle = '#e8c050'; ctx.beginPath(); ctx.ellipse(hx, hy - 2 * k, 12 * k, 4 * k, 0, 0, Math.PI * 2); ctx.fill(); }
  // posters: all of her
  for (const P of R12_POSTERS) {
    const r = mrRect(P.x0, P.x1, 98, 226, 0);
    ctx.fillStyle = '#d8b050'; ctx.fillRect(r[0] - 5, r[1] - 5, r[2] + 10, r[3] + 10);
    const g = ctx.createLinearGradient(0, r[1], 0, r[1] + r[3]); g.addColorStop(0, '#3a1030'); g.addColorStop(1, '#c8306a');
    ctx.fillStyle = g; ctx.fillRect(r[0], r[1], r[2], r[3]);
    const cx = r[0] + r[2] / 2;
    ctx.fillStyle = '#f4d870'; ctx.beginPath(); ctx.arc(cx, r[1] + r[3] * 0.38, r[2] * 0.22, 0, Math.PI * 2); ctx.fill();          // her hair...
    circle(cx, r[1] + r[3] * 0.4, r[2] * 0.14, '#f0c8b0');                                                                         // ...her face...
    ctx.fillStyle = '#1a1a20'; ctx.fillRect(cx - r[2] * 0.14, r[1] + r[3] * 0.37, r[2] * 0.28, r[3] * 0.04);                       // ...her sunglasses
    ctx.fillStyle = '#e8306a'; ctx.beginPath(); ctx.moveTo(cx - r[2] * 0.3, r[1] + r[3] * 0.75); ctx.quadraticCurveTo(cx, r[1] + r[3] * 0.48, cx + r[2] * 0.3, r[1] + r[3] * 0.75); ctx.fill();
    ctx.fillStyle = '#fff2c8'; ctx.font = 'bold ' + Math.round(r[2] * 0.15) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(P.title, cx, r[1] + r[3] * 0.1); ctx.fillText(P.sub, cx, r[1] + r[3] * 0.2);
    ctx.font = Math.round(r[2] * 0.09) + 'px sans-serif'; ctx.fillText('DESIREE DAZZLE', cx, r[1] + r[3] * 0.9);
  }
  // her award, on a pedestal
  { const A = R12_AWARD;
    mrBox(A.x0, A.x1, A.d0, A.d1, A.h, '#2a2a30', '#1a1a20', '#141418');
    const [sx, sy] = hallPt((A.x0 + A.x1) / 2, A.h, (A.d0 + A.d1) / 2), k = 1 / hallZ(17);
    glow(() => { ctx.fillStyle = '#f0c850'; ctx.fillRect(sx - 6 * k, sy - 8 * k, 12 * k, 8 * k); ctx.fillRect(sx - 3 * k, sy - 36 * k, 6 * k, 28 * k); circle(sx, sy - 40 * k, 5 * k, '#f0c850'); }); }
  // the ring light
  { const [bx, by] = hallPt(R12_RING.x, 0, R12_RING.d), k = 1 / hallZ(R12_RING.d), ty = by - 150 * k;
    ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 2.5 * k;
    for (const dx of [-16, 16]) { ctx.beginPath(); ctx.moveTo(bx + dx * k, by); ctx.lineTo(bx, by - 30 * k); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(bx, by - 30 * k); ctx.lineTo(bx, ty + 24 * k); ctx.stroke();
    glow(() => { ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.arc(bx, ty, 24 * k, 0, Math.PI * 2); ctx.stroke(); }); }
  // the bed: pink satin, heart-shaped pillows. (Hers.)
  mrBox(R12_BED.x0, R12_BED.x1, 0, 6, 96, '#e8c050', '#d8b040', '#b89030');
  mrBox(R12_BED.x0 - 2, R12_BED.x1 + 2, 6, R12_BED.d, 40, '#f0a8c8', '#d8789a', '#c8688a');
  for (const x of [R12_BED.x0 + 30, R12_BED.x0 + 80]) { const [px, py] = hallPt(x, 46, 22), k = 1 / hallZ(22);
    ctx.fillStyle = '#e8306a'; ctx.beginPath(); ctx.moveTo(px, py + 8 * k); ctx.bezierCurveTo(px - 18 * k, py - 4 * k, px - 8 * k, py - 16 * k, px, py - 6 * k); ctx.bezierCurveTo(px + 8 * k, py - 16 * k, px + 18 * k, py - 4 * k, px, py + 8 * k); ctx.fill(); }
  // and, on the floor: the kid's sleeping bag, a juice box, and a sad little pillow. (His.)
  { const B = R12_BAG;
    mrQuad([[B.x0, 1, B.d0], [B.x1, 1, B.d0], [B.x1, 1, B.d1], [B.x0, 1, B.d1]], '#3a6ac8');
    mrQuad([[B.x0 + 4, 2, B.d0 + 4], [B.x0 + 30, 2, B.d0 + 4], [B.x0 + 30, 2, B.d1 - 4], [B.x0 + 4, 2, B.d1 - 4]], '#f2f2ee');
    ctx.strokeStyle = '#f0d040'; ctx.lineWidth = 2; { const a = hallPt(B.x0 + 34, 2, B.d0 + 2), b = hallPt(B.x1 - 2, 2, B.d0 + 2); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const [jx, jy] = hallPt(B.x1 + 16, 0, B.d1 - 6), k = 1 / hallZ(B.d1); ctx.fillStyle = '#e87a2a'; ctx.fillRect(jx - 5 * k, jy - 14 * k, 10 * k, 14 * k); ctx.fillStyle = '#f2f2ee'; ctx.fillRect(jx + 1 * k, jy - 20 * k, 2 * k, 7 * k); }
  if (CELEB.room === 'room12') drawNPC(CELEB);
  if (SWIMMER.room === 'room12') drawNPC(SWIMMER);
}
function room12Lights(t) {
  const [lx, ly] = hallPt(480, 230, 100), v = mrRect(R12_VANITY.x0, R12_VANITY.x1, R12_VANITY.m0, R12_VANITY.m1, 0), [rx, ry] = hallPt(R12_RING.x, 150, R12_RING.d);
  return [{ x: lx, y: ly, r: 560, i: 0.55, c: [1.0, 0.85, 0.9] },
          { x: v[0] + v[2] / 2, y: v[1] + v[3] / 2, r: 240, i: 0.6, c: WARM },
          { x: rx, y: ry, r: 260, i: 0.6, c: [1.0, 0.98, 0.95] }];
}

// ---- the door, from the hall and from inside ----
function setRoom12Door(open) {
  setState({ room12DoorOpen: open });
  delete hallPics.back;                     // repaint the hall's back wall
}
function hallToRoom12(me) {
  if (!state.room12DoorOpen) { say(me, "The door is closed."); return; }
  me.room = 'room12';
  me.x = 110; me.y = 356; me.facing = 1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
  if (state.kidHome && !state.kidHomeSeen) playKidHome();
  else if (!CELEB.metOnce && !isKO(CELEB)) { CELEB.metOnce = true; setTimeout(() => say(CELEB, "No photos! ...Unless it's my good side. They're all my good side."), 900); }
}
function room12ToHall(me) {
  const p = hallAt3('back', R12_HALL_AT, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = 1; me.depthDir = 'toward';
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
function room12HallVerbs() {
  const open = me => {
    if (state.room12DoorOpen) { say(me, "It's already open."); return; }
    setRoom12Door(true);
    say(me, "*knock knock*... It's not locked.");
    if (!isKO(CELEB)) setTimeout(() => say(CELEB, "If you're from the magazine, you're LATE!"), 1400);
  };
  return {
    'Open': open, 'Push': open,
    'Close': me => { if (!state.room12DoorOpen) say(me, "It's already closed."); else setRoom12Door(false); },
    'Unlock': me => say(me, "It isn't locked."),
    'Go': hallToRoom12,
    'Read': me => say(me, "Room 12. A big gold star on the door, like a dressing room. Under it: 'NO AUTOGRAPHS. (UNLESS YOU ASK NICELY.)'"),
    'Talk to': me => say(me, "*knock knock* Hello?"),
  };
}
function room12HallDesc() {
  return state.room12DoorOpen ? "Room 12's door is open. There's a lot of very flattering light coming out."
                              : "Room 12. There's a big gold star on the door. Someone in there is singing scales. Badly.";
}
function paintRoom12Door(u, G) {                      // on the hall's wall picture
  ctx.fillStyle = '#2a180f'; ctx.fillRect(u - 58, G - 228, 116, 228);
  if (state.room12DoorOpen) {
    glow(() => { ctx.fillStyle = '#f0b8cc'; ctx.fillRect(u - 49, G - 219, 98, 219); });
    ctx.fillStyle = '#ece2e6'; ctx.fillRect(u - 49, G - 30, 98, 30);
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u - 49, G - 219, 16, 219); return true;
  }
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(u - 49, G - 219, 98, 219);
  ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 3;
  ctx.strokeRect(u - 38, G - 206, 76, 74); ctx.strokeRect(u - 38, G - 120, 76, 104);
  ctx.fillStyle = '#d9b44a'; ctx.beginPath(); ctx.arc(u + 36, G - 112, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();                                                                  // a big gold star
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; ctx.lineTo(u + Math.cos(a) * r, G - 170 + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('12', u, G - 168);
  glow(() => { ctx.fillStyle = '#ffc8dc'; ctx.fillRect(u - 49, G - 4, 98, 4); });   // a pink glow under the door
  return true;
}
// the hall's door spot for Room 12 (hall.js makes a plain one for each door: this makes it Room 12's)
{ const sp = rooms.upstairs.spots.find(s => s.door && s.door.room12);
  Object.defineProperty(sp, 'desc', { get: room12HallDesc, configurable: true });
  sp.suggest = () => (state.room12DoorOpen ? 'Go' : 'Open');
  sp.verbs = room12HallVerbs(); }

const r12Box = (o, x0, x1, h0, h1, d) => Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
  get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));
rooms.room12 = {
  label: 'Room 12', width: W, draw: drawRoom12, lights: room12Lights,
  ambient: [0.38, 0.32, 0.36], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    npcSpot(SWIMMER, { walkX: 470, walkY: 370, gone: () => SWIMMER.room !== 'room12',
      koDesc: "The kid's fast asleep on the floor. Still in his swim cap.",
      desc: "The kid from the pool, still dripping, still in his swim cap. He's looking at his mom. She's looking at herself.",
      verbs: { 'Talk to': me => converse(me, SWIMMER, KID_HOME_TALK),
               'Give': (me, item) => say(SWIMMER, item === 'duck' ? "MR. QUACKERS! ...He's the only one who listens to me." : item === 'towel' ? "Thanks! ...Mom never gives me a towel. She says it's 'off-brand'." : item === 'noodle' ? "Not now. I'm never swimming again. ...Until tomorrow." : "Is it a fish? Is it a FISH? ...Okay. Okay, good."),
               'Pick up': me => say(SWIMMER, "Hey! I'm not a baby!"), 'Push': me => say(SWIMMER, "Quit it!") } }),
    npcSpot(CELEB, { walkX: 430, walkY: 360, gone: () => CELEB.room !== 'room12',
      koDesc: "Desiree Dazzle, out cold, in a very elegant heap. Even asleep she's holding her chin up.",
      get desc() { return "Desiree Dazzle, the movie star. Pink feather robe, sunglasses, at night, indoors. She's blowing kisses at the mirror." + (state.kidHome ? " Not at her son, though." : ""); },
      verbs: { 'Talk to': me => converse(me, CELEB, state.kidHome ? CELEB_TALK_KID : CELEB_TALK),
               'Give': (me, item) => say(CELEB, item === 'spraytan' ? "Darling, I have PEOPLE for that." : item === 'cake' ? "Carbs?! Get that away from me!" : item === 'piranhas' ? "Do they come in a smaller size? For a handbag?" : "Is it jewelry? No? Then give it to my assistant. I don't have an assistant. Leave it in the hall."),
               'Push': me => say(CELEB, "Hands OFF the robe! It's vintage!"), 'Pull': me => say(CELEB, "Hands OFF the robe! It's vintage!"),
               'Pick up': me => say(CELEB, "Security! ...Oh, right. I fired security.") } }),
    r12Box({ name: 'Mirror', walkX: 300, walkY: 352,
      desc: "A dressing-table mirror ringed with light bulbs, like backstage. Lipstick on it says: 'YOU ARE A STAR'.",
      verbs: { 'Use': me => say(me, "I look... tired. Nobody in this motel ever sleeps."), 'Read': me => say(me, "'YOU ARE A STAR.' Underneath, smaller: 'and so is Brayden'. That's been half rubbed off.") } },
      R12_VANITY.x0, R12_VANITY.x1, R12_VANITY.m0 - 10, R12_VANITY.m1 + 10, 0),
    ...R12_POSTERS.map(P => r12Box({ name: 'Poster', walkX: (P.x0 + P.x1) / 2, walkY: 352,
      desc: "A movie poster: '" + P.title + ' ' + P.sub + "', starring Desiree Dazzle. Signed. By her. To herself.",
      verbs: { 'Read': me => say(me, "'To Desiree. You were AMAZING. Love, Desiree.'"), 'Pick up': me => say(CELEB, "Don't touch the art!") } },
      P.x0, P.x1, 98, 226, 0)),
    r12Box({ name: 'Award', walkX: 610, walkY: 352,
      desc: "A gold statuette on a pedestal. The plaque says 'BEST ACTRESS - REGIONAL - RUNNER-UP'.",
      verbs: { 'Pick up': me => say(CELEB, "PUT. IT. DOWN. ...You didn't pick it up? Good. Keep not picking it up."), 'Read': me => say(me, "'BEST ACTRESS. TRI-COUNTY FILM FESTIVAL. RUNNER-UP.' ...There's a lot of polish on the word ACTRESS.") } },
      R12_AWARD.x0, R12_AWARD.x1, 0, R12_AWARD.h + 50, R12_AWARD.d1),
    r12Box({ name: 'Ring light', walkX: R12_RING.x, walkY: 356,
      desc: "A big round light on a stand, for selfies. It's very bright, and pointed at the mirror.",
      verbs: { 'Turn off': me => say(CELEB, "Turn that back-- you didn't turn it off? Don't. I'll look like a NORMAL PERSON."), 'Use': me => say(me, "*click*... Wow. I've never looked so... evenly lit.") } },
      R12_RING.x - 30, R12_RING.x + 30, 0, 180, R12_RING.d),
    { name: 'Bed', get poly() { return [hallPt(R12_BED.x0, 96, 0), hallPt(R12_BED.x1, 96, 0), hallPt(R12_BED.x1 + 2, 0, R12_BED.d), hallPt(R12_BED.x0 - 2, 0, R12_BED.d)]; },
      walkX: 720, walkY: 352,
      desc: "A big bed, all pink satin and heart-shaped pillows. Just the one bed.",
      verbs: { 'Go': me => say(CELEB, "OFF the satin!"), 'Pick up': me => say(me, "I'd better not touch anything heart-shaped.") } },
    { name: 'Sleeping bag', get poly() { const B = R12_BAG; return [hallPt(B.x0, 0, B.d0), hallPt(B.x1, 0, B.d0), hallPt(B.x1, 0, B.d1), hallPt(B.x0, 0, B.d1)]; },
      walkX: 620, walkY: 372,
      desc: "A sleeping bag on the floor, with a little pillow and a juice box. The kid's, I'm guessing.",
      verbs: { 'Pick up': me => say(me, "It's his. He doesn't have much. I'll leave it."), 'Go': me => say(me, "I'm not sleepy. And it's tiny.") } },
    { name: 'Door', get poly() { return [hallPt(MR.X0, 0, R12_DOOR.d0), hallPt(MR.X0, 0, R12_DOOR.d1), hallPt(MR.X0, R12_DOOR.h, R12_DOOR.d1), hallPt(MR.X0, R12_DOOR.h, R12_DOOR.d0)]; },
      walkX: 110, walkY: 352, suggest: 'Go',
      desc: "The door back out to the hall.",
      verbs: { 'Go': room12ToHall } },
  ],
};
