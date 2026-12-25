// Things the family can pick up, the pockets each of them carries, and the keycard readers.
//
// Every item has an id. ITEMS[id] says what it's called, what it looks like, and what the
// verbs do with it once it's in someone's pockets. Something lying around in a room is a
// spot made with itemSpot(): picking it up records the id in state.taken (so the room's
// picture is redrawn without it) and puts it in that person's pockets (c.items). Each person
// has their own pockets; Give hands things over.

for (const c of characters) { c.items = ['airbuds']; c.airbuds = true; }   // everyone starts with their airbuds in, and on (music.js)
const POCKETS = INV.cols * INV.rows;

// art(s): drawn with its bottom middle at (0, 0), about 40 px across at s = 1
// wscale: how big it is out in the world, compared with a person drawn at the same spot
const ITEMS = {
  uniform: {
    name: 'Repairman uniform', wscale: 0.7,
    desc: "Grey coveralls and a cap. The name patch says GUS. It smells like lint.",
    read: "The patch says 'GUS'. The tag says 'EXTRA LARGE. HANG DRY.' It's been in a dryer.",
    verbs: { 'Use': wearUniform, 'Open': wearUniform },
    art() {
      roundRectPath(-18, -26, 36, 26, 5); ctx.fillStyle = '#6a7466'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#4a5448'; ctx.fillRect(-2, -26, 4, 26);
      ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.ellipse(-9, -18, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a5448'; ctx.beginPath(); ctx.arc(10, -26, 8, Math.PI, 0); ctx.fill(); ctx.stroke();   // the cap on top
    },
  },
  room3card: {
    name: 'Room 3 keycard', wscale: 0.4,
    desc: "A keycard for Room 3. The clerk tossed it to 'Gus'. It opens the outside doors too.",
    read: "ROOM 3. MAINTENANCE COPY. There's a sticky note: 'FIX IT. WHATEVER IT IS.'",
    art() {
      roundRectPath(-17, -22, 34, 22, 3); ctx.fillStyle = '#e8eaf2'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#c8701a'; ctx.fillRect(-15, -20, 30, 6);
      ctx.fillStyle = '#16121e'; ctx.fillRect(-15, -10, 30, 4);
      ctx.fillStyle = '#2a2018'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('3', 10, -16);
    },
  },
  picklepainting: {
    name: 'Painting of a pickle', wscale: 0.6,
    desc: "A little painting of a pickle, from the painter in Room 3. It's very green. It's the happiest thing in the building.",
    read: "On the back: 'PICKLE (HOPE)'. Then, smaller: 'for Gus'.",
    art() {
      ctx.fillStyle = '#8a6a40'; ctx.fillRect(-17, -36, 34, 36); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.strokeRect(-17, -36, 34, 36);
      ctx.fillStyle = '#f4efe0'; ctx.fillRect(-12, -31, 24, 26);
      ctx.save(); ctx.translate(0, -18); ctx.rotate(-0.6);
      ctx.fillStyle = '#5a8a2a'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2e4a14'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#8ab84a'; for (const x of [-6, -1, 4]) { ctx.beginPath(); ctx.arc(x, -1.5, 1.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    },
  },
  kogas: {
    name: 'Bag of knockout gas', wscale: 0.55,
    desc: "A plastic bag, tied off and puffed up with greenish gas. The label says 'KNOCKOUT GAS'.",
    read: "'KNOCKOUT GAS. ONE DOSE. CLEARS IN 2 MINUTES. DO NOT SNIFF. SERIOUSLY. - H.'",
    verbs: { 'Open': me => say(me, "If I open it here, I'm the one taking a nap.") },
    art() {
      ctx.fillStyle = 'rgba(160,210,120,0.75)'; ctx.beginPath(); ctx.ellipse(0, -15, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(230,250,220,0.6)'; ctx.beginPath(); ctx.ellipse(-7, -21, 4, 6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(160,210,120,0.85)'; ctx.beginPath(); ctx.moveTo(-4, -29); ctx.lineTo(4, -29); ctx.lineTo(6, -37); ctx.lineTo(-6, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8b040'; ctx.fillRect(-6, -31, 12, 3);                        // the twist tie
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(-9, -15, 18, 9);
      ctx.fillStyle = '#a82a2a'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KO', 0, -10.5);
    },
  },
  casekey: {
    name: 'Little brass key', wscale: 0.35,
    desc: "A little brass key from Harold's pocket. It looks like it fits a padlock.",
    read: "It's stamped with a tiny cross. And, smaller, 'H.'",
    art() {
      ctx.strokeStyle = '#c9a646'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-8, -12, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#d9b44a'; ctx.fillRect(-2, -14, 20, 4); ctx.fillRect(12, -10, 3, 5); ctx.fillRect(16, -10, 2, 4);
    },
  },
  haroldphone: {
    name: "Harold's cellphone", the: "Harold's cellphone", wscale: 0.4,
    desc: "Harold's cellphone. A flip phone, with a little cross sticker on the back.",
    read: "The message says: \"Once you find the targets, dispose of them.\" It's from a contact saved as 'BISHOP'.",
    art() {
      roundRectPath(-9, -34, 18, 34, 3); ctx.fillStyle = '#2a2a30'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#8ac8f0'; ctx.fillRect(-6, -30, 12, 12);
      ctx.fillStyle = '#5a5a62'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-6 + c * 4.5, -14 + r * 4, 3, 2.5);
    },
  },
  passports: {
    name: 'Passports', wscale: 0.45,
    desc: "Two passports, with Harold's picture and his wife's. But the names say WALTER and BERNICE HUXLEY.",
    read: "WALTER HUXLEY. BERNICE HUXLEY. Same faces as Harold and his wife. Different names. Lots of stamps.",
    art() {
      for (const [ox, oy, a] of [[-5, -2, -0.15], [5, 0, 0.12]]) {
        ctx.save(); ctx.translate(ox, oy - 14); ctx.rotate(a);
        ctx.fillStyle = '#1a2a5a'; ctx.fillRect(-11, -15, 22, 30); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.strokeRect(-11, -15, 22, 30);
        ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -3, 5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    },
  },
  photos: {
    name: 'Surveillance photos', wscale: 0.45,
    desc: "Two photos of two men, taken from a long way off. One with a big mustache, one in a bowling shirt. Their faces are circled in red.",
    read: "Nothing written on them. Just the red circles. Big, angry red circles.",
    art() {
      for (const [ox, stache] of [[-9, true], [9, false]]) {
        ctx.fillStyle = '#f2efe6'; ctx.fillRect(ox - 9, -26, 18, 22); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.strokeRect(ox - 9, -26, 18, 22);
        ctx.fillStyle = '#7a7a76'; ctx.fillRect(ox - 7, -24, 14, 16);
        circle(ox, -18, 4, '#c8a890');
        ctx.fillStyle = stache ? '#3a3a3a' : '#c83a3a'; ctx.fillRect(ox - 5, -13, 10, 5);
        if (stache) { ctx.fillStyle = '#2a1a10'; ctx.fillRect(ox - 3, -17, 6, 1.6); }
        ctx.strokeStyle = '#e02a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ox, -18, 6, 0, Math.PI * 2); ctx.stroke();
      }
    },
  },
  handcuffs: {
    name: 'Handcuffs', wscale: 0.45,
    desc: "A pair of real handcuffs. Not the fuzzy kind. There's no key.",
    read: "Stamped on the side: 'PROPERTY OF'... and the rest has been scratched off.",
    art() {
      ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 4;
      for (const ox of [-10, 10]) { ctx.beginPath(); ctx.arc(ox, -12, 9, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = '#8a8e96'; ctx.lineWidth = 2;
      for (const ox of [-10, 10]) { ctx.beginPath(); ctx.arc(ox, -12, 11, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-2, -14, 4, 4);
    },
  },
  roomkeys: {
    name: 'Ring of room keys', wscale: 0.45,
    desc: "Every brass room key from behind the front desk. Well, every one but number 2.",
    read: "Keys 1 to 15, except 2. Each fob says MOTEL, in case you forget where you are.",
    art() {
      ctx.strokeStyle = '#c9a646'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -24, 8, 0, Math.PI * 2); ctx.stroke();
      for (const [a, c] of [[-0.9, '#a83a3a'], [-0.3, '#3a6ea5'], [0.3, '#4f8a3c'], [0.9, '#a83a3a']]) {
        ctx.save(); ctx.translate(0, -24); ctx.rotate(a);
        ctx.fillStyle = '#d9b44a'; ctx.fillRect(-1.5, 6, 3, 14);
        ctx.fillStyle = c; ctx.fillRect(1.5, 12, 6, 8);
        ctx.restore();
      }
    },
  },
  keycard: {
    name: 'Keycard', wscale: 0.4,
    desc: "A plastic motel keycard. The back says 'ROOM 9 - ALSO OPENS EXTERIOR DOORS'.",
    read: "ROOM 9. ALSO OPENS EXTERIOR DOORS. PLEASE DO NOT BEND.",
    art() {
      roundRectPath(-17, -22, 34, 22, 3); ctx.fillStyle = '#e8eaf2'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2a5ab0'; ctx.fillRect(-15, -20, 30, 6);
      ctx.fillStyle = '#16121e'; ctx.fillRect(-15, -10, 30, 4);
      ctx.fillStyle = '#d9b44a'; ctx.fillRect(-13, -19, 8, 4);
    },
  },
  vipcard: {
    name: 'Gold keycard', wscale: 0.4,
    desc: "A shiny gold keycard from the clerk. 'V.I.P. - MUSIC ROOM PRIVILEGES'. It opens the outside doors too.",
    read: "V.I.P. - MUSIC ROOM PRIVILEGES. 'For our most cultured guests.' There's a little embossed piano on it.",
    art() {
      roundRectPath(-17, -22, 34, 22, 3); ctx.fillStyle = '#e8c050'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#16121e'; ctx.fillRect(-15, -10, 30, 4);
      ctx.fillStyle = '#fff4c0'; ctx.fillRect(-13, -19, 14, 5);
      ctx.fillStyle = '#8a6a20'; for (let i = 0; i < 4; i++) ctx.fillRect(4 + i * 3, -19, 2, 5);
    },
  },
  poolcard: {
    name: 'Keycard', wscale: 0.4,
    desc: "The old woman's room keycard. It says 'ROOM 4' and smells faintly of coconut. Room 4 is upstairs.",
    read: "ROOM 4. ALSO OPENS EXTERIOR DOORS. Someone has stuck a little palm tree sticker on it.",
    art() {
      roundRectPath(-17, -22, 34, 22, 3); ctx.fillStyle = '#e8eaf2'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2a5ab0'; ctx.fillRect(-15, -20, 30, 6);
      ctx.fillStyle = '#16121e'; ctx.fillRect(-15, -10, 30, 4);
      ctx.fillStyle = '#3f8a48'; ctx.beginPath(); ctx.arc(9, -16, 3, 0, Math.PI * 2); ctx.fill();
    },
  },
  spraytan: {
    name: 'Spray tan kit', wscale: 0.9,
    desc: "Mom's spray tan kit: a little sprayer, a bottle of BRONZE GODDESS, and a mitt. Only Mom knows how to work it.",
    read: "BRONZE GODDESS. 'Instant Acapulco glow!' Professional use only. (That means Mom.)",
    verbs: { 'Turn on': me => say(me, me.name === 'Mom' ? "*Pssht!* Works fine. Now I just need someone who wants a tan." : "I don't know how to work this thing. Mom's the expert."),
             'Push': me => say(me, me.name === 'Mom' ? "*Pssht!* Works fine. Now I just need someone who wants a tan." : "I don't know how to work this thing. Mom's the expert.") },
    art() {
      roundRectPath(-20, -16, 40, 16, 4); ctx.fillStyle = '#e07a9a'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();   // the case
      ctx.fillStyle = '#c05a7a'; ctx.fillRect(-20, -10, 40, 3);
      roundRectPath(-14, -34, 10, 18, 2); ctx.fillStyle = '#b8743a'; ctx.fill(); ctx.stroke();                                               // the bottle
      ctx.fillStyle = '#f2f2f2'; ctx.fillRect(-12, -38, 6, 4);
      ctx.fillStyle = '#c8ccd4'; ctx.fillRect(2, -30, 12, 6); ctx.fillRect(10, -34, 6, 4); ctx.fillRect(4, -24, 4, 8);                        // the sprayer
    },
  },
  hairspray: {
    name: 'Hairspray', wscale: 0.6,
    desc: "A giant can of MEGA HOLD hairspray. It could probably glue a cat to the ceiling.",
    read: "MEGA HOLD. 'For hair that laughs at hurricanes.' Highly flammable. Extremely sticky.",
    verbs: { 'Push': me => say(me, "Pssssht! Smells like 1986."), 'Turn on': me => say(me, "Pssssht! Smells like 1986.") },
    art() {
      roundRectPath(-8, -30, 16, 30, 3); ctx.fillStyle = '#ff4aa8'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-7, -36, 14, 6); ctx.strokeRect(-7, -36, 14, 6);
      ctx.fillStyle = '#16121e'; ctx.fillRect(-2, -40, 4, 4);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(-8, -20, 16, 7);
    },
  },
  drumstick: {
    name: 'Drumstick', wscale: 0.8,
    desc: "A drumstick with tooth marks on it. Good for drumming, poking, or pointing dramatically.",
    verbs: { 'Push': me => say(me, "Ba-dum-TSS.") },
    art() {
      ctx.lineCap = 'round';
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(16, -24); ctx.stroke();
      ctx.strokeStyle = '#e0c088'; ctx.lineWidth = 4; ctx.stroke();
      circle(17, -25, 3, '#f0d8a8');
    },
  },
  pick: {
    name: 'Guitar pick', wscale: 0.35,
    desc: "A shiny pink guitar pick that says NEON THUNDER. Thin, stiff, and pointy.",
    read: "NEON THUNDER. On the back, very small: 'If found, return to the most awesome guy in Room 9.'",
    art() {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -14, -11, -22); ctx.quadraticCurveTo(0, -28, 11, -22); ctx.quadraticCurveTo(16, -14, 0, 0); ctx.closePath();
      ctx.fillStyle = '#ff5ad0'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffd0f0'; ctx.fillRect(-5, -18, 10, 3);
    },
  },
  tape: {
    name: 'Mixtape', wscale: 0.5,
    desc: "A cassette labelled 'POWER BALLADS VOL. 3'. You'd need a pencil to rewind it.",
    read: "POWER BALLADS VOL. 3. Side B is one twelve-minute song.",
    art() {
      roundRectPath(-19, -24, 38, 24, 3); ctx.fillStyle = '#1e1e24'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f0d040'; ctx.fillRect(-16, -21, 32, 10);
      for (const x of [-8, 8]) circle(x, -8, 3.5, '#e8e4dc');
    },
  },
  towel: {
    name: 'Beach towel', wscale: 1.2,
    desc: "A big striped beach towel, folded up. Good for drying off. Or as a cape. Or a rope, if you twist it.",
    verbs: { 'Open': me => say(me, "I shook it out and folded it back up. Very relaxing.") },
    art() {
      roundRectPath(-20, -14, 40, 14, 3); ctx.fillStyle = '#f2f0e8'; ctx.fill();
      ctx.fillStyle = '#d8322a'; ctx.fillRect(-20, -14, 40, 4); ctx.fillRect(-20, -6, 40, 3);
      ctx.fillStyle = '#2a7fd0'; ctx.fillRect(-20, -10, 40, 3);
      roundRectPath(-20, -14, 40, 14, 3); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    },
  },
  noodle: {
    name: 'Pool noodle', wscale: 2.1,
    desc: "A bright green foam pool noodle. Bendy, floaty, and handy for poking things that are out of reach.",
    verbs: { 'Push': me => say(me, "Boing.") },
    art() {
      roundRectPath(-22, -9, 44, 9, 4.5); ctx.fillStyle = '#5ad040'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#3a9a2a'; ctx.beginPath(); ctx.ellipse(19, -4.5, 2.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    },
  },
  sunscreen: {
    name: 'Sunscreen', wscale: 0.8,
    desc: "A bottle of SPF 100 sunscreen. At midnight. It's incredibly slippery stuff.",
    read: "SPF 100. WARNING: EXTREMELY SLIPPERY. Keep away from eyes, stairs and grandpas.",
    verbs: { 'Open': me => say(me, "I squirted some on my hands. Now everything I touch is slippery. Great.") },
    art() {
      roundRectPath(-8, -26, 16, 26, 4); ctx.fillStyle = '#f08a30'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f2f2f2'; ctx.fillRect(-5, -32, 10, 6); ctx.strokeRect(-5, -32, 10, 6);
      ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(0, -14, 5, 0, Math.PI * 2); ctx.fill();
    },
  },
  duck: {
    name: 'Rubber duck', wscale: 0.55,
    desc: "A yellow rubber duck. It squeaks when you squeeze it. Very loudly.",
    verbs: { 'Push': me => say(me, "*SQUEAK!*"), 'Pull': me => say(me, "*SQUEAK!*"), 'Talk to': me => say(me, "Quack? Seen a dog?") },
    art() {
      ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(-2, -9, 14, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, -21, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f08a30'; ctx.beginPath(); ctx.moveTo(13, -22); ctx.lineTo(20, -20); ctx.lineTo(13, -18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#16121e'; ctx.beginPath(); ctx.arc(9, -23, 1.5, 0, Math.PI * 2); ctx.fill();
    },
  },
};

function hasItem(c, id) { return c.items.includes(id); }
const KEYCARDS = ['keycard', 'vipcard', 'poolcard', 'room3card'];        // any of them opens the outside doors
function hasKeycard(c) { return KEYCARDS.some(id => hasItem(c, id)); }
function drawItemArt(id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ITEMS[id].art();
  ctx.restore();
}

// ---------- picking things up ----------
function pickUpItem(me, id) {
  if (ITEMS[id].pocket === 'quarter') { pickUpQuarter(me, id); return; }   // (quarters.js)
  if (state.taken[id]) return;
  if (me.items.length >= POCKETS) { say(me, "My pockets are full."); return; }
  setState({ taken: Object.assign({}, state.taken, { [id]: true }) });
  me.items.push(id);
  say(me, "Got " + (ITEMS[id].the || "the " + ITEMS[id].name.toLowerCase()) + ".");   // the: for names that shouldn't be 'the x'
  const it = ITEMS[id];
  if (it.onTake) it.onTake(me);
}
// A thing lying in a room. at() gives where it is on screen, in room coordinates:
// { x, y (its bottom middle), k (scale) }. walk: where to stand to reach it.
function itemSpot(id, at, walk, extra = {}) {
  const it = ITEMS[id];
  const box = () => { const p = at(), s = p.k * it.wscale * ITEM_BOOST; return { x: p.x - 26 * s, y: p.y - 36 * s, w: 52 * s, h: 42 * s }; };
  const verbs = Object.assign({ 'Pick up': me => pickUpItem(me, id) }, it.verbs, extra.verbs);
  const spot = {
    name: it.name, item: id, gone: () => !!state.taken[id],
    get x() { return box().x; }, get y() { return box().y; }, get w() { return box().w; }, get h() { return box().h; },
    get walkX() { return walk().x; }, get walkY() { return walk().y; },
    desc: it.desc, suggest: 'Pick up',
  };
  Object.defineProperties(spot, Object.getOwnPropertyDescriptors(extra));   // (keeps any getters in extra working)
  spot.verbs = verbs;
  return spot;
}
// draw it where it lies, if it's still there
// Things lying about are drawn a bit bigger than life (ITEM_BOOST), so they're easy to spot, and
// every few seconds each one catches the light: a little twinkle.
const ITEM_BOOST = 1.3;
function drawWorldItem(id, at) {
  if (state.taken[id]) return;
  const p = at(), s = p.k * ITEMS[id].wscale * ITEM_BOOST;
  solid(() => drawItemArt(id, p.x, p.y, s));
  let seed = 0; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
  live(() => {
    if (state.taken[id]) return;
    const u = ((tNow + seed * 0.37) % 4.5) / 0.6;
    if (u >= 1) return;
    const r = Math.sin(u * Math.PI) * 7 * Math.max(0.7, s), q = at(), gx = q.x + 14 * s, gy = q.y - 26 * s;
    glow(() => {
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath();
      ctx.moveTo(gx, gy - r); ctx.quadraticCurveTo(gx, gy, gx + r, gy); ctx.quadraticCurveTo(gx, gy, gx, gy + r);
      ctx.quadraticCurveTo(gx, gy, gx - r, gy); ctx.quadraticCurveTo(gx, gy, gx, gy - r); ctx.fill();
    });
  });
}

// ---------- in your pockets ----------
// the item in an inventory slot under (mx, my), as its index in the active person's pockets
function invSlotAt(mx, my) {
  for (let r = 0; r < INV.rows; r++) for (let c = 0; c < INV.cols; c++) {
    const x = INV.x + c * (INV.w + INV.gap), y = INV.y + r * (INV.h + INV.gap);
    if (mx >= x && mx <= x + INV.w && my >= y && my <= y + INV.h) {
      const i = r * INV.cols + c;
      return i < activeChar().items.length ? i : -1;
    }
  }
  return -1;
}
let giveItemId = null;        // chosen with Give or Use, waiting for who (or what) to give it to / use it with
let heldVerb = 'Give';        // ...which of the two
let hoverInv = -1;            // the pocket slot under the mouse

// using a verb on something in your pockets
function useItem(me, id, verb) {
  if (isKO(me)) { say(me, 'Zzz...'); return; }               // out cold (knockout.js)
  if (me.tied) { say(me, "I can't reach my pockets! I'm all tied up!"); return; }   // (escape.js)
  const it = ITEMS[id], h = it.verbs && it.verbs[verb];
  if (verb === 'Give' && it.keep && h) { currentVerb = 'Go'; h(me); return; }   // (things nobody hands over: they say so straight away)
  if (verb === 'Give' || (verb === 'Use' && !h)) { giveItemId = id; heldVerb = verb; return; }   // ...to whom / with what? (the next click says)
  currentVerb = 'Go';
  if (h) { h(me); return; }
  if (verb === 'What is') say(me, it.desc);
  else if (verb === 'Read') say(me, it.read || "There's nothing written on it.");
  else if (verb === 'Pick up') say(me, "I've already got it.");
  else if (verb === 'Go') say(me, "It's not going anywhere. It's in my pocket.");
  else say(me, "I can't " + verb.toLowerCase() + " the " + it.name.toLowerCase() + ".");
}
// handing something to someone in the family: walk over, and it's theirs
function handOver(me, other, id) {
  const it = ITEMS[id];
  if (id === 'quarter') { giveQuarter(me, other); return; }   // one at a time (quarters.js)
  if (other === me) { say(me, "I already have it."); return; }
  if (id === 'uniform' && me.outfit === 'uniform') { say(me, "I'm wearing it! I'd have to take it off first."); return; }
  const done = () => {
    if (!hasItem(me, id)) return;
    if (other.items.length >= POCKETS) { say(other, "My pockets are full!"); return; }
    me.items.splice(me.items.indexOf(id), 1);
    other.items.push(id);
    say(other, "Thanks! A " + it.name.toLowerCase() + ". Just what I always wanted.");
  };
  if (me.carriedBy || other.carriedBy || stackBase(me) === stackBase(other) || Math.abs(me.x - other.x) < 90 * charScale(other)) { done(); return; }
  walkTo(me, other.x + (me.x < other.x ? -60 : 60) * charScale(other), other.y, done);
}

// ---------- wearing the repairman uniform ----------
// Only Dad fits it. Wearing it, he's 'Gus': grey coveralls, a cap, a name patch. Use it again to take it off.
const UNIFORM_COLORS = { shirt: '#6a7466', pants: '#5e685a', patch: 'GUS', halfzip: null, vneck: null, shorts: null };   // (the pullover comes off)
function wearUniform(me) {
  if (me.name !== 'Dad') {
    say(me, { Mom: "Grey coveralls? Not my color. Or my size. It's Dad's size, actually. Exactly Dad's size.",
              Anthony: "It's huge on me. It's... Dad's size. Exactly Dad's size.",
              Ava: "I'd be swimming in it! Dad could wear it, though.",
              Adriana: "Theory: this was made for Dad. Look at the size of it." }[me.name] || "It doesn't fit.");
    return;
  }
  if (me.outfit === 'uniform') {
    me.colors = me.ownColors; me.hat = null; me.outfit = null; me.desc = me.ownDesc;
    say(me, "Back to being Dad.");
  } else {
    me.ownColors = me.colors; me.ownDesc = me.desc;
    me.colors = Object.assign({}, me.colors, UNIFORM_COLORS);
    me.hat = { kind: 'cap', color: '#4a5448' };
    me.outfit = 'uniform';
    me.desc = "It's Dad, in a repairman's uniform. The patch says GUS. He's really committing to it.";
    say(me, "Hm. Fits like a glove. Call me Gus.");
  }
  sceneChanged();
}

// ---------- keycard readers ----------
// One by the motel's front door, and one by the French doors from the pool into the lobby.
function useReader(me, which, item) {
  if (item && !KEYCARDS.includes(item)) { say(me, "The " + ITEMS[item].name.toLowerCase() + " doesn't fit in the slot."); return; }
  const ok = hasKeycard(me);
  setState({ readerAt: which, readerUsedAt: tNow, readerOk: ok });
  playReaderBeep(ok);
  if (!ok) { say(me, "Bzzt. It wants a keycard."); return; }
  if (which === 'front') {
    const was = state.frontDoorOpen;
    setState({ frontDoorLocked: false, frontDoorOpen: true });
    say(me, was ? "Beep! It's already open, though." : "Beep! The light went green, and the door swung open.");
  } else {
    const was = state.poolDoorOpen;
    setState({ poolDoorOpen: true });
    say(me, was ? "Beep! It's already open, though." : "Beep! The doors clicked open.");
  }
}
function readerVerbs(which) {
  const use = (me, item) => useReader(me, which, item);
  return { 'Push': use, 'Open': use, 'Unlock': use, 'Turn on': use, 'Give': use,
           'Read': me => say(me, "'GUESTS: PLEASE SWIPE KEYCARD.'"),
           'Pick up': me => say(me, "It's screwed into the wall."), 'Fix': me => say(me, "It isn't broken. It just doesn't like me.") };
}
// its light: red, then green (or a fast red blink) for a moment after a swipe
function readerLight(which) {
  const t = tNow - state.readerUsedAt;
  if (state.readerAt !== which || t > 1.2) return '#ff3a3a';
  noCache();
  if (state.readerOk) return '#40ff70';
  return Math.floor(t * 8) % 2 ? '#401010' : '#ff3a3a';
}
// the reader itself: a little black box with a card slot and a light. (x, y) = its middle; s = scale
function drawReader(which, x, y, s) {
  ctx.fillStyle = '#16161c'; ctx.fillRect(x - 10 * s, y - 17 * s, 20 * s, 34 * s);
  ctx.fillStyle = '#2e2e38'; ctx.fillRect(x - 8 * s, y - 15 * s, 16 * s, 30 * s);
  ctx.fillStyle = '#0a0a0e'; ctx.fillRect(x - 6 * s, y + 3 * s, 12 * s, 2.5 * s);    // card slot
  const light = readerLight(which);
  glow(() => { ctx.fillStyle = light; ctx.beginPath(); ctx.arc(x, y - 8 * s, 2.8 * s, 0, Math.PI * 2); ctx.fill(); });
}

// The French doors from the pool into the lobby (they come out at the pool door, opposite
// the front door). Always locked from outside: it takes the keycard. (yard.js uses these for its spot.)
// a card used on the doors themselves: step over to the reader beside them first, and swipe it there
function swipeAtPoolReader(me, item) {
  if (me.room === 'back' && typeof POOL_READER_STAND !== 'undefined') walkTo3(me, POOL_READER_STAND.x, POOL_READER_STAND.z, () => useReader(me, 'pool', item));
  else useReader(me, 'pool', item);
}
function poolDoorVerbs() {
  const locked = me => say(me, "Locked. There's a keycard reader beside the doors.");
  const open = me => state.poolDoorOpen ? say(me, "They're already open.") : locked(me);
  const go = me => {
    if (!state.poolDoorOpen) { say(me, "The doors are locked."); return; }
    enterRoom(me, 'foyer', FOYER_W - 150, 334, FOYER_W - 270, 352);
    syncRiders();
  };
  return {
    'Open': open, 'Push': open, 'Pull': open,
    'Close': me => { if (!state.poolDoorOpen) say(me, "They're already closed."); else setState({ poolDoorOpen: false }); },
    'Unlock': (me, item) => {
      if (state.poolDoorOpen) say(me, "They're already open.");
      else if (hasKeycard(me) || KEYCARDS.includes(item)) swipeAtPoolReader(me, item);
      else say(me, "There's no keyhole. Just a keycard reader.");
    },
    'Give': (me, item) => KEYCARDS.includes(item) ? swipeAtPoolReader(me, item) : say(me, "They're doors."),
    'Go': go,
  };
}

// ---------- airbuds ----------
// Everyone has a pair, in and playing their own music (music.js). Turn off for some quiet.
const AIRBUD_LINES = {
  Dad:     { desc: "My airbuds. Big, bright, seventies sunshine. The kind of song you conduct in the car.",
             on: "Ahh. That's the stuff.", off: "Quiet. ...Too quiet." },
  Mom:     { desc: "My airbuds. Smooth guitar and a smoother voice. My happy place.",
             on: "Mmm. Much better.", off: "OK, I'm listening. To... nothing." },
  Anthony: { desc: "My airbuds. Synths, neon and night driving.",
             on: "And we're back.", off: "Fine. Silence. Very dramatic." },
  Ava:     { desc: "My airbuds. Dreamy, moody, a little bit sad. Perfect.",
             on: "Back to my soundtrack.", off: "It's so quiet. I can hear the building humming." },
  Adriana: { desc: "My airbuds. Pure pop. Absolute bops only.",
             on: "BOPS: restored.", off: "Airbuds off. I'm SAD now." },
};
function airbudLine(me, k) { return (AIRBUD_LINES[me.name] || AIRBUD_LINES.Dad)[k]; }
function setAirbuds(me, on) {
  if (me.airbuds === on) { say(me, on ? "They're already on." : "They're already off."); return; }
  me.airbuds = on;
  say(me, airbudLine(me, on ? 'on' : 'off'));
}
ITEMS.airbuds = {
  name: 'Airbuds', wscale: 0.3, keep: true,
  desc: "My airbuds.",
  read: "Tiny letters on the case: 'DESIGNED TO BE LOST'.",
  verbs: {
    'What is': me => say(me, airbudLine(me, 'desc') + (me.airbuds ? '' : " They're off right now.")),
    'Turn on': me => setAirbuds(me, true),
    'Turn off': me => setAirbuds(me, false),
    'Use': me => setAirbuds(me, !me.airbuds),
    'Push': me => setAirbuds(me, !me.airbuds),
    'Open': me => say(me, "They're already out of the case. They're in my ears."),
    'Close': me => setAirbuds(me, false),
    'Give': me => say(me, "Share my airbuds? Ew. No."),
  },
  art() {
    ctx.save(); ctx.scale(1.2, 1.2);
    roundRectPath(-15, -20, 30, 20, 8); ctx.fillStyle = '#f4f4f2'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();   // the case
    ctx.strokeStyle = '#c8c8c4'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-14, -13); ctx.lineTo(14, -13); ctx.stroke();
    const me = activeChar();
    ctx.fillStyle = me && me.airbuds ? '#46d060' : '#7a7a78';                       // its little light: green when they're playing
    ctx.beginPath(); ctx.arc(0, -7, 1.8, 0, Math.PI * 2); ctx.fill();
    for (const s of [-1, 1]) {                                                       // the two buds
      ctx.save(); ctx.translate(s * 9, -27); ctx.scale(s, 1);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      roundRectPath(-1.5, 2, 3.5, 10, 1.6); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};
