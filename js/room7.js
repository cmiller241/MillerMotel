// Room 7, upstairs: what the hall used to call the linen closet. Three Twilight fans, here early for
// the Twilight convention the motel's holding in a few days, rewatching all the movies to get ready.
// All three are goths, each their own kind, dressed as their favourite: Tyler, a Victorian goth, as
// Edward (deathly pale, a long black coat, a LOT of body glitter); Dakota, a punk goth, as Jacob (a ripped
// black tee with a wolf-paw print, spiked collar, wolf ears); and Becca, a soft goth, as Bella (a plum-and-black
// flannel, plum lipstick, the apple).
// They argue Team Edward against Team Jacob, and never finish. Adriana LOVES it: she gets her own
// lines with all three. (Nothing here for the plot yet.)
// Its door is on the hall's left wall, so (like Room 4) the door is in this room's right wall.
// Built like Room 9 (the same box, MR).

const R7_HALL_AT = 650;                                     // its door along the hall's left wall (hall.js)
const R7_DOOR = { d0: 55, d1: 125, h: 190 };                // in the right wall
const R7_MURAL = { x0: 196, x1: 520, h0: 70, h1: 196 };     // a misty pine forest, painted on a bedsheet
const R7_BED = { x0: 640, x1: 790, d: 96 };
const R7_TV = { x: 300, d: 190 };                           // the TV, out front where we can't see it: just its flickering blue glow
const R7_TABLE = { x0: 548, x1: 608, d0: 6, d1: 36, h: 46 };   // candles

const TWI_FAN = (name, at, colors, face, dims) => ({
  name, room: 'room7', at, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#e0d0f0', colors, face,
  dims: makeDims(Object.assign({ head: 22, body: 45, upperArm: 26, lowerArm: 24, armW: 10, torsoW: 0.5, waist: 0.86, hand: 9,
                                 thigh: 42, shin: 40, legW: 12, footW: 22, footH: 8 }, dims || {})),
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
});
const EDWARD_FAN = TWI_FAN('Tyler', { x: 272, d: 78 },
  { shirt: '#5a1020', pants: '#141418', skin: '#f6f0ee', shoe: '#0e0e10', coat: '#141418' },          // Victorian goth: a long black frock coat over a blood-red waistcoat, deathly pale
  { style: 'classic', eyes: 'half', brows: 'worried', mouth: 'flat', nose: 'button', lips: '#3a1428', liner: 'rgba(40,16,36,0.55)',
    hair: { color: '#14101a', kind: 'slick' } });                                                    // black hair, combed back; dark lips; brooding
const JACOB_FAN = TWI_FAN('Dakota', { x: 500, d: 92 },
  { shirt: '#18161a', pants: '#1a1a1e', skin: '#b47a52', shoe: '#0e0e10' },                           // punk goth: a ripped black tee, ripped black jeans, big black boots
  { style: 'classic', eyes: 'open', mouth: 'smirk', nose: 'button', liner: 'rgba(10,8,10,0.6)', hair: { color: '#0e0c0e', kind: 'long' } },
  { torsoW: 0.56, upperArm: 27, armW: 12 });
const BELLA_FAN = TWI_FAN('Becca', { x: 390, d: 122 },
  { shirt: '#3a1e3e', pants: '#141418', skin: '#f2e2da', shoe: '#2a1a2e', longSleeves: true, cuff: '#7a4a8a' },   // soft goth: Bella's flannel, done in plum and black; black jeans
  { style: 'classic', eyes: 'open', brows: 'worried', mouth: 'flat', nose: 'button', lips: '#6a1e5a', liner: 'rgba(90,40,110,0.5)',
    hair: { color: '#1e1418', kind: 'long', highlight: '#6a3a8a' } });                                   // long dark hair with purple streaks
const TWI_FANS = [EDWARD_FAN, JACOB_FAN, BELLA_FAN];
NPCS.push(...TWI_FANS);
HOTEL_ROOMS.push('room7');                                  // (the knockout gas gets in here too: knockout.js)

// ---------- the room ----------
function drawRoom7() {
  const { X0, X1, H, D } = MR;
  mrQuad([[X0, H, 0], [X1, H, 0], [X1, H, D], [X0, H, D]], '#3a3a40');               // ceiling
  mrQuad([[X0, 0, 0], [X0, H, 0], [X0, H, D], [X0, 0, D]], '#4e5a58');               // walls: a grey-green, gloomy (on purpose)
  mrQuad([[X1, 0, 0], [X1, H, 0], [X1, H, D], [X1, 0, D]], '#4e5a58');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0]], '#58645f');
  mrQuad([[X0, 0, 0], [X1, 0, 0], [X1, 0, D + 40], [X0, 0, D + 40]], '#3e3a3a');       // dark carpet
  mrTrim('#2e2a28', '#6a7470');
  mrCorners();

  // the forest, on a bedsheet pinned to the back wall: pines fading into the mist
  { const M = R7_MURAL, r = mrRect(M.x0, M.x1, M.h0, M.h1, 0);
    const g = ctx.createLinearGradient(0, r[1], 0, r[1] + r[3]); g.addColorStop(0, '#c8d0d0'); g.addColorStop(1, '#8a9a96');
    ctx.fillStyle = g; ctx.fillRect(r[0], r[1], r[2], r[3]);
    for (const [row, col, sc] of [[0, '#7a8a86', 0.6], [1, '#4a5e58', 0.8], [2, '#24342e', 1]]) {
      for (let i = 0; i < 9; i++) {
        const tx = r[0] + ((i * 61 + row * 23) % r[2]), base = r[1] + r[3], th = (40 + ((i * 37 + row * 11) % 40)) * sc * (r[3] / 126);
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(tx, base - th); ctx.lineTo(tx + th * 0.32, base); ctx.lineTo(tx - th * 0.32, base); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(230,236,236,0.25)'; ctx.fillRect(r[0], r[1] + r[3] * 0.55, r[2], r[3] * 0.2);   // a band of mist
    ctx.fillStyle = '#d8d0b0'; for (const x of [r[0] + 3, r[0] + r[2] - 7]) ctx.fillRect(x, r[1] - 2, 4, 4); }   // drawing pins
  // felt banners over it: one for each team
  for (const [x0, x1, text, bg, fg] of [[200, 352, 'TEAM EDWARD', '#18181c', '#d8dce4'], [368, 520, 'TEAM JACOB', '#7a2a1e', '#f0d8a8']]) {
    const r = mrRect(x0, x1, 204, 236, 0);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0] + r[2], r[1]); ctx.lineTo(r[0] + r[2] - 10, r[1] + r[3] / 2); ctx.lineTo(r[0] + r[2], r[1] + r[3]); ctx.lineTo(r[0], r[1] + r[3]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = fg; ctx.font = 'bold ' + Math.round(r[3] * 0.5) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, r[0] + r[2] / 2 - 4, r[1] + r[3] / 2 + 1);
  }
  // fairy lights along the top of the back wall
  live(() => { for (let i = 0; i < 26; i++) {
    const x = MR.X0 + 16 + i * (MR.X1 - MR.X0 - 32) / 25, [px, py] = hallPt(x, 238 + Math.sin(i * 0.9) * 4, 0), on = Math.sin(tNow * 2 + i * 1.7) > -0.6;
    glow(() => circle(px, py, 2.4, on ? (i % 2 ? '#fff0c0' : '#c8e0ff') : '#5a5a50'));
  } });

  // a little table of candles
  mrBox(R7_TABLE.x0, R7_TABLE.x1, R7_TABLE.d0, R7_TABLE.d1, R7_TABLE.h, '#2a2224', '#3a2e30', '#221a1c');
  for (const [x, h] of [[560, 16], [576, 22], [594, 12]]) {
    const [cx, cy] = hallPt(x, R7_TABLE.h, 20), k = 1 / hallZ(20);
    ctx.fillStyle = '#c8202a'; ctx.fillRect(cx - 3 * k, cy - h * k, 6 * k, h * k);
    glow(() => { ctx.fillStyle = '#ffc860'; ctx.beginPath(); ctx.ellipse(cx, cy - (h + 4) * k, 2.2 * k, 4 * k, 0, 0, Math.PI * 2); ctx.fill(); });
  }
  // the bed: black and red, an apple on the pillow
  mrBox(R7_BED.x0, R7_BED.x1, 0, 6, 92, '#1a1a1e', '#24242a', '#141418');
  mrBox(R7_BED.x0 - 2, R7_BED.x1 + 2, 6, R7_BED.d, 40, '#2a2a30', '#8a1e24', '#6a161c');
  { const [ax, ay] = hallPt(R7_BED.x0 + 40, 44, 26), k = 1 / hallZ(26);
    circle(ax, ay - 6 * k, 7 * k, '#c81e24'); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(ax - 2.5 * k, ay - 8.5 * k, 2 * k, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.moveTo(ax, ay - 12 * k); ctx.lineTo(ax + 2 * k, ay - 16 * k); ctx.stroke(); }

  // the door to the hall, in the right wall
  mrQuad([[X1, 0, R7_DOOR.d0 - 5], [X1, 0, R7_DOOR.d1 + 5], [X1, R7_DOOR.h + 8, R7_DOOR.d1 + 5], [X1, R7_DOOR.h + 8, R7_DOOR.d0 - 5]], '#b8c0bc');
  if (state.room7DoorOpen) {
    mrQuad([[X1, 0, R7_DOOR.d0], [X1, 0, R7_DOOR.d1], [X1, R7_DOOR.h, R7_DOOR.d1], [X1, R7_DOOR.h, R7_DOOR.d0]], '#2e3b36');
    mrQuad([[X1, 0, R7_DOOR.d0], [X1, 0, R7_DOOR.d1], [X1, 98, R7_DOOR.d1], [X1, 98, R7_DOOR.d0]], '#33200f');
    mrQuad([[X1, 0, R7_DOOR.d0], [X1 - 66, 0, R7_DOOR.d0], [X1 - 66, R7_DOOR.h, R7_DOOR.d0], [X1, R7_DOOR.h, R7_DOOR.d0]], '#5a3a22');
  } else {
    mrQuad([[X1, 0, R7_DOOR.d0], [X1, 0, R7_DOOR.d1], [X1, R7_DOOR.h, R7_DOOR.d1], [X1, R7_DOOR.h, R7_DOOR.d0]], '#5a3a22');
    const [kx, ky] = hallPt(X1, 92, R7_DOOR.d1 - 10); circle(kx, ky, 4, '#d9b44a');
  }

  // the three of them (back to front)
  for (const n of [...TWI_FANS].sort((a, b) => a.at.d - b.at.d)) if (n.room === 'room7' && !n.roaming) drawNPC(n);
  // Tyler's glitter, catching the light; Becca's apple
  live(() => {
    if (EDWARD_FAN.room === 'room7' && !isKO(EDWARD_FAN)) { placeNPC(EDWARD_FAN);
      const s = charScale(EDWARD_FAN), d = EDWARD_FAN.dims, top = EDWARD_FAN.y - d.height * s;
      for (let i = 0; i < 9; i++) { const u = (tNow * 1.3 + i * 0.37) % 1; if (u > 0.35) continue;
        const gx = EDWARD_FAN.x + Math.sin(i * 7.1) * d.body * 0.45 * s, gy = top + (8 + (i * 13) % (d.height * 0.55)) * s, r = Math.sin(u / 0.35 * Math.PI) * 3.5;
        glow(() => { ctx.fillStyle = '#ffffff'; ctx.fillRect(gx - r, gy - 0.6, r * 2, 1.2); ctx.fillRect(gx - 0.6, gy - r, 1.2, r * 2); }); } }
    if (JACOB_FAN.room === 'room7' && !isKO(JACOB_FAN)) { placeNPC(JACOB_FAN);       // Dakota's tee: a red wolf-paw print, a rip and a safety pin
      const s = charScale(JACOB_FAN), d = JACOB_FAN.dims, cx = JACOB_FAN.x, sh = JACOB_FAN.y - (d.footH + d.shin + d.thigh + d.body) * s;
      circle(cx, sh + 22 * s, 4.2 * s, '#8a1a1e');
      for (const [tx, ty] of [[-5, 15.5], [-1.8, 13.5], [1.8, 13.5], [5, 15.5]]) circle(cx + tx * s, sh + ty * s, 1.7 * s, '#8a1a1e');
      ctx.strokeStyle = '#3a3640'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 8 * s, sh + 31 * s); ctx.lineTo(cx - 5 * s, sh + 33 * s); ctx.lineTo(cx - 2 * s, sh + 31.5 * s); ctx.stroke();
      ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(cx + 4 * s, sh + 30 * s); ctx.lineTo(cx + 9 * s, sh + 33 * s); ctx.stroke(); }
    if (JACOB_FAN.room === 'room7' && !isKO(JACOB_FAN)) {                             // ...his spiked collar, and wolf ears on a headband
      const s = charScale(JACOB_FAN), d = JACOB_FAN.dims, cx = JACOB_FAN.x, sh = JACOB_FAN.y - (d.footH + d.shin + d.thigh + d.body) * s, top = JACOB_FAN.y - d.height * s;
      ctx.fillStyle = '#141416'; ctx.fillRect(cx - 7 * s, sh - 3 * s, 14 * s, 3.5 * s);
      ctx.fillStyle = '#d8dce4'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 2.8 * s - 1.2 * s, sh + 0.5 * s); ctx.lineTo(cx + i * 2.8 * s, sh + 3 * s); ctx.lineTo(cx + i * 2.8 * s + 1.2 * s, sh + 0.5 * s); ctx.fill(); }
      solid(() => { for (const sd of [-1, 1]) { ctx.fillStyle = '#1a1416'; ctx.beginPath(); ctx.moveTo(cx + sd * 4 * s, top + 4 * s); ctx.lineTo(cx + sd * 11 * s, top - 9 * s); ctx.lineTo(cx + sd * 15 * s, top + 6 * s); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#6a4a4a'; ctx.beginPath(); ctx.moveTo(cx + sd * 7 * s, top + 4 * s); ctx.lineTo(cx + sd * 11 * s, top - 4 * s); ctx.lineTo(cx + sd * 13 * s, top + 5 * s); ctx.closePath(); ctx.fill(); } }); }
    if (BELLA_FAN.room === 'room7' && !isKO(BELLA_FAN)) { placeNPC(BELLA_FAN);
      const s = charScale(BELLA_FAN), d = BELLA_FAN.dims, hx = BELLA_FAN.x + (d.body * 0.5 + 6) * s, hy = BELLA_FAN.y - (d.footH + d.shin + d.thigh + 2) * s;   // in her hand, at her side
      solid(() => { circle(hx, hy, 6 * s, '#c81e24'); ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(hx, hy - 6 * s); ctx.lineTo(hx + 2 * s, hy - 10 * s); ctx.stroke(); }); }
  });
}
function room7Lights(t) {
  const [cx, cy] = hallPt(576, R7_TABLE.h + 30, 20), [tx, ty] = hallPt(R7_TV.x, 80, R7_TV.d), [fx, fy] = hallPt(480, 238, 0);
  const tv = 0.55 + 0.25 * Math.sin(t * 3.1) * Math.sin(t * 1.3 + 1);                   // the movie, flickering: lots of moody close-ups
  return [{ x: cx, y: cy, r: 300, i: 0.75 * flicker(41, t), c: CANDLE }, { x: tx, y: ty - 60, r: 420, i: tv, c: [0.55, 0.65, 0.9] },
          { x: fx, y: fy, r: 380, i: 0.35, c: WARM }];
}

// ---------- the door, from the hall and from inside ----------
function setRoom7Door(open) {
  setState({ room7DoorOpen: open });
  delete hallPics.left;                     // repaint the hall's left wall
}
const R7_ENTER = {
  Adriana: "OH. MY. GOSH. It's EDWARD! And JACOB! And BELLA! ...This is the best motel EVER!",
  Dad: "Is it... Halloween in here?",
  Mom: "Is that glitter? On EVERYTHING?",
  Anthony: "Why is that guy so shiny?",
  Ava: "Are those... costumes? Is this a party?",
};
function hallToRoom7(me) {
  me.room = 'room7';
  me.x = 850; me.y = 356; me.facing = -1;
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  if (me === activeChar()) snapCamera();
  syncRiders();
  const seen = state.room7Seen || {};
  if (!seen[me.name] && TWI_FANS.some(n => n.room === 'room7' && !isKO(n))) {
    setState({ room7Seen: Object.assign({}, seen, { [me.name]: true }) });
    setTimeout(() => {
      say(me, R7_ENTER[me.name] || "Whoa.");
      afterSpeech(me, () => say(BELLA_FAN, me.name === 'Adriana' ? "A FAN! Oh, come in, come in! We're on the third one! There are snacks!" : "Shh! This is the best part! ...They're all the best part."));
    }, 700);
  }
}
function room7ToHall(me) {
  const p = hallAt3('left', R7_HALL_AT, 0, 70);
  me.room = 'upstairs';
  me.p3 = { x: p[0], z: p[2] };
  me.targetX = me.targetY = null; me.path = me.path3 = null;
  me.facing = 1;
  if (me === activeChar()) snapCamera();
  syncHallPerson(me);
  syncRiders();
}
function room7HallVerbs() {
  return {
    'Open': me => { if (state.room7DoorOpen) say(me, "It's already open."); else { setRoom7Door(true); say(me, "It's not locked. ...Somebody in there is yelling about sparkles."); } },
    'Close': me => { if (!state.room7DoorOpen) say(me, "It's already closed."); else setRoom7Door(false); },
    'Go': me => (state.room7DoorOpen ? hallToRoom7(me) : say(me, "The door is closed.")),
    'Read': me => say(me, "Room 7. Someone's taped a sign under the number: 'TWILIGHT CONVENTION EARLY BIRDS. MARATHON IN PROGRESS. NO SPOILERS.'"),
    'Talk to': me => say(me, "*knock knock* ...Somebody yelled 'TEAM JACOB!' back. I don't think that means come in."),
  };
}
function room7HallDesc() {
  return state.room7DoorOpen ? "Room 7's door is open. Movie music, candlelight, and a LOT of glitter."
                             : "A door with a brass 7 on it, and a hand-written sign: 'TWILIGHT CONVENTION EARLY BIRDS. NO SPOILERS.' Someone inside is arguing.";
}
// the hall's door spot for Room 7 (hall.js makes a plain one for each door: this makes it Room 7's)
{ const sp = rooms.upstairs.spots.find(s => s.door && s.door.room7);
  Object.defineProperty(sp, 'desc', { get: room7HallDesc, configurable: true });
  sp.suggest = () => (state.room7DoorOpen ? 'Go' : 'Open');
  sp.verbs = room7HallVerbs(); }
function paintRoom7Door(u, G) {
  if (!state.room7DoorOpen) return false;
  ctx.fillStyle = '#2a180f'; ctx.fillRect(u - 58, G - 228, 116, 228);
  glow(() => { ctx.fillStyle = '#8a9ab8'; ctx.fillRect(u - 49, G - 219, 98, 219); });   // candles and the TV's blue glow
  ctx.fillStyle = '#3e3a3a'; ctx.fillRect(u - 49, G - 30, 98, 30);
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(u - 49, G - 219, 16, 219);
  return true;
}
function drawRoom7Plate(u, G) {
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(u - 10, G - 200, 20, 24);
  ctx.fillStyle = '#3a2214'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('7', u, G - 187);
  ctx.fillStyle = '#f2efe6'; ctx.fillRect(u - 22, G - 168, 44, 18);              // the sign
  ctx.fillStyle = '#2a2a30'; ctx.font = 'bold 6px sans-serif'; ctx.fillText('TWI-CON', u, G - 163); ctx.fillText('NO SPOILERS', u, G - 155);
}

// ---------- talking to them ----------
const EDWARD_TALK = [
  ["Why are you so... pale?", "Thank you for noticing. Three layers of foundation and an entire tub of body glitter. In sunlight, I SPARKLE. ...We're indoors. You'll have to take my word for it."],
  ["Have you seen a dog? Big, white, fluffy.", "A big white... wolf? Dog. No. If it were a wolf, Dakota would want to talk to it. At length."],
  ["What are you all doing in here?", "We're here for the Twilight convention. Here. At this motel. In a few days. We came early, to prepare: all five movies, in order, no breaks. We're on the third. We don't sleep. Like vampires."],
  ["Are you okay? You look upset.", "I'm brooding. It's different. It's a whole thing. I've been brooding since lunch."],
];
const JACOB_TALK = [
  ["Aren't you cold?", "Nope. Werewolves run hot. I am basically a space heater with ears."],
  ["Have you seen a dog?", "Like a wolf, but smaller? ...*sniff sniff* Nope. Just glitter. It's in my nose. It's in my SOUL."],
  ["Team Edward or Team Jacob?", "Is that a real question? TEAM JACOB. Tyler can sparkle all he wants. Sparkling isn't a personality."],
  [null, "*AWOOO!* ...Sorry. It's the full moon. Well, the full moon in the movie."],
];
const BELLA_TALK = [
  ["Why are you holding an apple?", "It's symbolic. Forbidden fruit. ...Also I get hungry during marathons."],
  ["Have you seen a dog?", "Sorry. I've been watching these two argue for six hours. I wouldn't notice a dog if it bit me. ...Which, in this franchise, could happen."],
  ["Who are you supposed to be?", "Bella! The flannel, the jeans, the face of someone who can't choose between two boys. I've been practising the face. *does the face*"],
  ["Who do you pick? Edward or Jacob?", "...I've been asking myself that for six hours. Ask me again after the next movie."],
  ["What's with all the costumes?", "Practice! There's a Twilight convention here in a few days, with a costume contest. We're going as Edward, Jacob and Bella. But goth. More goth. Is that possible? We're finding out."],
];
// ...and Adriana, who knows ALL about it
const EDWARD_ADRIANA = [
  ["OH MY GOSH. You're EDWARD!", "Finally. Someone with TASTE. Would you like an autograph? I've practised the handwriting. It's very old-fashioned. Like me. I'm a hundred and something."],
  ["Do you REALLY sparkle?", "Watch. *steps under the lamp* ...The glitter's a bit patchy on the left. But yes. I sparkle.", "It's BEAUTIFUL!"],
  ["Team Edward forever!", "A woman of culture! Dakota, did you HEAR that? TEAM. EDWARD."],
  ["Do the brooding face!", "*broods intensely* ...Is it working?", "It's PERFECT!"],
];
const JACOB_ADRIANA = [
  ["You're JACOB! You even have the hair!", "*flexes* Thanks! I've been doing push-ups since the second movie. And conditioning. Mostly conditioning."],
  ["Can you howl?", "AWOOOOOOO! ...Sorry, Tyler. *quieter* awooooo.", "AWOOOOOO!"],
  ["Team Jacob or Team Edward... I can't choose!", "Take your time. Think it over. ...Choose Jacob."],
  ["Are you really a werewolf?", "Shhh. Don't tell anyone. ...Except everyone. Tell everyone."],
];
const BELLA_ADRIANA = [
  ["You're BELLA! I love your flannel!", "Thank you! It's the exact flannel. I checked, frame by frame. I paused the movie four hundred times."],
  ["Edward or Jacob? Who's better?", "Nobody knows! That's what makes it great! ...Edward. No, Jacob. No. I need to lie down."],
  ["Can I stay and watch with you?", "YES! Sit! There's popcorn! ...Wait, didn't you say you were looking for your dog?", "...Oh. Right. Norman. AFTER Norman, then!"],
  ["Which movie's your favourite?", "Whichever one I'm watching. Right now: this one. Ask me in two hours."],
  ["Why are you all here?", "The convention! A Twilight convention, right here at this motel, in a few days! Panels, trivia, a costume contest... We came early to get the good rooms. ...This is not the good room.", "A Twilight CONVENTION? HERE?! I'm never leaving this motel."],
];
function twiTalk(n, all, hers) {          // (Adriana's conversations with them keep their own place)
  return me => {
    if (me.name !== 'Adriana') { converse(me, n, all); return; }
    const t = n.talks; n.talks = n.adrianaTalks || 0; converse(me, n, hers); n.adrianaTalks = n.talks; n.talks = t;
  };
}
const TWI_SPOT = (n, extra) => npcSpot(n, Object.assign({ walkX: n.at.x + 60, walkY: 362, gone: () => n.room !== 'room7' }, extra));
rooms.room7 = {
  label: 'Room 7', width: W, draw: drawRoom7, lights: room7Lights,
  ambient: [0.26, 0.27, 0.32], fog: 0,
  floor: { top: 345, bottom: 396, vpY: FOYER_VPY, minX: motelMinX, maxX: motelMaxX, minY: x => 345 },
  spots: [
    TWI_SPOT(EDWARD_FAN, {
      koDesc: "Tyler's out cold, arms folded across his chest like he's in a coffin. Glitter everywhere. I think he'd want it this way.",
      desc: "A Victorian goth: long black frock coat, blood-red waistcoat, black hair combed back, dark lipstick, and skin so pale it's nearly blue. Plus a LOT of body glitter. He's dressed as Edward, and he's brooding about it.",
      verbs: { 'Talk to': twiTalk(EDWARD_FAN, EDWARD_TALK, EDWARD_ADRIANA),
               'Give': (me, item) => say(EDWARD_FAN, item === 'candle' ? "Candlelight. How very... nineteenth century. I approve." : item === 'cake' ? "I don't eat. ...Okay, I eat. But not THAT." : "I have no need of mortal things."),
               'Pick up': me => say(EDWARD_FAN, "Careful. I'm much stronger than I look. ...I'm not, actually. Please don't."),
               'Push': me => say(EDWARD_FAN, "Hey! You'll smudge the glitter!") } }),
    TWI_SPOT(JACOB_FAN, {
      koDesc: "Dakota's asleep, curled up on the carpet like a big dog. He's snoring a little. It sounds like a growl.",
      desc: "A punk goth: long black hair, black eyeliner, a spiked collar, ripped black jeans, big boots, wolf ears on a headband, and a ripped black T-shirt with a red wolf paw on it. He keeps flexing at nobody in particular. He's dressed as Jacob.",
      verbs: { 'Talk to': twiTalk(JACOB_FAN, JACOB_TALK, JACOB_ADRIANA),
               'Give': (me, item) => say(JACOB_FAN, item === 'towel' ? "A towel? I'm not swimming. Werewolves don't swim. ...I think." : item === 'cake' ? "Ooh! ...Wait, is that mold? I'll pass. Even werewolves have limits." : "Keep it! I'm good."),
               'Pick up': me => say(JACOB_FAN, "Ha! Nice try. I'm basically all muscle."),
               'Push': me => say(JACOB_FAN, "Whoa! Easy! I bruise like a peach.") } }),
    TWI_SPOT(BELLA_FAN, {
      walkX: BELLA_FAN.at.x - 60,
      koDesc: "Becca's asleep, still holding her apple. She looks like she's dreaming about two boys and can't pick one.",
      desc: "A soft goth: Bella's flannel, but in plum and black, long dark hair with purple streaks, plum lipstick, smoky purple eyes, and a bright red apple. She's dressed as Bella. She keeps biting her lip.",
      verbs: { 'Talk to': twiTalk(BELLA_FAN, BELLA_TALK, BELLA_ADRIANA),
               'Give': (me, item) => say(BELLA_FAN, item === 'fruit' ? "Oh no. No. That's not forbidden fruit, that's FORBIDDING fruit." : "Aw, thanks! ...You keep it, though."),
               'Pick up': me => say(BELLA_FAN, "Only vampires get to carry me. Sorry. House rules."),
               'Push': me => say(BELLA_FAN, "Careful! The apple!") } }),
    r7Box({ name: 'Forest', walkX: 360, walkY: 352,
      desc: "A bedsheet, pinned to the wall, with a misty pine forest painted on it. It's actually pretty good. It's very, very gloomy.",
      verbs: { 'Pick up': me => say(BELLA_FAN, "Don't touch the forest! It took us a week!"), 'Read': me => say(me, "In the corner, in tiny letters: 'FORKS (ISH)'.") } },
      R7_MURAL.x0, R7_MURAL.x1, R7_MURAL.h0, R7_MURAL.h1, 0),
    r7Box({ name: 'Banners', walkX: 360, walkY: 352,
      desc: "Two felt banners: TEAM EDWARD, in black and silver, and TEAM JACOB, in red and brown. Someone's drawn a little sad face on the Edward one. Someone else has drawn a little sad face on the Jacob one.",
      verbs: { 'Read': me => say(me, me.name === 'Adriana' ? "'TEAM EDWARD.' 'TEAM JACOB.' ...Why do I have to CHOOSE?" : "'TEAM EDWARD.' 'TEAM JACOB.' Apparently you have to pick."),
               'Pick up': me => say(JACOB_FAN, "Hey! Put Team Jacob back! ...Leave Team Edward. Actually, take that one.") } },
      200, 520, 204, 236, 0),
    r7Box({ name: 'Candles', walkX: 578, walkY: 350,
      desc: "Red candles on a little black table. Very moody. Very fire-hazard.",
      verbs: { 'Turn off': me => say(BELLA_FAN, "NO! They're for the atmosphere!"), 'Pick up': me => say(me, "Better not. I'd drip wax on the carpet. Well. MORE wax.") } },
      R7_TABLE.x0, R7_TABLE.x1, R7_TABLE.h, R7_TABLE.h + 30, 20),
    { name: 'Bed', get poly() { return [hallPt(R7_BED.x0, 92, 0), hallPt(R7_BED.x1, 92, 0), hallPt(R7_BED.x1 + 2, 0, R7_BED.d), hallPt(R7_BED.x0 - 2, 0, R7_BED.d)]; },
      walkX: 700, walkY: 356,
      desc: "A bed with a black and red comforter. There's an apple on the pillow. Becca's got a spare, apparently.",
      verbs: { 'Go': me => say(me, "There's an apple on the pillow. That feels like a symbol. I'm not getting in."), 'Pick up': me => say(BELLA_FAN, "That's the backup apple!") } },
    { name: 'Door', get poly() { return [hallPt(MR.X1, 0, R7_DOOR.d0), hallPt(MR.X1, 0, R7_DOOR.d1), hallPt(MR.X1, R7_DOOR.h, R7_DOOR.d1), hallPt(MR.X1, R7_DOOR.h, R7_DOOR.d0)]; },
      walkX: 850, walkY: 352, suggest: () => state.room7DoorOpen ? 'Go' : 'Open',
      get desc() { return state.room7DoorOpen ? "The door's open. The upstairs hall is right outside." : "The door to the hall."; },
      verbs: { 'Open': me => { if (state.room7DoorOpen) say(me, "It's already open."); else setRoom7Door(true); },
               'Close': me => { if (!state.room7DoorOpen) say(me, "It's already closed."); else setRoom7Door(false); },
               'Go': me => { if (!state.room7DoorOpen) setRoom7Door(true); room7ToHall(me); } } },
  ],
};
function r7Box(o, x0, x1, h0, h1, d) {
  return Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
    get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));
}
