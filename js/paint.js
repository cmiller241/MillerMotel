// Anthony, the artist. In Room 3 (room3.js) he can paint at the painter's easel: the painter, who
// paints nothing but black, swaps his canvas for a blank white one, and Anthony paints black lines
// and blocks of red, blue and yellow, square by square. The painter is overcome: order, imposed on
// the void! He gives Anthony his can of spray paint (he has no more use for colour).
// With it, from outside, you can spray the whole front of the motel (every colour, everywhere), and up
// on the roof you can turn the water tower's STARLITE MOTEL into FARTLITE MOTEL.

const R3_PAINT_SECS = 7;                    // how long the painting takes
let r3PaintAt = -1;                         // when Anthony started it (it fills in as he goes)

ITEMS.spraypaint = {
  name: 'Spray paint', wscale: 0.55, the: 'a box of spray paint',
  desc: "A shoebox of spray cans from the painter: red, yellow, blue, green, pink, orange, white. Never used. 'The walls of the world are a canvas,' he said. I don't think he meant it literally. I'm going to take it literally.",
  read: "On the box, in black marker: 'COLOUR. DO NOT OPEN.' He opened it anyway, to give it to me.",
  verbs: { 'Use': me => say(me, "*rattle rattle* *psst* ...Works. Now I just need a wall. A BIG wall."), 'Open': me => say(me, "Seven cans. Every colour except black. He's kept all the black.") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    for (const [dx, c, h] of [[-12, '#e83a3a', 30], [0, '#3a6ad8', 34], [12, '#f0c820', 30]]) {     // three cans, standing in a row
      ctx.fillStyle = c; roundRectPath(dx - 6, -h, 12, h, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8dce4'; ctx.fillRect(dx - 6, -h - 3, 12, 3); ctx.strokeRect(dx - 6, -h - 3, 12, 3);
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(dx - 2, -h - 7, 4, 4);
    }
  },
};

// ---------- the painting ----------
// on the canvas (84 x 94, in the easel's units): black lines, then the colours, one at a time
const MONDRIAN = [
  ['#f4f2ea', 0, 0, 1, 1],
  ['#c8282a', 0, 0, 0.3, 0.38], ['#1e3c9a', 0.72, 0.7, 0.28, 0.3], ['#f0c820', 0, 0.84, 0.3, 0.16], ['#f0c820', 0.72, 0, 0.28, 0.18],
  ['#141414', 0.29, 0, 0.035, 1], ['#141414', 0.7, 0, 0.035, 1], ['#141414', 0, 0.37, 1, 0.035], ['#141414', 0.29, 0.69, 0.71, 0.035],
  ['#141414', 0, 0.83, 0.3, 0.03], ['#141414', 0.7, 0.17, 0.3, 0.03],
];
// (room3.js's easel calls this for its canvas)
function drawEaselCanvas(ex, ey, k) {
  const x0 = ex - 42 * k, y0 = ey - 172 * k, w = 84 * k, h = 94 * k;
  if (!state.r3Painted && r3PaintAt < 0) { ctx.fillStyle = '#0c0c0e'; ctx.fillRect(x0, y0, w, h); return; }   // his: black
  const paint = () => {
    const n = state.r3Painted ? MONDRIAN.length : Math.floor(clamp((tNow - r3PaintAt) / R3_PAINT_SECS, 0, 1) * MONDRIAN.length) + 1;
    for (const [c, u, v, du, dv] of MONDRIAN.slice(0, n)) { ctx.fillStyle = c; ctx.fillRect(x0 + u * w, y0 + v * h, du * w + 0.5, dv * h + 0.5); }
  };
  if (state.r3Painted) paint(); else live(paint);
}
const ANTHONY_PAINT_NOT = {
  Dad: "Me? I paint walls. Beige. One coat.",
  Mom: "I'll leave the art to the professionals. And the turtlenecks.",
  Ava: "I can't draw a straight line. I've tried. It goes wobbly.",
  Adriana: "I only do stick figures. Angry ones.",
};
function paintAtEasel(me, item, prev) {
  if (item) { prev(me, item); return; }
  if (state.r3Painted) { say(me, me.name === 'Anthony' ? "It's finished. You don't touch a finished painting. That's, like, the first rule." : "That's Anthony's. It's finished. Apparently."); return; }
  if (me.name !== 'Anthony') { say(me, ANTHONY_PAINT_NOT[me.name] || "I'm no painter."); return; }
  if (PAINTER.room !== 'room3' || isKO(PAINTER)) { say(me, "I shouldn't use his things without asking."); return; }
  if (r3PaintAt >= 0) return;
  say(me, "Mind if I have a go?");
  afterSpeech(me, () => {
    say(PAINTER, "You? ...Very well. Here: the white one. 'SNOW, AT NIGHT, WITH NO SNOW'. It was never going to work. Paint what you see.");
    afterSpeech(PAINTER, () => {
      r3PaintAt = tNow; me.facing = -1;
      sceneChanged();
      say(me, "Okay... a line here. And here. Another one across... a red square... blue in the corner... and a little yellow. And... DONE.");
      setTimeout(() => {
        setState({ r3Painted: true }); r3PaintAt = -1;
        say(me, "I call it: 'COMPOSITION WITH NO DOG IN IT'.");
        afterSpeech(me, () => {
          say(PAINTER, "...Lines. Primary colours. ORDER, imposed upon the void! You have taken the chaos of existence and put it in BOXES. It is the most honest thing I have seen in years. ...I weep. Inside. Where it counts.");
          afterSpeech(PAINTER, () => {
            say(PAINTER, "Take this. I have no further use for colour. The walls of the world are a canvas. Go. Be seen.");
            afterSpeech(PAINTER, () => { me.items.length < POCKETS ? me.items.push('spraypaint') : PAINTER.spareCan = true;
              say(me, me.items.includes('spraypaint') ? "Got a whole box of spray paint! ...Thanks, I think." : "My pockets are full. ...I'll come back for it."); });
          });
        });
      }, R3_PAINT_SECS * 1000);
    });
  });
}
addVerbs('room3', 'Canvas', { 'Use': paintAtEasel, 'Fix': (me, item, prev) => me.name === 'Anthony' && !state.r3Painted ? paintAtEasel(me) : prev(me, item) });
addVerbs('room3', 'Paint table', { 'Use': paintAtEasel });
addVerbs('room3', 'Painter', { 'Talk to': (me, item, prev) => {
  if (PAINTER.spareCan && me.items.length < POCKETS && me.name === 'Anthony') { PAINTER.spareCan = false; me.items.push('spraypaint'); say(PAINTER, "Your box of colours. Go. The world is waiting to be sprayed."); return; }
  prev(me, item);
} });
{ const sp = rooms.room3.spots.find(s => s.name === 'Canvas'), desc = sp.desc;
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return state.r3Painted
    ? "Anthony's painting: thick black lines, a red square, a blue one, and dabs of yellow. The card says 'COMPOSITION WITH NO DOG IN IT'. The painter keeps looking at it and sighing."
    : desc; } });
  const read = sp.verbs.Read;
  sp.verbs.Read = (me, item) => state.r3Painted ? say(me, "'COMPOSITION WITH NO DOG IN IT'. By Anthony. Price: 'PRICELESS', in the painter's writing.") : read(me, item); }

// ---------- graffiti: the front of the motel ----------
// Streaks and loops and splatters of every colour, all over the front wall, both floors, windows and
// all: the same every time (a seeded jumble), drawn over the street's picture of the motel.
const POLLOCK_COLS = ['#e83a3a', '#f0c820', '#3a6ad8', '#4ae86a', '#ff6ac8', '#ff9a2a', '#f4f2ea', '#8a4ae8'];
const POLLOCK = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;                       // (roughly bell-shaped, -1..1)
  const y0 = MANSION_TOP + 70, y1 = MANSION_BASE - 4, x1 = MANSION_RIGHT;
  const streaks = Array.from({ length: 110 }, (_, i) => {
    let x = rnd() * x1, y = y0 + rnd() * (y1 - y0), a = rnd() * Math.PI * 2;
    const raw = [[x, y]], n = 5 + Math.floor(rnd() * 12), step = 16 + rnd() * 30;
    for (let k = 0; k < n; k++) { a += (rnd() - 0.5) * 1.5; x += Math.cos(a) * step; y += Math.sin(a) * step * 0.75; raw.push([x, y]); }
    // smooth it into a dense line of points, so it can be drawn as dabs of varying width
    const pts = [];
    for (let k = 0; k < raw.length - 1; k++) {
      const [ax, ay] = raw[k], [bx, by] = raw[k + 1], [cx, cy] = raw[Math.min(k + 2, raw.length - 1)];
      for (let u = 0; u < 1; u += 0.12) { const mx = (ax + bx) / 2 + (bx - ax) * 0, q = u;   // a quadratic through the midpoints
        const p0 = [(ax + bx) / 2, (ay + by) / 2], p2 = [(bx + cx) / 2, (by + cy) / 2];
        pts.push([(1 - q) * (1 - q) * p0[0] + 2 * (1 - q) * q * bx + q * q * p2[0], (1 - q) * (1 - q) * p0[1] + 2 * (1 - q) * q * by + q * q * p2[1]]); }
    }
    const w = 2 + rnd() * 5;
    const widths = pts.map((_, k) => w * (0.7 + 0.5 * Math.sin(k * 0.3 + i)));       // the hand speeds up and slows down
    const mist = [];                                                               // the fine overspray round it
    for (let k = 0; k < pts.length; k++) for (let m = 0; m < 5; m++) mist.push([pts[k][0] + gauss() * w * 3.2, pts[k][1] + gauss() * w * 3.2, 0.5 + rnd() * 1.1]);
    const drips = [];                                                              // runs, where it went on too thick
    for (let k = 2; k < pts.length - 2; k += 3 + Math.floor(rnd() * 5)) if (rnd() < 0.55) drips.push({ k, len: 8 + rnd() * rnd() * 60, w: Math.max(1.2, widths[k] * (0.35 + rnd() * 0.3)) });
    return { pts, widths, mist, drips, c: POLLOCK_COLS[i % POLLOCK_COLS.length] };
  });
  const dots = Array.from({ length: 260 }, (_, i) => ({ x: rnd() * x1, y: y0 + rnd() * (y1 - y0), r: 0.8 + rnd() * rnd() * 4, c: POLLOCK_COLS[(i * 3) % POLLOCK_COLS.length] }));
  return { streaks, dots, y0, y1 };
})();
function drawPollockWall() {
  const P = POLLOCK;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, P.y0, MANSION_RIGHT, P.y1 - P.y0); ctx.rect(DOOR.x + DOOR.w, DOOR.y, -DOOR.w, DOOR.h); ctx.clip('evenodd');   // (not across the doorway: there's no wall there)
  for (const st of P.streaks) {
    ctx.fillStyle = st.c;
    ctx.globalAlpha = 0.45;                                                        // the mist: specks, thickest near the line
    for (const [x, y, r] of st.mist) ctx.fillRect(x, y, r, r);
    ctx.globalAlpha = 0.16;                                                        // a soft halo...
    for (let k = 0; k < st.pts.length; k += 2) { ctx.beginPath(); ctx.arc(st.pts[k][0], st.pts[k][1], st.widths[k] * 1.9, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 0.92; ctx.strokeStyle = st.c; ctx.lineCap = 'round';           // ...and the wet line itself, thicker and thinner as the hand moves
    for (let k = 1; k < st.pts.length; k++) { ctx.lineWidth = st.widths[k] * 1.1; ctx.beginPath(); ctx.moveTo(st.pts[k - 1][0], st.pts[k - 1][1]); ctx.lineTo(st.pts[k][0], st.pts[k][1]); ctx.stroke(); }
    for (const d of st.drips) {                                                    // the runs: thin, a little wobbly, a bead at the bottom
      const [dx, dy] = st.pts[d.k], wob = (d.k % 3 - 1) * 0.6;
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(dx - d.w / 2, dy); ctx.lineTo(dx + d.w / 2, dy);
      ctx.lineTo(dx + d.w * 0.35 + wob, dy + d.len); ctx.lineTo(dx - d.w * 0.35 + wob, dy + d.len); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(dx + wob, dy + d.len, d.w * 0.6 + 0.4, d.w * 0.8 + 0.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff'; ctx.fillRect(dx + wob - d.w * 0.15, dy + d.len - d.w * 0.6, Math.max(0.6, d.w * 0.25), d.w * 0.5); ctx.fillStyle = st.c;   // wet shine
    }
  }
  for (const d of P.dots) { ctx.globalAlpha = 0.8; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function tagMotel(me, item, prev) {
  if (item !== 'spraypaint') { prev(me, item); return; }
  if (state.motelTagged) { say(me, "It's already got my best work on it. Don't overdo it."); return; }
  playSpray();
  say(me, "*rattle rattle* *PSSSSSST*... *psst psst*... *PSSSSSSSSSST*... *rattle* *pssssst*...");
  setTimeout(() => {
    playSpray();
    setState({ motelTagged: true, taggedBy: me.name });
    say(me, me.name === 'Anthony' ? "There. 'NUMBER ONE (MOTEL)'. Every colour, every wall, every window. The painter would cry. The clerk is ALSO going to cry." : "There. Every colour, everywhere. ...It's either art or vandalism. Possibly both.");
  }, 2000);
}
addVerbs('street', 'Mansion', { 'Use': tagMotel, 'Give': tagMotel });
{ const sp = rooms.street.spots.find(s => s.name === 'Mansion'), desc = sp.desc;
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return desc + (state.motelTagged ? " Somebody's sprayed the whole front of it: streaks, loops and splatters of every colour, right over the windows." : ""); } });
  const draw = rooms.street.draw;
  rooms.street.draw = function (...a) { const r = draw.apply(this, a); if (state.motelTagged) drawPollockWall(); return r; }; }

// ---------- graffiti: the water tower ----------
// (roof.js draws the tower's lettering with this)
function drawTowerName(x, y) {
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (!state.towerTagged) { ctx.fillStyle = '#e8dcc0'; ctx.fillText('STARLITE MOTEL', x, y); ctx.restore(); return; }
  const full = ctx.measureText('STARLITE MOTEL').width, star = ctx.measureText('STAR').width, left = x - full / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8dcc0'; ctx.fillText('LITE MOTEL', left + star, y);
  ctx.fillStyle = 'rgba(40,24,16,0.85)'; ctx.fillRect(left - 3, y - 9, star + 4, 18);                 // the old letters, sprayed out
  ctx.restore();
  ctx.save(); ctx.font = 'bold 17px Impact, "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4ae86a'; ctx.fillText('FART', left + star / 2, y);
  ctx.fillRect(left + 4, y + 7, 1.5, 6); ctx.fillRect(left + star - 8, y + 7, 1.5, 9);                   // drips
  ctx.restore();
}
function tagTower(me, item, prev) {
  if (item !== 'spraypaint') { prev(me, item); return; }
  if (state.towerTagged) { say(me, "It's perfect. It's art. Leave it."); return; }
  playSpray();
  say(me, "It's way up there... but this stuff goes a LONG way if you aim high. *psssssst*... *pssst*... *psssssst*...");
  setTimeout(() => {
    setState({ towerTagged: true });
    say(me, "FARTLITE MOTEL. ...Now THAT'S a place I'd stay.");
  }, 2400);
}
addVerbs('roof', 'Water tower', { 'Use': tagTower, 'Give': tagTower,
  'Read': (me, item, prev) => state.towerTagged ? say(me, "'FARTLITE MOTEL'. In bright green. Under it, somebody's scratched 'LOU WAS HERE'. Lou is no longer the main event.") : prev(me, item) });
{ const sp = rooms.roof.spots.find(s => s.name === 'Water tower'), desc = sp.desc;
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return state.towerTagged ? "A big wooden water tower. It says FARTLITE MOTEL now. Somebody's improved it." : desc; } }); }
