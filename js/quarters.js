// Quarters: the arcade machines up in the lounge (bar.js) take a quarter a play, and quarters
// turn up all over the motel. Each one lying about is its own item (quarter_bsmt, quarter_r3, ...),
// so each has its own state.taken; in your pockets they all pile into one slot, 'quarter',
// with a count (c.quarters) shown on it. Give hands over one at a time.

for (const c of characters) c.quarters = 0;

function drawQuarterArt() {
  ctx.save();
  ctx.translate(0, -15);
  ctx.fillStyle = '#7a7e86'; ctx.beginPath(); ctx.ellipse(1.5, 1.5, 15, 14, 0, 0, Math.PI * 2); ctx.fill();   // the rim, edge on
  ctx.fillStyle = '#d4d8e0'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#9aa0aa'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, 11, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#9aa0aa';                                                         // a profile, roughly
  ctx.beginPath(); ctx.ellipse(-1, -1, 5, 6.5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4f6fa'; ctx.beginPath(); ctx.ellipse(-6, -6, 3, 2, -0.7, 0, Math.PI * 2); ctx.fill();   // shine
  ctx.restore();
}
const QUARTER_ITEM = {
  name: 'Quarter', wscale: 0.4, the: 'a quarter',
  desc: "A quarter. Twenty-five cents. One game of anything upstairs in the lounge.",
  read: "UNITED STATES OF AMERICA. LIBERTY. IN GOD WE TRUST. QUARTER DOLLAR.",
  art: drawQuarterArt,
};
ITEMS.quarter = Object.defineProperty(Object.assign({}, QUARTER_ITEM), 'desc', {
  get() { const n = activeChar().quarters; return n > 1 ? n + " quarters." + (state.loungeSeen ? " That's " + n + " games upstairs in the lounge." : " I'm rich.") : state.loungeSeen ? QUARTER_ITEM.desc : "A quarter. Twenty-five cents."; },
});

// where they are. at(): { x, y, k } on screen (bottom middle); walk(): where to stand
const flatAt = (x, h, d) => () => { const [px, py] = hallPt(x, h, d); return { x: px, y: py, k: 1 / hallZ(d) }; };
const flatWalk = (x, d) => () => ({ x: hallPt(x, 0, d)[0], y: hallPt(x, 0, d)[1] });
const QUARTERS = [
  { id: 'quarter_bsmt', room: 'basement', at: () => shelfThingPt({ x: 1540, lv: 0 }), walk: () => ({ x: 1540, y: bsmtFloorY(SHELVES.d + 24) }),
    desc: "A quarter on the tool shelf, between the toolbox and the rat poison. The most useful thing on the shelf." },
  { id: 'quarter_foyer', room: 'foyer', at: flatAt(FERN.x + 48, 0, FERN.d + 16), walk: flatWalk(FERN.x + 60, FERN.d + 60),
    desc: "A quarter on the floor by the potted fern. Somebody dropped it checking in." },
  { id: 'quarter_r3', room: 'room3', at: flatAt(R3_TABLE.x0 + 26, R3_TABLE.h, (R3_TABLE.d0 + R3_TABLE.d1) / 2), walk: flatWalk(R3_TABLE.x0 + 26, R3_TABLE.d1 + 26),
    desc: "A quarter on the table, under a little dab of green paint." },
  { id: 'quarter_r4', room: 'room4', at: flatAt((R4_STAND.x0 + R4_STAND.x1) / 2, 0, R4_STAND.d1 + 14), walk: flatWalk((R4_STAND.x0 + R4_STAND.x1) / 2, R4_STAND.d1 + 50),
    desc: "A quarter on the floor by the nightstand. It must have rolled off." },
  { id: 'quarter_r6', room: 'room6', at: flatAt(R6_DRESSER.x0 + 30, R6_DRESSER.h, R6_DRESSER.d1 / 2), walk: flatWalk(R6_DRESSER.x0 + 30, R6_DRESSER.d1 + 30),
    desc: "A quarter on the dresser, next to a pile of hair ties." },
  { id: 'quarter_r9', room: 'motel', at: () => room9ItemPt({ x: 320, h: 0, d: 140 }), walk: () => ({ x: room9ItemPt({ x: 320, h: 0, d: 140 }).x, y: 350 }),
    desc: "A quarter on the floor in front of the bed. Rock and roll doesn't stop for loose change." },
  { id: 'quarter_kitchen', room: 'kitchen', at: flatAt(K_COUNTER.x0 + 30, K_COUNTER.h, K_COUNTER.d * 0.6), walk: flatWalk(K_COUNTER.x0 + 30, K_COUNTER.d + 30),
    desc: "A quarter on the counter. Someone's tip, maybe. Finders keepers?" },
  { id: 'quarter_pool', room: 'back', at: () => backYardPt(860, 0, POOL.z1 + 70), walk: () => ({ x: backYardPt(860, 0, POOL.z1 + 70).x, y: 340 }),
    desc: "A quarter on the patio, glinting under the pool lights. Somebody's soda money.", yard: true },   // (the yard draws its own things: pool.js)
];
for (const q of QUARTERS) ITEMS[q.id] = Object.assign({}, QUARTER_ITEM, { desc: q.desc, pocket: 'quarter' });

// out in the rooms: a spot each (ahead of the bigger things they sit on), and drawn after the room
for (const q of QUARTERS) rooms[q.room].spots.splice(q.room === 'foyer' ? 1 : 0, 0, itemSpot(q.id, q.at, q.walk));   // (the foyer's first spot is the front door)
for (const q of QUARTERS) if (q.yard) POOL_ITEMS.push({ id: q.id, x: 860, h: 0, z: POOL.z1 + 70 });
for (const id of new Set(QUARTERS.filter(q => !q.yard).map(q => q.room))) {
  const room = rooms[id], draw = room.draw;
  room.draw = function () { draw.apply(this, arguments); for (const q of QUARTERS) if (q.room === id) drawWorldItem(q.id, q.at); };
}

// ---------- in your pockets ----------
function addQuarters(c, n) {
  c.quarters += n;
  if (c.quarters > 0 && !hasItem(c, 'quarter')) c.items.push('quarter');
  if (c.quarters <= 0) { c.quarters = 0; const i = c.items.indexOf('quarter'); if (i >= 0) c.items.splice(i, 1); }
  sceneChanged();
}
function spendQuarter(c) {
  if (!c.quarters) return false;
  addQuarters(c, -1);
  return true;
}
function pickUpQuarter(me, id) {
  if (state.taken[id]) return;
  if (!hasItem(me, 'quarter') && me.items.length >= POCKETS) { say(me, "My pockets are full."); return; }
  setState({ taken: Object.assign({}, state.taken, { [id]: true }) });
  addQuarters(me, 1);
  playCoin();
  say(me, me.quarters === 1 ? (state.loungeSeen ? "A quarter! That's one game upstairs." : "A quarter! Finders keepers.") : "Another quarter! That's " + me.quarters + ".");   // (games: once somebody's seen the arcade machines)
}
function giveQuarter(me, other) {
  if (other === me) { say(me, "I already have it."); return; }
  const done = () => {
    if (!me.quarters) return;
    if (!hasItem(other, 'quarter') && other.items.length >= POCKETS) { say(other, "My pockets are full!"); return; }
    addQuarters(me, -1); addQuarters(other, 1);
    say(other, other.quarters === 1 ? "A quarter! Thanks!" : "Thanks! That's " + other.quarters + " quarters.");
  };
  if (me.carriedBy || other.carriedBy || stackBase(me) === stackBase(other) || Math.abs(me.x - other.x) < 90 * charScale(other)) { done(); return; }
  walkTo(me, other.x + (me.x < other.x ? -60 : 60) * charScale(other), other.y, done);
}
// a little clink
function playCoin() {
  const ac = getAudio();
  if (!ac) return;
  for (const [f, t] of [[1800, 0], [2400, 0.07]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.2);
  }
}
