// The family and the people at the motel: how they look, how they're drawn,
// and how they walk.

// ---------- Characters ----------
// Every part is a basic shape:
//   head = circle, body = square, arm = 2 rectangles + square hand,
//   leg = 2 rectangles + rectangle foot.
function makeDims(o) {
  const d = Object.assign({}, o);
  d.height = d.footH + d.shin + d.thigh + d.body + 2 + d.head * 2;
  return d;
}

const characters = [
  {
    name: 'Dad', x: 1880, facing: 1, speechColor: '#3a6ea5',   // (his words stay the blue of his old shirt: the black would be hard to read)
    desc: "It's Dad. Tallest in the family, and he knows it.",
    colors: { shirt: '#1e1e24', pants: '#4a4a52', skin: '#e8b498', shoe: '#2b1d14', halfzip: true },   // his black half-zip pullover, with a mock-neck collar
    ears: true,
    face: { style: 'classic', eyes: 'open', brows: 'plain', mouth: 'grin', nose: 'soft', doubleChin: true,   // a big grin, a soft round nose, short light-brown hair
            hair: { color: '#b0945e', kind: 'crop' } },   // dirty blonde
    dims: makeDims({ head: 19, body: 48, upperArm: 28, lowerArm: 26, armW: 13, hand: 11,
                     thigh: 42, shin: 40, legW: 15, footW: 26, footH: 9 }),
  },
  {
    name: 'Mom', x: 2020, facing: 1,
    desc: "It's Mom. She's already figured out what's going on here.",
    colors: { shirt: '#c8323c', pants: '#3e5c76', skin: '#dba27c', shoe: '#5a2a2a', tank: true },   // a red tank top (and a good tan: she does spray tans)
    headShape: [0.87, 1.0],                                                               // a slimmer, more oval face than Dad's
    face: { style: 'classic', eyes: 'open', brows: 'plain', mouth: 'grin', nose: 'button', lashes: true, lips: '#b4505a',
            hair: { color: '#5a3422', highlight: '#d2a060', kind: 'long' } },
    dims: makeDims({ head: 18, body: 44, upperArm: 25, lowerArm: 24, armW: 10, torsoW: 0.42, torsoSquare: 3, waist: 0.9, sideBack: 0.5, bust: 0.32, hand: 10,   // skinny: slim arms, a straight, narrow body (and from the side)
                     thigh: 39, shin: 37, legW: 14, footW: 23, footH: 8 }),
  },
  {
    name: 'Anthony', x: 2160, facing: 1,
    desc: "It's Anthony. The big brother. Hungry, as usual.",
    colors: { shirt: '#3f8a3c', pants: '#1e1e24', skin: '#e4b08e', shoe: '#e8e8e8', tank: true, tankNeck: 0.84, drawstring: '#ecebe6' },   // a green tank top, black sweatpants
    headShape: [0.9, 1.02],                                                               // a slightly narrower face
    ears: true,
    face: { style: 'classic', eyes: 'open', brows: 'plain', mouth: 'smile', nose: 'soft', noseSize: 0.9, beard: 'stubble', beardAlpha: 0.32,   // scruff coming in
            hair: { color: '#3a2416', kind: 'crop', messy: true } },                                                                    // dark brown bed head
    dims: makeDims({ head: 18, body: 45, upperArm: 26, lowerArm: 24, armW: 12.5, torsoW: 0.52, torsoSquare: 2.6, waist: 0.72, sideBack: 0.55, hand: 10,   // toned: broad square shoulders, narrow waist, big arms, flat from the side
                     thigh: 39, shin: 37, legW: 14, footW: 25, footH: 9 }),   // (a little shorter than Dad)
  },
  {
    name: 'Ava', x: 2290, facing: 1,
    desc: "It's Ava. Gymnast, volleyball player, and definitely up to something.",
    colors: { shirt: '#9b59b6', pants: '#5b7fa3', skin: '#f3c9a8', shoe: '#d64a7a', vneck: true, shorts: 0.5 },   // a purple v-neck, denim shorts
    ears: true,
    headShape: [0.9, 1.03], chin: 0.86,                                                   // like her sister's: a little narrower than round
    face: { style: 'classic', eyes: 'open', brows: 'arc', mouth: 'smile', nose: 'soft', noseSize: 0.7, eyeSize: 1.2, lid: 0.5, iris: '#7d98a8',   // blue-grey eyes, a small closed smile
            hair: { color: '#d8bc84', kind: 'ponytail', back: true, line: 1.5 } },                                                                    // blonde, pulled back in a ponytail for volleyball
    dims: makeDims({ head: 15, body: 35, upperArm: 20, lowerArm: 19, armW: 8, torsoW: 0.44, torsoSquare: 3, waist: 0.9, sideBack: 0.5, hand: 8,   // skinny, like her mom
                     thigh: 30, shin: 29, legW: 11, footW: 18, footH: 7 }),
  },
  {
    name: 'Adriana', x: 2410, facing: 1,
    desc: "It's Adriana. Ask her about anything and she has a theory.",
    colors: { shirt: '#e6a23c', pants: '#3f7f6f', skin: '#f4d0b8', shoe: '#3b6fd6', shorts: 0.5 },   // (shorts)
    headShape: [0.9, 1.03], chin: 0.84,                                                   // a little narrower than round, the chin close under her smile
    face: { style: 'classic', eyes: 'open', brows: 'arc', mouth: 'grin', nose: 'soft', noseSize: 0.7, eyeSize: 1.3, lid: 0.5, iris: '#7d98a8',   // big blue-grey eyes, arched brows, a big smile
            hair: { color: '#d4b276', highlight: '#ecd6a0', kind: 'long', fringe: false, line: 1.5 } },                                              // long, blonde, back off her forehead
    dims: makeDims({ head: 15, body: 31, upperArm: 17, lowerArm: 17, armW: 8, torsoW: 0.44, torsoSquare: 3, waist: 0.9, sideBack: 0.5, hand: 8,   // skinny, like her mom
                     thigh: 25, shin: 24, legW: 11, footW: 17, footH: 7 }),
  },
];
for (const c of characters) {
  c.y = STAGE_FOOT_Y;    // feet position: bigger y = closer to the viewer
  c.room = 'street';     // which room they're in
  c.targetX = null;      // where they're walking to (null = standing still)
  c.targetY = null;
  c.onArrive = null;     // called when they get there
  c.walkPhase = 0;
  c.speech = null;
  c.speechTimer = 0;
}

// People who live here, that you can't play: they stand where they are and talk.
const CLERK = {
  name: 'Clerk', room: 'foyer', at: { x: 470, d: 58 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#e8c070',
  colors: { shirt: '#26283a', pants: '#26283a', skin: '#c98d64', shoe: '#1a1a1a',    // a dark suit (long sleeves)...
            collar: '#f2efe6', tie: '#8a1a2a', longSleeves: true, cuff: '#f2efe6' },                                     // ...white shirt and a burgundy tie
  dims: makeDims({ head: 23, body: 47, upperArm: 27, lowerArm: 25, armW: 12.5, hand: 11,
                   thigh: 41, shin: 39, legW: 15, footW: 25, footH: 9 }),
  face: { style: 'classic', eyes: 'half', brows: 'snooty', mouth: 'smirk', nose: 'up', mustache: 'pencil',   // a pompous Frenchman,
          hair: { color: '#1a1410', kind: 'slick' } },                                       // looking down his nose
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
const GUARD = {
  name: 'Security guard', room: 'foyer', at: { x: 664, d: 84 }, x: 0, y: 0, facing: -1, talks: 0, speechColor: '#a8c8e8',
  colors: { shirt: '#1e2230', pants: '#1a1a22', skin: '#8d5a3c', shoe: '#0e0e10' },     // dark security uniform
  dims: makeDims({ head: 23, body: 52, upperArm: 30, lowerArm: 28, armW: 15, torsoW: 0.62, hand: 12,   // big and broad
                   thigh: 44, shin: 42, legW: 17, footW: 27, footH: 9 }),
  face: { style: 'classic', eyes: 'open', brows: 'angry', mouth: 'frown', nose: 'big',   // not a people person
          hair: { color: '#141010', kind: 'flat' } },                                     // a flat-top
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
const NPCS = [CLERK, GUARD];

// The guest in Room 9 (up through the open window): an 80s rocker, practising for a big gig.
const ROCKER = {
  name: 'Rocker', room: 'motel', at: { x: 390, d: 150 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#ff8ad8',
  colors: { shirt: '#e0408a', pants: '#1c1c26', skin: '#e8b48f', shoe: '#f2f2f2' },
  dims: makeDims({ head: 23, body: 48, upperArm: 28, lowerArm: 26, armW: 12, torsoW: 0.52, waist: 0.82, hand: 11,
                   thigh: 45, shin: 43, legW: 13, footW: 26, footH: 9 }),
  face: { style: 'classic', eyes: 'open', mouth: 'grin', shades: true },              // shades, at night, indoors (his perm's in room9.js)
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(ROCKER);

// ---------- Faces ----------
// The family have plain heads. Everyone else has a face. There are two kinds: the classic
// adventure-game one (style: 'classic', drawClassicFace below: small eyes, a real nose, hair),
// which everyone has now, and the older cartoon one (big white oval eyes, no nose), still used
// for the clerk's photo on the basement shelf.
// face: { eyes: 'open' | 'half' | 'closed', brows: null | 'angry' | 'snooty' | 'worried',
//         mouth: 'flat' | 'smile' | 'frown' | 'grin' | 'o' | 'smirk', shades: true (slid down the nose) }
// f: 0 seen from the front, -1 / 1 seen from the side, facing that way
const FACE_SCALE = 1.25;      // the features, a bit bigger than the head would suggest: they're cartoons
function drawFace(cx, cy, r, f, face) {
  if (face.style === 'classic') { drawClassicFace(cx, cy, r, f, face); return; }
  r *= FACE_SCALE;
  const lw = Math.max(0.8, r * 0.07);
  const shift = f * r * 0.24, gap = f ? r * 0.25 : r * 0.33;
  const rx = r * (f ? 0.3 : 0.34), ry = r * 0.4, ey = cy - r * 0.1;
  ctx.save();
  ctx.lineWidth = lw; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const ex = cx + shift + side * gap, tilt = side * 0.18;
    if (face.eyes === 'closed') {                              // shut: a little curve
      ctx.beginPath(); ctx.ellipse(ex, ey + ry * 0.15, rx * 0.8, ry * 0.4, tilt, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      continue;
    }
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, tilt, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath();                                           // pupil: near the middle, looking the way they face
    ctx.arc(ex - side * rx * 0.28 + f * rx * 0.35, ey + ry * 0.08, Math.max(0.9, r * 0.075), 0, Math.PI * 2);
    ctx.fillStyle = OUTLINE; ctx.fill();
    if (face.eyes === 'half') {                                // heavy lids: the top half is skin
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, tilt, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = face.skin; ctx.fillRect(ex - rx * 1.5, ey - ry * 1.5, rx * 3, ry * 1.4);
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(ex - rx, ey - ry * 0.1 + side * rx * 0.1); ctx.lineTo(ex + rx, ey - ry * 0.1 - side * rx * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, tilt, 0, Math.PI * 2); ctx.stroke();
    }
    const by = ey - ry * 1.15;
    ctx.beginPath();
    if (face.brows === 'angry') { ctx.moveTo(ex + side * rx * 0.9, by - r * 0.08); ctx.lineTo(ex - side * rx * 0.6, by + r * 0.1); }
    else if (face.brows === 'worried') { ctx.moveTo(ex + side * rx * 0.9, by + r * 0.06); ctx.lineTo(ex - side * rx * 0.6, by - r * 0.08); }
    else if (face.brows === 'snooty' && side === 1) { ctx.moveTo(ex - rx * 0.7, by - r * 0.06); ctx.quadraticCurveTo(ex, by - r * 0.22, ex + rx * 0.8, by - r * 0.08); }
    if (face.brows) ctx.stroke();
  }
  if (face.shades) {                                           // sunglasses, slid down: the eyes peek over the top
    ctx.fillStyle = '#16121e';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + shift + side * gap, ey + ry * 0.78, rx * 0.95, ry * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillRect(cx + shift - gap * 0.5, ey + ry * 0.62, gap, r * 0.07);
  }
  const mx = cx + f * r * 0.36, my = cy + r * 0.55, mw = r * (f ? 0.22 : 0.3);
  ctx.beginPath();
  switch (face.mouth) {
    case 'smile': ctx.moveTo(mx - mw, my - r * 0.04); ctx.quadraticCurveTo(mx, my + r * 0.14, mx + mw, my - r * 0.04); ctx.stroke(); break;
    case 'frown': ctx.moveTo(mx - mw, my + r * 0.06); ctx.quadraticCurveTo(mx, my - r * 0.1, mx + mw, my + r * 0.06); ctx.stroke(); break;
    case 'smirk': ctx.moveTo(mx - mw, my); ctx.quadraticCurveTo(mx + mw * 0.3, my + r * 0.04, mx + mw, my - r * 0.1); ctx.stroke(); break;
    case 'o':     ctx.ellipse(mx, my, r * 0.07, r * 0.09, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a1418'; ctx.fill(); break;
    case 'grin':                                               // a wide open grin with a row of teeth
      ctx.moveTo(mx - mw * 1.2, my - r * 0.06); ctx.quadraticCurveTo(mx, my + r * 0.32, mx + mw * 1.2, my - r * 0.06); ctx.closePath();
      ctx.fillStyle = '#3a1418'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - mw * 0.9, my - r * 0.05, mw * 1.8, r * 0.07);
      break;
    case 'talk':  ctx.ellipse(mx, my + r * 0.02, mw * 0.6, r * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a1418'; ctx.fill(); ctx.stroke(); break;   // open, mid-word
    default:      ctx.moveTo(mx - mw * 0.8, my); ctx.lineTo(mx + mw * 0.8, my); ctx.stroke();
  }
  ctx.restore();
}
// The classic adventure-game face (style: 'classic'): drawn to the head's own size, with small
// eyes under proper eyelids, a real nose that sticks out past the head from the side, and
// optionally hair and a mustache.
//   nose: 'soft' (rounded, no point) | 'up' (turned up, very superior) | 'big' (round and bulbous) | 'button' (small) | (default) a plain one
//   mustache: 'pencil' (thin, waxed tips) | 'bushy';  beard: 'goatee' | 'stubble' (short and light, all round the jaw)
//   shades: true (dark glasses);  glasses: true (round wire specs)
//   hair: { color, highlight, messy (crop: bed head), kind: 'long' (past the shoulders, side-swept fringe; highlight: lighter strands) | 'crop' (short, tufted up at the front) | 'slick' | 'flat' (a flat-top) | 'fringe' (bald on top, a ring round the sides) | 'ponytail' (band: its hair tie) | 'big' (teased up, 80s) }
//   eyeSize: bigger or smaller eyes (1 as usual);  lashes: true (a flick of lashes at the outside corners);  lips: a color for the mouth;  iris: the eyes' color;  blush: rosy cheeks (a color)
function shadeSkin(c, k) { return shade(c, k); }
function drawClassicFace(cx, cy, r, f, face) {
  const lw = Math.max(0.8, r * 0.07), skin = face.skin || '#e0b090';
  const side = f !== 0, ex0 = side ? cx + f * r * 0.6 : cx, ey = cy - r * 0.12;
  ctx.save();
  ctx.lineWidth = lw; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (face.hair && !face.hairDone) drawHair(face.hair, cx, cy, r, side ? 'side' : 'front', f);
  // eyes: small whites, dark pupils, lids
  const eyes = side ? [ex0] : [cx - r * 0.34, cx + r * 0.34];
  const ek = face.eyeSize || 1, erx = r * (side ? 0.13 : 0.17) * ek, ery = r * 0.12 * ek;   // eyeSize: bigger (or smaller) eyes
  eyes.forEach((ex, i) => {
    const s1 = side ? 1 : (i ? 1 : -1);
    if (face.shades && face.eyes !== 'closed') {}               // (behind dark glasses: drawn below)
    else if (face.eyes === 'closed') {
      ctx.beginPath(); ctx.moveTo(ex - erx, ey + ery * 0.2); ctx.quadraticCurveTo(ex, ey + ery * 0.9, ex + erx, ey + ery * 0.2); ctx.stroke();
    } else {
      if (face.liner) { ctx.beginPath(); ctx.ellipse(ex, ey - ery * 0.1, erx * 1.45, ery * 1.6, 0, 0, Math.PI * 2); ctx.fillStyle = face.liner; ctx.fill(); }   // liner: smoky, dark eye make-up
      ctx.beginPath(); ctx.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
      const px = ex + (side ? f * erx * 0.4 : s1 * erx * 0.15), py = ey + ery * 0.15;
      if (face.iris) { ctx.beginPath(); ctx.arc(px, py, Math.max(1.4, r * 0.11 * ek), 0, Math.PI * 2); ctx.fillStyle = face.iris; ctx.fill(); }   // the colored part
      ctx.beginPath(); ctx.arc(px, py, Math.max(0.9, r * (face.iris ? 0.055 : 0.075) * ek), 0, Math.PI * 2); ctx.fillStyle = OUTLINE; ctx.fill();
      if (face.eyes === 'half') {                                // heavy, bored lids down over the top half
        ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = shadeSkin(skin, 0.86); ctx.fillRect(ex - erx * 1.5, ey - ery * 1.5, erx * 3, ery * 1.45); ctx.restore();
        ctx.beginPath(); ctx.moveTo(ex - erx * 1.1, ey - ery * 0.05); ctx.lineTo(ex + erx * 1.1, ey - ery * 0.05); ctx.stroke();
      } else { ctx.beginPath(); ctx.ellipse(ex, ey, erx, ery, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = lw * (face.lid || 1); ctx.stroke(); ctx.lineWidth = lw; }   // the upper lid (lid: thinner)
    }
    if (face.liner && face.eyes !== 'closed' && !face.shades) {  // ...with a wing at the outside corner
      const o = side ? -f : s1;
      ctx.beginPath(); ctx.moveTo(ex + o * erx * 0.9, ey - ery * 0.2); ctx.lineTo(ex + o * erx * 1.7, ey - ery * 0.9); ctx.lineWidth = lw * 1.4; ctx.stroke(); ctx.lineWidth = lw;
    }
    if (face.lashes) {                                           // two little flicks at the outside corner
      const o = side ? -f : s1;
      ctx.beginPath();
      ctx.moveTo(ex + o * erx * 0.8, ey - ery * 0.6); ctx.lineTo(ex + o * erx * 1.35, ey - ery * 1.3);
      ctx.moveTo(ex + o * erx * 0.45, ey - ery * 0.9); ctx.lineTo(ex + o * erx * 0.75, ey - ery * 1.6);
      ctx.stroke();
    }
    // brows: 'snooty' raises the far one (or the only one) high and arched
    const by = ey - ery - r * 0.12;
    ctx.beginPath();
    if (face.brows === 'snooty' && (side || s1 === 1)) { ctx.moveTo(ex - erx * 1.1, by + r * 0.02); ctx.quadraticCurveTo(ex, by - r * 0.16, ex + erx * 1.2, by - r * 0.02); }
    // 'angry' slopes down toward the nose (a scowl), 'worried' slopes up toward it. in: which way the nose is from this eye
    else if (face.brows === 'angry') { const inn = side ? f : -s1; ctx.moveTo(ex - inn * erx * 1.1, by - r * 0.06); ctx.lineTo(ex + inn * erx * 1.1, by + r * 0.07); }
    else if (face.brows === 'worried') { const inn = side ? f : -s1; ctx.moveTo(ex - inn * erx * 1.1, by + r * 0.05); ctx.lineTo(ex + inn * erx * 1.1, by - r * 0.06); }
    else if (face.brows === 'arc') { ctx.moveTo(ex - erx * 1.1, by + r * 0.03); ctx.quadraticCurveTo(ex, by - r * 0.08, ex + erx * 1.1, by + r * 0.03); }   // a soft arch
    else if (face.brows) { ctx.moveTo(ex - erx * 1.1, by); ctx.lineTo(ex + erx * 1.1, by); }
    if (face.brows) { ctx.lineWidth = lw * 1.3; ctx.strokeStyle = face.hair ? face.hair.color : OUTLINE; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = OUTLINE; }
  });
  if (face.blush) {                                              // rosy cheeks
    ctx.fillStyle = face.blush;
    for (const bx of side ? [cx + f * r * 0.45] : [cx - r * 0.5, cx + r * 0.5]) { ctx.beginPath(); ctx.ellipse(bx, cy + r * 0.22, r * 0.16, r * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // the nose
  const up = face.nose === 'up', big = face.nose === 'big' ? 1.35 : face.nose === 'button' ? 0.7 : 1;
  ctx.fillStyle = shadeSkin(skin, 0.9);
  ctx.save();
  if (face.noseSize) {                                           // noseSize: smaller (or bigger), from where it meets the face
    const ax = side ? cx + f * r * 0.9 : cx, ay = cy + r * 0.05;
    ctx.translate(ax, ay); ctx.scale(face.noseSize, face.noseSize); ctx.translate(-ax, -ay);
    ctx.lineWidth = lw / face.noseSize;
  }
  ctx.beginPath();
  if (!side && (face.nose === 'soft' || face.nose === 'button')) {   // from the front: just the base of it, a soft curve with the ends tucked up (no sides)
    const w = r * (face.nose === 'button' ? 0.12 : 0.17), y = cy + r * (face.nose === 'button' ? 0.2 : 0.22);
    ctx.moveTo(cx - w, y - r * 0.05);
    ctx.quadraticCurveTo(cx - w * 1.05, y + r * 0.04, cx - w * 0.45, y + r * 0.04);
    ctx.quadraticCurveTo(cx, y + r * 0.08, cx + w * 0.45, y + r * 0.04);
    ctx.quadraticCurveTo(cx + w * 1.05, y + r * 0.04, cx + w, y - r * 0.05);
    ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  } else {
  if (face.nose === 'soft' && side) {                            // soft and rounded: a short slope down to a round tip, no point
    const bx = cx + f * r * 0.9, tx = cx + f * r * 1.07, ty = cy + r * 0.13, tr = r * 0.14;
    ctx.moveTo(bx, cy - r * 0.08);
    ctx.quadraticCurveTo(cx + f * r * 1.02, cy - r * 0.07, tx, ty - tr);
    ctx.arc(tx, ty, tr, -Math.PI / 2, Math.PI / 2, f < 0);
    ctx.quadraticCurveTo(cx + f * r * 0.98, cy + r * 0.29, bx - f * r * 0.02, cy + r * 0.25);
  } else if (face.nose === 'soft') {                             // ...from the front: a broad, round end
    const tipY = cy + r * 0.23, w = r * 0.2;
    ctx.moveTo(cx - r * 0.06, ey + r * 0.12);
    ctx.quadraticCurveTo(cx - w * 0.75, tipY - r * 0.1, cx - w, tipY - r * 0.02);
    ctx.bezierCurveTo(cx - w * 1.05, tipY + r * 0.14, cx + w * 1.05, tipY + r * 0.14, cx + w, tipY - r * 0.02);
    ctx.quadraticCurveTo(cx + w * 0.75, tipY - r * 0.1, cx + r * 0.06, ey + r * 0.12);
  } else if (side) {                                             // in profile it sticks out past the head
    const bx = cx + f * r * 0.9, tipX = cx + f * r * (1.34 + (big - 1) * 0.4), tipY = cy + r * (up ? -0.02 : 0.16);
    ctx.moveTo(bx, ey - r * 0.04);
    ctx.quadraticCurveTo(cx + f * r * 1.1, cy - r * (up ? 0.16 : 0.06), tipX, tipY);
    ctx.quadraticCurveTo(cx + f * r * 1.2, cy + r * 0.24, bx - f * r * 0.02, cy + r * 0.26);
  } else {
    const w = r * 0.13 * big, tipY = cy + r * (up ? 0.2 : 0.26) * big;
    ctx.moveTo(cx - r * 0.05, ey + r * 0.02);
    ctx.quadraticCurveTo(cx - w * 0.6, tipY - r * 0.1, cx - w, tipY);
    ctx.quadraticCurveTo(cx, tipY + r * (up ? 0.06 : 0.1), cx + w, tipY);
    ctx.quadraticCurveTo(cx + w * 0.6, tipY - r * 0.1, cx + r * 0.05, ey + r * 0.02);
  }
  ctx.fill(); ctx.stroke();
  if (face.nose === 'big') {                                     // a round, bulbous end on it
    const [nx, ny] = side ? [cx + f * r * 1.22, cy + r * 0.16] : [cx, cy + r * 0.3];
    ctx.beginPath(); ctx.arc(nx, ny, r * 0.15, 0, Math.PI * 2); ctx.fillStyle = shadeSkin(skin, 0.88); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  }
  // glasses and shades
  if (face.glasses || (face.shades && face.eyes !== 'closed')) {
    const dark = face.shades, gr = r * (side ? 0.17 : 0.2);
    ctx.lineWidth = Math.max(0.8, r * 0.055);
    for (const ex of eyes) {
      ctx.beginPath();
      if (dark) { ctx.ellipse(ex, ey + r * 0.02, gr * 1.15, gr * 0.85, 0, 0, Math.PI * 2); ctx.fillStyle = '#16121e'; ctx.fill(); }
      else ctx.arc(ex, ey, gr, 0, Math.PI * 2);
      ctx.stroke();
      if (dark) { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(ex - gr * 0.3, ey - gr * 0.2, gr * 0.4, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke(); ctx.strokeStyle = OUTLINE; }
    }
    ctx.beginPath();
    if (side) { ctx.moveTo(eyes[0] - f * gr, ey); ctx.lineTo(cx - f * r * 0.2, ey - r * 0.02); }    // the arm back to the ear
    else { ctx.moveTo(eyes[0] + gr, ey - r * 0.02); ctx.lineTo(eyes[1] - gr, ey - r * 0.02); }        // the bridge
    ctx.stroke();
    ctx.lineWidth = lw;
  }
  if (!side && up) { ctx.fillStyle = shadeSkin(skin, 0.55); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sx * r * 0.06, cy + r * 0.23, r * 0.035, r * 0.025, 0, 0, Math.PI * 2); ctx.fill(); } }   // the nostrils, on show
  if (face.doubleChin) {                                        // a subtle double chin: a soft fold under the chin
    ctx.save(); ctx.strokeStyle = shadeSkin(skin, 0.6); ctx.lineWidth = lw * 0.8; ctx.globalAlpha = 0.7;
    ctx.beginPath();
    if (side) { ctx.moveTo(cx + f * r * 0.78, cy + r * 0.62); ctx.quadraticCurveTo(cx + f * r * 0.62, cy + r * 0.84, cx + f * r * 0.3, cy + r * 0.86); }
    else { ctx.moveTo(cx - r * 0.34, cy + r * 0.74); ctx.quadraticCurveTo(cx, cy + r * 0.9, cx + r * 0.34, cy + r * 0.74); }
    ctx.stroke(); ctx.restore();
  }
  if (face.beard === 'stubble') {                               // a short, light beard: jaw, chin and top lip
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.99, 0, Math.PI * 2); ctx.clip();
    ctx.globalAlpha = face.beardAlpha || 0.5; ctx.fillStyle = face.hair ? face.hair.color : '#5a4030';   // beardAlpha: lighter scruff, or heavier
    ctx.beginPath();
    if (side) {                                                    // from the chin back along the jaw to the ear
      ctx.moveTo(cx + f * r * 1.1, cy + r * 0.42);
      ctx.quadraticCurveTo(cx + f * r * 0.4, cy + r * 0.36, cx + f * r * 0.02, cy - r * 0.05);   // up the cheek to the sideburn
      ctx.lineTo(cx - f * r * 0.1, cy - r * 0.05);
      ctx.quadraticCurveTo(cx - f * r * 0.1, cy + r * 0.55, cx - f * r * 0.45, cy + r * 1.1);   // down the back of the jaw
      ctx.lineTo(cx + f * r * 1.1, cy + r * 1.1);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + f * r * 0.74, cy + r * 0.38, r * 0.2, r * 0.07, 0, 0, Math.PI * 2);
    } else {                                                       // the sideburns down round the jaw, and the chin
      ctx.moveTo(cx - r, cy - r * 0.1); ctx.lineTo(cx - r * 0.82, cy - r * 0.1);
      ctx.quadraticCurveTo(cx - r * 0.7, cy + r * 0.38, cx - r * 0.3, cy + r * 0.44);
      ctx.quadraticCurveTo(cx, cy + r * 0.4, cx + r * 0.3, cy + r * 0.44);
      ctx.quadraticCurveTo(cx + r * 0.7, cy + r * 0.38, cx + r * 0.82, cy - r * 0.1);
      ctx.lineTo(cx + r, cy - r * 0.1); ctx.lineTo(cx + r, cy + r * 1.1); ctx.lineTo(cx - r, cy + r * 1.1);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.39, r * 0.3, r * 0.075, 0, 0, Math.PI * 2);   // the top lip
    }
    ctx.fill();
    ctx.restore();
  }
  // the mustache
  const my = cy + r * 0.36, mx = side ? cx + f * r * 0.72 : cx;
  if (face.mustache === 'pencil') {
    ctx.strokeStyle = face.hair ? face.hair.color : OUTLINE; ctx.lineWidth = Math.max(1.4, r * 0.1);
    for (const sx of side ? [f] : [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(mx + sx * r * 0.04, my);
      const len = side ? 0.36 : 0.32;
      ctx.quadraticCurveTo(mx + sx * r * len * 0.62, my + r * 0.04, mx + sx * r * len, my - r * 0.08);   // thin, with waxed tips curling up
      ctx.stroke();
    }
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = lw;
  } else if (face.mustache === 'bushy') {
    ctx.fillStyle = face.hair ? face.hair.color : '#3a2a1a';
    ctx.beginPath(); ctx.ellipse(mx, my, r * (side ? 0.22 : 0.3), r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the mouth
  const mmx = side ? cx + f * r * 0.7 : cx + r * 0.04, mmy = cy + r * 0.56, mw = r * (side ? 0.14 : 0.2);
  if (face.lips && face.mouth !== 'o') { ctx.strokeStyle = face.lips; ctx.lineWidth = lw * 1.5; }
  ctx.beginPath();
  switch (face.mouth) {
    case 'smile': ctx.moveTo(mmx - mw, mmy - r * 0.03); ctx.quadraticCurveTo(mmx, mmy + r * 0.1, mmx + mw, mmy - r * 0.03); ctx.stroke(); break;
    case 'frown': ctx.moveTo(mmx - mw, mmy + r * 0.05); ctx.quadraticCurveTo(mmx, mmy - r * 0.07, mmx + mw, mmy + r * 0.05); ctx.stroke(); break;
    case 'smirk': ctx.moveTo(mmx - mw, mmy + r * 0.01); ctx.quadraticCurveTo(mmx + mw * 0.2, mmy + r * 0.04, mmx + mw * 1.05, mmy - r * 0.09); ctx.stroke(); break;
    case 'o':     ctx.ellipse(mmx, mmy, r * 0.06, r * 0.08, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a1418'; ctx.fill(); break;
    case 'grin':  ctx.moveTo(mmx - mw * 1.1, mmy - r * 0.04); ctx.quadraticCurveTo(mmx, mmy + r * 0.2, mmx + mw * 1.1, mmy - r * 0.04); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); break;
    case 'talk':  ctx.ellipse(mmx, mmy + r * 0.03, mw * 0.75, r * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a1418'; ctx.fill(); ctx.stroke(); break;   // open, mid-word
    default:      ctx.moveTo(mmx - mw * 0.8, mmy); ctx.lineTo(mmx + mw * 0.8, mmy); ctx.stroke();
  }
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = lw;
  if (face.beard === 'goatee') {                                // a little pointed beard on the chin
    const gx = side ? cx + f * r * 0.62 : cx, gy = cy + r * 0.8;
    ctx.fillStyle = face.hair ? face.hair.color : '#1a1410';
    ctx.beginPath(); ctx.moveTo(gx - r * 0.11, gy - r * 0.04); ctx.quadraticCurveTo(gx, gy, gx + r * 0.11, gy - r * 0.04);
    ctx.lineTo(gx + f * r * 0.04, gy + r * 0.26); ctx.closePath(); ctx.fill();
  }
  // a little ear, from the side
  if (side) { ctx.fillStyle = shadeSkin(skin, 0.92); ctx.beginPath(); ctx.ellipse(cx - f * r * 0.15, cy, r * 0.12, r * 0.18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// hair over the top of the head. 'slick': combed flat and shiny, with a sharp side part
function drawHair(hair, cx, cy, r, view, f) {
  ctx.save();
  ctx.fillStyle = hair.color; ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(0.8, r * 0.07) * (hair.line || 1);   // line: a bolder (or finer) outline
  ctx.beginPath();
  if (hair.kind === 'fringe') {                                   // bald on top: tufts over the ears, a ring round the back
    if (view === 'side') ctx.ellipse(cx - f * r * 0.62, cy - r * 0.02, r * 0.4, r * 0.42, f * 0.3, 0, Math.PI * 2);
    else if (view === 'away') { ctx.arc(cx, cy, r * 1.03, Math.PI * 0.95, Math.PI * 0.05, true); ctx.quadraticCurveTo(cx, cy + r * 0.3, cx - r * 1.03, cy + r * 0.1); }
    else {                                                         // a fluffy crescent hugging each side of the head
      for (const sx of [-1, 1]) {
        const P = a => [cx + sx * r * Math.cos(a), cy + r * Math.sin(a)];
        ctx.moveTo(...P(-0.62));
        ctx.bezierCurveTo(cx + sx * r * 1.3, cy - r * 0.62, cx + sx * r * 1.36, cy + r * 0.2, ...P(0.42));
        for (let a = 0.42; a >= -0.62; a -= 0.13) ctx.lineTo(...P(a));
        ctx.closePath();
      }
      ctx.fill(); ctx.stroke();
      ctx.lineWidth = Math.max(0.6, r * 0.045);                    // a few wisps
      for (const sx of [-1, 1]) for (const t of [-0.3, 0.05]) { ctx.beginPath(); ctx.moveTo(cx + sx * r * 1.04, cy + r * t); ctx.lineTo(cx + sx * r * 1.18, cy + r * (t + 0.06)); ctx.stroke(); }
      ctx.restore(); return;
    }
    ctx.fill(); ctx.stroke(); ctx.restore(); return;
  }
  if (hair.kind === 'wild') {                                     // bald on top, with unkempt tufts sticking out over the ears
    const tuft = (sx, a0, a1) => {                                 // a ragged run of spikes down the side of the head, from angle a0 (up) to a1 (down)
      const P = (a, k) => [cx + sx * r * k * Math.cos(a), cy + r * k * Math.sin(a)];
      ctx.beginPath(); ctx.moveTo(...P(a0, 0.84));
      const n = 8;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n;
        ctx.lineTo(...(i % 2 ? P(a, 1.06) : P(a - 0.14, 1.3 + 0.2 * Math.abs(Math.sin(i * 2.7 + sx)))));   // tips flicking up and out, all different lengths
      }
      for (let a = a1; a >= a0; a -= 0.15) ctx.lineTo(...P(a, 0.84));
      ctx.closePath(); ctx.fill(); ctx.stroke();
    };
    if (view === 'side') tuft(-f, -0.95, 0.55);                    // (from the side: round the back of his head)
    else { tuft(-1, -0.72, 0.48); tuft(1, -0.72, 0.48); }
    ctx.restore(); return;
  }
  if (hair.kind === 'big') {                                      // teased up and out: a cloud of curls, down to the shoulders
    const puffs = view === 'side' ? [[-0.5, -0.9, 0.6], [0.1, -1.05, 0.55], [-0.95, -0.3, 0.55], [-0.95, 0.45, 0.5], [-0.6, 0.95, 0.45]].map(([x, y, k]) => [x * f, y, k])
                : view === 'away' ? [[-0.6, -0.8, 0.6], [0.6, -0.8, 0.6], [0, -1.0, 0.65], [-0.9, 0.1, 0.6], [0.9, 0.1, 0.6], [-0.5, 0.8, 0.6], [0.5, 0.8, 0.6], [0, 0.4, 0.7]]
                : [[-0.6, -0.95, 0.55], [0, -1.12, 0.58], [0.6, -0.95, 0.55], [-1.1, -0.45, 0.48], [1.1, -0.45, 0.48], [-1.2, 0.3, 0.45], [1.2, 0.3, 0.45], [-1.05, 0.95, 0.42], [1.05, 0.95, 0.42]];
    for (const [x, y, k] of puffs) { ctx.beginPath(); ctx.arc(cx + x * r, cy + y * r, k * r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    for (const [x, y, k] of puffs) { ctx.beginPath(); ctx.arc(cx + x * r, cy + y * r, k * r - ctx.lineWidth, 0, Math.PI * 2); ctx.fill(); }   // (no seams between the curls)
    if (view === 'front') { ctx.beginPath(); ctx.arc(cx, cy - r * 0.3, r * 0.82, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(cx, cy - r * 0.5, cx - r * 0.8, cy - r * 0.5); ctx.fill(); }   // a fringe
    ctx.restore(); return;
  }
  if (hair.kind === 'ponytail') {                                 // pulled back tight, with a ponytail out the back
    const band = hair.band || hair.color, sw = view === 'side' ? -f : 1;
    if (hair.back && view === 'front') {                           // back: tied at the back of her head, out of sight from the front; parted down the middle
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.97, cy - r * 0.12);                    // the left temple (above the ear)
      ctx.quadraticCurveTo(cx - r * 1.08, cy - r * 1.0, cx, cy - r * 1.06);   // over the top
      ctx.quadraticCurveTo(cx + r * 1.08, cy - r * 1.0, cx + r * 0.97, cy - r * 0.12);
      ctx.quadraticCurveTo(cx + r * 0.84, cy - r * 0.6, cx + r * 0.06, cy - r * 0.7);   // the hairline, swept back each side of the part
      ctx.lineTo(cx, cy - r * 0.76);
      ctx.lineTo(cx - r * 0.06, cy - r * 0.7);
      ctx.quadraticCurveTo(cx - r * 0.84, cy - r * 0.6, cx - r * 0.97, cy - r * 0.12);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = shade(hair.color, 0.72); ctx.lineWidth = Math.max(0.6, r * 0.045);   // the part, and a few strands pulled back from it
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.76); ctx.lineTo(cx, cy - r * 1.0); ctx.stroke();
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sx * r * 0.3, cy - r * 0.7); ctx.quadraticCurveTo(cx + sx * r * 0.75, cy - r * 0.75, cx + sx * r * 0.9, cy - r * 0.35); ctx.stroke(); }
      ctx.restore(); return;
    }
    if (hair.back && view === 'side') {                            // from the side: smooth over the head to the nape, the tail hanging off the back of the crown
      const m = f || 1, X = k => cx + m * r * k, Y = k => cy + r * k;
      const P = (a, k) => [cx + m * r * k * Math.cos(a), cy + r * k * Math.sin(a)];
      ctx.beginPath();                                             // the tail, behind
      ctx.moveTo(X(-0.7), Y(-0.75));
      ctx.quadraticCurveTo(X(-1.45), Y(-0.6), X(-1.32), Y(0.95));
      ctx.quadraticCurveTo(X(-1.12), Y(0.2), X(-0.85), Y(-0.3));
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();                                             // the cap: hairline, over the top, down the back, round the ear
      ctx.moveTo(...P(-0.22 * Math.PI, 1.02));
      for (let a = -0.22; a >= -1.16; a -= 0.03) ctx.lineTo(...P(a * Math.PI, 1.04));
      ctx.quadraticCurveTo(X(-0.62), Y(0.42), X(-0.36), Y(0.24));  // the neckline, up toward the ear
      ctx.quadraticCurveTo(X(-0.36), Y(-0.08), X(-0.3), Y(-0.2));  // up behind the ear
      ctx.quadraticCurveTo(X(-0.16), Y(-0.34), X(-0.01), Y(-0.21));   // over the top of it
      ctx.quadraticCurveTo(X(0.02), Y(-0.04), X(0.05), Y(0.06));   // a wisp in front of it
      ctx.quadraticCurveTo(X(0.12), Y(-0.3), X(0.28), Y(-0.46));   // up the temple
      ctx.quadraticCurveTo(X(0.5), Y(-0.62), ...P(-0.22 * Math.PI, 1.02));   // and along the hairline
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip();                                      // combed straight back to the tie
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = Math.max(0.8, r * 0.05);
      for (const k of [0, 0.2, 0.4]) { ctx.beginPath(); ctx.moveTo(X(0.55 - k * 0.5), Y(-0.75 + k * 0.5)); ctx.quadraticCurveTo(X(-0.2), Y(-0.95 + k * 0.4), X(-0.75), Y(-0.6)); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = band; ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(0.8, r * 0.06);   // the hair tie
      ctx.beginPath(); ctx.ellipse(X(-0.86), Y(-0.6), r * 0.1, r * 0.15, m * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore(); return;
    }
    if (hair.back && view === 'away') {                            // from behind: all hair down to the nape, the tail hanging down the middle over it
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.97, cy + r * 0.1);
      ctx.arc(cx, cy, r * 1.04, Math.PI * 0.97, Math.PI * 2.03);
      ctx.quadraticCurveTo(cx + r * 0.9, cy + r * 0.55, cx + r * 0.45, cy + r * 0.72);   // down to the nape
      ctx.quadraticCurveTo(cx, cy + r * 0.8, cx - r * 0.45, cy + r * 0.72);
      ctx.quadraticCurveTo(cx - r * 0.9, cy + r * 0.55, cx - r * 0.97, cy + r * 0.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip();                                      // combed in toward the tie
      ctx.strokeStyle = shade(hair.color, 0.72); ctx.lineWidth = Math.max(0.6, r * 0.045);
      for (const sx of [-1, 1]) for (const k of [0.45, 0.85]) { ctx.beginPath(); ctx.moveTo(cx + sx * r * k, cy + r * 0.5 * k); ctx.quadraticCurveTo(cx + sx * r * k * 0.5, cy - r * 0.2, cx + sx * r * 0.1, cy - r * 0.42); ctx.stroke(); }
      ctx.restore();
      ctx.beginPath();                                             // the tail
      ctx.moveTo(cx - r * 0.14, cy - r * 0.4);
      ctx.quadraticCurveTo(cx - r * 0.38, cy + r * 0.5, cx - r * 0.04, cy + r * 1.3);
      ctx.quadraticCurveTo(cx + r * 0.32, cy + r * 0.5, cx + r * 0.14, cy - r * 0.4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = band; ctx.lineWidth = Math.max(0.8, r * 0.06);   // the hair tie
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.42, r * 0.17, r * 0.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore(); return;
    }
    // the tail first (behind the cap): from the crown, swinging out and down
    const tx = view === 'away' ? cx : cx + sw * r * 0.75, ty = cy - r * (view === 'away' ? 0.55 : 0.75);
    const hidden = hair.back && view === 'front';                 // (its usual tail and tie: out of sight)
    ctx.beginPath();
    ctx.moveTo(tx - sw * r * 0.12, ty);
    if (view === 'away') { ctx.quadraticCurveTo(cx - r * 0.35, cy + r * 0.4, cx - r * 0.05, cy + r * 1.15); ctx.quadraticCurveTo(cx + r * 0.3, cy + r * 0.4, tx + r * 0.2, ty); }
    else { ctx.quadraticCurveTo(cx + sw * r * 1.75, cy - r * 0.7, cx + sw * r * 1.45, cy + r * 0.75); ctx.quadraticCurveTo(cx + sw * r * 1.35, cy - r * 0.2, tx + sw * r * 0.05, ty + r * 0.3); }
    ctx.closePath(); if (!hidden) { ctx.fill(); ctx.stroke(); }
    ctx.beginPath();                                              // the cap of hair over the top
    if (view === 'side') {
      const P = (ang, k = 1.05) => [cx + f * r * k * Math.cos(ang), cy + r * k * Math.sin(ang)];
      for (let i = 0; i <= 16; i++) { const [x, y] = P(-0.4 * Math.PI - i / 16 * 0.85 * Math.PI); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.quadraticCurveTo(cx - f * r * 0.6, cy + r * 0.1, cx - f * r * 0.3, cy - r * 0.2);
      ctx.quadraticCurveTo(cx + f * r * 0.1, cy - r * 0.62, cx + f * r * 0.33, cy - r * 0.98);
    } else if (view === 'away') {
      ctx.arc(cx, cy, r * 1.04, Math.PI * 0.95, Math.PI * 2.05); ctx.quadraticCurveTo(cx, cy + r * 0.3, cx - r * 1.04, cy + r * 0.15);
    } else {
      ctx.arc(cx, cy, r * 1.05, Math.PI * 1.04, Math.PI * 1.96);
      ctx.quadraticCurveTo(cx + r * 1.02, cy - r * 0.3, cx + r * 0.95, cy - r * 0.05);       // down past the temples
      ctx.quadraticCurveTo(cx + r * 0.7, cy - r * 0.55, cx, cy - r * 0.62);
      ctx.quadraticCurveTo(cx - r * 0.7, cy - r * 0.55, cx - r * 0.95, cy - r * 0.05);
      ctx.quadraticCurveTo(cx - r * 1.02, cy - r * 0.3, cx - r * 1.01, cy - r * 0.27);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (view !== 'away') { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = Math.max(0.8, r * 0.05);   // combed-back lines
      for (const k of [-0.35, 0.05, 0.4]) { ctx.beginPath(); ctx.moveTo(cx + (view === 'side' ? f * r * 0.2 : r * k), cy - r * 0.7); ctx.quadraticCurveTo(cx + (view === 'side' ? -f * r * 0.3 : r * k * 1.3), cy - r * 1.0, cx + (view === 'side' ? -f * r * 0.7 : r * k * 0.6), cy - r * (0.95 - k * 0.2)); ctx.stroke(); } }
    ctx.fillStyle = band; ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(0.8, r * 0.06);   // the hair tie
    if (!hidden) { ctx.beginPath(); ctx.ellipse(tx + sw * r * (view === 'away' ? 0 : 0.08), ty + r * 0.1, r * 0.16, r * 0.11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore(); return;
  }
  if (hair.kind === 'long') {                                     // long, past the shoulders, with a side-swept fringe (and highlights)
    const wavy = (x0, x1, y, n) => {                               // the ends, a little uneven, from x0 across to x1
      for (let i = 1; i <= n; i++) ctx.lineTo(x0 + (x1 - x0) * i / n, y + (i % 2 ? r * 0.16 : 0) - (i === n ? r * 0.1 : 0));
    };
    if (view === 'side') {                                         // over the top and down her back; the fringe over the brow
      const m = f || 1, X = k => cx + m * r * k, fy = hair.fringe === false ? 0.66 : 0.42;   // (no fringe: the hairline's higher)
      ctx.moveTo(X(0.62), cy - r * fy);
      ctx.quadraticCurveTo(X(0.75), cy - r * 0.95, X(0.2), cy - r * 1.08);
      ctx.quadraticCurveTo(X(-0.9), cy - r * 1.1, X(-1.1), cy - r * 0.1);
      ctx.quadraticCurveTo(X(-1.3), cy + r * 1.1, X(-1.0), cy + r * 2.25);
      wavy(X(-1.0), X(-0.3), cy + r * 2.25, 4);
      ctx.quadraticCurveTo(X(-0.25), cy + r * 1.2, X(-0.32), cy + r * 0.2);
      ctx.quadraticCurveTo(X(-0.2), cy - r * 0.35, X(0.1), cy - r * 0.5);
      ctx.quadraticCurveTo(X(0.4), cy - r * (fy + 0.18), X(0.62), cy - r * fy);
    } else if (view === 'away') {                                  // all you see: the back of it
      ctx.moveTo(cx - r * 1.08, cy);
      ctx.arc(cx, cy, r * 1.08, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(cx + r * 1.3, cy + r * 1.1, cx + r * 1.15, cy + r * 2.3);
      wavy(cx + r * 1.15, cx - r * 1.15, cy + r * 2.3, 9);
      ctx.quadraticCurveTo(cx - r * 1.3, cy + r * 1.1, cx - r * 1.08, cy);
    } else {                                                       // framing her face, parted on one side, the fringe swept across
      ctx.moveTo(cx - r * 1.06, cy - r * 0.2);
      ctx.quadraticCurveTo(cx - r * 1.1, cy - r * 1.05, cx - r * 0.3, cy - r * 1.1);     // over the top (the part's at her right)
      ctx.quadraticCurveTo(cx + r * 1.05, cy - r * 1.05, cx + r * 1.1, cy - r * 0.1);
      ctx.quadraticCurveTo(cx + r * 1.35, cy + r * 1.0, cx + r * 1.2, cy + r * 2.2);    // down past her shoulders
      wavy(cx + r * 1.2, cx + r * 0.75, cy + r * 2.2, 3);
      ctx.quadraticCurveTo(cx + r * 0.82, cy + r * 1.0, cx + r * 0.84, cy + r * 0.15);   // up beside her cheek
      ctx.quadraticCurveTo(cx + r * 0.85, cy - r * 0.12, cx + r * 0.8, cy - r * 0.2);
      if (hair.fringe === false) {                                 // no fringe: back off the forehead, in an arch, parted a little to one side
        ctx.quadraticCurveTo(cx + r * 0.72, cy - r * 0.72, cx + r * 0.12, cy - r * 0.8);
        ctx.lineTo(cx - r * 0.12, cy - r * 0.86);                  // the part
        ctx.quadraticCurveTo(cx - r * 0.72, cy - r * 0.72, cx - r * 0.82, cy - r * 0.1);
      } else {
        ctx.quadraticCurveTo(cx + r * 0.3, cy - r * 0.5, cx - r * 0.38, cy - r * 0.8);     // the fringe's edge, swept across her forehead
        ctx.quadraticCurveTo(cx - r * 0.78, cy - r * 0.55, cx - r * 0.84, cy + r * 0.1);   // down the other temple
      }
      ctx.quadraticCurveTo(cx - r * 0.84, cy + r * 1.0, cx - r * 0.78, cy + r * 2.2);
      wavy(cx - r * 0.78, cx - r * 1.2, cy + r * 2.2, 3);
      ctx.quadraticCurveTo(cx - r * 1.33, cy + r * 1.0, cx - r * 1.06, cy - r * 0.2);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (hair.highlight) {                                          // a few lighter strands: subtle
      ctx.save(); ctx.clip();
      ctx.strokeStyle = hair.highlight; ctx.globalAlpha = 0.75; ctx.lineWidth = Math.max(0.8, r * 0.08);
      const strand = pts => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); ctx.stroke(); };
      if (view === 'side') {
        const m = f || 1, X = k => cx + m * r * k;
        strand([X(0.45), cy - r * 0.7, X(-0.4), cy - r * 1.05, X(-0.95), cy + r * 0.3]);
        strand([X(-0.75), cy - r * 0.2, X(-1.05), cy + r * 1.0, X(-0.75), cy + r * 2.1]);
      } else if (view === 'away') {
        for (const k of [-0.6, 0.15, 0.7]) strand([cx + r * k * 0.6, cy - r * 0.95, cx + r * k * 1.2, cy + r * 0.6, cx + r * k, cy + r * 2.2]);
      } else {
        strand([cx - r * 0.3, cy - r * 1.0, cx + r * 0.35, cy - r * 0.85, cx + r * 0.95, cy - r * 0.25]);   // along the fringe
        strand([cx - r * 0.55, cy - r * 0.85, cx - r * 1.05, cy + r * 0.2, cx - r * 0.98, cy + r * 2.0]);  // down one side
        strand([cx + r * 1.0, cy + r * 0.1, cx + r * 1.18, cy + r * 1.1, cx + r * 1.02, cy + r * 2.0]);    // ...and the other
      }
      ctx.restore();
    }
    ctx.restore(); return;
  }
  if (hair.kind === 'crop') {                                     // short and textured, pushed up a little at the front
    const P = (a, k) => [cx + r * k * Math.cos(a), cy + r * k * Math.sin(a)];
    const spiky = (a0, a1, n, mirror) => {                         // along the top from a0 to a1: little tufts sticking up
      for (let i = 0; i <= n; i++) {
        const tuft = !(i % 2), a = a0 + (a1 - a0) * i / n + (hair.messy && tuft ? 0.07 * Math.sin(i * 3.1) : 0);   // (messy: tips leaning every which way)
        const k = !tuft ? 1.07 : hair.messy ? 1.27 + 0.1 * Math.sin(i * 2.7) : 1.17 + 0.04 * Math.sin(i * 1.9);
        const [x, y] = P(a, k);
        ctx.lineTo(mirror ? cx + (x - cx) * mirror : x, y);
      }
    };
    if (view === 'side') {                                         // (worked out facing right, then mirrored)
      const m = f || 1, Q = (a, k) => { const [x, y] = P(a, k); return [cx + (x - cx) * m, y]; };
      // (the ear's at (-0.15, 0) x r, about 0.12 by 0.18 x r: the hair comes down in front of it and wraps over and behind it)
      const X = k => cx + m * r * k, Y = k => cy + r * k;
      ctx.moveTo(...Q(-0.21 * Math.PI, 1.0));                      // the hairline, just above the forehead
      spiky(-0.26 * Math.PI, -0.95 * Math.PI, 11, m);              // the front and top: tufted
      for (let a = -0.95 * Math.PI; a >= -1.16 * Math.PI; a -= 0.03 * Math.PI) ctx.lineTo(...Q(a, 1.03));   // round the back, short and neat, to the nape
      ctx.quadraticCurveTo(X(-0.62), Y(0.42), X(-0.36), Y(0.24));  // the neckline, up toward the ear
      ctx.quadraticCurveTo(X(-0.36), Y(-0.08), X(-0.3), Y(-0.2));  // up behind the ear
      ctx.quadraticCurveTo(X(-0.16), Y(-0.34), X(-0.01), Y(-0.21));   // over the top of it
      ctx.quadraticCurveTo(X(0.02), Y(-0.04), X(0.03), Y(0.12));   // the sideburn, down in front of it
      ctx.lineTo(X(0.13), Y(0.1));
      ctx.quadraticCurveTo(X(0.14), Y(-0.2), X(0.24), Y(-0.36));   // up the temple
      ctx.quadraticCurveTo(X(0.48), Y(-0.56), ...Q(-0.21 * Math.PI, 1.0));   // and forward along the hairline
    } else if (view === 'away') {
      ctx.moveTo(cx - r * 0.86, cy + r * 0.45);                    // down to the nape, between the ears
      ctx.lineTo(...P(Math.PI * 0.95, 1.03));
      spiky(Math.PI * 1.1, Math.PI * 1.9, 10);
      ctx.lineTo(...P(Math.PI * 2.05, 1.03));
      ctx.lineTo(cx + r * 0.86, cy + r * 0.45);
      ctx.quadraticCurveTo(cx, cy + r * 0.62, cx - r * 0.86, cy + r * 0.45);   // the neckline
    } else {
      ctx.moveTo(cx - r * 0.99, cy - r * 0.1);                     // the left sideburn
      ctx.lineTo(...P(Math.PI * 1.06, 1.04));
      spiky(Math.PI * 1.16, Math.PI * 1.84, 12);
      ctx.lineTo(...P(Math.PI * 1.94, 1.04));
      ctx.lineTo(cx + r * 0.99, cy - r * 0.1);                     // the right one
      ctx.quadraticCurveTo(cx + r * 0.85, cy - r * 0.5, cx + r * 0.45, cy - r * 0.6);
      ctx.lineTo(cx + r * 0.3, cy - r * 0.7); ctx.lineTo(cx + r * 0.12, cy - r * 0.6);   // the fringe, a bit ragged
      ctx.lineTo(cx - r * 0.06, cy - r * 0.72); ctx.lineTo(cx - r * 0.24, cy - r * 0.6);
      ctx.lineTo(cx - r * 0.42, cy - r * 0.68);
      ctx.quadraticCurveTo(cx - r * 0.85, cy - r * 0.5, cx - r * 0.99, cy - r * 0.1);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (view !== 'away') {                                         // a few strands of texture
      ctx.strokeStyle = shade(hair.color, 0.72); ctx.lineWidth = Math.max(0.6, r * 0.045);
      for (const t of [-0.5, -0.15, 0.2, 0.5]) {
        const x = view === 'side' ? cx - (f || 1) * r * (t + 0.1) : cx + r * t;
        ctx.beginPath(); ctx.moveTo(x, cy - r * 0.78); ctx.lineTo(x + r * 0.06, cy - r * 0.98); ctx.stroke();
      }
    }
    ctx.restore(); return;
  }
  if (hair.kind === 'flat') {                                     // a flat-top: square on top, short at the sides
    const T = cy - r * 1.18;
    if (view === 'side') {
      ctx.moveTo(cx + f * r * 0.55, cy - r * 0.6); ctx.lineTo(cx + f * r * 0.72, T); ctx.lineTo(cx - f * r * 0.82, T);
      ctx.quadraticCurveTo(cx - f * r * 1.08, cy - r * 0.6, cx - f * r * 1.02, cy + r * 0.12);
      ctx.quadraticCurveTo(cx - f * r * 0.5, cy + r * 0.05, cx - f * r * 0.3, cy - r * 0.3);
      ctx.quadraticCurveTo(cx, cy - r * 0.6, cx + f * r * 0.55, cy - r * 0.6);
    } else if (view === 'away') {
      ctx.moveTo(cx - r * 1.02, cy + r * 0.1); ctx.quadraticCurveTo(cx - r * 1.08, cy - r * 0.6, cx - r * 0.86, T);
      ctx.lineTo(cx + r * 0.86, T); ctx.quadraticCurveTo(cx + r * 1.08, cy - r * 0.6, cx + r * 1.02, cy + r * 0.1);
      ctx.quadraticCurveTo(cx, cy + r * 0.3, cx - r * 1.02, cy + r * 0.1);
    } else {
      ctx.moveTo(cx - r * 0.98, cy - r * 0.2); ctx.quadraticCurveTo(cx - r * 1.04, cy - r * 0.7, cx - r * 0.86, T);
      ctx.lineTo(cx + r * 0.86, T); ctx.quadraticCurveTo(cx + r * 1.04, cy - r * 0.7, cx + r * 0.98, cy - r * 0.2);
      ctx.quadraticCurveTo(cx + r * 0.8, cy - r * 0.55, cx, cy - r * 0.58); ctx.quadraticCurveTo(cx - r * 0.8, cy - r * 0.55, cx - r * 0.98, cy - r * 0.2);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); return;
  }
  if (view === 'away') {
    ctx.arc(cx, cy, r * 1.04, Math.PI * 0.98, Math.PI * 2.02); ctx.quadraticCurveTo(cx, cy + r * 0.25, cx - r * 1.04, cy + r * 0.04);
  } else if (view === 'side') {                                   // covers the back of the head, swept forward over the brow
    // (worked out facing right, then mirrored: from the brow, over the top, round the back to the nape)
    const P = (ang, k = 1.05) => [cx + f * r * k * Math.cos(ang), cy + r * k * Math.sin(ang)];
    for (let i = 0; i <= 16; i++) { const [x, y] = P(-0.36 * Math.PI - i / 16 * 0.92 * Math.PI); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.quadraticCurveTo(cx - f * r * 0.5, cy + r * 0.1, cx - f * r * 0.3, cy - r * 0.25);   // up behind the ear
    ctx.quadraticCurveTo(cx + f * r * 0.1, cy - r * 0.58, cx + f * r * 0.5, cy - r * 0.62);  // the hairline, over the brow
  } else {
    ctx.arc(cx, cy, r * 1.05, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineTo(cx + r * 1.0, cy - r * 0.12);                       // sideburn
    ctx.quadraticCurveTo(cx + r * 0.6, cy - r * 0.62, cx - r * 0.3, cy - r * 0.56);   // the hairline, sweeping across
    ctx.lineTo(cx - r * 0.38, cy - r * 0.78);                      // the part
    ctx.quadraticCurveTo(cx - r * 0.8, cy - r * 0.55, cx - r * 1.0, cy - r * 0.12);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (hair.kind === 'slick' && view !== 'away') {                // a shine, combed in
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(0.8, r * 0.06);
    ctx.beginPath(); ctx.arc(cx + (view === 'side' ? -f * r * 0.2 : r * 0.15), cy - r * 0.15, r * 0.7, Math.PI * 1.3, Math.PI * 1.6); ctx.stroke();
  }
  ctx.restore();
}
// hats: hat.kind 'cap' (a peaked work cap), 'beret', 'toque' (a tall puffy chef's hat) or 'maid' (a frilly cap)
function drawHat(hat, x, y, r, view, f) {
  ctx.save();
  ctx.fillStyle = hat.color; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  if (hat.kind === 'toque') {
    const bw = r * 0.92, top = y - r * 2.3;                       // a band round the head, then the puff above it
    ctx.beginPath(); ctx.rect(x - bw, y - r * 0.98, bw * 2, r * 0.42); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - bw * 0.95, y - r * 0.96);
    ctx.bezierCurveTo(x - bw * 1.5, top + r * 0.4, x - bw * 0.5, top - r * 0.2, x, top + r * 0.15);
    ctx.bezierCurveTo(x + bw * 0.5, top - r * 0.2, x + bw * 1.5, top + r * 0.4, x + bw * 0.95, y - r * 0.96);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.5;     // pleats
    for (const dx of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(x + dx * bw, y - r); ctx.lineTo(x + dx * bw * 1.2, top + r * 0.5); ctx.stroke(); }
  } else if (hat.kind === 'maid') {
    const w = r * (view === 'side' ? 0.7 : 0.95), cy = y - r * 0.88;   // a white band across the top of the head, scalloped
    ctx.beginPath(); ctx.ellipse(x, cy, w, r * 0.2, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(x + i * w * 0.4, cy - r * 0.16, r * 0.13, Math.PI, 0); ctx.fill(); ctx.stroke(); }
  } else if (hat.kind === 'beret') {
    const tilt = view === 'side' ? -0.25 * f : -0.2;
    ctx.beginPath(); ctx.ellipse(x + r * 0.15 * (view === 'side' ? -f : 1), y - r * 0.92, r * 1.08, r * 0.36, tilt, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - r * 1.26, r * 0.1, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (view === 'side') { ctx.beginPath(); ctx.ellipse(x + f * r * 1.05, y - r * 0.32, r * 0.55, r * 0.13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    else if (view !== 'away') { ctx.beginPath(); ctx.ellipse(x, y - r * 0.3, r * 0.95, r * 0.2, 0, 0, Math.PI); ctx.fill(); ctx.stroke(); }
  }
  ctx.restore();
}
// a person's face, if they have one (not seen from behind)
// Someone who isn't one of the family moves their mouth while they talk: open and shut in
// uneven syllables while their line is fresh, then closed for the last stretch while it's read.
const TALK_HOLD = 1.6;           // seconds at the end of a line with the mouth shut
function talkingOpen(c) {
  if (!c.speech || c.speechTimer <= TALK_HOLD || characters.includes(c)) return false;
  const syl = Math.floor(tNow * 8 + idleSeed(c));                 // about 8 syllables a second
  return ((syl * 7919 + idleSeed(c)) % 5) < 3;                     // open on 3 of every 5, in no set pattern
}
function faceOf(c) {
  const f = c.face ? (typeof c.face === 'function' ? c.face() : c.face) : null;
  if (!f) return f;
  if (isKO(c)) return Object.assign({}, f, { eyes: 'closed', mouth: 'o' });      // out cold (knockout.js)
  const blink = !f.shades && f.eyes !== 'closed' && blinking(c), talk = talkingOpen(c);
  if (!blink && !talk) return f;
  return Object.assign({}, f, blink ? { eyes: 'closed' } : null, talk ? { mouth: 'talk' } : null);
}
// the face as text, for the sprite cache key. A face object's text is worked out once and kept
// (faces are never changed in place); a blink or being out cold just adds a tag.
const FACE_KEYS = new WeakMap();
function faceKey(c) {
  const f = c.face ? (typeof c.face === 'function' ? c.face() : c.face) : null;
  if (!f) return '';
  let k = FACE_KEYS.get(f);
  if (k === undefined) FACE_KEYS.set(f, k = JSON.stringify(f));
  if (c.masked) k += '|mask';
  if (isKO(c)) return k + '|ko';
  if (!f.shades && f.eyes !== 'closed' && blinking(c)) k += '|blink';
  if (talkingOpen(c)) k += '|talk';
  return k;
}
// someone's head shape: c.headShape = [wide, tall], a squash or stretch of the round head (and their face and hair with it)
function headShaped(c, x, y, fn) {
  const s = c && c.headShape;
  if (!s) { fn(); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(s[0], s[1]); ctx.translate(-x, -y);
  fn();
  ctx.restore();
}
function drawFaceOn(c, x, y, r, view, f) { headShaped(c, x, y, () => drawFaceIn(c, x, y, r, view, f)); }
function drawFaceIn(c, x, y, r, view, f) {
  const face = faceOf(c);
  if (face && face.hair) drawHair(face.hair, x, y, r, view === 'side' || view === 'away' ? view : 'front', f);   // (under any hat)
  if (c.hat) drawHat(c.hat, x, y, r, view, f);
  if (!face || view === 'away') { if (c.masked) drawGasMask(x, y, r, view, f); return; }
  drawFace(x, y, r, view === 'side' ? f : 0, Object.assign({ skin: c.colors.skin }, face, { hairDone: true }));
  if (c.masked) drawGasMask(x, y, r, view === 'side' ? 'side' : 'front', f);   // the gas mask (knockout.js)
}

// a piece from (0, 0) down to (0, len): w0 wide at the top, w1 at the bottom
function taperPath(len, w0, w1) {
  const r0 = w0 / 2, r1 = w1 / 2;
  ctx.beginPath();
  ctx.arc(0, 0, r0, Math.PI, 0);
  ctx.lineTo(r1, len);
  ctx.arc(0, len, r1, 0, Math.PI);
  ctx.closePath();
}
function roundRectPath(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// pieces: [{ m: transform, path, color }], drawn in order (later ones on top)
// Simple shading: the light comes from the upper left, so everyone's right-hand side is a little darker.
const SHADE_SIDE = 'rgba(20,10,40,0.27)';
// a head: a skin-colored ball, shaded down its right side
// (c: whose head, for its shape and ears; view: 'front', 'side' or 'away')
function headBall(x, y, r, skin, c, view) {
  if (c && c.headShape) { headShaped(c, x, y, () => headBall(x, y, r, skin, { ears: c.ears, chin: c.chin }, view)); return; }
  const chin = c && c.chin;                                  // chin: the bottom half of the head shorter (1: round), so the chin's nearer the mouth
  const outline = () => { ctx.beginPath(); if (chin) { ctx.ellipse(x, y, r, r * chin, 0, 0, Math.PI); ctx.arc(x, y, r, Math.PI, Math.PI * 2); } else ctx.arc(x, y, r, 0, Math.PI * 2); };
  if (c && c.ears && view !== 'side') {                      // ears, from the front or the back: peeking out each side, behind the head
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = OUTLINE;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sx * r * 0.95, y + r * 0.05, r * 0.2, r * 0.27, sx * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = shade(skin, 0.94); ctx.fill(); ctx.stroke();
      if (view !== 'away') { ctx.beginPath(); ctx.ellipse(x + sx * r * 1.0, y + r * 0.05, r * 0.08, r * 0.14, 0, 0, Math.PI * 2); ctx.fillStyle = shade(skin, 0.8); ctx.fill(); }   // the inside of it
    }
    ctx.restore();
  }
  if (chin) { outline(); ctx.fillStyle = skin; ctx.fill(); } else circle(x, y, r, skin);
  ctx.save();
  outline(); ctx.clip();
  ctx.beginPath(); ctx.rect(x - r * 2, y - r * 2, r * 4, r * 4); ctx.arc(x - r * 0.28, y - r * 0.2, r * 1.04, 0, Math.PI * 2);
  ctx.fillStyle = SHADE_SIDE; ctx.fill('evenodd');
  ctx.restore();
  outline(); ctx.lineWidth = 2; ctx.strokeStyle = OUTLINE; ctx.stroke();
}
// Standing about: everyone breathes (the chest and head rise a touch) and the faces blink now and then.
// Each person's rhythm is their own (from their name), so a room doesn't breathe in step.
function idleSeed(c) { let h = 7; for (const ch of c.name) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; }
function idleBreath(c, opts, rider) {
  if (rider || opts.riding || opts.ko || opts.walking || c.pose === 'set' || (!opts.still && (c.targetX !== null || isDancing(c)))) return 0;
  return Math.round(Math.sin(tNow * 1.7 + idleSeed(c)) + 1) * 0.7;      // 0, 0.7 or 1.4: in steps, so the pictures can be kept
}
function blinking(c) {
  const h = idleSeed(c), period = 3.4 + (h % 17) / 10;
  return (tNow + h) % period < 0.14;
}
function drawPieces(pieces, dark) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;                         // half of it ends up outside the fill: a 2px outline
  ctx.strokeStyle = OUTLINE;
  for (const p of pieces) { ctx.setTransform(p.m); p.path(); ctx.stroke(); }
  for (const p of pieces) {
    ctx.setTransform(p.m);
    p.path();
    ctx.fillStyle = dark ? shade(p.color, 0.72) : p.color;
    ctx.fill();
    if (!dark) { ctx.save(); ctx.clip(); ctx.fillStyle = SHADE_SIDE; ctx.fillRect(2, -200, 200, 400); ctx.restore(); }   // its shady side (the light's from the left)
  }
  ctx.lineWidth = 2;
  for (const p of pieces) if (p.after) { ctx.setTransform(p.m); p.after(); }   // anything drawn over the top (a hem)
  ctx.restore();
}

// a half-zip pullover (col.halfzip): a stand-up mock-neck collar, and a short zip from it down the chest
function drawHalfZip(col, rx, ry, hipY, view, f) {
  const top = hipY - ry, collar = shade(col.shirt, 1.25);
  ctx.save(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.fillStyle = collar; ctx.beginPath();
  if (view === 'side') {                                                   // the collar, standing up round the neck
    ctx.moveTo(f * rx * 0.3, top + ry * 0.1);
    ctx.lineTo(f * rx * 0.24, top - ry * 0.18);
    ctx.quadraticCurveTo(-f * rx * 0.1, top - ry * 0.24, -f * rx * 0.42, top - ry * 0.16);
    ctx.lineTo(-f * rx * 0.48, top + ry * 0.1);
    ctx.quadraticCurveTo(-f * rx * 0.1, top + ry * 0.16, f * rx * 0.3, top + ry * 0.1);
  } else {
    ctx.moveTo(-rx * 0.42, top + ry * 0.12);
    ctx.lineTo(-rx * 0.36, top - ry * 0.2);
    ctx.quadraticCurveTo(0, top - ry * 0.27, rx * 0.36, top - ry * 0.2);
    ctx.lineTo(rx * 0.42, top + ry * 0.12);
    ctx.quadraticCurveTo(0, top + ry * 0.2, -rx * 0.42, top + ry * 0.12);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (view === 'front') {                                                  // the zip: from the top of the collar, a little way down
    ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, top - ry * 0.22); ctx.lineTo(0, top + ry * 0.42); ctx.stroke();
    ctx.fillStyle = '#b8b8c0'; ctx.fillRect(-1.5, top - ry * 0.12, 3, 5);  // its pull
  }
  ctx.restore();
}
// Arm: upper arm, forearm, hand, and a short sleeve. Pivot at shoulder.
function drawArm(sx, sy, d, col, angle, elbow, dark) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  const mUpper = ctx.getTransform();
  ctx.translate(0, d.upperArm);
  ctx.rotate(elbow);
  const mLower = ctx.getTransform();
  ctx.translate(0, d.lowerArm);
  const mHand = ctx.getTransform();
  ctx.restore();
  const w = d.armW;
  drawPieces([
    { m: mHand, color: col.skin, path: () => { ctx.beginPath(); ctx.ellipse(0, d.hand * 0.4, d.hand * 0.55, d.hand * 0.62, 0, 0, Math.PI * 2); } },
    { m: mLower, color: col.skin, path: () => taperPath(d.lowerArm, w * 0.88, w * 0.72) },
    { m: mUpper, color: col.skin, path: () => taperPath(d.upperArm, w * 1.05, w * 0.9) },
  ], dark);
  if (col.robe || col.coat) {   // a robe: wide sleeves all the way down to the wrist (a lab coat: white ones, not so wide)
    const sc = col.coat || col.shirt, wl = col.coat ? 1.22 : 1.45;
    drawPieces([{ m: mLower, color: sc, path: () => taperPath(d.lowerArm, w * 1.18, w * wl) },
                { m: mUpper, color: sc, path: () => taperPath(d.upperArm + 2, w * 1.18, w * 1.2) }], dark);
    drawPieces([{ m: mHand, color: col.skin, path: () => { ctx.beginPath(); ctx.ellipse(0, d.hand * 0.55, d.hand * 0.5, d.hand * 0.55, 0, 0, Math.PI * 2); } }], dark);   // hands out of the cuffs
    return;
  }
  if (col.tank) return;                                       // (a tank top: bare arms)
  if (col.halfzip || col.longSleeves) {                      // a half-zip pullover (or a suit jacket): long, fitted sleeves with a cuff at the wrist
    drawPieces([{ m: mLower, color: col.shirt, path: () => taperPath(d.lowerArm, w * 1.08, w * 0.98) },
                { m: mUpper, color: col.shirt, path: () => taperPath(d.upperArm + 2, w * 1.16, w * 1.1) }], dark);
    drawPieces([{ m: mLower, color: col.cuff || shade(col.shirt, 0.75), path: () => { ctx.beginPath(); ctx.rect(-w * 0.5, d.lowerArm - 4, w, 4); } }], dark);   // the cuff
    drawPieces([{ m: mHand, color: col.skin, path: () => { ctx.beginPath(); ctx.ellipse(0, d.hand * 0.5, d.hand * 0.52, d.hand * 0.58, 0, 0, Math.PI * 2); } }], dark);
    return;
  }
  // short sleeve over the top quarter of the arm, with its own outline so the hem shows
  const sleeve = (d.upperArm + d.lowerArm) / 4;
  drawPieces([{ m: mUpper, color: col.shirt, path: () => taperPath(sleeve, w * 1.18, w * 1.1) }], dark);
}

// Leg: thigh, shin, shoe. Pivot at hip.
// footDir: -1 / 1 points toe that way, 0 = centered (front view)
// Returns the thigh and shin as pieces (drawn together with the hips, in one
// outline) and the shoe as its own piece, drawn over the bottom of the leg.
function legPieces(hx, hy, d, col, angle, knee, footDir, flatFoot) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  const mThigh = ctx.getTransform();
  ctx.translate(0, d.thigh);
  ctx.rotate(knee);
  const mShin = ctx.getTransform();
  ctx.translate(0, d.shin);
  if (flatFoot) ctx.rotate(-(angle + knee));      // keep the shoe level on the ground
  const mFoot = ctx.getTransform();
  ctx.restore();
  let fx;
  if (footDir > 0) fx = -d.legW * 0.6;
  else if (footDir < 0) fx = d.legW * 0.6 - d.footW;
  else fx = -d.footW / 2;
  const w = d.legW;
  if (col.shorts) {                                  // shorts (col.shorts: how far down the thigh they come): bare legs below, a hem
    const L = d.thigh * col.shorts, r0 = w * 0.58, r1 = w * 0.56;
    return {
      leg: [
        { m: mShin, color: col.skin, path: () => taperPath(d.shin, w * 0.8, w * 0.66) },
        { m: mThigh, color: col.skin, path: () => taperPath(d.thigh, w * 0.98, w * 0.8) },
        { m: mThigh, color: col.pants, path: () => { ctx.beginPath(); ctx.arc(0, 0, r0, Math.PI, 0); ctx.lineTo(r1, L); ctx.lineTo(-r1, L); ctx.closePath(); },
          after: () => { ctx.beginPath(); ctx.moveTo(-r1, L); ctx.lineTo(r1, L); ctx.stroke(); } },
      ],
      foot: { m: mFoot, color: col.shoe, path: () => roundRectPath(fx, -4, d.footW, d.footH + 4, d.footH * 0.75) },
    };
  }
  return {
    leg: [
      { m: mShin, color: col.pants, path: () => taperPath(d.shin, w * 0.9, w * 0.75) },
      { m: mThigh, color: col.pants, path: () => taperPath(d.thigh, w * 1.08, w * 0.9) },
    ],
    foot: { m: mFoot, color: col.shoe, path: () => roundRectPath(fx, -4, d.footW, d.footH + 4, d.footH * 0.75) },
  };
}

// an arm reaching from the shoulder (sx, sy) to put the hand at (tx, ty), elbow bent outward (side -1 / 1):
// the [angle, elbow] drawArm wants. All in the person's own units.
function armReach(d, sx, sy, tx, ty, side) {
  const L1 = d.upperArm, L2 = d.lowerArm + d.hand * 0.4;
  const dx = tx - sx, dy = ty - sy, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01);
  const base = Math.atan2(-dx, dy);
  const al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const be = Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
  const pick = sg => ({ a: base + sg * al, e: -sg * (Math.PI - be) });
  const A = pick(1), B = pick(-1);
  return (-Math.sin(A.a)) * side > (-Math.sin(B.a)) * side ? [A.a, A.e] : [B.a, B.e];   // the elbow that sticks out
}
// setting a volleyball: reach 1 = arms pushed straight up, 0 = elbows bent, hands just over the forehead
// the phone in the 'phone' pose: gripped along its bottom edge by both hands, held up at the chest,
// its back to us (and its camera lens)
function drawHeldPhone(d, shoulderY) {
  const y = shoulderY + d.upperArm * Math.cos(0.3) + d.lowerArm * Math.cos(2.0) + d.hand * 0.4, w = d.hand * 1.5, h = d.hand * 2.4;
  ctx.fillStyle = '#e8b0c8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;   // (her case: pink, with rhinestones)
  ctx.beginPath(); ctx.roundRect(-w / 2, y - h * 0.85, w, h, 3); ctx.fill(); ctx.stroke();
  circle(-w * 0.2, y - h * 0.65, d.hand * 0.22, '#1a1a22');
  ctx.fillStyle = '#fff'; for (const [px, py] of [[0.25, 0.3], [-0.1, 0.05], [0.3, -0.2]]) ctx.fillRect(px * w - 1, y - h * 0.35 + py * h - 1, 2, 2);
}
function setArm(reach) { return { A: 2.75 + 0.18 * reach, E: 0.95 - 0.53 * reach }; }
// torsoW: build. sh: how far out the shoulders are, at 0.72 of the way up (where the arms join), as a share of rx.
// torsoSquare: a squarer, straighter-sided torso (a superellipse: 2 is the usual oval, higher is more rectangular)
function torsoRadii(d) {
  const n = d.torsoSquare || 2;
  return { rx: d.body * (d.torsoW || 0.56), ry: d.body * 1.04, sh: Math.pow(1 - Math.pow(0.72, n), 1 / n) };
}
const BUST_AT = 0.62;                // how far up the torso the bust is from the side (0: the hem, 1: the neck)
const BUST_FRONT = 0.55;             // ...and where the two curves under it go, from the front
// the torso's outline (not closed): from the hem at the left, over the top, to the hem at the right
// f: from the side, facing that way (for the bust: d.bust, how far it comes out, as a share of rx)
function torsoPath(d, hipY, f = 0) {
  const { rx, ry } = torsoRadii(d);
  if (d.torsoSquare) {                                       // a superellipse, pulled in toward the hem by waist
    const n = d.torsoSquare, N = 64;
    for (let i = 0; i <= N; i++) {
      const a = Math.PI + Math.PI * i / N, c = Math.cos(a), sn = Math.sin(a);
      const yk = Math.pow(Math.abs(sn), 2 / n), t = Math.min(1, yk / 0.6);
      let x = Math.sign(c) * rx * Math.pow(Math.abs(c), 2 / n) * ((d.waist || 1) + (1 - (d.waist || 1)) * t);
      if (d.bust && f && Math.sign(c) === f) {   // an arc out in front, over a flat stomach: from BUST_AT + 0.14 down to BUST_AT - 0.2, fullest a little below the middle
        const u = yk >= BUST_AT - 0.06 ? (yk - (BUST_AT - 0.06)) / 0.2 : ((BUST_AT - 0.06) - yk) / 0.14;
        if (u < 1) x += f * rx * d.bust * Math.sqrt(1 - u * u);
      }
      const y = hipY - ry * yk;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    return;
  }
  if (!d.waist) { ctx.ellipse(0, hipY, rx, ry, 0, Math.PI, Math.PI * 2); return; }
  const a = 0.5, px = rx * Math.cos(a), py = hipY - ry * Math.sin(a);        // where the curve leaves the ellipse
  const cx = px + 0.25 * rx * Math.sin(a), cy = py + 0.25 * ry * Math.cos(a);  // carry on along its tangent
  const wx = rx * d.waist;
  ctx.moveTo(-wx, hipY);
  ctx.quadraticCurveTo(-cx, cy, -px, py);
  ctx.ellipse(0, hipY, rx, ry, 0, Math.PI + a, Math.PI * 2 - a);
  ctx.quadraticCurveTo(cx, cy, wx, hipY);
}
// a tank top (col.tank): bare shoulders and arms, two straps, a scooped neckline. Drawn over a skin-colored torso, clipped to it.
function tankTopPath(rx, ry, hipY, view, neckK = 0.62, f = 1) {         // neckK: how far down the front neckline dips (smaller: lower)
  const top = hipY - ry * 1.12, pit = hipY - ry * 0.56, neck = hipY - ry * (view === 'away' ? Math.max(0.8, neckK) : neckK);
  if (view === 'side') {                                       // from the side: one strap, over the shoulder; the armhole behind, the neckline in front
    const front = hipY - ry * Math.max(BUST_AT + 0.14, neckK), F = f || 1;   // (in front: skin only down to the top of the bust)
    ctx.moveTo(-F * rx * 1.6, hipY + 2); ctx.lineTo(-F * rx * 1.6, pit);
    ctx.quadraticCurveTo(-F * rx * 0.4, pit, -F * rx * 0.22, top); ctx.lineTo(F * rx * 0.22, top);
    ctx.quadraticCurveTo(F * rx * 0.4, front, F * rx * 1.6, front); ctx.lineTo(F * rx * 1.6, hipY + 2);
    ctx.closePath();
    return;
  }
  ctx.moveTo(-rx * 1.3, hipY + 2);
  ctx.lineTo(-rx * 1.3, pit);
  ctx.quadraticCurveTo(-rx * 0.62, pit, -rx * 0.58, top);      // up the armhole to the strap
  ctx.lineTo(-rx * 0.32, top);
  ctx.quadraticCurveTo(-rx * 0.3, neck, 0, neck);               // the neckline
  ctx.quadraticCurveTo(rx * 0.3, neck, rx * 0.32, top);
  ctx.lineTo(rx * 0.58, top);
  ctx.quadraticCurveTo(rx * 0.62, pit, rx * 1.3, pit);
  ctx.lineTo(rx * 1.3, hipY + 2);
  ctx.closePath();
}
// the shirt: half an ellipse, flat along the hem at hipY, arching up to the neck.
// waist (if given) pulls the lower sides in toward the hem: same shoulders, slimmer middle.
// From the side, the torso's drawn as wide as from the front, centered on the arm. sideBack: how far
// behind the arm the back is, as a share of that (1: the same as the chest in front; less: slimmer).
function sideDepth(d) { return d.sideBack || 1; }
// from the side: half the hips' width, and where the legs (and hips) hang, so they're under the middle of the shirt
function sideHips(d) { return Math.min(d.body * 0.4, torsoRadii(d).rx * (d.waist || 1) * 0.95); }
function sideLegX(d, f) { return f ? f * sideHips(d) * (1 - sideDepth(d)) / 2 : 0; }
function drawTorso(d, col, hipY, view = 'front', f = 0) {
  if (view === 'side' && d.sideBack && f) {                  // pull the back in, keeping the front where it is
    const k = (1 + d.sideBack) / 2, rx = torsoRadii(d).rx;
    ctx.save(); ctx.translate(f * rx * (1 - k), 0); ctx.scale(k, 1);
    drawTorsoIn(d, col, hipY, view, f);
    ctx.restore();
    return;
  }
  drawTorsoIn(d, col, hipY, view, view === 'side' ? f : 0);
}
function drawTorsoIn(d, col, hipY, view, f = 0) {
  const { rx, ry } = torsoRadii(d);
  ctx.beginPath();
  torsoPath(d, hipY, f);
  ctx.closePath();
  ctx.fillStyle = col.tank ? col.skin : col.shirt;
  ctx.fill();
  ctx.save(); ctx.clip();
  if (col.tank) {                                            // the tank top, over bare shoulders, with its edges outlined
    ctx.beginPath(); tankTopPath(rx, ry, hipY, view, col.tankNeck, f);
    ctx.fillStyle = col.shirt; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = OUTLINE; ctx.stroke();
  }
  if (col.vneck && view !== 'away') {                        // a v-neck: a little skin showing in a V below the neck
    const top = hipY - ry * 1.1, w = view === 'side' ? rx * 0.14 : rx * 0.3, x0 = view === 'side' ? f * rx * 0.62 : 0;
    ctx.beginPath(); ctx.moveTo(x0 - w, top); ctx.lineTo(x0, hipY - ry * 0.7); ctx.lineTo(x0 + w, top); ctx.closePath();
    ctx.fillStyle = col.skin; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0 - w, top); ctx.lineTo(x0, hipY - ry * 0.7); ctx.lineTo(x0 + w, top);
    ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.strokeStyle = OUTLINE; ctx.stroke();
  }                                                          // shaded down the right side, round the curve of the chest
  ctx.beginPath(); ctx.rect(-rx * 2, hipY - ry * 2, rx * 4, ry * 3); ctx.ellipse(-rx * 0.36, hipY + ry * 0.05, rx * 1.04, ry * 1.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = SHADE_SIDE; ctx.fill('evenodd');
  ctx.restore();
  if (d.bust && view === 'front') {                          // from the front: just a hint, two soft curves
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(40,10,20,0.4)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sx * rx * 0.36, hipY - ry * BUST_FRONT, rx * 0.36, Math.PI * (sx < 0 ? 0.25 : 0.2), Math.PI * (sx < 0 ? 0.8 : 0.75)); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.beginPath();                                           // (the outline again, for the stroke below)
  torsoPath(d, hipY, f);
  ctx.closePath();
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  if (col.halfzip) drawHalfZip(col, rx, ry, hipY, view, f);
  if (col.drawstring && view === 'front') {                  // sweatpants: two white drawstrings hanging from the waistband
    ctx.save(); ctx.strokeStyle = col.drawstring; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 2.5, hipY + 1); ctx.quadraticCurveTo(sx * 4, hipY + 7, sx * 3, hipY + 13); ctx.stroke(); }
    ctx.restore();
  }
  if (col.robe) drawRobe(d, col, rx, ry, hipY, view);
  if (col.coat) drawLabCoat(d, col, rx, ry, hipY, view);
  if (col.tie && view !== 'away') drawTie(rx, ry, hipY, view === 'side', col.tie);
  if (col.number && view !== 'side') {                       // a jersey number, big on the chest (and the back)
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
    ctx.font = 'bold ' + Math.round(ry * 0.42) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(col.number, 0, hipY - ry * 0.45); ctx.strokeText(col.number, 0, hipY - ry * 0.45);
  }
  if (col.patch && view === 'front') {                     // a name patch on the chest
    const px = -rx * 0.38, py = hipY - ry * 0.62;
    ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.ellipse(px, py, rx * 0.22, ry * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8302a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#b8302a'; ctx.font = 'bold ' + Math.max(4, Math.round(ry * 0.13)) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(col.patch, px, py + 0.5);
  }
}
// a preacher's robe: long and black, down to the ankles over the legs, with velvet panels down
// the front, and a white clerical collar tab at the throat
function drawRobe(d, col, rx, ry, hipY, view) {
  const hem = -d.footH - 3, top = hipY - ry * 0.55, w0 = rx * 0.98, w1 = rx * (view === 'side' ? 1.0 : 1.3);
  ctx.beginPath();
  ctx.moveTo(-w0, top); ctx.lineTo(w0, top);
  ctx.lineTo(w1, hem); ctx.quadraticCurveTo(0, hem + 4, -w1, hem); ctx.closePath();
  ctx.fillStyle = col.robe; ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, hipY, rx, ry, 0, Math.PI, Math.PI * 2); ctx.closePath();     // over the shirt too
  ctx.fillStyle = col.robe; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';                                                 // a fold or two
  for (const fx of [-0.55, 0.55]) ctx.fillRect(fx * w1 - 1, hipY + 8, 2, hem - hipY - 10);
  if (view === 'away') return;
  if (view === 'front') {
    ctx.fillStyle = col.robeTrim || '#2e2e3a';                                       // velvet panels down the front
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sx * rx * 0.1, hipY - ry * 0.92); ctx.lineTo(sx * rx * 0.32, hipY - ry * 0.75);
      ctx.lineTo(sx * rx * 0.36, hem); ctx.lineTo(sx * rx * 0.12, hem); ctx.closePath(); ctx.fill();
    }
  }
  const cw = view === 'side' ? rx * 0.12 : rx * 0.2;                                   // the collar tab
  ctx.fillStyle = '#f8f6f0'; ctx.fillRect(-cw / 2 + (view === 'side' ? rx * 0.5 : 0), hipY - ry - 1, cw, ry * 0.1);
}
// a lab coat: white, down to the knees, hanging open down the front over the shirt, with pens in the pocket
function drawLabCoat(d, col, rx, ry, hipY, view) {
  const hem = -d.footH - d.shin * 0.8, w1 = rx * (view === 'side' ? 1.08 : 1.18);
  ctx.save();
  ctx.fillStyle = col.coat; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  if (view !== 'front') {                                             // from the side or the back: all coat
    ctx.beginPath(); ctx.ellipse(0, hipY, rx * 1.03, ry * 1.03, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(w1, hem); ctx.quadraticCurveTo(0, hem + 3, -w1, hem); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(view === 'side' ? rx * 0.55 : 0, hipY + 4); ctx.lineTo(view === 'side' ? rx * 0.6 : 0, hem); ctx.stroke();   // a seam (and, from behind, the vent)
    ctx.restore(); return;
  }
  for (const sx of [-1, 1]) {                                         // the two front panels, with the shirt showing between them
    ctx.beginPath();
    if (sx < 0) ctx.ellipse(0, hipY, rx * 1.03, ry * 1.03, 0, Math.PI, Math.PI * 1.5 - 0.22);
    else ctx.ellipse(0, hipY, rx * 1.03, ry * 1.03, 0, 0, Math.PI * 1.5 + 0.22, true);
    ctx.lineTo(sx * rx * 0.12, hipY - ry * 0.28);                       // the lapel, down to where it buttons...
    ctx.lineTo(sx * rx * 0.16, hem);                                    // ...and hanging open below
    ctx.lineTo(sx * w1, hem); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.2;            // the lapel's fold
    ctx.beginPath(); ctx.moveTo(sx * rx * 0.24, hipY - ry * 0.94); ctx.lineTo(sx * rx * 0.42, hipY - ry * 0.5); ctx.lineTo(sx * rx * 0.13, hipY - ry * 0.3); ctx.stroke();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.strokeRect(sx * rx * 0.68 - rx * 0.2, hipY + (hem - hipY) * 0.3, rx * 0.4, rx * 0.04);   // a hip pocket
  }
  const px = -rx * 0.62, py = hipY - ry * 0.55;                         // the breast pocket, and its pens
  for (const [ox, c] of [[-0.1, '#2a5ac8'], [0.02, '#c8302a'], [0.13, '#2a2a30']]) { ctx.fillStyle = c; ctx.fillRect(px + ox * rx, py - ry * 0.2, rx * 0.07, ry * 0.22); }
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px - rx * 0.2, py); ctx.lineTo(px + rx * 0.26, py); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(px - rx * 0.2, py, rx * 0.46, ry * 0.2);
  ctx.restore();
}
// a suit: the shirt collar showing at the neck, lapels, and a tie down the middle (from the side, just its edge)
function drawTie(rx, ry, hipY, side, tie) {
  const top = hipY - ry, w = side ? rx * 0.12 : rx * 0.28;
  ctx.save();
  ctx.fillStyle = '#f2efe6';
  ctx.beginPath(); ctx.moveTo(-w, top + 1); ctx.lineTo(w, top + 1); ctx.lineTo(0, top + ry * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = typeof tie === 'string' ? tie : '#8a1a2a';
  ctx.beginPath(); ctx.moveTo(-rx * 0.07, top + 2); ctx.lineTo(rx * 0.07, top + 2); ctx.lineTo(rx * 0.05, top + ry * 0.1); ctx.lineTo(-rx * 0.05, top + ry * 0.1); ctx.closePath(); ctx.fill();   // the knot
  ctx.beginPath(); ctx.moveTo(-rx * 0.04, top + ry * 0.1); ctx.lineTo(rx * 0.04, top + ry * 0.1); ctx.lineTo(rx * 0.09, top + ry * 0.62);
  ctx.lineTo(0, top + ry * 0.72); ctx.lineTo(-rx * 0.09, top + ry * 0.62); ctx.closePath(); ctx.fill();
  if (!side) {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.2;                // lapels
    ctx.beginPath(); ctx.moveTo(-w, top + 1); ctx.lineTo(-rx * 0.12, top + ry * 0.48); ctx.moveTo(w, top + 1); ctx.lineTo(rx * 0.12, top + ry * 0.48); ctx.stroke();
  }
  ctx.restore();
}

// how far each leg sits from the middle (front view): leaves a little gap between them
function LEG_SPREAD(d) { return d.legW * 0.54 + 4.5; }

// The seat of the pants, joining the legs to the body. Front view: a band
// with a gently curved bottom between the legs. Side view: a rounded hip.
function hipsPiece(d, col, hipY, front, f) {
  const m = ctx.getTransform();
  if (front) {
    const hw = LEG_SPREAD(d) + d.legW * 0.54, top = hipY - 8;
    return { m, color: col.pants, path: () => {
      ctx.beginPath();
      ctx.moveTo(-hw, top);
      ctx.lineTo(hw, top);
      ctx.lineTo(hw, hipY + d.legW * 0.3);
      ctx.quadraticCurveTo(0, hipY + d.legW * 0.9, -hw, hipY + d.legW * 0.3);   // one gentle curve between the legs
      ctx.closePath();
    } };
  }
  return { m, color: col.pants, path: () => {
    ctx.beginPath();
    const hw = sideHips(d), k = sideDepth(d);                     // (no wider than the shirt's hem, and no further back than its back)
    ctx.ellipse(sideLegX(d, f), hipY - 2, hw * (1 + k) / 2, d.legW * 0.7, 0, 0, Math.PI * 2);
  } };
}

// ---------- Depth: how big a character looks at a given y ----------
// Each room has a vanishing point height (vpY). A character's size is
// proportional to how far below the vanishing point their feet are, the
// same rule that shapes the foyer's floor tiles. At STAGE_FOOT_Y they are
// their normal size; near the back wall they shrink.
function scaleAt(roomId, y) {
  const vp = rooms[roomId].floor.vpY;
  return (y - vp) / (STAGE_FOOT_Y - vp);
}
function charScale(c) { return scaleAt(c.room, c.y + (c.stageLift || 0)); }   // stageLift: px they're stood up off the floor (on the stage: gig.js), so they don't shrink

// opts: x, y, scale (override position/size), still / walking (force a pose),
// solo (just this person, leaving out anyone on their shoulders),
// riding (set when the person carrying them draws them; see drawRiding)
// Someone standing still (or a whole stack of people) looks the same frame after frame, so
// they're drawn once into a small picture and that's copied after. Anyone walking, dancing
// or climbing is drawn fresh every frame. A picture is only made for a pose seen on an
// earlier frame too, so poses that change every frame (the camera swinging round) don't
// fill the cache with pictures that are never used again.
const CHAR_SPRITES = new Map(), CHAR_SEEN = new Map();
function charSprite(c, opts) {
  if (c.climb && opts.x == null) return false;
  const rider = !opts.solo && c.carrying;
  if (opts.walking ?? (!opts.still && c.targetX !== null)) return false;
  if (!opts.still && !rider && isDancing(c)) return false;
  if (c.pose === 'keys') return false;                       // (playing: moving every frame, gig.js)
  const m = ctx.getTransform();
  if (m.a !== 1 || m.b !== 0 || m.c !== 0 || m.d !== 1) return false;   // only plain moves, no scaling
  const sc = opts.scale ?? charScale(c);
  const X = m.e + (opts.x ?? c.x), Y = m.f + (opts.y ?? c.y);
  const ix = Math.floor(X), iy = Math.floor(Y);
  const fx = Math.round((X - ix) * 4) / 4, fy = Math.round((Y - iy) * 4) / 4;   // to a quarter pixel
  let names = c.name + (c.outfit || '');                    // (what they're wearing is part of the picture)
  if (rider) for (let r = c.carrying; r; r = r.carrying) names += '+' + r.name + (r.outfit || '');
  const key = names + '|' + sc.toFixed(3) + '|' + fx + '|' + fy + (opts.solo ? '|solo' : '') + (c.pose ? '|' + c.pose : '') + '|b' + idleBreath(c, opts, rider) + (c.face ? '|' + faceKey(c) : '');
  let sp = CHAR_SPRITES.get(key);
  if (!sp) {
    const seen = CHAR_SEEN.get(key);
    if (seen === undefined || seen === tNow) {             // first time this pose shows up: just draw it
      if (CHAR_SEEN.size > 400) CHAR_SEEN.clear();
      CHAR_SEEN.set(key, tNow);
      return false;
    }
    if (CHAR_SPRITES.size > 200) CHAR_SPRITES.clear();
    let tall = 40, half = 0;
    for (let r = c; r; r = rider ? r.carrying : null) {
      const d = r.dims;
      tall += d.height;
      half = Math.max(half, d.body + d.upperArm + d.lowerArm + d.hand + d.armW);
    }
    const ox = Math.ceil(half * sc) + 4, oy = Math.ceil(tall * sc) + 4;
    const cv = document.createElement('canvas');
    cv.width = ox * 2; cv.height = oy + Math.ceil(16 * sc) + 4;
    const saved = ctx;
    ctx = cv.getContext('2d');
    try { drawCharacter(c, Object.assign({}, opts, { x: ox + fx, y: oy + fy, scale: sc, fresh: true })); }
    finally { ctx = saved; }
    sp = { cv, ox, oy };
    CHAR_SPRITES.set(key, sp);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(sp.cv, ix - sp.ox, iy - sp.oy);
  ctx.restore();
  return true;
}

function drawCharacter(c, opts = {}) {
  if (c === NORMAN) { drawFollowNorman(); return; }           // (following someone: escape.js)
  if (c.carriedBy && !opts.riding && !opts.solo) return;      // drawn on top of whoever carries them
  if (c.pianist && !opts.riding && opts.x == null) { drawPianist(c); return; }   // at the piano (foyer.js)
  if (isDown(c) && !opts.ko && !opts.riding && !opts.solo && !c.climb) { drawKnockedOut(c, opts); return; }   // out cold, or tied up: on the floor (knockout.js)
  if (!opts.riding && !opts.fresh && charSprite(c, opts)) return;
  if (c.climb && opts.x == null) opts = Object.assign({}, opts, climbPose(c), { walking: true });
  const d = c.dims, col = c.colors;
  const x = opts.x ?? c.x, y = opts.y ?? c.y;
  const s = opts.scale ?? charScale(c);
  const walking = !opts.riding && (opts.walking ?? (!opts.still && c.targetX !== null));
  const depth = opts.depth !== undefined ? opts.depth : c.depthDir;   // 'away' / 'toward' / null (sideways)
  const bob = walking ? Math.abs(Math.sin(c.walkPhase)) * 2 : 0;
  const dip = c.pose === 'set' && !opts.riding && !walking ? (c.setDip || 0) : 0;   // knees bent, setting a volleyball (room6.js)
  const hipY = -d.footH - d.shin - d.thigh - bob + dip;
  const bodyTop = hipY - d.body;
  const headY = bodyTop - 2 - d.head;
  const rider = !opts.solo && c.carrying;                    // someone on this person's shoulders

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  if (!opts.riding && !opts.noShadow) {                      // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 0, d.body * 0.8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // the shirt is a half ellipse standing on its hem; the arms come out of its sloping sides
  const TR = torsoRadii(d), shoulderY = hipY - TR.ry * 0.72, shoulderX = TR.rx * TR.sh + d.armW / 2 - 3;
  let view = 'front', headX = 0;           // how we see them, and where their head went
  let lateArms = null;                     // a carrier's arms go over the legs of the person they hold
  if (opts.riding) {
    view = opts.riding.view;
    drawRiding(c, d, col, hipY, headY, TR, shoulderY, shoulderX, opts.riding);
    headX = view === 'side' ? opts.riding.f * 2 : 0;
  } else if (!walking && !opts.still && isDancing(c) && !rider) {
    drawDancer(c, d, col, hipY, d.head);
  } else if (!walking) {
    // ---- Front view (standing) ----
    const th = dip ? Math.acos(1 - dip / (d.thigh + d.shin)) : 0;     // knees out, feet still on the floor
    const L = legPieces(-LEG_SPREAD(d), hipY, d, col, th, -2 * th, 0, !!dip);
    const R = legPieces(LEG_SPREAD(d), hipY, d, col, -th, 2 * th, 0, !!dip);
    drawPieces([...L.leg, ...R.leg, hipsPiece(d, col, hipY, true)], false);
    drawPieces([L.foot], false);
    drawPieces([R.foot], false);
    const br = idleBreath(c, opts, rider);
    ctx.save(); ctx.translate(0, -br);                        // breathing: the chest, arms and head rise a little
    drawTorso(d, col, hipY, 'front');
    const arms = () => {
      for (const side of [-1, 1]) {
        if (rider) drawArm(side * shoulderX, shoulderY, d, col, -side * 0.78, -side * 3.3, false);   // up, holding their legs
        else if (c.pose === 'noarms') {}                                                // (drawn by the caller: the rocker's, on his guitar)
        else if (c.pose === 'set') { const a = setArm(c.setReach ?? 1); drawArm(side * shoulderX, shoulderY, d, col, -side * a.A, -side * a.E, false); }   // both hands up over the head (volleyball)
        else if (c.pose === 'keys') { const b = Math.sin(tNow * 15 + side * 1.7) * 0.14; drawArm(side * shoulderX, shoulderY, d, col, -side * (0.42 + b), side * (1.25 - b), false); }   // hands down on a keyboard in front (gig.js)
        else if (c.pose === 'spike' && side === 1) drawArm(side * shoulderX, shoulderY, d, col, -2.99, 0, false);      // one arm straight up, hitting
        else if (c.pose === 'hips' || (c.pose === 'headhand' && side === 1)) drawArm(side * shoulderX, shoulderY, d, col, -side * 0.75, side * 1.75, false);   // hands on hips (posing, room12.js)
        else if (c.pose === 'headhand' || c.pose === 'bothhead') drawArm(side * shoulderX, shoulderY, d, col, -side * 2.3, -side * 1.6, false);           // a hand behind the head
        else if (c.pose === 'phone') drawArm(side * shoulderX, shoulderY, d, col, -side * 0.3, side * 2.3, false);                                         // holding a phone up, both hands
        else drawArm(side * shoulderX, shoulderY, d, col, -side * 0.2, side * 0.32, false);         // relaxed: elbows bowed out a little
      }
    };
    if (rider) lateArms = arms; else arms();
    if (c.pose === 'phone') drawHeldPhone(d, shoulderY);
    headBall(0, headY, d.head, col.skin, c, 'front');
    drawFaceOn(c, 0, headY, d.head, 'front');
    ctx.restore();
  } else if (depth) {
    // ---- Walking toward us, or away ----
    view = depth === 'away' ? 'away' : 'front';
    headX = drawDepthWalk(c, d, col, hipY, headY, TR, depth === 'away', !!rider);
    if (rider) lateArms = () => {
      for (const side of [-1, 1]) drawArm(side * shoulderX + headX * 2, shoulderY, d, col, -side * 0.78, -side * 3.3, false);
    };
  } else {
    // ---- Side view (walking) ----
    view = 'side';
    const f = c.facing;
    const sw = Math.sin(c.walkPhase) * 0.55;
    const legA = -f * sw, legB = f * sw;
    const kneeA = f * Math.max(0, sw) * 0.9;      // bend on the back-swing
    const kneeB = f * Math.max(0, -sw) * 0.9;
    if (rider) drawArm(0, shoulderY, d, col, -f * 0.52, -f * 1.34, true);   // far arm reaching up to their legs
    else drawArm(0, shoulderY, d, col, -legA * 0.9, -f * 0.25, true);       // far limbs (darker)
    const lx = sideLegX(d, f);                                       // (a slim build: the legs sit a bit forward)
    const far = legPieces(lx, hipY, d, col, legB, kneeB, f);
    drawPieces(far.leg, true);
    drawPieces([far.foot], true);
    const near = legPieces(lx, hipY, d, col, legA, kneeA, f);           // near leg, sharing an outline with the hip
    drawPieces([...near.leg, hipsPiece(d, col, hipY, false, f)], false);
    drawPieces([near.foot], false);
    drawTorso(d, col, hipY, 'side', f);                                  // shirt over the waistband
    if (rider) lateArms = () => drawArm(0, shoulderY, d, col, -f * 0.52, -f * 1.34, false);
    else drawArm(0, shoulderY, d, col, -legB * 0.9, -f * 0.25, false);
    headBall(f * 2, headY, d.head, col.skin, c, 'side');
    drawFaceOn(c, f * 2, headY, d.head, 'side', f);
    headX = f * 2;
  }
  if (rider) {
    // their hips sit just above our neck; our head goes in front of their middle (except seen from behind)
    const rd = rider.dims, neckY = hipY - TR.ry - d.head * (view === 'side' ? RIDE_UP_SIDE : RIDE_UP), here = ctx.getTransform();
    const ourHead = () => { ctx.save(); ctx.setTransform(here); headBall(headX, headY, d.head, col.skin, c, view); drawFaceOn(c, headX, headY, d.head, view, c.facing); ctx.restore(); };
    drawCharacter(rider, {
      x: view === 'side' ? -c.facing * d.head * 0.5 : headX, y: neckY + rd.footH + rd.shin + rd.thigh, scale: 1,
      riding: { view, f: c.facing, straddle: d.head, afterBody: view === 'away' ? null : ourHead },
    });
    if (lateArms) lateArms();
  }
  ctx.restore();
}

// Sitting on someone's shoulders. R.view is how we see the person underneath:
// 'front', 'side' or 'away'. R.afterBody draws that person's head, which hides
// the rider's middle; the rider's legs and hands then go over it.
function drawRiding(c, d, col, hipY, headY, TR, shoulderY, shoulderX, R) {
  if (R.view === 'side') {
    const f = R.f;
    const leg = () => legPieces(0, hipY, d, col, -f * 1.25, f * 1.1, f, true);   // thigh forward over the shoulder, shin hanging
    const far = leg();
    drawPieces(far.leg, true);
    drawPieces([far.foot], true);
    drawArm(0, shoulderY, d, col, -f * 0.7, -f * 0.5, true);
    drawPieces([hipsPiece(d, col, hipY, false, f)], false);
    drawTorso(d, col, hipY, 'side', f);
    drawArm(0, shoulderY, d, col, -f * 0.7, -f * 0.5, false);       // hugging the head in front of them
    if (R.afterBody) R.afterBody();
    const near = leg();
    drawPieces(near.leg, false);
    drawPieces([near.foot], false);
    headBall(f * 2, headY, d.head, col.skin, c, 'side');
    drawFaceOn(c, f * 2, headY, d.head, 'side', f);
    return;
  }
  const arms = () => { for (const side of [-1, 1]) drawArm(side * shoulderX, shoulderY, d, col, -side * 0.5, side * 1.66, false); };   // elbows out, hands on top of the head below
  if (R.view === 'away') arms();             // from behind, the hands are out of sight in front of them
  drawTorso(d, col, hipY, R.view);
  if (R.view === 'front') {
    if (R.afterBody) R.afterBody();
    const hx = Math.max(LEG_SPREAD(d), (R.straddle || 0) + d.legW * 0.4);
    const short = Object.assign({}, d, { thigh: d.thigh * 0.3 });   // the thighs point at us, so they look short
    for (const side of [-1, 1]) {
      const L = legPieces(side * hx, hipY, short, col, -side * 0.35, side * 0.35, 0, true);
      drawPieces(L.leg, false);
      drawPieces([L.foot], false);
    }
  }
  // (from behind, their legs are out of sight in front of the person carrying them)
  if (R.view !== 'away') arms();
  headBall(0, headY, d.head, col.skin, c, R.view);
  drawFaceOn(c, 0, headY, d.head, R.view);
}

// Walking toward or away from us: the front view, with the legs taking turns to
// lift (a lifted leg is foreshortened, so its foot comes up off the floor), the
// arms swinging against them, and a little sway. Walking away, a lifted foot
// shows its sole.
function drawDepthWalk(c, d, col, hipY, headY, TR, away, holding) {
  const ph = c.walkPhase, spread = LEG_SPREAD(d), legLen = d.thigh + d.shin + d.footH;
  const lifts = [Math.max(0, Math.sin(ph)), Math.max(0, -Math.sin(ph))];   // left leg, right leg
  const legs = [-1, 1].map((side, i) => {
    const k = 1 - lifts[i] * 0.2;
    ctx.save();
    ctx.translate(side * spread, hipY);
    ctx.scale(1, k);
    const L = legPieces(0, 0, d, col, 0, 0, 0);
    ctx.restore();
    return L;
  });
  drawPieces([...legs[0].leg, ...legs[1].leg, hipsPiece(d, col, hipY, true)], false);
  legs.forEach((L, i) => drawPieces([L.foot], away && lifts[i] > 0.25));
  const sway = Math.sin(ph) * 1.2;
  ctx.save();
  ctx.translate(sway, 0);
  drawTorso(d, col, hipY, away ? 'away' : 'front');
  const shoulderY = hipY - TR.ry * 0.72, shoulderX = TR.rx * TR.sh + d.armW / 2 - 3;
  if (!holding) [-1, 1].forEach((side, i) => {
    const swing = lifts[1 - i];                   // each arm swings with the opposite leg
    ctx.save();
    ctx.translate(side * shoulderX, shoulderY);
    ctx.scale(1, 1 - swing * 0.16);
    drawArm(0, 0, d, col, -side * 0.16, side * (0.28 + swing * 0.28), false);
    ctx.restore();
  });
  headBall(sway * 0.5, headY, d.head, col.skin, c, away ? 'away' : 'front');
  drawFaceOn(c, sway * 0.5, headY, d.head, away ? 'away' : 'front');
  ctx.restore();
  return sway * 0.5;
}

function charBounds(c) {
  if (isDown(c)) return koBounds(c);                        // lying down
  const d = c.dims, s = charScale(c);
  const halfW = Math.max(d.body / 2 + d.armW + 4, d.footW) * s;
  return { x: c.x - halfW, y: c.y - (rideLift(c) + d.height) * s, w: halfW * 2, h: (d.height + 4) * s };
}

function walkTo(c, x, y, onArrive) {
  if (c.climb || isHeld(c) || isDown(c) || c.inVent) return;   // in the air ducts (vents.js), busy on the stairs, the guard has hold of them, out cold, or tied up
  if (c.pianist) stopPiano(c, true);       // at the piano: get up first
  if (!hopDown(c)) return;                 // up on someone's shoulders: climb down first
  if (rooms[c.room].plan) {                // a 3D room: x, y are a spot on the screen
    const p = rooms[c.room].plan.fromScreen(x - camX, y != null ? y : c.y);
    walkTo3(c, p.x, p.z, onArrive);
    return;
  }
  c.danceUntil = 0;
  c.aim = null;                            // (useSpot may set one: see updateCharacters)
  const room = rooms[c.room];
  const margin = c.dims.body;
  c.targetX = clamp(x, (room.left || 0) + margin, room.width - margin);
  c.targetY = clamp(y != null ? y : c.y, room.floor.top, room.floor.bottom);
  if (room.floor.minX) c.targetX = Math.max(c.targetX, room.floor.minX(c.targetY));
  if (room.floor.maxX) c.targetX = Math.min(c.targetX, room.floor.maxX(c.targetY));
  c.path = null;
  if (room.floor.minY) {
    c.targetY = Math.max(c.targetY, room.floor.minY(c.targetX));
    // if the straight line would cut through, step out in front of it first
    let need = 0;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, x = c.x + (c.targetX - c.x) * t, y = c.y + (c.targetY - c.y) * t, m = room.floor.minY(x);
      if (y < m - 0.5) need = Math.max(need, m);
    }
    if (need) {
      const pts = [[c.x, need], [c.targetX, need], [c.targetX, c.targetY]].filter(([x, y], i, a) =>
        i === 0 ? Math.hypot(x - c.x, y - c.y) > 2 : Math.hypot(x - a[i - 1][0], y - a[i - 1][1]) > 2);
      [c.targetX, c.targetY] = pts.shift();
      c.path = pts;
    }
  }
  c.onArrive = onArrive || null;
  const dx = c.targetX - c.x;
  if (Math.hypot(dx, c.targetY - c.y) < 2) {
    c.y = c.targetY;
    c.targetX = c.targetY = null;
    c.onArrive = null;
    if (onArrive) onArrive();
    return;
  }
  if (Math.abs(dx) > 1) c.facing = dx > 0 ? 1 : -1;
}

function updateCharacters(dt) {
  for (const c of characters) {
    if (c.climb) updateClimb(c, dt);
    else if (rooms[c.room].plan) updatePlan(c, dt);
    else if (c.targetX !== null) {
      const s = charScale(c);
      const step = (70 + c.dims.thigh * 1.6) * WALK_SPEED * s * dt;   // longer legs walk faster; far away looks slower
      if (c.aim && !(c.path && c.path.length)) {          // something on a back wall: where it is shifts as the view pans, so keep re-aiming
        const room = rooms[c.room], m = c.dims.body;
        c.targetX = clamp(c.aim(), (room.left || 0) + m, room.width - m);
      }
      const dx = c.targetX - c.x, dy = c.targetY - c.y;
      const dist = Math.hypot(dx, dy * 1.6);              // moving in depth is slower on screen
      c.depthDir = Math.abs(dy) * 1.6 > Math.abs(dx) * 1.3 ? (dy < 0 ? 'away' : 'toward') : null;
      if (dist <= step && c.path && c.path.length) {       // a corner on the way: carry on
        c.x = c.targetX; c.y = c.targetY;
        [c.targetX, c.targetY] = c.path.shift();
      } else if (dist <= step) {
        c.x = c.targetX; c.y = c.targetY;
        c.targetX = c.targetY = null; c.walkPhase = 0; c.aim = null;
        const cb = c.onArrive;
        c.onArrive = null;
        if (cb) cb();
      } else {
        c.x += dx / dist * step;
        c.y += dy / dist * step;
        c.walkPhase += step / (c.dims.thigh * 0.55 * s);
      }
    }
    if (c.speech) { c.speechTimer -= dt; if (c.speechTimer <= 0) c.speech = null; }
  }
  for (const n of NPCS) if (n.speech) { n.speechTimer -= dt; if (n.speechTimer <= 0) n.speech = null; }
}
