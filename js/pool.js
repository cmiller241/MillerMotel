// The people around the pool in the backyard: a lifeguard up on his chair, an old woman
// asleep on a lounge chair, and a kid swimming laps who won't get out.
// They live in the yard's 3D layout (yard.js), so they show up in the backyard view and
// in the camera turns into it.

const POOL_MID_Z = (POOL.z0 + POOL.z1) / 2;
const LIFEGUARD_CHAIR = { x: POOL.x0 - 95, z: POOL_MID_Z, seat: 124 };   // beside the pool (to its right, seen from the back)
const NAP_LOUNGER = LOUNGERS[1];                                          // the nearer lounge chair
const KID_LANE = { x0: POOL.x0 + 70, x1: POOL.x1 - 70, z: POOL_MID_Z + 50, speed: 70 };

function poolNPC(o) {
  return Object.assign({ room: 'back', x: 0, y: 0, facing: 1, talks: 0, lift: 0,
    targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0 }, o);
}
const LIFEGUARD = poolNPC({
  name: 'Lifeguard', speechColor: '#ff7a6a', lift: 30,                // up on his chair: speech goes above his head
  face: { style: 'classic', eyes: 'half', mouth: 'flat', shades: true, hair: { color: '#e8c860', kind: 'flat' } },   // bored stiff
  colors: { shirt: '#d8322a', pants: '#8a1e1a', skin: '#d9a07a', shoe: '#f2f2f2' },
  dims: makeDims({ head: 23, body: 50, upperArm: 29, lowerArm: 27, armW: 14, torsoW: 0.58, waist: 0.8, hand: 11,
                   thigh: 43, shin: 41, legW: 15, footW: 26, footH: 9 }),
});
const NAPPER = poolNPC({
  name: 'Old woman', speechColor: '#c8a8f0', lift: -45,               // lying down
  face: () => state.napperAsleep ? { style: 'classic', eyes: 'closed', mouth: 'o', nose: 'up' } : { style: 'classic', eyes: 'open', mouth: 'smile', shades: true, nose: 'up' },
  colors: { shirt: '#8a6fb0', pants: '#7a609e', skin: '#ecc8ac', shoe: '#d8d0c0' },   // a lavender housecoat, slippers
  dims: makeDims({ head: 21, body: 40, upperArm: 24, lowerArm: 22, armW: 10, torsoW: 0.6, hand: 9,
                   thigh: 34, shin: 32, legW: 13, footW: 20, footH: 7 }),
});
const SWIMMER = poolNPC({
  name: 'Kid', speechColor: '#ffd23a',
  face: { style: 'classic', eyes: 'open', brows: 'worried', mouth: 'o', nose: 'button' },   // "thrilled"
  colors: { shirt: '#ffd23a', pants: '#2a7fd0', skin: '#c98d64', shoe: '#c98d64' },
  dims: makeDims({ head: 17, body: 31, upperArm: 18, lowerArm: 17, armW: 9, hand: 8,
                   thigh: 26, shin: 25, legW: 11, footW: 17, footH: 7 }),
  wx: KID_LANE.x0, dir: 1,                                            // where he is along his lane, and which way he's going
});
SWIMMER.lift = -(SWIMMER.dims.height - 22);                           // only his head is out of the water
NPCS.push(LIFEGUARD, NAPPER, SWIMMER);
const POOL_PEOPLE = [LIFEGUARD, NAPPER, SWIMMER];

// where each of them is in the yard (the kid's spot moves)
function poolSpot3(n) {
  const o = poolSpotOverride(n); if (o) return o;                     // (the kid running off, the old woman in the water: piranha.js)
  if (n === LIFEGUARD) return { x: LIFEGUARD_CHAIR.x, z: LIFEGUARD_CHAIR.z };
  if (n === NAPPER) return { x: NAP_LOUNGER.x, z: NAP_LOUNGER.z - 1 };
  return { x: SWIMMER.wx, z: KID_LANE.z };
}
function placePoolPerson(n) {
  if (n.room !== 'back') return;                                       // (the kid, once he's run off to Room 12)
  const p = fromWorld3(poolSpot3(n), 'back', camX);
  n.x = p.x; n.y = p.y;
}

// The kid swims back and forth; every so often he yells "Marco!" and the lifeguard sighs "...Polo."
let marcoTimer = 9, poloTimer = 0;
function updatePool(dt) {
  const s = SWIMMER, laps = kidInPool() && !kidRun;
  if (laps) {
    s.wx += s.dir * KID_LANE.speed * dt;
    if (s.wx > KID_LANE.x1) { s.wx = KID_LANE.x1; s.dir = -1; }
    if (s.wx < KID_LANE.x0) { s.wx = KID_LANE.x0; s.dir = 1; }
  }
  for (const n of POOL_PEOPLE) placePoolPerson(n);
  updateTan();
  if (activeChar().room !== 'back' || turning) return;
  if (poloTimer > 0 && (poloTimer -= dt) <= 0) say(LIFEGUARD, "...Polo.");
  if (laps && !napSwim && !NAPPER.speech && (marcoTimer -= dt) <= 0) {   // (not while the old woman's busy: piranha.js)
    marcoTimer = 14;
    if (!s.speech && !LIFEGUARD.speech) { say(s, "Marco!"); poloTimer = 1.4; }
  }
}

// ---------- drawing ----------
// Each takes (x, y) = where they're anchored on the ground, on screen, and k = scale.

// a tall white lifeguard chair with the lifeguard up on it, leaning back, hands behind his head
function drawLifeguard(x, y, k) {
  const c = LIFEGUARD_CHAIR, top = c.seat;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2a2a30';                                 // outline under the white wood
  const post = (x0, y0, x1, y1, w) => {
    ctx.lineWidth = w + 3; ctx.strokeStyle = '#2a2a30';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.lineWidth = w; ctx.strokeStyle = '#e8e4d8';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  };
  post(-24, -top, -22, -top - 78, 6);                          // backrest posts
  post(24, -top, 22, -top - 78, 6);
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(-29, -top - 80, 58, 30);
  ctx.fillStyle = '#e8e4d8'; ctx.fillRect(-27, -top - 78, 54, 26);   // backrest board
  post(-38, 0, -26, -top, 7);                                  // legs, leaning in
  post(38, 0, 26, -top, 7);
  for (const h of [30, 62, 94]) post(-36 + h * 0.09, -h, 36 - h * 0.09, -h, 4);   // ladder rungs
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(-40, -top - 5, 80, 10);
  ctx.fillStyle = '#e8e4d8'; ctx.fillRect(-38, -top - 3, 76, 6);     // seat
  // a red and white life ring hanging on the side
  const rx = 42, ry = -34;
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = i % 2 ? '#f2f2f2' : '#d8322a';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(rx, ry, 12, i * Math.PI / 4, (i + 1) * Math.PI / 4); ctx.stroke();
  }
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(rx, ry, 15.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(rx, ry, 8.5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  const n = LIFEGUARD, d = n.dims, legs = d.footH + d.shin + d.thigh;
  const feetY = y + (legs - top) * k;                          // so his hips sit on the seat
  drawCharacter(n, { x, y: feetY, scale: k, riding: { view: 'front', f: 1, straddle: 0, afterBody: null } });
  // a white cross on his shirt, a whistle, and sunglasses (at night)
  const hipY = feetY - legs * k, headY = hipY - (d.body + 2 + d.head) * k;
  ctx.fillStyle = '#f2f2f2';
  ctx.fillRect(x - 3 * k, hipY - 34 * k, 6 * k, 18 * k);
  ctx.fillRect(x - 9 * k, hipY - 28 * k, 18 * k, 6 * k);
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = Math.max(1, 1.5 * k);
  ctx.beginPath(); ctx.moveTo(x - 8 * k, headY + d.head * k); ctx.lineTo(x + 2 * k, hipY - 40 * k); ctx.lineTo(x + 8 * k, headY + d.head * k); ctx.stroke();
  ctx.fillStyle = '#c8ccd4'; ctx.fillRect(x - 1 * k, hipY - 42 * k, 9 * k, 5 * k);
  ctx.fillStyle = '#f2f2f2';                                   // sunscreen streaks on his cheeks
  for (const side of [-1, 1]) ctx.fillRect(x + side * 11 * k - 2.5 * k, headY + 6 * k, 5 * k, 2.2 * k);
}

// the old woman, asleep on the lounge chair: legs along the seat, leaning back on the backrest
function drawNapper(x, y, k) {
  const n = NAPPER, d = n.dims, col = n.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.translate(26, -44);                                      // her hips, on the cushion
  const lean = state.napperAsleep ? 0.8 : 0.3;                 // lying back asleep, or sitting up
  const far = legPieces(0, 0, d, col, Math.PI / 2 + 0.28, -0.55, -1);    // knees up a little
  drawPieces(far.leg, true); drawPieces([far.foot], true);
  ctx.save();
  ctx.rotate(lean);                                            // her back, along the backrest (or sitting up)
  const TR = torsoRadii(d), hipY = 0, shoulderY = hipY - TR.ry * 0.72, headY = hipY - d.body - 2 - d.head;
  drawArm(0, shoulderY, d, col, 0.3, -0.4, true);
  ctx.restore();
  const near = legPieces(0, 0, d, col, Math.PI / 2 + 0.36, -0.6, -1);
  drawPieces([...near.leg], false); drawPieces([near.foot], false);
  ctx.rotate(lean);
  drawPieces([hipsPiece(d, col, hipY, false)], false);
  drawTorso(d, col, hipY);
  drawGloriaHair(0, headY, d.head, false);                     // a big grey set of curls, behind...
  headBall(0, headY, d.head, col.skin);
  drawFaceOn(n, 0, headY, d.head, 'side', -1);
  drawGloriaHair(0, headY, d.head, true);                      // ...and over the top of her head
  drawArm(0, shoulderY, d, col, 0.1, 0.95, false);             // elbow in at her side, hand resting forward on her lap
  ctx.restore();
}
// her hair: a grey bouffant with a set of curls, done every Saturday. She faces left (-x), so +x is the back.
// The back pass goes behind her head; the front pass is the cap over the top, scalloped where it meets her forehead.
const GLORIA_HAIR = '#d8d8e0';
function drawGloriaHair(cx, cy, r, front) {
  ctx.save();
  ctx.lineWidth = 2; ctx.strokeStyle = OUTLINE; ctx.fillStyle = GLORIA_HAIR;
  if (!front) {
    for (const [ox, oy, k] of [[0.55, 0.5, 0.42], [0.8, 0.15, 0.48], [0.75, -0.35, 0.5], [0.4, -0.78, 0.52], [-0.15, -0.95, 0.5], [-0.65, -0.78, 0.44], [0.4, 0.85, 0.34]])
      circle(cx + ox * r, cy + oy * r, k * r, GLORIA_HAIR);
    ctx.restore(); return;
  }
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.1, r * 1.12, Math.PI + 0.12, 0.5);    // the crown, puffed up over the top
  const edge = [[1.0, 0.55], [0.62, 0.32], [0.48, -0.08], [0.2, -0.36], [-0.25, -0.44], [-0.7, -0.44], [-1.06, -0.24]];
  ctx.lineTo(cx + edge[0][0] * r, cy + edge[0][1] * r);
  for (let i = 1; i < edge.length; i++) {                      // little curls along the hairline
    const [ax, ay] = edge[i - 1], [bx, by] = edge[i];
    ctx.quadraticCurveTo(cx + ((ax + bx) / 2) * r, cy + ((ay + by) / 2 + 0.16) * r, cx + bx * r, cy + by * r);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(90,90,110,0.55)';   // a few curl swirls
  for (const [ox, oy] of [[-0.45, -0.75], [0.15, -0.85], [0.65, -0.45], [0.75, 0.15]]) { ctx.beginPath(); ctx.arc(cx + ox * r, cy + oy * r, r * 0.16, 0.3, Math.PI * 1.6); ctx.stroke(); }
  ctx.restore();
}
// Zzz, drifting up off her
function drawNapperZzz(x, y, k) {
  const hx = x + (26 + Math.sin(0.8) * 61) * k, hy = y + (-44 - Math.cos(0.8) * 61) * k;
  live(() => glow(() => {
    ctx.font = 'bold ' + Math.round(16 * k) + 'px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const u = (tNow * 0.35 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
      ctx.fillStyle = '#d8d0ff';
      ctx.fillText('z', hx - (10 + u * 26) * k, hy - (16 + u * 60) * k);
    }
    ctx.globalAlpha = 1;
  }));
}

// the kid swimming: head in a yellow swim cap and goggles, arms windmilling, a wake behind him
function drawSwimmer(cam) {
  const v = camSpace(cam, SWIMMER.wx, 0, KID_LANE.z);
  if (v[2] < NEAR) return;
  const [x, y] = toScreen(v), k = F / v[2];
  const dir = camSpace(cam, SWIMMER.wx + SWIMMER.dir, 0, KID_LANE.z)[0] > v[0] ? 1 : -1;   // which way he's going on screen
  const n = SWIMMER, d = n.dims, col = n.colors, ph = tNow * 4.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  glow(() => {                                                 // the wake, and a ring where he breaks the water
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 1, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-dir * 20, s * 3); ctx.lineTo(-dir * 90, s * 12); ctx.stroke();
    }
  });
  solid(() => {
    ctx.save();
    ctx.beginPath(); ctx.rect(-200, -200, 400, 201); ctx.clip();   // only what's above the water
    for (const [off, dark] of [[Math.PI, true], [0, false]]) {   // freestyle: one arm over, then the other
      const a = ph + off, side = dark ? 4 : -4;
      const ang = -dir * (Math.PI / 2 + Math.cos(a) * 1.4) * (Math.sin(a) > 0 ? 1 : 0.4);
      drawArm(side, 2, d, col, ang, 0, dark);
    }
    circle(dir * 3, -6, d.head, col.skin);                       // head
    ctx.fillStyle = '#ffd23a';                                   // swim cap
    ctx.beginPath(); ctx.arc(dir * 3, -6, d.head, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    drawFaceOn(n, dir * 3, -6, d.head, 'side', dir);
    ctx.fillStyle = '#2aa0ff';                                   // goggles, pushed up on his cap
    ctx.fillRect(dir * 3 - d.head * 0.55, -6 - d.head * 0.78, d.head * 1.1, 3.5);
    ctx.restore();
  });
  glow(() => {                                                 // water lapping over his chin
    ctx.strokeStyle = 'rgba(170, 230, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(dir * 3, 1, 16, 3.5, 0, 0, Math.PI); ctx.stroke();
  });
  ctx.restore();
}

// add them to the yard's list of things to draw, far to near (see renderYard)
function poolPeopleItems(out, cam) {
  const ch = LIFEGUARD_CHAIR;
  billboard(out, cam, ch.x, 0, ch.z, 1, true, (x, y, k) => live(() => solid(() => drawLifeguard(x, y, k))));   // (live: they talk, breathe and blink)
  if (!napSwim) billboard(out, cam, NAP_LOUNGER.x, 0, NAP_LOUNGER.z - 1, 1, true, (x, y, k) => { live(() => solid(() => drawNapper(x, y, k))); if (state.napperAsleep) drawNapperZzz(x, y, k); });
  const v = camSpace(cam, (KID_LANE.x0 + KID_LANE.x1) / 2, 0, KID_LANE.z);
  if (v[2] >= NEAR && kidInPool() && !(kidRun && kidRun.at)) out.push({ d: v[2], draw: () => live(() => drawSwimmer(cam)) });   // he moves: drawn fresh every frame
  piranhaPoolItems(out, cam);                                          // the piranhas, the kid climbing out, the old woman in the water (piranha.js)
  for (const it of POOL_ITEMS) {
    if (state.taken[it.id]) continue;
    billboard(out, cam, it.x, it.h, it.z, 1, true, (x, y, k) => solid(() => drawItemArt(it.id, x, y, k * ITEMS[it.id].wscale)));
  }
  const r = POOL_READER;
  billboard(out, cam, r.x, r.h, r.z, 1, true, (x, y, k) => solid(() => drawReader('pool', x, y, k / U2X)));
}

// ---------- talking to them ----------
const LIFEGUARD_TALK = [
  ["Hi! Have you seen a dog?", "No dogs in the pool area. Rule number four."],
  ["Why are you lifeguarding in the middle of the night?", "Somebody's gotta watch the kid. He won't get out."],
  ["Isn't it a little cold for swimming?", "Tell HIM that. I've been telling him for three hours."],
  ["Nice whistle.", "Thanks. I'm not allowed to blow it after ten. Noise complaints."],
  [null, "No running on the deck."],
];
// awake, she's trying to get a tan. By moonlight. (Mom does spray tans: whoever's talking to her says so.)
function sprayTanHint(me) {
  if (me.name === 'Dad') return "My wife could give you a spray tan. She'd have you bronzed in no time.";
  if (me.name !== 'Mom') return "Ooh, Mom could give you a spray tan. She's super quick at it.";
  if (hasItem(me, 'spraytan')) return "I can fix that in two minutes flat. I've got my spray tan kit right here.";
  if (!state.taken.spraytan) return "I can fix that in two minutes flat. ...My spray tan kit's in the car!";
  const has = characters.find(c => hasItem(c, 'spraytan'));
  return "I can fix that in two minutes flat. ...Once I get my spray tan kit back" + (has ? " from " + has.name : "") + ".";
}
const NAPPER_AWAKE_TALK = [
  ["Excuse me?", "Yes, dear? Can't you see I'm moonbathing?"],
  ["Moonbathing?", "Working on my tan, dear. The moon is not cooperating. I'm still as pale as a pillowcase.", sprayTanHint],
  ["Have you seen a dog around here?", "Something with a cold nose sniffed my toes a while ago. I assumed it was Harold."],
  ["Can I borrow your keycard?", "Certainly not! That's my room key, and I'm keeping an eye on it. Both eyes."],
  ["Is that your phone?", "My iPhone. Harold makes me carry it. He's up in Room 4 with his Bible. I tap his name and he comes running. ...Well. Shuffling."],
  [null, "Oh, what I wouldn't give for a proper spray tan. I'd sleep like a baby."],
];
const NAPPER_TALK = [
  ["Excuse me?", "Hm? Oh! I wasn't sleeping, dear. I was moonbathing."],
  ["Moonbathing?", "Like sunbathing, but you never burn. I've done it every night since 1952."],
  ["Have you seen a dog around here?", "Something with a cold nose sniffed my toes a while ago. I assumed it was Harold."],
  ["Who's Harold?", "My husband. He's up in Room 4, reading his Bible. Again. He's a preacher, dear. He thinks I'm vain. I'm not vain. I'm PALE."],
  [null, "Zzzz... five more minutes, Harold..."],
];
const SWIMMER_TALK = [
  ["Hey, kid! Have you seen a dog?", "Marco!"],
  ["No, I'm asking about a DOG.", "You're supposed to say Polo!"],
  ["Aren't you freezing?", "Nope! I'm part fish. My mom says so."],
  ["Where are your parents?", "Room 12. They said I can swim till I'm tired. I'm never getting tired."],
  [null, "Watch this! ...okay, I didn't do anything. But watch anyway."],
];

// a spot around someone in the backyard, on screen (they're at a 3D point; the kid moves)
function poolPersonSpot(n, box, extra) {
  const r = () => { const p = fromWorld3(poolSpot3(n), 'back', camX), k = scaleAt('back', p.y); return { x: p.x + box[0] * k, y: p.y + box[1] * k, w: box[2] * k, h: box[3] * k, cx: p.x }; };
  const spot = {
    name: n.name,
    get x() { return r().x; }, get y() { return r().y; }, get w() { return r().w; }, get h() { return r().h; },
    get walkX() { return r().cx; }, walkY: 342,
  };
  return Object.defineProperties(spot, Object.getOwnPropertyDescriptors(extra));   // (keeps getters like desc live)
}
rooms.back.spots.unshift(
  poolPersonSpot(LIFEGUARD, [-45, -250, 90, 250], {
    desc: "A lifeguard, way up on his chair. Wearing sunglasses. At night.",
    verbs: { 'Talk to': me => converse(me, LIFEGUARD, state.piranhasInPool ? LIFEGUARD_FISH_TALK : LIFEGUARD_TALK),
             'Push': me => say(LIFEGUARD, "Hey! No horseplay!"), 'Pull': me => say(LIFEGUARD, "Hey! No horseplay!"),
             'Pick up': me => say(me, "He's sitting on a ladder. That's a terrible idea."),
             'Give': (me, item) => say(LIFEGUARD, item === 'duck' ? "That's the kid's duck. Mr. Quackers. Long story." : item === 'sunscreen' ? "Hey, my sunscreen! ...Nah, you keep it. The stripes are already on." : "Can't accept gifts on duty."),
             'Go': me => say(LIFEGUARD, "Only one person up here at a time. Pool rules.") } }),
  poolPersonSpot(NAPPER, [-90, -110, 185, 110], {
    gone: () => !!napSwim,
    walk3: { x: NAP_LOUNGER.x + 150, z: NAP_LOUNGER.z + 25 }, lookAt: NAPPER,   // stand off the end of her chair, where she's looking: not in front of her
    get desc() { return (state.napperAsleep ? "Fast asleep, and very, very bronze. Snoring a little." : "An old woman sitting up on a lounge chair in sunglasses and a housecoat. She's trying to tan. By moonlight.") + (state.taken.poolcard ? "" : " Her room keycard's poking out of her housecoat pocket."); },
    get suggest() { return state.napperAsleep && !state.taken.poolcard ? 'Loot' : 'Talk to'; },
    verbs: { 'Talk to': me => converse(me, NAPPER, state.napperAsleep ? NAPPER_TALK : NAPPER_AWAKE_TALK),
             'Push': me => state.napperAsleep ? pushNapper(me) : say(me, napMadUntil > tNow ? "I think she's been pushed enough for one night." : "I'm not pushing a nice old lady into a pool! ...Not while she's awake, anyway."),
             'Pull': me => say(me, "She looks comfy. I'll leave her be."),
             'Pick up': me => say(me, state.napperAsleep && !state.taken.poolcard ? "I'm not picking HER up. ...Her keycard's poking out of her pocket, though." : "Absolutely not."),
             'Loot': me => state.taken.poolcard ? say(me, "Nothing else in her pockets. Tissues. A lot of tissues.")
                         : !state.napperAsleep ? say(NAPPER, "Hands off, dear! That's MY room key. It stays right here in my pocket, where I can see it.")
                         : (say(me, "Very... carefully... *slide*..."), setTimeout(() => pickUpItem(me, 'poolcard'), 1400)),
             'Give': (me, item) => item === 'spraytan' ? sprayTan(me) : say(NAPPER, !state.napperAsleep ? NAPPER_AWAKE_GIFTS[item] || "That's sweet, dear, but what I really need is a TAN." :
                                                                       item === 'sunscreen' ? "Zzz... Thank you, Harold... Moonscreen..." : item === 'towel' ? "Oh, a blanket. How thoughtful, dear. Zzz..." : "Oh, that's sweet, dear. Put it with my things. Zzz...") } }),
  poolPersonSpot(SWIMMER, [-30, -34, 60, 44], {
    gone: () => !kidInPool() || !!kidRun,
    desc: "A kid in a yellow swim cap, doing laps. In the middle of the night. He looks thrilled.",
    verbs: { 'Talk to': me => converse(me, SWIMMER, SWIMMER_TALK),
             'Pull': me => say(SWIMMER, "Nooo! Five more laps!"), 'Push': me => say(me, "He's already in the pool."),
             'Pick up': me => say(SWIMMER, "You'll never catch me! I'm a shark!"),
             'Give': (me, item) => say(SWIMMER, item === 'noodle' ? "My noodle! ...nah, you keep it. I have six more." : item === 'duck' ? "MR. QUACKERS! ...you keep him. He likes you better." : item === 'towel' ? "I'm not getting out! Never!" : item === 'piranhas' ? "Fish! ...Why are they looking at me like that?" : "Is it a pool noodle? It's not a pool noodle.") } }),
);

// ---------- things lying around the pool, and the keycard reader by the French doors ----------
const POOL_ITEMS = [
  { id: 'towel', x: 1060, h: 0, z: POOL.z1 + 75 },                         // dropped on the patio by the pool
  { id: 'noodle', x: 640, h: 0, z: POOL.z1 + 62 },                         // on the patio in front of the pool
  { id: 'sunscreen', x: LIFEGUARD_CHAIR.x - 55, h: 0, z: LIFEGUARD_CHAIR.z + 60 },   // the lifeguard's, by his chair (Gloria's phone is by hers: harold.js)
  { id: 'duck', x: 470, h: 0, z: POOL.z1 + 18 },                           // on the edge of the pool
];
// where to stand to swipe a card: just in front of the reader
const POOL_READER_STAND = { get x() { return POOL_READER.x; }, get z() { return POOL_READER.z + 45; } };
const POOL_READER = (() => {                       // on the wall just right of the French doors (picture px -> 3D)
  const px = BACK_DOOR.x + BACK_DOOR.w + 34, py = 196;
  return { x: HOUSE_R3 - px / U2X, h: (PAVE_BACK - py) / U2X, z: HOUSE_BACK3 + 3 };
})();
// a 3D point in the yard on the backyard screen (room coordinates), and its scale
function backYardPt(x, h, z) {
  const v = camSpace(backCam(camX), x, h, z), [sx, sy] = toScreen(v);
  return { x: sx + camX, y: sy, k: F / Math.max(NEAR, v[2]) };
}
ITEMS.noodle.onTake = () => setTimeout(() => say(SWIMMER, "Hey, that's my noodle! ...eh, keep it. I have six more."), 1200);
ITEMS.duck.onTake = () => setTimeout(() => say(SWIMMER, "Take good care of Mr. Quackers!"), 1200);
ITEMS.sunscreen.onTake = () => setTimeout(() => say(LIFEGUARD, "Hey, that's my sunscreen. ...Eh, keep it. I've got the stripes on already. That's the important part."), 1200);
ITEMS.poolcard.onTake = () => setTimeout(() => say(NAPPER, "Zzz... so bronze... Zzz..."), 1200);
rooms.back.spots.unshift(
  { name: 'Keycard reader', get x() { return backYardPt(POOL_READER.x, POOL_READER.h, POOL_READER.z).x - 14; },
    get y() { return backYardPt(POOL_READER.x, POOL_READER.h, POOL_READER.z).y - 20; }, w: 28, h: 40,
    get walkX() { return backYardPt(POOL_READER.x, 0, POOL_READER.z).x - 30; }, walkY: 336, suggest: 'Push',
    walk3: POOL_READER_STAND,                                                   // (right up to it, by the doors)
    desc: "A keycard reader by the French doors. 'GUESTS: SWIPE CARD FOR LOBBY ACCESS'.",
    verbs: readerVerbs('pool') },
  ...POOL_ITEMS.map(it => itemSpot(it.id, () => backYardPt(it.x, it.h, it.z),
    () => ({ x: backYardPt(it.x, 0, it.z).x, y: 340 }),
    {})),
);

// ---------- the spray tan ----------
// Only Mom can work the kit. The old woman goes a shade darker, admires herself, then lies
// back down and falls asleep: then her keycard can be taken.
const NAPPER_AWAKE_GIFTS = {
  sunscreen: "Sunscreen? Dear, I'm trying to GET a tan, not avoid one.",
  towel: "I have a towel, dear. What I don't have is a TAN.",
  duck: "How sweet. Is he tanned? No. Neither am I.",
};
const NAPPER_TANNED_SKIN = '#c08458';
let tanStarted = null;              // game time Mom started spraying
function sprayTan(me) {
  if (me.name !== 'Mom') { say(me, "I don't know how to work this thing. Mom's the spray tan expert."); return; }
  if (state.napperTanned) { say(me, "Any more and she'll be a handbag."); return; }
  if (tanStarted !== null) return;
  tanStarted = tNow;
  playSpray();
  say(me, "Hold still, ma'am! Close your eyes... *pssssssht*");
}
function updateTan() {
  if (tanStarted === null) return;
  const t = tNow - tanStarted;
  if (!state.napperTanned && t > 1.8) {
    NAPPER.colors = Object.assign({}, NAPPER.colors, { skin: NAPPER_TANNED_SKIN });
    setState({ napperTanned: true });
    say(NAPPER, "Ooh! Look at me! Positively BRONZED! Just like Acapulco in '62. Thank you, dear!");
  }
  if (!state.napperAsleep && t > 7.5) {
    setState({ napperAsleep: true });
    NAPPER.lift = -45;
    say(NAPPER, "All this glamour is exhausting... I'll just lie back and rest my eyes... Zzz...");
    tanStarted = null;
  }
}
NAPPER.lift = -15;                  // sitting up, until she lies back down
