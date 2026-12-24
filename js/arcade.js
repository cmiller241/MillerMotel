// The three arcade machines in the Top Shelf lounge (bar.js), and the mini-games on them.
// Walk up to one and Use it: the game fills the screen, in the machine's own cabinet.
//   BRICK TOWER   (Anthony's: Lego, and a workout) a brick slides back and forth over the tower;
//                 click to drop it. Whatever hangs over the edge breaks off. How high can it go?
//   SPIKE!        (Ava's: volleyball) beach volleyball against the machine, first to 7. Move with
//                 the mouse (or the arrow keys), click to jump: jump into the ball to spike it.
//   RAINBOW DASH  (Adriana's: unicorns) a unicorn gallops along; click to jump (twice for a double
//                 jump) over rocks and fences, under rain clouds, through the stars.
// Click or Space is the button; Esc (or EXIT) leaves. High scores are kept in state.arcadeHi.
//
// Each game is an object: title, marquee/light colours, desc and help text; start(g) sets up a
// game in g; update(g, dt, input); press(g); draw(g); score(g); attract(t) draws the machine's
// screen when nobody's playing. Games draw in their own 640x360 screen.

const ARC_W = 640, ARC_H = 360;
const ARC_SCREEN = { x: (W - ARC_W) / 2, y: 6 };                     // where the screen is, on the real screen
const ARC_EXIT = { x: ARC_SCREEN.x + ARC_W - 110, y: ARC_SCREEN.y + ARC_H + 7, w: 110, h: 22 };
let arcade = null;                                                 // the game being played: { id, me, phase, g, t, mx, keys, rnd }
let arcadeSeed = 0;
function arcRand(seed) {                                           // a little seeded random generator (so the tests are repeatable)
  let a = seed * 2654435761 >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function arcText(text, x, y, size, color, align) {
  ctx.font = 'bold ' + size + 'px "Courier New", monospace'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function arcBlip(freq, len) {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.005, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + (len || 0.08));
  g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (len || 0.08));
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + (len || 0.08) + 0.02);
}

// =====================================================================
// BRICK TOWER
// =====================================================================
const BRICK_H = 24, BRICK_FLOOR = 330;
const BRICK_COLS = ['#d83a2a', '#f2c62a', '#2a6ad8', '#3aa83a', '#f4f4f0', '#ff8a2a'];
function drawBrick(x, y, w, c) {
  ctx.fillStyle = c; ctx.fillRect(x, y, w, BRICK_H);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + BRICK_H - 5, w, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, w, 3);
  for (let sx = x + 10; sx < x + w - 6; sx += 22) {                  // the studs on top
    ctx.fillStyle = c; ctx.fillRect(sx - 1, y - 6, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(sx - 1, y - 6, 14, 2);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, BRICK_H);
}
function brickBack(cam) {
  const g = ctx.createLinearGradient(0, 0, 0, ARC_H);
  g.addColorStop(0, '#120c30'); g.addColorStop(1, '#3a2a6a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARC_W, ARC_H);
  ctx.fillStyle = '#f0e8ff';
  for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % ARC_W, ((i * 53) % 300 + cam * 0.3) % ARC_H, 2, 2);   // stars, drifting past as the tower grows
  ctx.fillStyle = '#2a8a3a'; ctx.fillRect(0, BRICK_FLOOR + cam, ARC_W, ARC_H);                              // the baseplate
  ctx.fillStyle = '#3aa84a'; for (let x = 6; x < ARC_W; x += 22) ctx.fillRect(x, BRICK_FLOOR + cam - 4, 12, 5);
}
const BRICK = {
  title: 'BRICK TOWER', marquee: '#c8302a', light: [1.0, 0.7, 0.4],
  desc: "An arcade machine: BRICK TOWER. Stack the bricks as high as you can.",
  help: 'CLICK / SPACE: drop the brick',
  start(g) {
    Object.assign(g, { stack: [{ x: 220, w: 200 }], cur: { x: 0, w: 200, dir: 1 }, speed: 190, n: 0, debris: [], cam: 0, flash: null, flashT: 0, over: false });
  },
  update(g, dt) {
    g.cam += (Math.max(0, (g.stack.length - 8) * BRICK_H) - g.cam) * Math.min(1, dt * 4);
    for (const d of g.debris) { d.vy += 1100 * dt; d.y += d.vy * dt; d.x += d.vx * dt; }
    g.debris = g.debris.filter(d => d.y < ARC_H + 400);
    g.flashT -= dt;
    if (g.over) return;
    const c = g.cur;
    c.x += c.dir * g.speed * dt;
    if (c.x < 0) { c.x = 0; c.dir = 1; }
    if (c.x + c.w > ARC_W) { c.x = ARC_W - c.w; c.dir = -1; }
  },
  press(g) {
    if (g.over) return;
    const top = g.stack[g.stack.length - 1], c = g.cur, y = BRICK_FLOOR - (g.stack.length + 1) * BRICK_H;
    const a = Math.max(c.x, top.x), b = Math.min(c.x + c.w, top.x + top.w);
    if (b - a <= 0) {                                                // missed it completely: down it goes
      g.debris.push({ x: c.x, y, w: c.w, vx: c.dir * 60, vy: 0, c: BRICK_COLS[g.stack.length % BRICK_COLS.length] });
      g.over = true; arcBlip(120, 0.4);
      return;
    }
    let nx = a, nw = b - a;
    if (Math.abs(c.x - top.x) < 6) { nx = top.x; nw = top.w; g.flash = 'PERFECT!'; g.flashT = 0.9; arcBlip(880, 0.15); }   // right on top: no trimming
    else {
      const col = BRICK_COLS[g.stack.length % BRICK_COLS.length];
      if (c.x < top.x) g.debris.push({ x: c.x, y, w: top.x - c.x, vx: -40, vy: 0, c: col });
      else g.debris.push({ x: top.x + top.w, y, w: c.x + c.w - top.x - top.w, vx: 40, vy: 0, c: col });
      arcBlip(440);
    }
    g.stack.push({ x: nx, w: nw });
    g.n++;
    if (g.n % 5 === 0) { g.flash = '+5 REPS!'; g.flashT = 1.1; }
    g.speed = Math.min(520, g.speed + 11);
    const fromLeft = g.n % 2 === 0;
    g.cur = { x: fromLeft ? 0 : ARC_W - nw, w: nw, dir: fromLeft ? 1 : -1 };
  },
  draw(g) {
    brickBack(g.cam);
    g.stack.forEach((s, i) => drawBrick(s.x, BRICK_FLOOR - (i + 1) * BRICK_H + g.cam, s.w, BRICK_COLS[i % BRICK_COLS.length]));
    if (!g.over) drawBrick(g.cur.x, BRICK_FLOOR - (g.stack.length + 1) * BRICK_H + g.cam, g.cur.w, BRICK_COLS[g.stack.length % BRICK_COLS.length]);
    for (const d of g.debris) drawBrick(d.x, d.y + g.cam, d.w, d.c);
    arcText('BRICKS ' + g.n, 14, 22, 20, '#fff8d0', 'left');
    if (g.flashT > 0) arcText(g.flash, ARC_W / 2, 90, 34, g.flash === 'PERFECT!' ? '#ffe04a' : '#7affa0');
  },
  score: g => g.n,
  attract(t) {
    brickBack(0);
    for (let i = 0; i < 6; i++) drawBrick(220 - i * 6, BRICK_FLOOR - (i + 1) * BRICK_H, 200 - i * 4, BRICK_COLS[i]);
    drawBrick(200 + Math.sin(t * 2) * 200, BRICK_FLOOR - 7 * BRICK_H, 170, BRICK_COLS[0]);
    arcText('BRICK TOWER', ARC_W / 2, 60, 52, '#ffe04a');
  },
};

// =====================================================================
// SPIKE!
// =====================================================================
const SP_FLOOR = 316, SP_NET = 320, SP_NET_TOP = 206, SP_R = 12, SP_WIN = 7;
function spikeBack() {
  const g = ctx.createLinearGradient(0, 0, 0, SP_FLOOR);
  g.addColorStop(0, '#5a2a7a'); g.addColorStop(0.6, '#ff7a5a'); g.addColorStop(1, '#ffc87a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARC_W, SP_FLOOR);
  circle(470, 210, 46, '#ffe08a');                                   // the sun going down
  ctx.fillStyle = '#3a6ab8'; ctx.fillRect(0, 238, ARC_W, 40);        // the sea
  ctx.fillStyle = 'rgba(255,230,160,0.5)'; for (let x = 380; x < 560; x += 26) ctx.fillRect(x, 246 + (x % 3) * 8, 16, 2);
  ctx.fillStyle = '#e8c890'; ctx.fillRect(0, 278, ARC_W, ARC_H - 278);   // sand
  ctx.fillStyle = '#d8b478'; for (let i = 0; i < 30; i++) ctx.fillRect((i * 83) % ARC_W, 290 + (i * 37) % 60, 4, 2);
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(SP_NET - 3, SP_NET_TOP - 4, 6, SP_FLOOR - SP_NET_TOP + 4);   // the net
  ctx.strokeStyle = 'rgba(240,240,240,0.7)'; ctx.lineWidth = 1;
  for (let y = SP_NET_TOP; y < SP_NET_TOP + 56; y += 8) { ctx.beginPath(); ctx.moveTo(SP_NET - 2, y); ctx.lineTo(SP_NET + 2, y); ctx.stroke(); }
  ctx.fillStyle = '#f4f4f0'; ctx.fillRect(SP_NET - 6, SP_NET_TOP - 4, 12, 5);
}
function spikePlayer(s, shirt, skin, reach) {
  const x = s.x, y = s.y;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(x, SP_FLOOR + 2, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = skin; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 7, y - 30); ctx.lineTo(x - 9, y - 2); ctx.moveTo(x + 7, y - 30); ctx.lineTo(x + 9, y - 2); ctx.stroke();   // legs
  ctx.fillStyle = shirt; ctx.beginPath(); ctx.roundRect(x - 14, y - 66, 28, 38, 8); ctx.fill();                                   // jersey
  ctx.beginPath();                                                                                                                 // arms: up when the ball's close
  if (reach) { ctx.moveTo(x - 10, y - 60); ctx.lineTo(x - 8, y - 92); ctx.moveTo(x + 10, y - 60); ctx.lineTo(x + 8, y - 92); }
  else { ctx.moveTo(x - 12, y - 60); ctx.lineTo(x - 18, y - 34); ctx.moveTo(x + 12, y - 60); ctx.lineTo(x + 18, y - 34); }
  ctx.stroke(); ctx.lineCap = 'butt';
  circle(x, y - 78, 11, skin);
}
function spikeServe(g, who) {
  g.serve = who;
  const s = who === 'p' ? g.p : g.c;
  g.ball = { x: s.x + (who === 'p' ? 10 : -10), y: 110, vx: 0, vy: 0, spin: 0 };
  g.pause = 1.0; g.last = null; g.err = 0;
}
function spikeHit(g, who) {
  const s = who === 'p' ? g.p : g.c, b = g.ball, dir = who === 'p' ? 1 : -1, air = s.y < SP_FLOOR - 6;
  if (air && b.y < s.y - 70) {                                       // jumped into it: SPIKE. Hard and flat, but just over the net
    b.vx = dir * (420 + g.rnd() * 60);
    const t = Math.max(0.05, Math.abs(SP_NET - b.x) / Math.abs(b.vx));  // (from the back of the court it has to go up a bit more)
    b.vy = Math.min(-40, (SP_NET_TOP - 26 - b.y - 450 * t * t) / t);
    g.msg = who === 'p' ? 'SPIKE!' : ''; g.msgT = 0.6; arcBlip(700, 0.12);
  }
  else {
    const toward = who === 'p' ? SP_NET - s.x : s.x - SP_NET;
    b.vx = dir * clamp(150 + toward * 0.45 + (b.x - s.x) * dir * 3 + (who === 'c' ? g.rnd() * 90 : 0), 80, 380);
    b.vy = -600 - (who === 'c' ? g.rnd() * 60 : 0);
    arcBlip(520);
  }
  g.last = who; g.lastT = g.t;
  if (who === 'p') { g.touches++; g.err = (g.rnd() - 0.5) * (Math.abs(b.vx) > 400 ? 140 : 76); }
}
const SPIKE = {
  title: 'SPIKE!', marquee: '#2a5ac8', light: [0.5, 0.7, 1.0],
  desc: "An arcade machine: SPIKE! Beach volleyball, you against the machine.",
  help: 'MOUSE or ARROWS: move   CLICK / SPACE: jump (into the ball to spike!)',
  start(g) {
    Object.assign(g, { p: { x: 150, y: SP_FLOOR, vy: 0 }, c: { x: 490, y: SP_FLOOR, vy: 0 }, ps: 0, cs: 0, t: 0, msg: 'SERVE!', msgT: 1, touches: 0, over: false });
    spikeServe(g, 'p');
  },
  update(g, dt, input) {
    g.t += dt; g.msgT -= dt;
    const p = g.p, c = g.c, b = g.ball;
    // you: follow the mouse (or the arrow keys)
    let want = p.x;
    if (input.keys.left) want = p.x - 400; else if (input.keys.right) want = p.x + 400; else if (input.mx != null) want = input.mx;
    want = clamp(want, 20, SP_NET - 20);
    p.x += clamp(want - p.x, -400 * dt, 400 * dt);
    for (const s of [p, c]) { s.vy += 1700 * dt; s.y = Math.min(SP_FLOOR, s.y + s.vy * dt); if (s.y >= SP_FLOOR) s.vy = 0; }
    // the machine: run to where the ball's coming down on its side, and jump at it near the net
    let land = b.x, sy = b.y, svx = b.vx, svy = b.vy;
    for (let i = 0; i < 90 && sy < SP_FLOOR - 70; i++) { svy += 900 / 30; land += svx / 30; sy += svy / 30; if (land < SP_R || land > ARC_W - SP_R) svx = -svx; }
    // (it only reacts once the ball's nearly over, and it misjudges: a little, or a lot when it's spiked)
    const ct = land > SP_NET && b.vx >= -40 && b.x > SP_NET - 80 ? land + 8 + g.err : 470;
    c.x += clamp(clamp(ct, SP_NET + 20, ARC_W - 20) - c.x, -215 * dt, 215 * dt);
    if (c.y >= SP_FLOOR && b.x > SP_NET && Math.abs(b.x - c.x) < 34 && b.y > SP_FLOOR - 210 && b.y < SP_FLOOR - 150 && b.vy > 0 && c.x < SP_NET + 140) c.vy = -560;
    if (g.pause > 0) { g.pause -= dt; return; }
    if (g.over) return;
    // the ball
    b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vx * dt * 0.05;
    if (b.x < SP_R) { b.x = SP_R; b.vx = Math.abs(b.vx) * 0.8; }
    if (b.x > ARC_W - SP_R) { b.x = ARC_W - SP_R; b.vx = -Math.abs(b.vx) * 0.8; }
    if (b.y + SP_R > SP_NET_TOP && Math.abs(b.x - SP_NET) < SP_R + 3) {      // into the net
      if (b.y < SP_NET_TOP + 4 && b.vy > 0) { b.vy = -Math.abs(b.vy) * 0.5; b.y = SP_NET_TOP - SP_R; }
      else { const side = b.x - b.vx * dt < SP_NET ? -1 : 1; b.x = SP_NET + side * (SP_R + 3); b.vx = side * Math.abs(b.vx) * 0.4; }
    }
    for (const [who, s] of [['p', p], ['c', c]]) {
      const hx = s.x, hy = s.y - 80;
      if (Math.hypot(b.x - hx, b.y - hy) < 26 + SP_R && !(g.last === who && g.t - g.lastT < 0.35)) spikeHit(g, who);
    }
    if (b.y + SP_R >= SP_FLOOR) {                                     // it's down: a point
      const mine = b.x > SP_NET;
      if (mine) g.ps++; else g.cs++;
      g.msg = mine ? 'POINT!' : 'CPU POINT'; g.msgT = 1.2;
      arcBlip(mine ? 990 : 160, 0.25);
      if (g.ps >= SP_WIN || g.cs >= SP_WIN) { g.over = true; g.won = g.ps > g.cs; g.msg = ''; return; }
      spikeServe(g, mine ? 'p' : 'c');
    }
  },
  press(g) { if (!g.over && g.p.y >= SP_FLOOR) g.p.vy = -620; },
  draw(g) {
    spikeBack();
    const near = s => Math.hypot(g.ball.x - s.x, g.ball.y - (s.y - 80)) < 90;
    spikePlayer(g.p, g.shirt || '#4a8ae8', g.skin || '#e8b088', near(g.p));
    spikePlayer(g.c, '#d83a3a', '#8a5a3a', near(g.c));
    drawVolleyball(g.ball.x, g.ball.y, SP_R, g.ball.spin);
    arcText((g.name || 'YOU') + ' ' + g.ps, SP_NET - 30, 24, 22, '#fff8e0', 'right');
    arcText('-', SP_NET, 24, 22, '#fff8e0');
    arcText(g.cs + ' CPU', SP_NET + 30, 24, 22, '#fff8e0', 'left');
    if (g.msgT > 0 && g.msg) arcText(g.msg, ARC_W / 2, 80, 34, '#ffe04a');
  },
  score: g => Math.max(0, g.ps * 100 - g.cs * 50 + (g.won ? 500 : 0)),
  attract(t) {
    spikeBack();
    const u = (t * 0.7) % 2, x = u < 1 ? 150 + u * 340 : 490 - (u - 1) * 340, k = u % 1;
    spikePlayer({ x: 150, y: SP_FLOOR }, '#4a8ae8', '#e8b088', k < 0.15 && u < 1 || k > 0.85 && u >= 1);
    spikePlayer({ x: 490, y: SP_FLOOR }, '#d83a3a', '#8a5a3a', k > 0.85 && u < 1 || k < 0.15 && u >= 1);
    drawVolleyball(x, 230 - Math.sin(k * Math.PI) * 170, SP_R, t * 6);
    arcText('SPIKE!', ARC_W / 2, 56, 56, '#ffe04a');
  },
};

// =====================================================================
// RAINBOW DASH
// =====================================================================
const UN_GROUND = 296, UN_X = 120;
const RAINBOW = ['#ff4a4a', '#ff9a2a', '#ffe04a', '#4ad85a', '#4a9aff', '#a85aff'];
function unicornBack(scroll) {
  const g = ctx.createLinearGradient(0, 0, 0, UN_GROUND);
  g.addColorStop(0, '#8ab8ff'); g.addColorStop(1, '#ffc8e8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARC_W, UN_GROUND);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';                          // fluffy clouds, slow
  for (let i = 0; i < 4; i++) {
    const x = ((i * 220 - scroll * 0.15) % 880 + 880) % 880 - 120, y = 50 + (i * 37) % 70;
    for (const [ox, r] of [[0, 20], [22, 26], [48, 18]]) { ctx.beginPath(); ctx.arc(x + ox, y, r, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = '#b8e0a0';                                         // hills
  for (let i = 0; i < 5; i++) { const x = ((i * 200 - scroll * 0.35) % 1000 + 1000) % 1000 - 160; ctx.beginPath(); ctx.ellipse(x, UN_GROUND, 140, 60, 0, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = '#7ad06a'; ctx.fillRect(0, UN_GROUND, ARC_W, ARC_H - UN_GROUND);
  for (let i = 0; i < 16; i++) {                                     // flowers in the grass
    const x = ((i * 61 - scroll) % 980 + 980) % 980 - 20;
    circle(x, UN_GROUND + 14 + (i * 13) % 40, 3.5, ['#ff7ac8', '#ffe04a', '#ffffff', '#a87aff'][i % 4]);
  }
}
function drawUnicorn(x, y, ph, alpha) {                              // x, y: under her front hooves
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
  for (let i = 0; i < 6; i++) {                                      // the rainbow streaming out behind
    ctx.fillStyle = RAINBOW[i];
    ctx.beginPath();
    for (let sx = 0; sx <= x - 30; sx += 10) { const yy = y - 52 + i * 4 + Math.sin(sx * 0.04 + ph * 1.5) * 4; sx ? ctx.lineTo(sx, yy) : ctx.moveTo(sx, yy); }
    for (let sx = x - 30; sx >= 0; sx -= 10) ctx.lineTo(sx, y - 48 + i * 4 + Math.sin(sx * 0.04 + ph * 1.5) * 4);
    ctx.fill();
  }
  const leg = (lx, a) => { ctx.strokeStyle = '#f4eef8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + lx, y - 26); ctx.lineTo(x + lx + Math.sin(a) * 9, y - 4); ctx.stroke(); circle(x + lx + Math.sin(a) * 9, y - 3, 3.5, '#e8b84a'); };
  leg(-30, ph + 1.6); leg(10, ph + 3.2);                             // far legs
  ctx.fillStyle = '#ff7ac8';                                         // tail
  ctx.beginPath(); ctx.moveTo(x - 40, y - 40); ctx.quadraticCurveTo(x - 62, y - 44 + Math.sin(ph) * 6, x - 60, y - 18); ctx.quadraticCurveTo(x - 50, y - 30, x - 38, y - 32); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b8a8d0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x - 12, y - 36, 32, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // body
  ctx.beginPath(); ctx.moveTo(x + 8, y - 44); ctx.lineTo(x + 22, y - 70); ctx.lineTo(x + 34, y - 64); ctx.lineTo(x + 18, y - 32); ctx.closePath(); ctx.fill();   // neck
  ctx.beginPath(); ctx.ellipse(x + 32, y - 68, 15, 9, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();                         // head
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(x + 28, y - 76); ctx.lineTo(x + 40, y - 102); ctx.lineTo(x + 36, y - 74); ctx.closePath(); ctx.fill();   // the horn
  ctx.strokeStyle = '#d8a82a'; ctx.lineWidth = 1; for (const k of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.moveTo(x + 28 + 6 * k, y - 76 - 22 * k); ctx.lineTo(x + 34 + 4 * k, y - 75 - 22 * k); ctx.stroke(); }
  for (let i = 0; i < 4; i++) {                                      // her mane: pink and purple
    ctx.fillStyle = i % 2 ? '#a85aff' : '#ff7ac8';
    ctx.beginPath(); ctx.ellipse(x + 18 - i * 6, y - 66 + i * 8, 7, 5, 0.8, 0, Math.PI * 2); ctx.fill();
  }
  circle(x + 36, y - 70, 2.4, '#2a1a3a');                            // eye
  ctx.fillStyle = '#ff9ac8'; ctx.beginPath(); ctx.ellipse(x + 42, y - 63, 3, 2, 0, 0, Math.PI * 2); ctx.fill();   // a rosy cheek
  leg(-22, ph); leg(18, ph + 4.7);                                   // near legs
  ctx.restore();
}
function drawStar(x, y, r, c) {
  ctx.fillStyle = c || '#ffe04a'; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c89a1a'; ctx.lineWidth = 1.5; ctx.stroke();
}
function drawHeart(x, y, r, c) {
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r); ctx.fill();
}
const UNICORN = {
  title: 'RAINBOW DASH', marquee: '#b048c8', light: [1.0, 0.55, 0.95],
  desc: "An arcade machine: RAINBOW DASH. A unicorn, running and jumping. It's covered in glitter stickers.",
  help: 'CLICK / SPACE: jump (again in the air: double jump!)',
  start(g) {
    Object.assign(g, { y: UN_GROUND, vy: 0, jumps: 0, speed: 250, dist: 0, stars: 0, hearts: 3, inv: 0, things: [], spawn: 1.2, t: 0, ph: 0, over: false, flash: null, flashT: 0 });
  },
  update(g, dt) {
    g.flashT -= dt;
    if (g.over) return;
    g.t += dt; g.inv -= dt;
    g.speed = Math.min(540, 250 + g.t * 7);
    g.dist += g.speed * dt;
    g.ph += dt * (g.y >= UN_GROUND ? g.speed / 22 : 2);
    g.vy += 1700 * dt; g.y += g.vy * dt;
    if (g.y >= UN_GROUND) { g.y = UN_GROUND; g.vy = 0; g.jumps = 0; }
    g.spawn -= dt;
    if (g.spawn <= 0) {
      const r = g.rnd();
      if (r < 0.32) g.things.push({ kind: 'rock', x: ARC_W + 30, y: UN_GROUND, w: 36, h: 24 });
      else if (r < 0.52) g.things.push({ kind: 'fence', x: ARC_W + 30, y: UN_GROUND, w: 24, h: 44 });
      else if (r < 0.68) g.things.push({ kind: 'cloud', x: ARC_W + 40, y: UN_GROUND - 130 - g.rnd() * 40, w: 76, h: 30 });
      if (r > 0.25) for (let i = 0; i < 1 + Math.floor(g.rnd() * 3); i++) g.things.push({ kind: 'star', x: ARC_W + 90 + i * 40, y: UN_GROUND - 40 - g.rnd() * 140, w: 24, h: 24 });
      g.spawn = 0.8 + g.rnd() * 0.9 - Math.min(0.35, g.t * 0.006);
    }
    for (const o of g.things) o.x -= g.speed * dt;
    g.things = g.things.filter(o => o.x > -100 && !o.gone);
    const box = { x0: UN_X - 40, x1: UN_X + 40, y0: g.y - 92, y1: g.y - 6 };   // her, roughly
    for (const o of g.things) {
      const ox0 = o.x - o.w / 2, ox1 = o.x + o.w / 2, oy0 = o.kind === 'star' ? o.y - o.h / 2 : o.kind === 'cloud' ? o.y - o.h / 2 : o.y - o.h, oy1 = o.kind === 'star' || o.kind === 'cloud' ? o.y + o.h / 2 : o.y;
      if (ox1 < box.x0 || ox0 > box.x1 || oy1 < box.y0 || oy0 > box.y1) continue;
      if (o.kind === 'star') { o.gone = true; g.stars++; arcBlip(1200, 0.06); if (g.stars % 10 === 0) { g.flash = 'SPARKLE POWER!'; g.flashT = 1; } continue; }
      if (g.inv > 0) continue;
      g.hearts--; g.inv = 1.4; arcBlip(150, 0.3);
      if (g.hearts <= 0) { g.over = true; return; }
    }
  },
  press(g) {
    if (g.over || g.jumps >= 2) return;
    g.vy = g.jumps ? -560 : -640; g.jumps++;
    arcBlip(g.jumps === 1 ? 600 : 800, 0.1);
  },
  draw(g) {
    unicornBack(g.dist);
    for (const o of g.things) {
      if (o.kind === 'star') drawStar(o.x, o.y, 12);
      else if (o.kind === 'rock') { ctx.fillStyle = '#8a8a9a'; ctx.beginPath(); ctx.ellipse(o.x, o.y - 10, o.w / 2, o.h / 2 + 2, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(o.x - o.w / 2, o.y - 10, o.w, 10); }
      else if (o.kind === 'fence') { ctx.fillStyle = '#c8945a'; ctx.fillRect(o.x - 12, o.y - 44, 6, 44); ctx.fillRect(o.x + 6, o.y - 44, 6, 44); ctx.fillRect(o.x - 16, o.y - 36, 32, 6); ctx.fillRect(o.x - 16, o.y - 18, 32, 6); }
      else {                                                         // a grumpy rain cloud
        ctx.fillStyle = '#6a6a82';
        for (const [ox, oy, r] of [[-22, 4, 14], [0, -4, 18], [22, 4, 14]]) { ctx.beginPath(); ctx.arc(o.x + ox, o.y + oy, r, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = '#6a9aff'; ctx.lineWidth = 2;
        for (const ox of [-18, -4, 10, 22]) { const yy = o.y + 18 + ((g.t * 120 + ox * 7) % 26); ctx.beginPath(); ctx.moveTo(o.x + ox, yy); ctx.lineTo(o.x + ox - 2, yy + 6); ctx.stroke(); }
      }
    }
    drawUnicorn(UN_X, g.y, g.ph, g.inv > 0 && Math.floor(g.inv * 10) % 2 ? 0.35 : 1);
    for (let i = 0; i < 3; i++) drawHeart(24 + i * 30, 22, 10, i < g.hearts ? '#ff3a6a' : 'rgba(255,255,255,0.4)');
    drawStar(130, 22, 11); arcText('x' + g.stars, 146, 23, 18, '#fff8e0', 'left');
    arcText(String(UNICORN.score(g)), ARC_W - 16, 23, 20, '#fff8e0', 'right');
    if (g.flashT > 0) arcText(g.flash, ARC_W / 2, 90, 32, '#ff7ac8');
  },
  score: g => Math.floor(g.dist / 20) + g.stars * 25,
  attract(t) {
    unicornBack(t * 260);
    drawUnicorn(UN_X + 60, UN_GROUND - Math.abs(Math.sin(t * 2)) * 50, t * 12);
    drawStar(420, 170 + Math.sin(t * 3) * 10, 16); drawStar(500, 130, 12); drawStar(570, 180, 14);
    arcText('RAINBOW DASH', ARC_W / 2, 56, 46, '#ffffff');
  },
};

const ARCADE_GAMES = { brick: BRICK, spike: SPIKE, unicorn: UNICORN };

// what everyone says about each game: when they start (shown on the title screen), and when it's over
function quartersLeft(c) { return c.quarters === 1 ? '1 quarter left' : c.quarters + ' quarters left'; }
// trying to play with empty pockets
const ARCADE_BROKE = {
  Dad: "Twenty-five cents a play. And I'm out of quarters. Story of my life.",
  Mom: "It wants a quarter. I have a hair tie and a granola bar.",
  Anthony: "Needs a quarter. I've got zero. Gotta find some.",
  Ava: "No quarters! There's got to be some lying around this place.",
  Adriana: "It needs a QUARTER. Where do people keep quarters? Under things, probably.",
};
const ARCADE_LINES = {
  brick: {
    start: { Anthony: "Bricks! It's basically Lego. And basically a workout. Let's build.",
             Dad: "Stacking bricks. I've built a deck. How hard can it be?", Mom: "Ooh, it's so colorful.",
             Ava: "Anthony would love this one.", Adriana: "Can I build a unicorn stable?" },
    best: { Anthony: "New record! That tower's got MUSCLES.", other: "New high score! Anthony's going to want a rematch." },
    done: { Anthony: "Shake it off. Rebuild. Stronger.", other: "The tower fell over. Like a tower does." },
  },
  spike: {
    start: { Ava: "VOLLEYBALL! Okay, this one's MINE.", Dad: "Volleyball. Ava's going to have to coach me.",
             Mom: "I'll try not to break a nail.", Anthony: "Spike it like it's leg day.", Adriana: "Is the ball a unicorn? No? Okay." },
    won: { Ava: "Game, set, match. Too easy.", other: "I WON! Ava's going to be so proud." },
    lost: { Ava: "Rematch. Right now.", other: "Ava would've had that." },
  },
  unicorn: {
    start: { Adriana: "UNICORNS!!! Out of my way, everybody!", Dad: "A unicorn. Sure. Why not.", Mom: "Oh, she's so pretty!",
             Anthony: "Unicorn cardio. I respect it.", Ava: "This one's Adriana's, but okay." },
    best: { Adriana: "Sparkle power! New high score!", other: "New high score! Don't tell Adriana." },
    done: { Adriana: "Poor unicorn. Again! AGAIN!", other: "The unicorn needs more practice. So do I." },
  },
};
const arcLine = (set, name) => set[name] || set.other;

// ---- playing ----
function playArcade(me, id) {
  if (me !== activeChar()) return;
  if (!me.quarters) { say(me, ARCADE_BROKE[me.name] || "It takes quarters. I don't have any."); return; }
  me.facing = 1; me.depthDir = 'away';                               // facing the machine, back to us
  arcade = { id, me, phase: 'title', g: null, t: 0, mx: null, keys: {}, rnd: arcRand(++arcadeSeed), quote: ARCADE_LINES[id].start[me.name] || "Here goes a quarter.", after: null };
  arcBlip(660, 0.12);
}
function startArcadeGame() {
  const a = arcade, game = ARCADE_GAMES[a.id];
  a.g = { rnd: a.rnd, name: a.me.name.toUpperCase(), shirt: a.me.colors.shirt, skin: a.me.colors.skin };
  game.start(a.g);
  a.phase = 'play'; a.t = 0;
}
function arcadeOver() {                                              // the game's ended: the score, a high score?
  const a = arcade, game = ARCADE_GAMES[a.id], score = game.score(a.g), hi = state.arcadeHi[a.id];
  a.score = score; a.best = score > hi.score;
  if (a.best) setState({ arcadeHi: Object.assign({}, state.arcadeHi, { [a.id]: { score, who: a.me.name.toUpperCase().slice(0, 3) } }) });
  const L = ARCADE_LINES[a.id];
  a.after = a.id === 'spike' ? arcLine(a.g.won ? L.won : L.lost, a.me.name) : arcLine(a.best ? L.best : L.done, a.me.name);
  a.phase = 'over'; a.t = 0;
}
function closeArcade() {
  if (!arcade) return;
  const { me, after } = arcade;
  arcade = null;
  me.depthDir = null;
  say(me, after || "Maybe later.");
}
function arcadePress() {
  const a = arcade;
  if (a.phase === 'play') ARCADE_GAMES[a.id].press(a.g);
  else if (a.phase === 'title' || a.t > 0.8) insertCoin();            // (a moment first, so a frantic click doesn't restart it)
}
// a quarter in the slot: clink, and the game starts. No quarters, no game.
function insertCoin() {
  const a = arcade;
  if (!spendQuarter(a.me)) { arcBlip(140, 0.25); a.broke = tNow; return; }
  playCoin();
  startArcadeGame();
}
function updateArcade(dt) {
  const a = arcade;
  if (isKO(a.me) || a.me.room !== 'floor3') { arcade = null; return; }   // gassed mid-game (knockout.js)
  a.t += dt;
  if (a.phase !== 'play') return;
  const game = ARCADE_GAMES[a.id];
  game.update(a.g, dt, a);
  if (a.g.over) { a.overT = (a.overT || 0) + dt; if (a.overT > 1.2) { a.overT = 0; arcadeOver(); } }
}
function drawArcade() {
  const a = arcade, game = ARCADE_GAMES[a.id], cab = ARCADES.find(c => c.id === a.id), S = ARC_SCREEN;
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = cab.side; ctx.fillRect(S.x - 16, 0, ARC_W + 32, SCENE_H);                         // the cabinet round the screen
  ctx.fillStyle = '#141018'; ctx.fillRect(S.x - 6, S.y - 4, ARC_W + 12, ARC_H + 8);
  ctx.save();
  ctx.beginPath(); ctx.rect(S.x, S.y, ARC_W, ARC_H); ctx.clip();
  ctx.translate(S.x, S.y);
  if (a.phase === 'title') {
    game.attract(tNow);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 100, ARC_W, 200);
    arcText('PLAYER: ' + a.me.name.toUpperCase(), ARC_W / 2, 128, 22, '#fff8e0');
    arcText('"' + a.quote + '"', ARC_W / 2, 164, a.quote.length > 48 ? 13 : 16, '#ffe0a0');
    arcText('HIGH SCORE ' + state.arcadeHi[a.id].score + '  ' + state.arcadeHi[a.id].who, ARC_W / 2, 204, 18, '#9af4ff');
    if (Math.floor(tNow * 2) % 2) arcText('INSERT COIN', ARC_W / 2, 244, 28, '#ffe04a');
    arcText('CLICK or SPACE to drop in a quarter  (you have ' + a.me.quarters + ')', ARC_W / 2, 280, 16, '#ffffff');
  } else {
    game.draw(a.g);
    if (a.phase === 'over') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 80, ARC_W, 220);
      const head = a.id === 'spike' ? (a.g.won ? 'YOU WIN!' : 'YOU LOSE') : 'GAME OVER';
      arcText(head, ARC_W / 2, 118, 44, a.id === 'spike' && a.g.won ? '#7affa0' : '#ff7a7a');
      arcText('SCORE ' + a.score, ARC_W / 2, 164, 26, '#fff8e0');
      if (a.best) { if (Math.floor(tNow * 4) % 2) arcText('NEW HIGH SCORE!', ARC_W / 2, 198, 24, '#ffe04a'); }
      else arcText('HIGH SCORE ' + state.arcadeHi[a.id].score + '  ' + state.arcadeHi[a.id].who, ARC_W / 2, 198, 18, '#9af4ff');
      arcText('"' + a.after + '"', ARC_W / 2, 234, a.after.length > 48 ? 13 : 16, '#ffe0a0');
      if (a.t > 0.8) arcText(a.me.quarters ? 'CLICK to play again: 25\u00a2  (' + quartersLeft(a.me) + ')    Esc to leave' : 'OUT OF QUARTERS    Esc to leave',
                             ARC_W / 2, 272, 18, a.me.quarters ? '#ffffff' : (tNow - (a.broke || -9) < 0.6 ? '#ff7a7a' : '#ffb0a0'));
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < ARC_H; y += 3) ctx.fillRect(0, y, ARC_W, 1);   // scanlines
  ctx.restore();
  // under the screen: the controls, and the way out
  ctx.font = UI_FONT(13); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff4dc';
  ctx.fillText(game.help, S.x, ARC_EXIT.y + ARC_EXIT.h / 2);
  const hov = inRect(mouse, ARC_EXIT);
  panelRRect(ctx, ARC_EXIT.x, ARC_EXIT.y, ARC_EXIT.w, ARC_EXIT.h, 6);
  ctx.fillStyle = hov ? '#fff4dc' : '#2a1a10'; ctx.fill();
  ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = hov ? '#2a1a10' : '#fff4dc'; ctx.fillText('EXIT  [Esc]', ARC_EXIT.x + ARC_EXIT.w / 2, ARC_EXIT.y + ARC_EXIT.h / 2 + 1);
}
// input, from input.js
function arcadeMouse(p) { arcade.mx = p.x - ARC_SCREEN.x; }
function arcadeClick(p) { if (inRect(p, ARC_EXIT)) closeArcade(); else arcadePress(); }
function arcadeKey(e, down) {
  const k = e.key;
  if (down && k === 'Escape') { closeArcade(); return; }
  if (k === 'ArrowLeft' || k === 'a') arcade.keys.left = down;
  if (k === 'ArrowRight' || k === 'd') arcade.keys.right = down;
  if (down && (k === ' ' || k === 'ArrowUp' || k === 'Enter' || k === 'w') && !e.repeat) arcadePress();
  if (k === ' ' || k.startsWith('Arrow') || k === 'Tab') e.preventDefault();
}
