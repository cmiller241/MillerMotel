// The basement: two screens of damp concrete under the motel. In through the little
// window at the front (once it's slick with sunscreen), you drop onto a crate in the
// laundry corner: two washers and two dryers. Past them, a rusty water heater, then the
// elevator (right under the foyer's), then a wall of shelves meant for tools, holding
// mostly things that are not tools.
// It's drawn like the foyer: the same perspective (hallPt), but not as wide (BSMT_W: the foyer
// runs on past the kitchen door, over nothing much down here).
const BSMT_W = 2 * W;

const BSMT_WIN = { z0: 0.93, z1: 0.8, h0: 196, h1: 246 };           // the basement window, high in the left wall
const CRATE = { x0: 205, x1: 268, d0: 6, d1: 52, h: 46 };          // under it: something to climb on
const LAUNDRY = [                                                   // along the back wall (x, d out from it, h up)
  { kind: 'washer', x0: 300, x1: 386, name: 'Washer',
    desc: "A washing machine. There's a load in it. It's been in there a while. It smells like a swamp.",
    verbs: { 'Open': me => say(me, "Nope. Nope nope nope. It smells like a swamp in there."),
             'Turn on': me => say(me, "It gurgles... and stops. That's probably for the best."),
             'Use': me => say(me, "I'm not putting anything of mine in there.") } },
  { kind: 'washer', x0: 398, x1: 484, name: 'Washer', sign: 'FROG',
    desc: "A washing machine with a note taped to it: DO NOT USE. FROG.",
    verbs: { 'Open': me => say(me, "It says FROG. I'm not opening it."), 'Read': me => say(me, "'DO NOT USE. FROG.' ...Just FROG."),
             'Turn on': me => say(me, "Not with a frog in it!"), 'Use': me => say(me, "It says FROG.") } },
  { kind: 'dryer', x0: 510, x1: 596, name: 'Dryer', lint: true,
    get desc() { return state.dryerOpen ? "A dryer, open. A drift of lint spills out of it." + (state.taken.uniform ? "" : " There's a uniform in there.") : "A dryer stuffed full of lint. It's more lint than dryer at this point."; },
    verbs: { 'Open': me => { if (state.dryerOpen) { say(me, "It's already open."); return; }
                             setState({ dryerOpen: true });
                             say(me, "A solid wall of lint... and under it, somebody's repairman uniform!"); },
             'Close': me => { if (!state.dryerOpen) say(me, "It's already closed."); else setState({ dryerOpen: false }); },
             'Turn on': me => say(me, "THUMP. THUMP. THUMP. Like there's a shoe in it. There isn't a shoe in it."),
             'Use': me => say(me, "It's a lint farm.") } },
  { kind: 'dryer', x0: 608, x1: 694, name: 'Dryer', sign: 'OUT OF ORDER',
    desc: "A dryer with an OUT OF ORDER sign. The sign looks older than me.",
    verbs: { 'Open': me => say(me, "Empty, except for a fortune cookie. It says 'LOOK BEHIND YOU.' ...No thanks."),
             'Turn on': me => say(me, "It's out of order."), 'Fix': me => say(me, "I'm not a dryer repair person. I'm barely a person right now."),
             'Read': me => say(me, "OUT OF ORDER. Somebody's added 'FOREVER' in pencil."), 'Use': me => say(me, "It's out of order.") } },
];
const MACHINE = { d0: 2, d1: 56, h: 92 };
const HEATER = { x0: 820, x1: 910, d: 30, h: 196 };                // a rusty water heater
const SHELVES = { x0: 1352, x1: 1704, d: 36, levels: [6, 62, 118, 174, 230] };
// what's on the shelves: x along the wall, which shelf, its size (for clicking), and how it looks
const SHELF_THINGS = [
  { name: 'Paint cans', x: 1392, lv: 0, w: 56, h: 34, desc: "Paint cans. Every one is labelled BEIGE. Every one is a different color.",
    take: "They're glued to the shelf. By the paint.", art: () => { for (const [ox, c] of [[-14, '#8a8a7a'], [12, '#9a8a6a']]) { ctx.fillStyle = c; ctx.fillRect(ox - 11, -30, 22, 30); ctx.fillStyle = '#6a6a5a'; ctx.fillRect(ox - 12, -32, 24, 4); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(ox - 4, -30, 3, 12); } } },
  { name: 'Toolbox', x: 1466, lv: 0, w: 48, h: 30, desc: "A toolbox. Finally, a tool thing. ...It's full of birthday candles.",
    take: "I've got enough candles, thanks.", art: () => { ctx.fillStyle = '#b8302a'; ctx.fillRect(-22, -22, 44, 22); ctx.strokeStyle = '#4a1010'; ctx.lineWidth = 2; ctx.strokeRect(-22, -22, 44, 22); ctx.strokeRect(-8, -30, 16, 8); } },
  { name: 'Tuba', x: 1618, lv: 0, w: 70, h: 56, desc: "A tuba. On a tool shelf. In a basement. Why.",
    take: "It's a TUBA.", art: () => { ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.ellipse(-6, -24, 22, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#6a5018'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#3a2a10'; ctx.beginPath(); ctx.ellipse(-6, -24, 15, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(18, -24, 12, -1.5, 1.6); ctx.stroke(); } },
  { name: 'Hammer', x: 1384, lv: 1, w: 40, h: 14, desc: "A hammer. An actual tool! It's made of rubber.",
    take: "It's a rubber hammer. I'd just bonk things softly.", art: () => { ctx.fillStyle = '#8a5a30'; ctx.fillRect(-18, -5, 30, 5); ctx.fillStyle = '#5a5a62'; ctx.fillRect(10, -11, 9, 11); } },
  { name: 'Goldfish bowl', x: 1570, lv: 1, w: 36, h: 34, desc: "A goldfish bowl. There's a goldfish in it. It's alive. It's doing great, honestly.",
    take: "He looks happy here. Weirdly.", art: () => { ctx.fillStyle = 'rgba(120,180,220,0.55)'; ctx.beginPath(); ctx.arc(0, -15, 15, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c8e0f0'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.ellipse(2, -14, 5, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3, -14); ctx.lineTo(-8, -18); ctx.lineTo(-8, -10); ctx.closePath(); ctx.fill(); } },
  { name: 'Roller skate', x: 1650, lv: 1, w: 36, h: 30, desc: "One roller skate. Just the one. Somewhere out there is a person with one roller skate.",
    take: "One skate is worse than no skates.", art: () => { ctx.fillStyle = '#f0f0f0'; ctx.fillRect(-12, -26, 14, 20); ctx.fillRect(-12, -10, 26, 6); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 1.5; ctx.strokeRect(-12, -26, 14, 20); circle(-7, -2, 4, '#d0303a'); circle(9, -2, 4, '#d0303a'); } },
  { name: 'Rope', x: 1384, lv: 2, w: 40, h: 22, desc: "A coil of rope. Good, sensible rope. It's tied in a bow.",
    take: "I tried. The bow is a knot. A really, really good knot.", art: () => { ctx.strokeStyle = '#a8844a'; ctx.lineWidth = 3; for (const r of [6, 11, 16]) { ctx.beginPath(); ctx.ellipse(0, -8, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); } } },
  { name: 'Jar of pickled eggs', x: 1450, lv: 2, w: 28, h: 36, desc: "A jar of pickled eggs. The label says 'BEST BY 1979'. One of them is looking at me.",
    take: "Absolutely not.", art: () => { ctx.fillStyle = 'rgba(170,190,110,0.8)'; ctx.fillRect(-11, -30, 22, 30); ctx.fillStyle = '#5a5a40'; ctx.fillRect(-12, -34, 24, 5); ctx.fillStyle = '#f0ead0'; for (const [ox, oy] of [[-5, -8], [5, -12], [-3, -20], [5, -25]]) { ctx.beginPath(); ctx.ellipse(ox, oy, 4, 5, 0, 0, Math.PI * 2); ctx.fill(); } } },
  { name: 'Bowling trophy', x: 1505, lv: 2, w: 26, h: 40, desc: "A bowling trophy: 'WORLD'S OKAYEST BOWLER, 1983'.",
    take: "Somebody worked hard for okayest. I'll leave it.", read: "'WORLD'S OKAYEST BOWLER, 1983'.", art: () => { ctx.fillStyle = '#5a3a22'; ctx.fillRect(-10, -8, 20, 8); ctx.fillStyle = '#d8b040'; ctx.fillRect(-3, -26, 6, 18); ctx.beginPath(); ctx.arc(0, -30, 7, 0, Math.PI * 2); ctx.fill(); } },
  { name: 'Mannequin head', x: 1585, lv: 2, w: 36, h: 42, desc: "A mannequin head in a huge purple wig. She's watching the elevator.",
    take: "She's happier on the shelf. You can tell.", art: () => { ctx.fillStyle = '#7a3a9a'; ctx.beginPath(); ctx.ellipse(0, -24, 17, 16, 0, 0, Math.PI * 2); ctx.fill(); circle(0, -18, 11, '#e8d8c8'); ctx.fillStyle = '#2a2030'; ctx.fillRect(-5, -20, 2, 2); ctx.fillRect(3, -20, 2, 2); ctx.fillStyle = '#5a5a62'; ctx.fillRect(-4, -7, 8, 7); } },
  { name: 'Rubber chicken', x: 1660, lv: 2, w: 40, h: 20, desc: "A rubber chicken. It's been filed under 'C', I guess.",
    take: "It squeaked at me. I'm leaving it.", art: () => { ctx.fillStyle = '#f0d040'; ctx.beginPath(); ctx.ellipse(0, -6, 17, 5, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e83a2a'; ctx.beginPath(); ctx.arc(-16, -11, 3, 0, Math.PI * 2); ctx.fill(); } },
  { name: 'Saw', x: 1398, lv: 3, w: 50, h: 20, desc: "A saw. It's made of cardboard. Someone drew the teeth on with a marker.",
    take: "It would fold in half.", art: () => { ctx.fillStyle = '#b8a888'; ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(12, -14); ctx.lineTo(12, 0); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(12, -14, 10, 14); } },
  { name: 'Stack of waffles', x: 1470, lv: 3, w: 34, h: 22, desc: "A stack of waffles. Frozen solid. They've been here for years. They will be here for years more.",
    take: "They're frozen to the shelf. In a basement. That isn't a freezer.", art: () => { for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#c8904a' : '#d8a058'; ctx.fillRect(-14, -5 - i * 5, 28, 5); } ctx.fillStyle = '#e8e8f0'; ctx.fillRect(-14, -22, 28, 2); } },
  { name: 'Framed photo', x: 1592, lv: 3, w: 34, h: 40, desc: "A framed photo of the night clerk... in a tiara. He looks VERY happy.",
    take: "I'm not stealing blackmail. ...Yet.", art: () => { ctx.fillStyle = '#c8a040'; ctx.fillRect(-14, -36, 28, 36); ctx.fillStyle = '#3a3448'; ctx.fillRect(-10, -32, 20, 28); ctx.fillStyle = CLERK.colors.shirt; ctx.fillRect(-7, -12, 14, 8); circle(0, -19, 7, CLERK.colors.skin); drawFace(0, -19, 7, 0, { eyes: 'closed', mouth: 'grin', skin: CLERK.colors.skin }); ctx.fillStyle = '#e8e8ff'; ctx.beginPath(); ctx.moveTo(-5, -26); ctx.lineTo(-3, -31); ctx.lineTo(0, -27); ctx.lineTo(3, -31); ctx.lineTo(5, -26); ctx.closePath(); ctx.fill(); } },
  { name: 'Box', x: 1420, lv: 4, w: 56, h: 36, desc: "A cardboard box labelled 'XMAS 1987 - DO NOT OPEN UNTIL XMAS 1987'.",
    take: "Too late to open it now. Or too early.", read: "'XMAS 1987. DO NOT OPEN UNTIL XMAS 1987.'", art: () => { ctx.fillStyle = '#a8804a'; ctx.fillRect(-26, -32, 52, 32); ctx.fillStyle = '#5a3a1a'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('XMAS 87', 0, -14); } },
  { name: 'Lava lamp', x: 1620, lv: 4, w: 24, h: 46, desc: "A lava lamp. It's on. Nobody plugged it in.",
    take: "It's warm. Too warm. Not plugged-in warm.", art: () => { ctx.fillStyle = '#7a7a82'; ctx.fillRect(-8, -10, 16, 10); ctx.fillRect(-6, -44, 12, 4); glow(() => { ctx.fillStyle = '#c8306a'; ctx.beginPath(); ctx.moveTo(-6, -40); ctx.lineTo(6, -40); ctx.lineTo(9, -10); ctx.lineTo(-9, -10); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffa040'; ctx.beginPath(); ctx.ellipse(0, -20, 4, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-1, -33, 3, 3, 0, 0, Math.PI * 2); ctx.fill(); }); } },
];
// The laxative: a big brown bottle pushed to the back of the top shelf, where nobody can reach it,
// not even from someone's shoulders. A volleyball from Ava knocks it off (room6.js: spot.volley),
// and then it's on the floor in front of the shelves. The penthouse wants one (kitchen.js).
const LAX_SHELF = { x: 1500, lv: 4 };
// Rat poison, on the bottom shelf. On the penthouse's pot roast, it's the end of the men in black (escape.js).
const RAT_SHELF = { x: 1536, lv: 0 };
ITEMS.ratpoison = {
  name: 'Rat poison', wscale: 0.6,
  desc: "A yellow box of RAT-B-GONE. There's a skull on it. A cartoon rat is lying on his back with X's for eyes.",
  read: "'RAT-B-GONE. KEEP AWAY FROM CHILDREN, PETS, AND POT ROASTS.' ...Huh. That last one's oddly specific.",
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    roundRectPath(-12, -30, 24, 30, 2); ctx.fillStyle = '#f0c830'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#16121e'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RAT-B', 0, -25);
    circle(0, -14, 6, '#f2efe6'); ctx.fillStyle = '#16121e'; ctx.fillRect(-3, -16, 2, 2); ctx.fillRect(1, -16, 2, 2); ctx.fillRect(-2, -11, 4, 1.5);   // a little skull
    ctx.strokeStyle = '#c82a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(8, -5); ctx.stroke();
  },
};
function ratPoisonPt() { return shelfThingPt(RAT_SHELF); }
// Half a birthday cake, on the second shelf. It's been here a long, long time. The scientist in Room 2
// is so hungry he'll eat it anyway (lab.js).
const CAKE_SHELF = { x: 1462, lv: 1 };
ITEMS.cake = {
  name: 'Moldy birthday cake', wscale: 0.8, the: 'the moldy birthday cake',
  desc: "Half a birthday cake. It says 'HAPPY BIRTH-'. The rest is gone. It's grown a fuzzy green coat.",
  read: "'HAPPY BIRTH-'. Happy birth what? Happy birthday to the mold, I guess.",
  verbs: { 'Use': me => say(me, "I'm NOT eating that. Somebody would have to be really, REALLY hungry."),
           'Talk to': me => say(me, "...I think something in there just talked back.") },
  art() {
    ctx.fillStyle = '#e8a0b8'; ctx.fillRect(-20, -16, 40, 16); ctx.fillStyle = '#f8f0e8'; ctx.fillRect(-20, -18, 40, 4);
    ctx.fillStyle = '#2a1a20'; ctx.beginPath(); ctx.moveTo(4, -18); ctx.lineTo(20, -18); ctx.lineTo(20, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#80c0f0'; for (const cx of [-14, -6, 2]) ctx.fillRect(cx, -26, 3, 8);
    ctx.fillStyle = '#7ea04a';                                                       // the mold, in fuzzy green patches
    for (const [mx, my, r] of [[-12, -15, 5], [-3, -9, 4], [-16, -5, 3.5], [8, -14, 3], [-6, -17, 3], [12, -4, 2.5]]) { ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#a8c86a'; for (const [mx, my] of [[-13, -16], [-4, -10], [7, -15]]) ctx.fillRect(mx, my, 2, 2);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.strokeRect(-20, -18, 40, 18);
  },
};
function cakePt() { return shelfThingPt(CAKE_SHELF); }
const LAX_FLOOR = { x: 1486, d: SHELVES.d + 24 };
let laxFellAt = -10;                                                // (when it fell, for the tumble down)
ITEMS.laxative = {
  name: 'Laxative', wscale: 0.7,
  desc: "A big brown bottle: LAX-O-MAX, EXTRA STRENGTH. Who keeps this on a tool shelf?",
  read: "'LAX-O-MAX. EXTRA STRENGTH. FOR THE TOUGHEST JOBS.' There's a picture of a man looking very relieved.",
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    roundRectPath(-10, -32, 20, 32, 4); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(-6, -40, 12, 8); ctx.strokeRect(-6, -40, 12, 8);   // the cap
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-9, -24, 18, 12);                                 // the label
    ctx.fillStyle = '#c82a2a'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LAX', 0, -18);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-7, -30, 3, 22);
  },
};
function laxFloorPt() { const [x, y] = hallPt(LAX_FLOOR.x, 0, LAX_FLOOR.d); return { x, y, k: 1 / hallZ(LAX_FLOOR.d) }; }
function reachForLax(me) {
  if (me.carriedBy) say(me, "Even from up here, it's pushed way to the back. I can't get my hand on it.");
  else if (me.name === 'Ava' && hasItem(me, 'volleyball')) say(me, "Too high to reach. But not too high to HIT.");
  else say(me, "It's way up on the top shelf, pushed to the back. I can't reach it. Something would have to knock it down.");
}
function knockLaxDown(me) {
  laxFellAt = tNow;
  setState({ laxFell: true });
  say(me, "*THWACK!* ...*CLONK!* Ha! Down it comes.");
}
// the bottle on the floor (after its tumble off the shelf)
function drawFallenLax() {
  live(() => {
    if (!state.laxFell || state.taken.laxative) return;
    const u = (tNow - laxFellAt) / 0.5;
    if (u >= 1) { drawWorldItem('laxative', laxFloorPt); return; }
    const a = shelfThingPt(LAX_SHELF), b = laxFloorPt();
    ctx.save();
    ctx.translate(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u * u);    // dropping, faster and faster
    ctx.rotate(u * 5);
    drawItemArt('laxative', 0, 0, b.k * ITEMS.laxative.wscale * ITEM_BOOST);
    ctx.restore();
  });
}
const BULBS = [480, 1000, 1528];                                    // bare bulbs hanging from the joists
const PUDDLES = [{ x: 760, d: 120, rx: 70 }, { x: 1080, d: 150, rx: 46 }, { x: 330, d: 160, rx: 40 }];
const DRAIN = { x: 940, d: 110 };

function bsmtFloorY(d) { return FOYER_VPY + (FOYER_FLOOR_BACK - FOYER_VPY) / hallZ(d); }
function shelfThingPt(t) {                                          // where it sits (bottom middle) and how big
  const [x, y] = hallPt(t.x, SHELVES.levels[t.lv] + 3, SHELVES.d * 0.55);
  return { x, y, k: 1 / hallZ(SHELVES.d * 0.55) };
}

function drawBasementSideWall(side) {
  const corner = side < 0 ? FOYER_BL : BSMT_W - FOYER_BL;
  const q = (z1, z2, h1, h2, c) => sideQuad(z1, z2, h1, h2, c, side, corner);
  q(1, 0.3, 0, 330, '#2e302a');
  ctx.strokeStyle = '#25271f'; ctx.lineWidth = 2;                   // block courses
  for (let h = 24; h < 330; h += 24) {
    const a = sideWallPt(1, h, side, corner), b = sideWallPt(0.3, h, side, corner);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  q(0.97, 0.88, 0, 140, 'rgba(40,60,30,0.5)');                      // a creeping patch of mould
  q(0.75, 0.6, 0, 26, 'rgba(10,10,8,0.5)');                         // the damp line along the floor
  ctx.strokeStyle = '#1a1b16'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(corner, 0); ctx.lineTo(corner, FOYER_FLOOR_BACK); ctx.stroke();
}
function drawBasementWindowInside() {
  const { z0, z1, h0, h1 } = BSMT_WIN, q = (a, b, c, d, col) => sideQuad(a, b, c, d, col, -1);
  q(z0 + 0.012, z1 - 0.012, h0 - 8, h1 + 8, '#1a1b16');            // frame
  if (state.basementWindowOpen) {
    glow(() => q(z0, z1, h0, h1, '#2a3a66'));                       // the night outside, and the moon's light
    q(z0, z1, h1 - 18, h1, '#1d2340');                              // the pane, tipped in at the top
  } else {
    q(z0, z1, h0, h1, '#1d2340');
    const m = (z0 + z1) / 2; q(m + 0.003, m - 0.003, h0, h1, '#1a1b16');
  }
  if (state.basementSlick) glow(() => {                             // the sunscreen, glistening on the sill
    ctx.strokeStyle = 'rgba(255,246,220,0.6)'; ctx.lineWidth = 2;
    const a = sideWallPt(z0, h0 - 5, -1), b = sideWallPt(z1, h0 - 5, -1);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  });
  // a faint shaft of moonlight down to the floor
  if (state.basementWindowOpen) glow(() => {
    const a = sideWallPt(z0, h0, -1), b = sideWallPt(z1, h0, -1);
    poly([a, b, hallPt(420, 0, 150), hallPt(330, 0, 70)], 'rgba(120,140,220,0.06)');
  });
}
function drawMachine(m) {
  const { d0, d1, h } = MACHINE, mid = (m.x0 + m.x1) / 2;
  const open = m.lint && state.dryerOpen;
  mrBox(m.x0, m.x1, d0, d1, h, '#bcbcae', '#a6a698', '#8a8a7c');
  mrQuad([[m.x0, h - 16, d1], [m.x1, h - 16, d1], [m.x1, h, d1], [m.x0, h, d1]], '#8e8e82');   // control strip
  const [kx, ky] = hallPt(m.x1 - 16, h - 8, d1), k = 1 / hallZ(d1);
  circle(kx, ky, 4 * k, '#4a4a44');                                  // its dial
  const [cx, cy] = hallPt(mid, 40, d1), r = 25 * k;                  // the round door
  if (open) {                                                         // swung open: the drum, full of lint, and the uniform
    ctx.fillStyle = '#18160f'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a8478'; ctx.beginPath(); ctx.arc(cx, cy + r * 0.25, r * 0.6, Math.PI * 1.05, Math.PI * 1.95, true); ctx.fill();
    if (!state.taken.uniform) drawItemArt('uniform', cx, cy + r * 0.55, k * 0.95);
    ctx.fillStyle = '#9a948a'; ctx.beginPath(); ctx.ellipse(cx, hallPt(mid, 0, d1 + 10)[1], 30 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();   // lint spilling out
    circle(cx - r * 1.6, cy, r * 0.9, '#7a7a70');                       // the door, open to the left
    ctx.beginPath(); ctx.arc(cx - r * 1.6, cy, r * 0.66, 0, Math.PI * 2); ctx.fillStyle = '#3a3630'; ctx.fill();
    return;
  }
  circle(cx, cy, r, '#7a7a70');
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
  ctx.fillStyle = m.kind === 'washer' ? '#2a4038' : '#3a3630'; ctx.fill();
  if (m.kind === 'washer') { ctx.fillStyle = '#4a6a3a'; ctx.beginPath(); ctx.arc(cx, cy + r * 0.2, r * 0.6, 0.1, Math.PI - 0.1); ctx.fill(); }   // murky water
  else { ctx.fillStyle = '#8a8478'; ctx.beginPath(); ctx.arc(cx, cy + r * 0.1, r * 0.66, 0, Math.PI * 2); ctx.fill(); }                       // lint
  ctx.fillStyle = 'rgba(80,50,20,0.55)';                             // rust streaks
  for (const dx of [10, m.x1 - m.x0 - 14]) { const [rx, ry] = hallPt(m.x0 + dx, 18, d1); ctx.fillRect(rx, ry, 3 * k, 16 * k); }
  if (m.sign) {
    const [sx, sy] = hallPt(mid, 76, d1);
    ctx.fillStyle = '#e8e2c8'; ctx.fillRect(sx - 26 * k, sy - 8 * k, 52 * k, 14 * k);
    ctx.fillStyle = '#2a2018'; ctx.font = 'bold ' + Math.round(8 * k) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(m.sign, sx, sy - 1 * k);
  }
}
function drawHeater() {
  const { x0, x1, d, h } = HEATER, [ax, ay] = hallPt(x0, h, d), [bx, by] = hallPt(x1, 0, d);
  const g = ctx.createLinearGradient(ax, 0, bx, 0);
  g.addColorStop(0, '#4a4a40'); g.addColorStop(0.4, '#7a7a68'); g.addColorStop(1, '#3a3a32');
  ctx.fillStyle = g; ctx.fillRect(ax, ay, bx - ax, by - ay);
  ctx.beginPath(); ctx.ellipse((ax + bx) / 2, ay, (bx - ax) / 2, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = 'rgba(110,60,20,0.6)';                              // rust, running down from the top
  for (const [fx, len] of [[0.2, 0.5], [0.55, 0.8], [0.8, 0.35]]) ctx.fillRect(ax + (bx - ax) * fx, ay, 4, (by - ay) * len);
  ctx.fillStyle = '#c8a040'; ctx.fillRect(ax + (bx - ax) * 0.3, ay + 60, (bx - ax) * 0.4, 18);   // its warning label
  ctx.fillStyle = '#4a3010'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('DANGER', (ax + bx) / 2, ay + 69);
  ctx.strokeStyle = '#5a5a50'; ctx.lineWidth = 6;                     // its pipe up to the ceiling
  ctx.beginPath(); ctx.moveTo((ax + bx) / 2, ay - 4); ctx.lineTo((ax + bx) / 2, 0); ctx.stroke();
}
// the air-return vent: low on the back wall. The motel's air goes through it, all over the
// building. Put the knockout gas in here (knockout.js).
const VENT = { x0: 958, x1: 1072, h0: 12, h1: 66 };
function drawVent() {
  const { x0, x1, h0, h1 } = VENT;
  const [ax, ay] = hallPt(x0, h1, 0), [bx, by] = hallPt(x1, h0, 0);
  ctx.fillStyle = '#5a5e58'; ctx.fillRect(ax - 4, ay - 4, bx - ax + 8, by - ay + 8);              // the grille's frame
  ctx.fillStyle = '#0e100e'; ctx.fillRect(ax, ay, bx - ax, by - ay);
  ctx.fillStyle = '#6a6e68'; for (let y = ay + 3; y < by - 2; y += 6) ctx.fillRect(ax + 2, y, bx - ax - 4, 3);   // slats
  ctx.fillStyle = 'rgba(90,60,30,0.5)'; ctx.fillRect(ax + (bx - ax) * 0.7, ay, 4, by - ay);   // rust
  for (const [px, py] of [[ax - 1, ay - 1], [bx + 1, ay - 1], [ax - 1, by + 1], [bx + 1, by + 1]]) circle(px, py, 2, '#8a8e88');   // screws
  if (state.ventGassed) { ctx.fillStyle = 'rgba(140,200,110,0.22)'; ctx.beginPath(); ctx.ellipse((ax + bx) / 2, (ay + by) / 2, (bx - ax) * 0.7, (by - ay), 0, 0, Math.PI * 2); ctx.fill(); }
}
function drawShelves() {
  const { x0, x1, d, levels } = SHELVES;
  for (const ux of [x0, (x0 + x1) / 2, x1]) mrBox(ux - 4, ux + 4, d - 4, d, levels[4] + 40, '#5a5c58', '#6a6c66', '#4a4c48');   // uprights
  for (const h of levels) mrBox(x0, x1, 0, d, h, '#5e605a', '#4a4c46', '#3a3c38', h - 4);       // shelf boards
  for (const t of SHELF_THINGS) {
    const p = shelfThingPt(t);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.k, p.k);
    t.art();
    ctx.restore();
  }
  if (!state.laxFell) { const p = shelfThingPt(LAX_SHELF); drawItemArt('laxative', p.x, p.y, p.k * 0.9); }
  if (!state.taken.ratpoison) { const p = ratPoisonPt(); drawItemArt('ratpoison', p.x, p.y, p.k * 0.9); }
  if (!state.taken.cake) { const p = cakePt(); drawItemArt('cake', p.x, p.y, p.k); }
}
function drawBulb(x) {
  const [bx, by] = hallPt(x, 236, 60);
  ctx.strokeStyle = '#1a1a16'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, by - 8); ctx.stroke();
  ctx.fillStyle = '#3a3a34'; ctx.fillRect(bx - 4, by - 10, 8, 6);
  glow(() => { ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.ellipse(bx, by, 6, 7.5, 0, 0, Math.PI * 2); ctx.fill(); });
}

function drawBasement() {
  // the back wall: concrete block, stained and sweating
  ctx.fillStyle = '#363830';
  ctx.fillRect(0, 0, BSMT_W, FOYER_FLOOR_BACK);
  ctx.strokeStyle = '#2b2d25'; ctx.lineWidth = 2;
  for (let y = FOYER_FLOOR_BACK, row = 0; y > 0; y -= 24, row++) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(BSMT_W, y); ctx.stroke();
    for (let x = (row % 2) * 32; x < BSMT_W; x += 64) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 24); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(20,16,8,0.35)';                                // water stains, spreading down from the ceiling
  for (const [sx, w, len] of [[250, 120, 130], [730, 90, 200], [1010, 150, 90], [1310, 60, 160], [1580, 110, 70]]) {
    ctx.beginPath(); ctx.ellipse(sx, 0, w / 2, len, 0, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = 'rgba(50,80,30,0.4)';                                // mould
  for (const [mx, my, r] of [[720, 250, 40], [760, 268, 26], [1090, 236, 30], [1300, 262, 22]]) { ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill(); }
  // pipes and joists along the ceiling
  ctx.fillStyle = '#26271f'; ctx.fillRect(0, 0, BSMT_W, 12);
  for (const [py, th, c] of [[18, 10, '#5a5048'], [34, 7, '#6a4a32']]) { ctx.fillStyle = c; ctx.fillRect(0, py, BSMT_W, th); }
  ctx.fillStyle = '#3a3630';
  for (let x = 90; x < BSMT_W; x += 260) ctx.fillRect(x, 14, 10, 30);   // pipe brackets
  // the floor: bare concrete, cracked, with puddles and a drain
  poly([[0, FOYER_FLOOR_BACK], [BSMT_W, FOYER_FLOOR_BACK], [BSMT_W + 2000, SCENE_H], [-2000, SCENE_H]], '#2c2d28');
  ctx.strokeStyle = '#1c1d18'; ctx.lineWidth = 1.5;
  for (const pts of [[[300, 0, 40], [360, 0, 90], [340, 0, 150], [420, 0, 190]], [[1200, 0, 60], [1150, 0, 110], [1240, 0, 180]], [[600, 0, 20], [640, 0, 70]]]) {
    ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = hallPt(...p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
  }
  for (const p of PUDDLES) {
    const [x, y] = hallPt(p.x, 0, p.d), k = 1 / hallZ(p.d);
    ctx.fillStyle = '#1c1f1a'; ctx.beginPath(); ctx.ellipse(x, y, p.rx * k, p.rx * 0.22 * k, 0, 0, Math.PI * 2); ctx.fill();
    glow(() => { ctx.fillStyle = 'rgba(200,210,150,0.12)'; ctx.beginPath(); ctx.ellipse(x - p.rx * 0.2 * k, y - 2, p.rx * 0.5 * k, p.rx * 0.08 * k, 0, 0, Math.PI * 2); ctx.fill(); });
  }
  { const [x, y] = hallPt(DRAIN.x, 0, DRAIN.d), k = 1 / hallZ(DRAIN.d);
    ctx.fillStyle = '#141510'; ctx.beginPath(); ctx.ellipse(x, y, 18 * k, 5 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a3a34'; ctx.lineWidth = 1.5; for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x + dx * k, y - 4 * k); ctx.lineTo(x + dx * k, y + 4 * k); ctx.stroke(); } }

  drawBasementSideWall(-1);
  drawBasementSideWall(1);
  drawBasementWindowInside();
  mrBox(CRATE.x0, CRATE.x1, CRATE.d0, CRATE.d1, CRATE.h, '#7a5a34', '#6a4a28', '#5a3e20');
  { const [a, b, c, d] = mrRect(CRATE.x0, CRATE.x1, 0, CRATE.h, CRATE.d1); ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 2; ctx.strokeRect(a + 3, b + 3, c - 6, d - 6); ctx.beginPath(); ctx.moveTo(a + 3, b + 3); ctx.lineTo(a + c - 3, b + d - 3); ctx.stroke(); }
  for (const m of LAUNDRY) drawMachine(m);
  { const [x, y] = hallPt(450, 0, 90), k = 1 / hallZ(90);              // a heap of somebody's laundry on the floor
    for (const [ox, oy, r, c] of [[-20, -6, 16, '#5a6a7a'], [6, -10, 18, '#7a5a5a'], [24, -4, 12, '#6a7a5a'], [-4, -16, 12, '#8a8a7a']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + ox * k, y + oy * k, r * k, r * 0.6 * k, 0, 0, Math.PI * 2); ctx.fill(); } }
  drawHeater();
  drawVent();
  drawElevator(ELEV.x, ELEV.y, ELEV.w, ELEV.h, 'basement');
  drawShelves();
  drawFallenLax();
  for (const x of BULBS) drawBulb(x);
}

function basementLights(t) {
  const L = BULBS.map((x, k) => {
    const [bx, by] = hallPt(x, 236, 60);
    const bad = k === 1 && Math.sin(t * 17) + Math.sin(t * 5.3) > 1.5;   // the middle bulb is on its way out
    return { x: bx, y: by, r: 430, i: (bad ? 0.25 : 0.72) * flicker(31 + k * 5, t), c: [1.0, 0.85, 0.55] };
  });
  if (state.basementWindowOpen) { const [wx, wy] = sideWallPt((BSMT_WIN.z0 + BSMT_WIN.z1) / 2, 220, -1); L.push({ x: wx, y: wy, r: 220, i: 0.35, c: MOON }); }
  L.push(...elevatorLight('basement', ELEV.x + ELEV.w / 2, ELEV.y + ELEV.h / 2));
  { const t0 = SHELF_THINGS.find(s => s.name === 'Lava lamp'), p = shelfThingPt(t0); L.push({ x: p.x, y: p.y - 25, r: 90, i: 0.5, c: [1.0, 0.4, 0.6] }); }
  return L;
}

// ---- getting in and out ----
function intoBasement(me) {
  me.room = 'basement';
  me.x = 300; me.y = 324; me.facing = 1;
  me.targetX = me.targetY = null; me.path = null; me.onArrive = null;
  if (me === activeChar()) snapCamera();
  say(me, "Wheeeee- OOF. ...Ew. Everything down here is damp.");
}
function outBasementWindow(me) {
  if (!state.basementWindowOpen) { say(me, "The window's closed."); return; }
  if (!state.basementSlick) { say(me, "It's way too tight."); return; }
  me.room = 'street';
  me.x = BASEMENT_WIN.x + BASEMENT_WIN.w / 2; me.y = 345; me.facing = 1;
  me.targetX = me.targetY = null; me.path = null; me.onArrive = null;
  if (me === activeChar()) snapCamera();
  say(me, "Up on the crate, and... squeeeeze. Fresh air!");
}

function basementMinY(x) {
  if (x < CRATE.x1 + 20) return bsmtFloorY(CRATE.d1 + 14);
  if (x > LAUNDRY[0].x0 - 24 && x < LAUNDRY[3].x1 + 24) return bsmtFloorY(MACHINE.d1 + 14);
  if (x > HEATER.x0 - 24 && x < HEATER.x1 + 24) return bsmtFloorY(HEATER.d + 18);
  if (x > SHELVES.x0 - 24 && x < SHELVES.x1 + 24) return bsmtFloorY(SHELVES.d + 14);
  return 0;
}
const bsmtSpot = (o, x0, x1, h0, h1, d) => Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
  get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));   // (keeping o's getters live)

rooms.basement = {
  label: 'Basement', width: BSMT_W, draw: drawBasement, lights: basementLights,
  ambient: [0.2, 0.22, 0.19], fog: 0,
  floor: { top: 298, bottom: 394, vpY: FOYER_VPY, minX: foyerMinX, maxX: hallMaxX(BSMT_W), minY: basementMinY },
  spots: [
    { get name() { return state.basementSlick ? 'Slick basement window' : 'Basement window'; },
      get poly() { const { z0, z1, h0, h1 } = BSMT_WIN; return sideQuadPts(z0, z1, h0 - 8, h1 + 8, -1); },
      walkX: 262, walkY: 318, suggest: () => state.basementWindowOpen ? 'Go' : 'Open',
      get desc() { return state.basementWindowOpen ? "The little window I slid in through, way up by the ceiling. There's a crate under it." : "The basement window. It's shut."; },
      verbs: { 'Go': outBasementWindow,
               'Open': me => { if (state.basementWindowOpen) say(me, "It's already open."); else setState({ basementWindowOpen: true }); },
               'Close': me => { if (!state.basementWindowOpen) say(me, "It's already closed."); else setState({ basementWindowOpen: false }); },
               'Pick up': me => say(me, "It's a window.") } },
    bsmtSpot({ name: 'Crate', walkX: 290, walkY: 322,
      desc: "A wooden crate under the window. Good for climbing on. It says 'FRAGILE: ACCORDIONS'.",
      verbs: { 'Open': me => say(me, "It's nailed shut. Thank goodness. Accordions."), 'Read': me => say(me, "'FRAGILE: ACCORDIONS'. Plural."),
               'Pick up': me => say(me, "It's heavy. Accordion heavy."), 'Push': me => say(me, "It's right where it needs to be.") } },
      CRATE.x0, CRATE.x1, 0, CRATE.h, CRATE.d1),
    itemSpot('uniform', () => { const m = LAUNDRY.find(m => m.lint), [x, y] = hallPt((m.x0 + m.x1) / 2, 30, MACHINE.d1); return { x, y, k: 1 / hallZ(MACHINE.d1) }; },
             () => ({ x: hallPt(553, 0, MACHINE.d1 + 20)[0], y: bsmtFloorY(MACHINE.d1 + 16) }), { gone: () => !!state.taken.uniform || !state.dryerOpen }),
    ...LAUNDRY.map(m => bsmtSpot({ name: m.name, walkX: hallPt((m.x0 + m.x1) / 2, 0, MACHINE.d1 + 20)[0], walkY: bsmtFloorY(MACHINE.d1 + 16),
      get desc() { return m.desc; }, suggest: 'Open',
      verbs: Object.assign({ 'Pick up': me => say(me, "It's bolted to the floor. And full of something."),
                             'Close': me => say(me, "It's closed. I'm keeping it that way."),
                             'Push': me => say(me, "It wobbles. Something inside sloshes.") }, m.verbs) },
      m.x0, m.x1, 0, MACHINE.h, MACHINE.d1)),
    { name: 'Pile of laundry', get x() { return hallPt(410, 0, 90)[0]; }, get y() { return hallPt(410, 0, 90)[1] - 26; }, w: 90, h: 30,
      walkX: 450, walkY: 334,
      desc: "A heap of somebody's laundry. Some of it is damp. All of it is damp.",
      verbs: { 'Pick up': me => say(me, "It squelched. I put it down."), 'Push': me => say(me, "It squelched."), 'Open': me => say(me, "It's laundry. There's nothing to open. Thankfully.") } },
    bsmtSpot({ name: 'Water heater', walkX: 865, walkY: bsmtFloorY(HEATER.d + 20),
      desc: "A rusty water heater with a DANGER sign. It's sweating. Water heaters shouldn't sweat.",
      verbs: { 'Turn on': me => say(me, "It's already on. It sounds angry about it."), 'Turn off': me => say(me, "I'm not touching anything that says DANGER."),
               'Read': me => say(me, "'DANGER.' That's it. That's the whole sign."), 'Fix': me => say(me, "Nobody could fix this. Not even Dad."),
               'Pick up': me => say(me, "It's a water heater."), 'Open': me => say(me, "No. Absolutely not.") } },
      HEATER.x0, HEATER.x1, 0, HEATER.h + 8, HEATER.d),
    bsmtSpot({ name: 'Vent', walkX: 1015, walkY: 314,
      get desc() { return state.ventGassed ? "The air-return vent. It still smells faintly of lavender. And of sleep." : "A big air vent down by the floor. It pulls the air in from down here and sends it all over the motel."; },
      verbs: { 'Use': (me, item) => gasVent(me, item), 'Give': (me, item) => gasVent(me, item),
               'Open': me => say(me, "It's screwed on tight. But the slats are wide. I could push something through."),
               'Read': me => say(me, "Nothing written on it. Just grime."),
               'Talk to': me => say(me, "Hellooo... ...ooo ...ooo. It goes everywhere."),
               'Pick up': me => say(me, "It's screwed to the wall."), 'Fix': me => say(me, "It works. It's just gross."),
               'Push': me => say(me, "Bonk. Something inside the walls goes 'bwonnng', all the way up.") } },
      VENT.x0, VENT.x1, VENT.h0 - 4, VENT.h1 + 4, 0),
    { name: 'Elevator', x: ELEV.x - 16, y: ELEV.y - 44, w: ELEV.w + 56, h: ELEV.h + 44, walkX: ELEV.x + ELEV.w / 2, walkY: 306,
      get desc() { return elevatorDesc('basement'); }, suggest: () => state.elevatorOpen === 'basement' ? 'Go' : 'Push',
      verbs: elevatorVerbs('basement') },
    { name: 'Laxative', gone: () => state.laxFell,                  // up on the top shelf...
      get x() { const p = shelfThingPt(LAX_SHELF); return p.x - 14 * p.k; }, get y() { const p = shelfThingPt(LAX_SHELF); return p.y - 42 * p.k; },
      get w() { return 28 * shelfThingPt(LAX_SHELF).k; }, get h() { return 44 * shelfThingPt(LAX_SHELF).k; },
      walkX: LAX_SHELF.x, walkY: bsmtFloorY(SHELVES.d + 16),
      desc: "Way up on the top shelf, pushed right to the back: a big brown bottle. LAX-O-MAX, EXTRA STRENGTH.",
      verbs: { 'Pick up': reachForLax, 'Pull': reachForLax, 'Push': reachForLax, 'Use': reachForLax,
               'Read': me => say(me, "From down here I can just make it out: LAX-O-MAX. EXTRA STRENGTH. ...Gross.") },
      volley: knockLaxDown },
    itemSpot('laxative', laxFloorPt, () => ({ x: LAX_FLOOR.x + 30, y: bsmtFloorY(LAX_FLOOR.d + 12) }),   // ...and on the floor, once it's down
             { gone: () => !state.laxFell || !!state.taken.laxative, desc: "The laxative, on the floor where it landed. The bottle didn't even crack. Tough bottle." }),
    itemSpot('ratpoison', () => { const p = ratPoisonPt(); return { x: p.x, y: p.y, k: p.k * 0.9 / ITEM_BOOST / ITEMS.ratpoison.wscale }; }, () => ({ x: RAT_SHELF.x, y: bsmtFloorY(SHELVES.d + 16) })),
    itemSpot('cake', () => { const p = cakePt(); return { x: p.x, y: p.y, k: p.k / ITEM_BOOST / ITEMS.cake.wscale }; }, () => ({ x: CAKE_SHELF.x, y: bsmtFloorY(SHELVES.d + 16) }),
             { desc: "Half a birthday cake, on the shelf. It says 'HAPPY BIRTH-'. It's grown a fuzzy green coat. It might be older than me." }),
    ...SHELF_THINGS.map(t => ({ name: t.name,
      get x() { const p = shelfThingPt(t); return p.x - t.w / 2 * p.k; }, get y() { const p = shelfThingPt(t); return p.y - t.h * p.k; },
      get w() { return t.w * shelfThingPt(t).k; }, get h() { return t.h * shelfThingPt(t).k; },
      walkX: t.x, walkY: bsmtFloorY(SHELVES.d + 16), desc: t.desc,
      verbs: { 'Pick up': me => say(me, t.take), 'Read': me => say(me, t.read || "There's nothing written on it."),
               'Push': me => say(me, "Better not. The whole shelf might come down.") } })),
    { name: 'Shelves', get x() { return mrRect(SHELVES.x0, SHELVES.x1, 0, SHELVES.levels[4] + 40, SHELVES.d)[0]; }, get y() { return mrRect(SHELVES.x0, SHELVES.x1, 0, SHELVES.levels[4] + 40, SHELVES.d)[1]; },
      get w() { return mrRect(SHELVES.x0, SHELVES.x1, 0, SHELVES.levels[4] + 40, SHELVES.d)[2]; }, get h() { return mrRect(SHELVES.x0, SHELVES.x1, 0, SHELVES.levels[4] + 40, SHELVES.d)[3]; },
      walkX: 1528, walkY: bsmtFloorY(SHELVES.d + 16),
      desc: "Metal shelves, for tools. There are almost no tools on them.",
      verbs: { 'Read': me => say(me, "A label on the edge says 'TOOLS'. It's lying."), 'Pick up': me => say(me, "The whole shelf? No.") } },
    ...BULBS.map(x => ({ name: 'Light bulb', get x() { return hallPt(x, 236, 60)[0] - 12; }, get y() { return hallPt(x, 236, 60)[1] - 16; }, w: 24, h: 28,
      walkX: x, walkY: 330, desc: "A bare light bulb on a wire. It flickers whenever I look away.",
      verbs: { 'Turn off': me => say(me, "And be down here in the DARK? No way."), 'Turn on': me => say(me, "It's on. Sort of."),
               'Pick up': me => say(me, "I can't reach it."), 'Fix': me => say(me, "I can't reach it.") } })),
    { name: 'Drain', get x() { return hallPt(DRAIN.x, 0, DRAIN.d)[0] - 26; }, get y() { return hallPt(DRAIN.x, 0, DRAIN.d)[1] - 10; }, w: 52, h: 20,
      walkX: DRAIN.x + 40, walkY: bsmtFloorY(DRAIN.d + 6),
      desc: "A drain in the floor. Something down there just gurgled. I'm going to pretend it didn't.",
      verbs: { 'Open': me => say(me, "I am NOT opening that."), 'Pick up': me => say(me, "No."), 'Talk to': me => say(me, "...Hello? ...It gurgled back.") } },
    ...PUDDLES.map(p => ({ name: 'Puddle', get x() { return hallPt(p.x, 0, p.d)[0] - p.rx / hallZ(p.d); }, get y() { return hallPt(p.x, 0, p.d)[1] - 10; },
      get w() { return 2 * p.rx / hallZ(p.d); }, h: 20, walkX: p.x + p.rx + 20, walkY: bsmtFloorY(p.d),
      desc: "A puddle of... something. It has a rainbow shine. And a smell.",
      verbs: { 'Pick up': me => say(me, "With what? My hands? No."), 'Go': me => say(me, "I'm walking AROUND that.") } })),
    { name: 'Pipes', x: 0, y: 12, w: BSMT_W, h: 32, walkX: null, walkY: null,
      desc: "Rusty pipes along the ceiling. Drip. Drip. Drip.",
      verbs: { 'Fix': me => say(me, "I'd need a plumber. And a tetanus shot."), 'Pick up': me => say(me, "I can't reach them.") } },
  ],
};
