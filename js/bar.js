// The third floor: the Top Shelf, the motel's little lounge. Up in the elevator (it used to be
// "closed for renovation"). Along the back wall, left to right: the bar, with Lou the bartender
// behind it and stools in front; a big window over the city, with a little stage under it (gig.js);
// the elevator; and three arcade machines, a quarter a play (quarters.js): BRICK TOWER, SPIKE! and RAINBOW DASH
// (the games themselves are in arcade.js).
// It's drawn like the basement: the foyer's perspective (hallPt), two screens wide.
const BAR_W = 2 * W;
const BAR_COUNTER = { x0: 236, x1: 704, d0: 54, d1: 96, h: 64 };
const BAR_BACK = { x0: 250, x1: 690, h0: 96, h1: 232 };              // the mirror and the bottle shelves behind the bar
const BAR_SHELVES = [118, 160, 202];
const BAR_STOOLS = [282, 390, 498, 606];
const BAR_WINDOW = { x0: 770, x1: 1070, h0: 118, h1: 250 };
const BAR_STAGE = { x0: 748, x1: 1096, d1: 88, h: 26 };            // the stage, under the window (what happens on it: gig.js)
const BAR_PENDANTS = [330, 470, 610];
const ARCADES = [                                                   // the machines (art colours; the game is in arcade.js)
  { id: 'brick', x0: 1326, x1: 1440, side: '#c8302a', trim: '#f2c62a' },
  { id: 'spike', x0: 1462, x1: 1576, side: '#2a5ac8', trim: '#f2c62a' },
  { id: 'unicorn', x0: 1598, x1: 1712, side: '#b048c8', trim: '#ff9ad8' },
];
const CAB = { d1: 52, h: 150, panelD: 70, panelH: 74 };

const LOU = {
  name: 'Lou', room: 'floor3', at: { x: 470, d: 28 }, x: 0, y: 0, facing: 1, talks: 0, speechColor: '#e8c890',
  colors: { shirt: '#e8e4da', pants: '#1c1c22', skin: '#c89070', shoe: '#141414', collar: '#f4f2ec', tie: '#8a1a2a' },   // white shirt, red tie
  dims: makeDims({ head: 21, body: 47, upperArm: 27, lowerArm: 25, armW: 12, torsoW: 0.58, hand: 11,
                   thigh: 41, shin: 39, legW: 14, footW: 24, footH: 8 }),
  face: { style: 'classic', eyes: 'half', mouth: 'smirk', nose: 'big', beard: 'goatee', hair: { color: '#2a2220', kind: 'fringe' } },
  targetX: null, targetY: null, walkPhase: 0, speech: null, speechTimer: 0,
};
NPCS.push(LOU);
const LOU_TALK = [
  ["Hi! Have you seen a dog?", "Big white fluffball? Yeah, he was in here earlier, giving me the eyes. I gave him a bowl of water, on the house. ...Then the elevator went up past this floor. It's been doing that at all hours lately."],
  ["What is this place?", "The Top Shelf. Third floor lounge. Snacks, sodas, and the three finest arcade machines in the county."],
  ["Can we play the games?", "Quarter a game. I don't make change, so don't ask. Guests drop quarters all over this motel, though. Check the rooms. Check the basement. Just don't beat my high scores. ...You're going to beat my high scores, aren't you."],
  ["Anything to eat?", "Pretzels, peanuts, and a cherry that's been in that jar since before I was born."],
  ["Do you know the guys in the penthouse?", "Came up here once. Ordered two milks. Paid cash. Left a tip in dog biscuits. Strangest tip I ever got."],
];

function barFloorY(d) { return FOYER_VPY + (FOYER_FLOOR_BACK - FOYER_VPY) / hallZ(d); }
function barMinY(x) {
  if (x > BAR_COUNTER.x0 - 30 && x < BAR_COUNTER.x1 + 30) return barFloorY(126);
  if (x > BAR_STAGE.x0 - 24 && x < BAR_STAGE.x1 + 24) return barFloorY(BAR_STAGE.d1 + 22);   // (in front of the stage, not up on it)
  if (x > ARCADES[0].x0 - 24 && x < ARCADES[2].x1 + 24) return barFloorY(CAB.panelD + 20);
  return 0;
}
const barSpot = (o, x0, x1, h0, h1, d) => Object.defineProperties({ get x() { return mrRect(x0, x1, h0, h1, d)[0]; }, get y() { return mrRect(x0, x1, h0, h1, d)[1]; },
  get w() { return mrRect(x0, x1, h0, h1, d)[2]; }, get h() { return mrRect(x0, x1, h0, h1, d)[3]; } }, Object.getOwnPropertyDescriptors(o));   // (keeping o's getters live)

// ---- drawing ----
function drawBarSideWall(side) {
  const corner = side < 0 ? FOYER_BL : BAR_W - FOYER_BL;
  const q = (z1, z2, h1, h2, c) => sideQuad(z1, z2, h1, h2, c, side, corner);
  q(1, 0.3, 0, 330, '#2a1822');
  q(1, 0.3, 0, 80, '#341e12');                                       // wainscot
  q(1, 0.3, 80, 86, '#5a3a22');
  ctx.strokeStyle = '#140a10'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(corner, 0); ctx.lineTo(corner, FOYER_FLOOR_BACK); ctx.stroke();
}
function drawBarBack() {
  const { x0, x1, h0, h1 } = BAR_BACK;
  ctx.fillStyle = '#2a160e'; ctx.fillRect(x0 - 10, 290 - h1 - 10, x1 - x0 + 20, h1 - h0 + 14);      // the frame
  const g = ctx.createLinearGradient(0, 290 - h1, 0, 290 - h0);                                   // the mirror
  g.addColorStop(0, '#4a4658'); g.addColorStop(1, '#2a2834');
  ctx.fillStyle = g; ctx.fillRect(x0, 290 - h1, x1 - x0, h1 - h0);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath(); ctx.moveTo(x0 + 40, 290 - h1); ctx.lineTo(x0 + 90, 290 - h1); ctx.lineTo(x0 + 10, 290 - h0); ctx.lineTo(x0 - 40 + 10, 290 - h0); ctx.fill();
  const COLS = ['#6a3a1a', '#3a6a2a', '#a8842a', '#7a1a2a', '#2a4a7a', '#c8c0a8', '#5a2a5a'];
  BAR_SHELVES.forEach((h, row) => {
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(x0, 290 - h, x1 - x0, 5);                              // shelf
    for (let x = x0 + 12, i = row * 3; x < x1 - 14; x += 19, i++) {                                // bottles
      const tall = 22 + (i * 7) % 12, c = COLS[i % COLS.length];
      if (i % 9 === 4) { ctx.fillStyle = '#c8c0b0'; ctx.fillRect(x - 5, 290 - h - 13, 10, 13); continue; }   // a stack of glasses
      glow(() => { ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.fillRect(x - 5, 290 - h - tall, 10, tall); ctx.fillRect(x - 2, 290 - h - tall - 8, 4, 8); ctx.globalAlpha = 1; });
      ctx.fillStyle = '#e8e0c8'; ctx.fillRect(x - 4, 290 - h - tall * 0.55, 8, 6);                   // label
    }
  });
}
function drawBarWindow() {
  const { x0, x1, h0, h1 } = BAR_WINDOW, y0 = 290 - h1, y1 = 290 - h0;
  ctx.fillStyle = '#1a0e0a'; ctx.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
  glow(() => {                                                       // the city at night
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#0e1430'); g.addColorStop(1, '#2a2a58');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    circle(x0 + 230, y0 + 26, 11, '#f0ecd0');                        // the moon
    for (let i = 0; i < 14; i++) {                                   // buildings, with lit windows
      const bx = x0 + i * 22, bh = 26 + (i * 37) % 60;
      ctx.fillStyle = '#121428'; ctx.fillRect(bx, y1 - bh, 20, bh);
      ctx.fillStyle = '#f0c868';
      for (let wy = y1 - bh + 6; wy < y1 - 4; wy += 9) for (const wx of [4, 12]) if ((i * 13 + wy + wx) % 5 === 0) ctx.fillRect(bx + wx, wy, 3, 4);
    }
  });
  ctx.fillStyle = '#1a0e0a';
  ctx.fillRect((x0 + x1) / 2 - 3, y0, 6, y1 - y0);                    // the mullions
  ctx.fillRect(x0, (y0 + y1) / 2 - 3, x1 - x0, 6);
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x0 - 14, y1 + 8, x1 - x0 + 28, 6);   // sill
}
function drawNeon() {
  const x = (BAR_BACK.x0 + BAR_BACK.x1) / 2, y = 290 - 256;
  glow(() => {
    ctx.font = 'italic bold 26px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(255,90,180,0.45)'; ctx.lineWidth = 7; ctx.strokeText('The Top Shelf', x, y);
    ctx.fillStyle = '#ffc8ec'; ctx.fillText('The Top Shelf', x, y);
  });
  glow(() => {                                                       // over the machines
    ctx.font = 'bold 16px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fx = (ARCADES[0].x0 + ARCADES[2].x1) / 2, fy = 290 - 220;
    ctx.strokeStyle = 'rgba(90,220,255,0.45)'; ctx.lineWidth = 6; ctx.strokeText('25\u00a2 A PLAY', fx, fy);
    ctx.fillStyle = '#c8f4ff'; ctx.fillText('25\u00a2 A PLAY', fx, fy);
  });
}
function drawCounter() {
  const { x0, x1, d0, d1, h } = BAR_COUNTER;
  mrBox(x0, x1, d0, d1, h, '#7a4a2a', '#4a2616', '#3a1e10');
  mrBox(x0 - 6, x1 + 6, d0 - 4, d1 + 6, h + 5, '#8a5634', '#5a3220', '#4a2818', h);   // the bar top, overhanging
  ctx.strokeStyle = '#3a1c0e'; ctx.lineWidth = 2;                   // panels along the front
  for (let x = x0 + 40; x < x1 - 20; x += 78) { const [a, b, c, dd] = mrRect(x, x + 58, 10, h - 10, d1); ctx.strokeRect(a, b, c, dd); }
  ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 3;                   // the brass foot rail
  { const [a, b] = hallPt(x0, 12, d1 + 10), [c, dd] = hallPt(x1, 12, d1 + 10); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, dd); ctx.stroke(); }
  const top = h + 5, k = 1 / hallZ(70);
  { const [tx, ty] = hallPt(560, top, 66);                           // the beer taps
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#c8c8d0'; ctx.fillRect(tx + i * 14 * k, ty - 26 * k, 4 * k, 26 * k); ctx.fillStyle = ['#c83a2a', '#2a8a3a', '#e8c040'][i]; ctx.fillRect(tx + i * 14 * k - 2 * k, ty - 38 * k, 8 * k, 13 * k); } }
  { const [gx, gy] = hallPt(300, top, 74);                           // a bowl of pretzels
    ctx.fillStyle = '#3a5a8a'; ctx.beginPath(); ctx.ellipse(gx, gy - 4 * k, 16 * k, 7 * k, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#b8743a'; ctx.beginPath(); ctx.ellipse(gx, gy - 5 * k, 14 * k, 5 * k, 0, Math.PI, 0); ctx.fill(); }
  { const [jx, jy] = hallPt(660, top, 76);                           // the tip jar
    ctx.fillStyle = 'rgba(200,220,230,0.5)'; ctx.fillRect(jx - 8 * k, jy - 22 * k, 16 * k, 22 * k);
    ctx.fillStyle = '#4a8a4a'; ctx.fillRect(jx - 6 * k, jy - 8 * k, 12 * k, 7 * k);
    ctx.fillStyle = '#f0e8d0'; ctx.fillRect(jx - 8 * k, jy - 16 * k, 16 * k, 6 * k);
    ctx.fillStyle = '#2a1a10'; ctx.font = 'bold ' + Math.round(5 * k) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TIPS', jx, jy - 13 * k); }
  { const [cx, cy] = hallPt(410, top, 70);                           // the cherry jar
    ctx.fillStyle = 'rgba(220,60,80,0.55)'; ctx.fillRect(cx - 7 * k, cy - 18 * k, 14 * k, 18 * k);
    ctx.fillStyle = '#5a5a62'; ctx.fillRect(cx - 8 * k, cy - 21 * k, 16 * k, 4 * k); }
}
function drawStool(x) {
  const d = 114, [px, py] = hallPt(x, 0, d), [sx, sy] = hallPt(x, 44, d), k = 1 / hallZ(d);
  ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 4 * k;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke();
  ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.ellipse(px, py, 14 * k, 4 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a1a2a'; ctx.beginPath(); ctx.ellipse(sx, sy, 17 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a1220'; ctx.fillRect(sx - 17 * k, sy, 34 * k, 5 * k);
}
function drawPendant(x, d) {
  const [lx, ly] = hallPt(x, 214, d), k = 1 / hallZ(d);
  ctx.strokeStyle = '#141010'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 10 * k); ctx.stroke();
  ctx.fillStyle = '#2a4a3a';
  ctx.beginPath(); ctx.moveTo(lx - 5 * k, ly - 10 * k); ctx.lineTo(lx + 5 * k, ly - 10 * k); ctx.lineTo(lx + 15 * k, ly); ctx.lineTo(lx - 15 * k, ly); ctx.closePath(); ctx.fill();
  glow(() => { ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.ellipse(lx, ly + 1, 9 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill(); });
}
// an arcade machine: a tall cabinet with side art, a lit marquee, the screen (playing its
// attract mode: arcade.js draws it, live) and the control panel sticking out
function drawCabinet(a) {
  const { d1, h, panelD, panelH } = CAB, game = ARCADE_GAMES[a.id];
  mrBox(a.x0, a.x1, 0, d1, h, '#1a1420', '#201a28', a.side);
  mrQuad([[a.x0, 0, d1], [a.x0, h, d1], [a.x0, h, d1 - 3], [a.x0, 0, d1 - 3]], a.trim);              // trim up the front edges
  mrQuad([[a.x1, 0, d1], [a.x1, h, d1], [a.x1, h, d1 - 3], [a.x1, 0, d1 - 3]], a.trim);
  mrBox(a.x0 + 2, a.x1 - 2, d1, panelD, panelH, '#2a2232', '#1c1624', a.side, panelH - 12);          // control panel
  { const [jx, jy] = hallPt(a.x0 + 30, panelH, (d1 + panelD) / 2), k = 1 / hallZ(panelD);             // joystick and buttons
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(jx, jy - 12 * k); ctx.stroke();
    circle(jx, jy - 13 * k, 4 * k, '#e83a3a');
    for (const [o, c] of [[44, '#3ac83a'], [62, '#3a8ae8'], [80, '#f2c62a']]) { const [bx, by] = hallPt(a.x0 + o, panelH, (d1 + panelD) / 2); circle(bx, by, 4 * k, c); } }
  const [sx, sy, sw, sh] = mrRect(a.x0 + 12, a.x1 - 12, 84, 132, d1);                                   // the screen
  ctx.fillStyle = '#0a0a0e'; ctx.fillRect(sx - 4, sy - 4, sw + 8, sh + 8);
  const screen = () => { ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip(); ctx.translate(sx, sy); ctx.scale(sw / ARC_W, sh / ARC_H); game.attract(tNow); ctx.restore(); };
  live(() => { screen(); glow(() => { if (ctx === glowCtx) { ctx.globalAlpha = 0.4; screen(); ctx.globalAlpha = 1; } }); });   // lit from inside, but not blown out
  const [mx, my, mw, mh] = mrRect(a.x0 + 4, a.x1 - 4, 136, h - 2, d1);                                 // the marquee
  glow(() => {
    ctx.fillStyle = game.marquee; ctx.fillRect(mx, my, mw, mh);
    ctx.font = 'bold ' + Math.round(mh * 0.62) + 'px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff8e0'; ctx.fillText(game.title, mx + mw / 2, my + mh / 2 + 1);
  });
  { const [cx, cy, cw, ch] = mrRect(a.x0 + 40, a.x1 - 40, 18, 48, d1);                                // coin door, its slot lit up
    ctx.fillStyle = '#3a3240'; ctx.fillRect(cx, cy, cw, ch);
    glow(() => { ctx.fillStyle = '#ff5a3a'; ctx.fillRect(cx + cw * 0.3, cy + ch * 0.22, cw * 0.4, ch * 0.3);
                 ctx.fillStyle = '#1a0a08'; ctx.fillRect(cx + cw / 2 - 1, cy + ch * 0.26, 2, ch * 0.22); }); }
}

function drawBar() {
  ctx.fillStyle = '#2e1a26'; ctx.fillRect(0, 0, BAR_W, FOYER_FLOOR_BACK);                            // back wall
  ctx.fillStyle = 'rgba(255,255,255,0.03)'; for (let x = 0; x < BAR_W; x += 40) ctx.fillRect(x, 0, 18, FOYER_FLOOR_BACK);   // stripes
  ctx.fillStyle = '#341e12'; ctx.fillRect(0, 290 - 80, BAR_W, 80);                                    // wainscot
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 290 - 86, BAR_W, 6);
  ctx.fillStyle = '#1a1016'; ctx.fillRect(0, 0, BAR_W, 12);                                           // ceiling
  // the floor: dark boards, running back
  poly([[0, FOYER_FLOOR_BACK], [BAR_W, FOYER_FLOOR_BACK], [BAR_W + 2000, SCENE_H], [-2000, SCENE_H]], '#3a2418');
  ctx.strokeStyle = '#2a1810'; ctx.lineWidth = 1.5;
  for (let x = -600; x < BAR_W + 600; x += 48) { const [ax, ay] = hallPt(x, 0, 0), [bx, by] = hallPt(x, 0, 200); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
  drawBarSideWall(-1);
  drawBarSideWall(1);
  drawBarBack();
  drawBarWindow();
  drawNeon();
  drawElevator(ELEV.x, ELEV.y, ELEV.w, ELEV.h, 'floor3');
  for (const a of ARCADES) drawCabinet(a);
  if (LOU.room === 'floor3') drawNPC(LOU);
  drawCounter();
  for (const x of BAR_STOOLS) drawStool(x);
  for (const x of BAR_PENDANTS) drawPendant(x, 70);
  drawStage();                                                        // (gig.js: the stage, the band, and the fans in front of it)
}
function barLights(t) {
  const L = BAR_PENDANTS.map(x => { const [lx, ly] = hallPt(x, 214, 70); return { x: lx, y: ly + 20, r: 260, i: 0.6, c: WARM }; });
  L.push(...stageLights(t));                                       // (gig.js)
  for (const a of ARCADES) { const [x, y] = hallPt((a.x0 + a.x1) / 2, 108, CAB.d1); L.push({ x, y, r: 200, i: 0.6, c: ARCADE_GAMES[a.id].light }); }
  { const x = (BAR_BACK.x0 + BAR_BACK.x1) / 2; L.push({ x, y: 290 - 256, r: 260, i: 0.5, c: [1.0, 0.45, 0.75] }); }
  L.push({ x: (BAR_WINDOW.x0 + BAR_WINDOW.x1) / 2, y: 290 - 184, r: 220, i: 0.3, c: MOON });
  L.push(...elevatorLight('floor3', ELEV.x + ELEV.w / 2, ELEV.y + ELEV.h / 2));
  return L;
}

// ---- the room ----
rooms.floor3 = {
  label: 'Top Shelf lounge', width: BAR_W, draw: drawBar, lights: barLights,
  ambient: [0.3, 0.25, 0.32], fog: 0,
  drawFront: () => drawStageFront(),                                 // (gig.js: the keyboard, in front of Anthony)
  floor: { top: 298, bottom: 394, vpY: FOYER_VPY, minX: foyerMinX, maxX: hallMaxX(BAR_W), minY: barMinY },
  spots: [
    npcSpot(LOU, { walkX: LOU.at.x + 70, walkY: barFloorY(130),
      koDesc: "Lou's asleep on the bar, using a bar towel as a pillow.",
      desc: "The bartender, Lou. Polishing a glass that is already very clean.",
      verbs: { 'Talk to': me => converse(me, LOU, LOU_TALK),
               'Give': (me, item) => say(LOU, item === 'duck' ? "A rubber duck? I'll put him on the shelf. He can be the mascot." : "Keep it, kid. I'm good."),
               'Pick up': me => say(me, "He's behind the bar. That's his whole job, being back there."),
               'Push': me => say(LOU, "Easy. I'm holding glassware.") } }),
    ...ARCADES.map(a => barSpot({ get name() { return ARCADE_GAMES[a.id].title + ' machine'; }, walkX: (a.x0 + a.x1) / 2, walkY: barFloorY(CAB.panelD + 24),
      suggest: 'Use',
      get desc() { const g = ARCADE_GAMES[a.id], hi = state.arcadeHi[a.id]; return g.desc + " HIGH SCORE: " + hi.score + " (" + hi.who + ")."; },
      verbs: { 'Use': me => playArcade(me, a.id), 'Push': me => playArcade(me, a.id), 'Turn on': me => playArcade(me, a.id), 'Go': me => playArcade(me, a.id),
               'Read': me => { const hi = state.arcadeHi[a.id]; say(me, ARCADE_GAMES[a.id].title + ". 25 CENTS. High score: " + hi.score + ", by " + hi.who + "."); },
               'Turn off': me => say(me, "And ruin the vibe? No."),
               'Pick up': me => say(me, "It's an arcade machine. It weighs as much as a piano."),
               'Fix': me => say(me, "It works fine. It just wants a quarter.") } },
      a.x0, a.x1, 0, CAB.h, CAB.d1)),
    { name: 'Elevator', x: ELEV.x - 16, y: ELEV.y - 44, w: ELEV.w + 56, h: ELEV.h + 44, walkX: ELEV.x + ELEV.w / 2, walkY: 306,
      get desc() { return elevatorDesc('floor3'); }, suggest: () => state.elevatorOpen === 'floor3' ? 'Go' : 'Push',
      verbs: elevatorVerbs('floor3') },
    barSpot({ name: 'Bar', walkX: 420, walkY: barFloorY(130),
      desc: "A long wooden bar with a brass foot rail. There are beer taps, a bowl of pretzels, a jar of cherries, and a tip jar.",
      verbs: { 'Pick up': me => say(me, "I grabbed a pretzel. It's stale. I'm eating it anyway."),
               'Open': me => say(me, "The fridge behind the bar is locked. Lou has the key on a string round his neck."),
               'Use': me => say(me, "I'd need a grown-up drink. I'll have a lemonade. ...Lou says lemonade is 'three dollars'.") } },
      BAR_COUNTER.x0, BAR_COUNTER.x1, 0, BAR_COUNTER.h + 5, BAR_COUNTER.d1),
    { name: 'Bottles', x: BAR_BACK.x0, y: 290 - BAR_BACK.h1, w: BAR_BACK.x1 - BAR_BACK.x0, h: BAR_BACK.h1 - BAR_BACK.h0, walkX: 470, walkY: barFloorY(130),
      desc: "Rows of bottles in front of a big mirror. I can see myself back there. I look tired.",
      verbs: { 'Pick up': me => say(me, "They're behind the bar. And they're not for kids. Or for searching for dogs."),
               'Read': me => say(me, "Labels I can't pronounce. And one just says 'LOU'S HOT SAUCE: DO NOT'.") } },
    { name: 'Bar stools', get x() { return hallPt(BAR_STOOLS[0] - 20, 0, 114)[0]; }, get y() { return hallPt(0, 52, 114)[1]; },
      get w() { return hallPt(BAR_STOOLS[3] + 20, 0, 114)[0] - hallPt(BAR_STOOLS[0] - 20, 0, 114)[0]; }, h: 40, walkX: 440, walkY: barFloorY(130),
      desc: "Red bar stools. They spin. I already checked.",
      verbs: { 'Push': me => say(me, "Wheeee. They spin."), 'Use': me => say(me, "I spun around four times. Now the room's spinning too."), 'Pick up': me => say(me, "They're bolted down.") } },
    { name: 'Neon sign', x: (BAR_BACK.x0 + BAR_BACK.x1) / 2 - 100, y: 290 - 272, w: 200, h: 32, walkX: 470, walkY: barFloorY(130),
      desc: "A pink neon sign: The Top Shelf. Half the 'S' buzzes.",
      verbs: { 'Read': me => say(me, "'The Top Shelf'. Fancy."), 'Turn off': me => say(me, "I can't reach the switch."), 'Pick up': me => say(me, "I can't reach it.") } },
    { name: 'Window', x: BAR_WINDOW.x0, y: 290 - BAR_WINDOW.h1, w: BAR_WINDOW.x1 - BAR_WINDOW.x0, h: BAR_WINDOW.h1 - BAR_WINDOW.h0, walkX: 920, walkY: barFloorY(156),
      desc: "A big window over the city. Lights everywhere. Our dog is somewhere under one of those roofs. Probably this one.",
      verbs: { 'Open': me => say(me, "It doesn't open. We're three floors up anyway."), 'Go': me => say(me, "Three floors up? No thanks.") } },
  ],
};
