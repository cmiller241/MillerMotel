// Outside the motel: the sky, the motel's front, the garage, the gate, the street.

// ---------- Outside ----------
function rng(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

const STARS = (() => {
  const r = rng(7), a = [];
  for (let i = 0; i < 140; i++) {
    a.push({ x: r() * W * 2, y: r() * (HORIZON - 40), s: r() < 0.15 ? 2 : 1,
             phase: r() * Math.PI * 2, speed: 0.8 + r() * 2.6 });   // for twinkling
  }
  return a;
})();

// Houses across the street. They stand at the far side of the street (ground
// y = HORIZON), so they're drawn in perspective and scroll slower (parallax).
// x is in world units; w, h, roof are life-size in person units.
const HOUSES = (() => {
  const r = rng(42), a = [];
  let x = YARD_END + 330;                                  // leaves a side yard between the first house and the fence
  while (x < WORLD_W + 900) {
    const w = 560 + r() * 240, h = 230 + r() * 70, roof = 110 + r() * 50;
    a.push({ x, w, h, roof, doorAt: r() < 0.5 ? 0.35 : 0.65, lit: [r() < 0.5, r() < 0.5, r() < 0.4],
             d: w * (0.85 + r() * 0.3), sideLit: [r() < 0.4, r() < 0.3] });   // d = how deep the house is
    x += (w + 90 + r() * 120) * U2X;
  }
  for (const h of a) { h.lit = [false, false, false]; h.sideLit = [false, false]; }   // everyone's asleep
  return a;
})();

const LAMPS = [1760, 2200, 2660];
const LAMP_Y = 328, LAMP_TALL = 330;   // ground y they stand on; height in person units
function lampGeom(LX) {
  const sc = sizeAt(LAMP_Y);
  return { x: persp(LX, LAMP_Y), sc, top: LAMP_Y - LAMP_TALL * sc };
}

function moonScreenX() { return 820 - camX * 0.25; }

// Sky is drawn in screen space and drifts slowly (parallax)
function drawSky() { drawSkyAt(camX * 0.15, moonScreenX()); }
function drawSkyAt(off, mx) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, '#070a22');
  g.addColorStop(1, '#2a2452');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);

  glow(() => {
    ctx.fillStyle = '#e8e6ff';
    for (const s of STARS) {
      const x = (((s.x - off) % (W * 2)) + W * 2) % (W * 2);
      if (x >= W) continue;
      const tw = 0.5 + 0.5 * Math.sin(tNow * s.speed + s.phase);   // 0..1
      ctx.globalAlpha = 0.25 + 0.75 * tw * tw;
      ctx.fillRect(x, s.y, s.s, s.s);
      if (s.s > 1 && tw > 0.85) {                                  // big stars sparkle
        ctx.globalAlpha = (tw - 0.85) / 0.15;
        ctx.fillRect(x - 2, s.y + 0.5, s.s + 4, 1);
        ctx.fillRect(x + 0.5, s.y - 2, 1, s.s + 4);
      }
    }
    ctx.globalAlpha = 1;
  });
  // a soft, muted moon: only a faint part of it glows
  ctx.fillStyle = '#9c9a86';
  ctx.beginPath(); ctx.arc(mx, 60, 24, 0, Math.PI * 2); ctx.fill();
  if (ctx === sceneCtx) {
    glowCtx.setTransform(sceneCtx.getTransform());
    glowCtx.globalAlpha = 0.3;
    glowCtx.fillStyle = '#9c9a86';
    glowCtx.beginPath(); glowCtx.arc(mx, 60, 24, 0, Math.PI * 2); glowCtx.fill();
    glowCtx.globalAlpha = 1;
  }
}

// The mansion is shown up close: only its first floor fits on screen,
// so the front door is bigger than the people walking up to it.
const MANSION_RIGHT = 1320;                          // right edge of the building
const MANSION_BASE = 300;                            // where the wall meets the foundation
const DOOR = { x: 665, y: 86, w: 150, h: 214 };      // front door, world coords
const READER = { x: DOOR.x + DOOR.w + 24, y: 186 };   // keycard reader beside the door
const BASEMENT_WIN = { x: 973, y: 280, w: 64, h: 36 };   // down at the foot of the wall, under the window right of the porch
const MANSION_WINDOWS = [70, 250, 430, 960, 1140];   // left edge of each tall window
const MANSION_LIT = [true, false, true, false, true];
const WIN_W = 90, WIN_Y = 100, WIN_H = 150;
// The second floor (above the cornice at y 22-48, so at negative y: only seen when the view tilts up)
// is a long row of guest-room windows. One of them has been left open.
const UPPER_WINDOWS = [...MANSION_WINDOWS.slice(0, 3), DOOR.x + DOOR.w / 2 - WIN_W / 2, ...MANSION_WINDOWS.slice(3)];   // over each window, and over the door
const UPPER_LIT = [false, true, false, false, true, false];
const UPPER_OPEN = 4;                                 // the open one, just right of the porch: Room 9, light on
const UPPER_W = WIN_W, UPPER_Y = -200, UPPER_H = 150;
const MANSION_TOP = Math.round(OUT_VPY + (STAGE_FOOT_Y - OUT_VPY - 900) * (PAVE_BACK - OUT_VPY) / (STAGE_FOOT_Y - OUT_VPY));   // matches the 3D walls' height
function upperWindow(x, lit, open) {
  const y = UPPER_Y, w = UPPER_W, h = UPPER_H;
  ctx.fillStyle = '#7a7088';                          // lintel and sill
  ctx.fillRect(x - 10, y - 18, w + 20, 12);
  ctx.fillStyle = '#8c8470';
  ctx.fillRect(x - 12, y + h + 5, w + 24, 8);
  ctx.fillStyle = '#2a2438';                          // frame
  ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
  const pane = (py, ph, on) => {
    if (on) glow(() => { ctx.fillStyle = '#f0cf6a'; ctx.fillRect(x, py, w, ph); });
    else { ctx.fillStyle = '#1d2340'; ctx.fillRect(x, py, w, ph); }
  };
  if (!open) {
    pane(y, h, lit);
    solid(() => {                                     // two sashes, four panes each
      ctx.fillStyle = '#2a2438';
      ctx.fillRect(x, y + h / 2 - 3, w, 6);
      ctx.fillRect(x + w / 2 - 2, y, 4, h);
      ctx.fillRect(x, y + h / 4 - 2, w, 4);
      ctx.fillRect(x, y + 3 * h / 4 - 2, w, 4);
    });
    return;
  }
  // open: the bottom sash is pushed up behind the top one, leaving a gap into the lit room
  pane(y, h / 2, lit);
  glow(() => { ctx.fillStyle = '#f4c870'; ctx.fillRect(x, y + h / 2 + 3, w, h / 2 - 3); });
  solid(() => {
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(x + w / 2 - 2, y, 4, h / 2);
    ctx.fillRect(x, y + h / 4 - 2, w, 4);
    ctx.fillRect(x, y + h / 2 - 5, w, 8);             // both sash rails, side by side
    ctx.fillStyle = '#1a1018';                        // a cymbal stand and the top of an amp, inside
    ctx.fillRect(x + w * 0.7, y + h / 2 + 14, 3, h / 2 - 14);
    ctx.fillRect(x + w * 0.52, y + h / 2 + 12, 30, 4);
    ctx.fillRect(x + 8, y + h - 26, 34, 26);
  });
  // a curtain blowing out over the sill
  const sway = Math.sin(tNow * 1.7) * 6 + Math.sin(tNow * 3.1) * 2;
  ctx.fillStyle = '#c9b9d6';
  ctx.strokeStyle = '#8a7a9a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h / 2 + 3);
  ctx.lineTo(x + 26, y + h / 2 + 3);
  ctx.quadraticCurveTo(x + 30 + sway, y + h * 0.75, x + 22 + sway * 1.6, y + h + 16);
  ctx.quadraticCurveTo(x + 10 + sway, y + h + 8, x + 2 + sway * 0.8, y + h + 12);
  ctx.quadraticCurveTo(x + 6, y + h * 0.75, x + 4, y + h / 2 + 3);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
}

function bigWindow(x, lit) {
  const y = WIN_Y, w = WIN_W, h = WIN_H;
  // shutters
  ctx.fillStyle = '#2f3a3a';
  ctx.fillRect(x - 30, y - 6, 22, h + 12);
  ctx.fillRect(x + w + 8, y - 6, 22, h + 12);
  ctx.strokeStyle = '#243030';
  ctx.lineWidth = 2;
  for (let sy = y + 6; sy < y + h; sy += 12) {
    ctx.beginPath(); ctx.moveTo(x - 27, sy); ctx.lineTo(x - 11, sy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w + 11, sy); ctx.lineTo(x + w + 27, sy); ctx.stroke();
  }
  // stone lintel and sill
  ctx.fillStyle = '#7a7088';
  ctx.fillRect(x - 12, y - 22, w + 24, 14);
  ctx.fillStyle = '#8c8470';
  ctx.fillRect(x - 14, y + h + 6, w + 28, 9);
  // frame, glass, mullions
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  if (lit) glow(() => { ctx.fillStyle = '#f0cf6a'; ctx.fillRect(x, y, w, h); });
  else { ctx.fillStyle = '#1d2340'; ctx.fillRect(x, y, w, h); }
  solid(() => {
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(x + w / 2 - 3, y, 6, h);
    ctx.fillRect(x, y + h / 3 - 2, w, 5);
    ctx.fillRect(x, y + (2 * h) / 3 - 2, w, 5);
  });
}

function drawMansion() {
  const R = MANSION_RIGHT, base = MANSION_BASE;
  // stone wall (solid: hides the moon and stars behind it on the glow layer), all the way up
  const top = MANSION_TOP;
  solid(() => { ctx.fillStyle = '#5d5470'; ctx.fillRect(0, top, R, base - top); });
  ctx.strokeStyle = '#544b66';
  ctx.lineWidth = 2;
  for (let y = 74 - 28 * 13, row = 1; y < 22; y += 28, row++) {     // second-floor stonework
    if (y < top + 70) continue;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R, y); ctx.stroke();
    for (let x = (row % 2) * 42; x < R; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, Math.min(22, y + 28)); ctx.stroke();
    }
  }
  // the roofline: a deep cornice and a parapet along the top of the wall
  ctx.fillStyle = '#4a4260';
  ctx.fillRect(0, top + 40, R, 22);
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, top + 62, R, 6);
  ctx.fillStyle = '#544b66';
  ctx.fillRect(0, top, R, 40);
  ctx.fillStyle = '#3e3752';
  for (let x = 20; x < R; x += 60) ctx.fillRect(x, top + 10, 30, 22);   // recessed panels in the parapet
  // the motel's sign along the parapet
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(R / 2 - 150, top + 6, 300, 30);
  live(() => {                                                       // neon, with a dodgy O: now and then it's the MILLER M TEL
    const text = 'MILLER MOTEL', BAD = 8;
    ctx.font = 'bold 20px Georgia, serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let x = R / 2 - ctx.measureText(text).width / 2;
    const xs = [...text].map(ch => { const at = x; x += ctx.measureText(ch).width; return at; });
    ctx.fillStyle = '#5a3040';                                       // the tubes, unlit
    [...text].forEach((ch, i) => ctx.fillText(ch, xs[i], top + 22));
    const badOn = sputter(tNow, 5);
    glow(() => {
      ctx.font = 'bold 20px Georgia, serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillStyle = '#ff6a7a';
      [...text].forEach((ch, i) => { if (i !== BAD || badOn) ctx.fillText(ch, xs[i], top + 22); });
    });
  });
  UPPER_WINDOWS.forEach((wx, i) => i === UPPER_OPEN ? live(() => upperWindow(wx, UPPER_LIT[i], true)) : upperWindow(wx, UPPER_LIT[i], false));
  ctx.strokeStyle = '#544b66';
  ctx.lineWidth = 2;
  for (let y = 74, row = 0; y < base; y += 28, row++) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R, y); ctx.stroke();
    for (let x = (row % 2) * 42; x < R; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
    }
  }
  // cornice between the floors
  ctx.fillStyle = '#4a4260';
  ctx.fillRect(0, 22, R, 20);
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, 42, R, 6);

  MANSION_WINDOWS.forEach((wx, i) => bigWindow(wx, MANSION_LIT[i]));

  // porch: beam across the top, two columns
  ctx.fillStyle = '#4a4458';
  ctx.fillRect(585, 52, 310, 22);
  ctx.fillStyle = '#3a3448';
  ctx.fillRect(585, 74, 310, 4);
  for (const cx of [600, 850]) {
    ctx.fillStyle = '#bdb6a8';
    ctx.fillRect(cx, 78, 30, base - 78);
    ctx.fillStyle = '#d6d0c4';
    ctx.fillRect(cx - 5, 78, 40, 10);                 // capital
    ctx.fillRect(cx - 5, base - 10, 40, 10);          // base
  }

  // front door
  ctx.fillStyle = '#2a1810';
  ctx.fillRect(DOOR.x - 8, DOOR.y - 8, DOOR.w + 16, DOOR.h + 8);
  if (state.frontDoorOpen) {
    glow(() => {                                      // warm light from the foyer
      ctx.fillStyle = '#e0a85a';
      ctx.fillRect(DOOR.x, DOOR.y, DOOR.w, DOOR.h - 44);
    });
    const fy = DOOR.y + DOOR.h - 44;                  // a peek of the checkered floor
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#d8d0c0' : '#2a2630';
      ctx.fillRect(DOOR.x + i * DOOR.w / 6, fy, DOOR.w / 6, 22);
      ctx.fillStyle = i % 2 ? '#2a2630' : '#d8d0c0';
      ctx.fillRect(DOOR.x + i * DOOR.w / 6, fy + 22, DOOR.w / 6, 22);
    }
    solid(() => {                                     // doors swung inward
      ctx.fillStyle = '#4a2c1a';
      ctx.fillRect(DOOR.x, DOOR.y, 14, DOOR.h);
      ctx.fillRect(DOOR.x + DOOR.w - 14, DOOR.y, 14, DOOR.h);
    });
  } else {
    const half = DOOR.w / 2;
    ctx.fillStyle = '#4a2c1a';
    ctx.fillRect(DOOR.x, DOOR.y, half - 2, DOOR.h);
    ctx.fillRect(DOOR.x + half + 2, DOOR.y, half - 2, DOOR.h);
    ctx.strokeStyle = '#3a2214';
    ctx.lineWidth = 3;
    for (const px of [DOOR.x + 12, DOOR.x + half + 14]) {
      ctx.strokeRect(px, DOOR.y + 14, half - 28, 80);
      ctx.strokeRect(px, DOOR.y + 108, half - 28, 92);
    }
    ctx.fillStyle = '#d9b44a';
    ctx.beginPath(); ctx.arc(DOOR.x + half - 12, DOOR.y + 112, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(DOOR.x + half + 12, DOOR.y + 112, 5, 0, Math.PI * 2); ctx.fill();
  }

  // the keycard reader, on the wall just right of the door frame
  drawReader('front', READER.x, READER.y, 1);

  // corner pilaster at the right end of the building, up both floors
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(R - 26, top + 68, 26, base - top - 68);

  // foundation and front steps
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(0, base, R, 22);
  ctx.fillStyle = '#8c8470';
  ctx.fillRect(DOOR.x - 12, base, DOOR.w + 24, 8);
  ctx.fillRect(DOOR.x - 26, base + 8, DOOR.w + 52, 7);
  ctx.fillRect(DOOR.x - 40, base + 15, DOOR.w + 80, 7);

  drawBasementWindow();
}

// The basement window: a little hopper window in the foundation. Open, its pane tips in at
// the top and there's darkness behind. Muddy paw prints and scratches where the dog got in.
function drawBasementWindow() {
  const { x, y, w, h } = BASEMENT_WIN;
  ctx.fillStyle = '#3a3438';                                  // stone surround
  ctx.fillRect(x - 8, y - 8, w + 16, h + 12);
  ctx.fillStyle = '#8c8470';                                  // sill
  ctx.fillRect(x - 10, y + h, w + 20, 5);
  ctx.fillStyle = '#2a2438';                                  // frame
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  if (state.basementWindowOpen) {
    ctx.fillStyle = '#07060a';                                // the dark basement
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1d2340';                                // the pane, tipped in: its top edge leans back and up
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 4, y + h * 0.35); ctx.lineTo(x + 4, y + h * 0.35); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2438'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    ctx.fillStyle = '#1d2340';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(x + w / 2 - 2, y, 4, h);                      // mullion
    ctx.strokeStyle = 'rgba(170, 190, 255, 0.35)'; ctx.lineWidth = 3;   // moonlight on the glass
    for (const gx of [x + 8, x + w / 2 + 8]) { ctx.beginPath(); ctx.moveTo(gx, y + h - 6); ctx.lineTo(gx + 12, y + 6); ctx.stroke(); }
  }
  ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 1.5;           // claw scratches on the frame
  for (const [sx, sy] of [[x + 6, y + h - 2], [x + w - 16, y + h - 3]]) {
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 3, sy); ctx.lineTo(sx + i * 3 + 4, sy - 9); ctx.stroke(); }
  }
  ctx.fillStyle = '#7a5a3a';                                  // muddy paw prints on the sill and the foundation beside it
  for (const [px, py] of [[x + 14, y + h + 3], [x + w - 12, y + h + 3], [x - 18, y + h + 1], [x + w + 18, y + h - 3]]) {
    ctx.beginPath(); ctx.ellipse(px, py, 2.6, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    for (const t of [-2.4, 0, 2.4]) { ctx.beginPath(); ctx.arc(px + t, py - 2.6, 0.9, 0, Math.PI * 2); ctx.fill(); }
  }
  if (state.basementSlick) glow(() => {                       // slathered in sunscreen: glossy streaks and drips
    ctx.strokeStyle = 'rgba(255, 246, 220, 0.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 4, y - 5); ctx.lineTo(x + w + 4, y - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 6, y + 2); ctx.lineTo(x - 6, y + h - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w + 6, y + 4); ctx.lineTo(x + w + 6, y + h - 2); ctx.stroke();
    for (const dx of [10, 27, 44, 58]) { ctx.beginPath(); ctx.moveTo(x + dx, y + h + 3); ctx.lineTo(x + dx, y + h + 7 + (dx % 3) * 3); ctx.stroke(); }
    ctx.lineCap = 'butt';
  });
}
// using things on it
function slickWindow(me, item) {
  if (!item) { say(me, state.basementSlick ? "It's as slick as it's going to get." : "It's so small. I'd need something to help me slide through."); return; }
  if (item === 'spraytan') { say(me, me.name === 'Mom' ? "My good spray tan? On a WINDOW? Absolutely not." : "Mom would kill me."); return; }
  if (item !== 'sunscreen') { say(me, "That won't help me squeeze through."); return; }
  if (state.basementSlick) { say(me, "It's already slick as a waterslide."); return; }
  if (!state.basementWindowOpen) { say(me, "I'd better open it first."); return; }
  me.items.splice(me.items.indexOf('sunscreen'), 1);
  setState({ basementSlick: true });
  say(me, "I slathered the whole bottle all over the frame. Slick as a waterslide!");
}
// going through it (there's no basement yet: that comes later)
function goInBasementWindow(me) {
  if (!state.basementWindowOpen) { say(me, "It's closed."); return; }
  if (!state.basementSlick) {
    say(me, me.name === 'Ava' || me.name === 'Adriana' ? "I'm stuck! I'm stuck! ...Okay, I'm out. It's way too tight. Just right for a dog, though."
                                                      : "There's no way I'm fitting through that. A dog could, though.");
    return;
  }
  if (me.carrying || me.carriedBy) { say(me, "Not with somebody on my shoulders! One at a time."); return; }
  intoBasement(me);                                                           // (basement.js)
}
const basementWindowSpot = {
  get name() { return state.basementSlick ? 'Slick basement window' : 'Basement window'; },
  x: BASEMENT_WIN.x - 10, y: BASEMENT_WIN.y - 10, w: BASEMENT_WIN.w + 20, h: BASEMENT_WIN.h + 18,
  walkX: BASEMENT_WIN.x + BASEMENT_WIN.w / 2, walkY: 337,
  suggest: () => !state.basementWindowOpen ? 'Open' : state.basementSlick ? 'Go' : 'What is',
  get desc() {
    if (state.basementSlick) return "The basement window, slathered in SPF 100. Glistening. Slippery. Ready.";
    return (state.basementWindowOpen ? "A little basement window down by the sidewalk, tipped open. " : "A little basement window down by the sidewalk. It's shut. ") +
           "There are muddy paw prints all around it, and fresh scratches on the frame.";
  },
  verbs: {
    'Open': me => { if (state.basementWindowOpen) say(me, "It's already open."); else setState({ basementWindowOpen: true }); },
    'Pull': me => { if (state.basementWindowOpen) say(me, "It's already open."); else setState({ basementWindowOpen: true }); },
    'Close': me => { if (!state.basementWindowOpen) say(me, "It's already closed."); else setState({ basementWindowOpen: false }); },
    'Push': me => { if (!state.basementWindowOpen) say(me, "It's already closed."); else setState({ basementWindowOpen: false }); },
    'Go': goInBasementWindow,
    'Use': slickWindow, 'Give': slickWindow,
    'Unlock': me => say(me, "It isn't locked. It's just small."),
    'Pick up': me => say(me, "It's part of the building."),
    'Read': me => say(me, "No words. Just paw prints."),
  },
};

// The parked car sits on the road (wheels at y = 300), a little farther back than the sidewalk.
const CAR = { X: 2380, y: 300 };     // world x of the back bumper; wheels touch the road at y
const CAR_LEN = 430, CAR_TALL = 150;   // person units (Dad is 171)
function carRect() {
  const k = sizeAt(CAR.y), x = persp(CAR.X, CAR.y);
  return { x, y: CAR.y - CAR_TALL * k, w: CAR_LEN * k, h: CAR_TALL * k, k };
}

// where the spray tan kit sits on the back seat, on screen (the car faces left: its back bumper is on the right)
function carKitAt() { const c = carRect(); return { x: c.x + c.w - CAR_SEAT * c.k, y: CAR.y - 68 * c.k, k: c.k }; }
function openCar(me) {
  if (state.carOpen) { say(me, "It's already open."); return; }
  setState({ carOpen: true });
  say(me, state.taken.spraytan ? "Just juice boxes and crumbs." : "Hey, Mom's spray tan kit is on the back seat!");
}
// A red sedan, side on, facing right in its own drawing (drawWorld flips it to face the motel).
// Plain which end is which: a long hood and a raked windshield up front, with a grille and a
// big headlight (its beam shining ahead while it's driving: carLightsOn, intro.js); a short
// trunk and a steep back window behind, with the taillight.
const CAR_SEAT = 152;                // the middle of the back seat, from the back bumper (person units)
function drawCar(x, y) {             // drawn in person units, origin = back bumper on the ground, facing right (drawWorld flips it)
  poly([[x + 62, y - 98], [x + 104, y - 150], [x + 238, y - 150], [x + 318, y - 98]], '#5e2222');   // cabin: steep at the back, raked windshield
  poly([[x + 80, y - 100], [x + 110, y - 142], [x + 198, y - 142], [x + 198, y - 100]], '#9fb4d0');   // back window
  poly([[x + 208, y - 100], [x + 208, y - 142], [x + 234, y - 142], [x + 298, y - 100]], '#9fb4d0');   // windshield, sloping down to the hood
  ctx.fillStyle = '#7a2b2b';
  ctx.beginPath(); ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 96); ctx.lineTo(x + 62, y - 100);              // body: a short trunk...
  ctx.lineTo(x + 318, y - 100); ctx.lineTo(x + CAR_LEN - 6, y - 88); ctx.lineTo(x + CAR_LEN, y - 70);       // ...a long hood, nosing down
  ctx.lineTo(x + CAR_LEN, y - 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e2222';
  ctx.fillRect(x, y - 44, CAR_LEN, 8);                                      // sill
  ctx.strokeStyle = '#4a1818';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 203, y - 98); ctx.lineTo(x + 203, y - 44); ctx.stroke();   // door seam
  ctx.beginPath(); ctx.moveTo(x + 322, y - 98); ctx.lineTo(x + 334, y - 60); ctx.stroke();   // the hood's edge
  if (state.carOpen || introDoor) {                                          // the back door, swung open toward us (introDoor: intro.js)
    ctx.fillStyle = '#2a1a1e'; ctx.fillRect(x + 90, y - 98, 110, 56);          // inside: the back seat
    ctx.fillStyle = '#4a3a3e'; ctx.fillRect(x + 94, y - 70, 102, 24);
    poly([[x + 90, y - 100], [x + 48, y - 88], [x + 48, y - 30], [x + 90, y - 42]], '#7a2b2b');   // the door
    poly([[x + 86, y - 96], [x + 54, y - 86], [x + 54, y - 62], [x + 86, y - 70]], '#9fb4d0');    // its window
  }
  ctx.fillStyle = '#1e1e24';                                                // grille
  ctx.fillRect(x + CAR_LEN - 10, y - 68, 10, 22);
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(x - 8, y - 60, 16, 20);                                      // bumpers
  ctx.fillRect(x + CAR_LEN - 6, y - 50, 18, 14);
  glow(() => {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.ellipse(x + CAR_LEN - 8, y - 78, 9, 8, 0, 0, Math.PI * 2); ctx.fill();   // headlight
    ctx.fillStyle = '#ff5a4a';
    ctx.fillRect(x, y - 92, 10, 18);                                        // taillight
    if (carLightsOn) {                                                      // the beam, out ahead along the road
      const g = ctx.createLinearGradient(x + CAR_LEN, 0, x + CAR_LEN + 420, 0);
      g.addColorStop(0, 'rgba(255, 236, 170, 0.55)'); g.addColorStop(1, 'rgba(255, 236, 170, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x + CAR_LEN, y - 84); ctx.lineTo(x + CAR_LEN + 420, y - 70); ctx.lineTo(x + CAR_LEN + 420, y + 6); ctx.lineTo(x + CAR_LEN, y - 72); ctx.closePath(); ctx.fill();
    }
  });
  for (const wx of [x + 84, x + 346]) {                                     // wheels
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(wx, y - 34, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#777';
    ctx.beginPath(); ctx.arc(wx, y - 34, 14, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLamp(LX) { const { x, sc } = lampGeom(LX); drawLampAt(x, LAMP_Y, sc); }
function drawLampAt(x, gy, sc) {   // gy = where it stands on screen, sc = its scale
  const top = gy - LAMP_TALL * sc;
  ctx.fillStyle = '#1e1e26';
  ctx.fillRect(x - 5 * sc, top + 36 * sc, 10 * sc, gy - top - 36 * sc);        // pole
  ctx.fillRect(x - 9 * sc, gy - 70 * sc, 18 * sc, 52 * sc);                    // thicker lower section
  ctx.fillRect(x - 17 * sc, gy - 18 * sc, 34 * sc, 18 * sc);                   // base
  poly([[x - 22 * sc, top + 2 * sc], [x + 22 * sc, top + 2 * sc], [x, top - 16 * sc]], '#1e1e26');   // lantern roof
  ctx.fillRect(x - 16 * sc, top + 34 * sc, 32 * sc, 6 * sc);                   // lantern bottom
  glow(() => { ctx.fillStyle = '#ffe7a0'; ctx.fillRect(x - 13 * sc, top + 4 * sc, 26 * sc, 30 * sc); });
  ctx.fillStyle = '#1e1e26';
  ctx.fillRect(x - 1.5 * sc, top + 4 * sc, 3 * sc, 30 * sc);                   // lantern frame
  live(() => drawMoths(x, top + 16 * sc, 38 * sc, 3, Math.round(x) % 97, Math.max(0.7, sc * 1.4)));   // moths round the lantern
}

// Walkway (yard) and sidewalk (street) in one-point perspective.
// The vanishing point sits in the middle of the screen at OUT_VPY (the same
// height used to size the people outside), so as the camera scrolls, the
// paving lines swing around just like they would through a real camera.

// ---------- the garage: a one-storey wing on the left end of the house ----------
const GAR = { x0: -650, x1: 0 };                     // world x of its front wall
const GAR_W = GAR.x1 - GAR.x0, GAR_EAVE = 80;        // the wall runs up to y = GAR_EAVE, then the roof
const GAR_D = 640;                                   // how far back it goes (units, in 3D)
const GDOOR = { x: 100, y: 124, w: 430, h: 176 };    // the door, in the garage's own picture
const GAR_LAMPS = [52, 578];                         // coach lamps either side of the door
const GARAGE_SECONDS = 2.6;                          // how long the door takes to roll up or down
function garageOpenness() {
  const t = clamp((tNow - state.garageMovedAt) / GARAGE_SECONDS, 0, 1), e = t * t * (3 - 2 * t);
  if (t < 1) noCache();
  return state.garageOpen ? e : 1 - e;
}

// the front of the garage, drawn with its left end at x = 0
function drawGarage() {
  const R = GAR_W, base = MANSION_BASE, top = GAR_EAVE, d = GDOOR, open = garageOpenness();
  solid(() => { ctx.fillStyle = '#5d5470'; ctx.fillRect(0, top, R, base - top); });
  ctx.strokeStyle = '#544b66';
  ctx.lineWidth = 2;
  for (let y = top + 46, row = 0; y < base; y += 28, row++) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R, y); ctx.stroke();
    for (let x = (row % 2) * 42; x < R; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, Math.min(base, y + 28)); ctx.stroke();
    }
  }
  ctx.fillStyle = '#4a4260';                                       // fascia under the roof
  ctx.fillRect(0, top, R, 16);
  ctx.fillStyle = '#6e6484';
  ctx.fillRect(0, top + 16, R, 5);
  ctx.fillRect(0, top + 21, 22, base - top - 21);                  // corner pilaster

  // door frame and header
  ctx.fillStyle = '#7a7088';
  ctx.fillRect(d.x - 16, d.y - 18, d.w + 32, 12);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(d.x - 8, d.y - 6, d.w + 16, d.h + 6);

  // inside, wherever the door has rolled up out of the way: a dim bulb, shelves, bikes
  const hv = d.h * (1 - open);                                     // how much door still hangs down
  if (open > 0) {
    const y0 = d.y + hv;
    solid(() => { ctx.fillStyle = '#17141f'; ctx.fillRect(d.x, y0, d.w, d.y + d.h - y0); });
    glow(() => { ctx.fillStyle = 'rgba(120, 98, 60, 0.3)'; ctx.fillRect(d.x, y0, d.w, d.y + d.h - y0); });
    ctx.save();
    ctx.beginPath(); ctx.rect(d.x, y0, d.w, d.y + d.h - y0); ctx.clip();
    ctx.fillStyle = '#100d16';
    for (const sy of [d.y + 30, d.y + 70, d.y + 110]) ctx.fillRect(d.x + 14, sy, 120, 6);   // shelves
    for (const [bx, bw, bh] of [[d.x + 24, 40, 22], [d.x + 74, 50, 30], [d.x + 30, 60, 26]]) ctx.fillRect(bx, d.y + 110 - bh - 4, bw, bh);
    ctx.strokeStyle = '#100d16';
    ctx.lineWidth = 4;
    for (const bx of [d.x + 210, d.x + 290]) {                       // two bikes
      const by = d.y + d.h - 22;
      ctx.beginPath(); ctx.arc(bx, by, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx + 62, by, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 24, by - 30); ctx.lineTo(bx + 52, by - 30); ctx.lineTo(bx + 62, by);
      ctx.moveTo(bx + 24, by - 30); ctx.lineTo(bx + 30, by); ctx.lineTo(bx + 52, by - 30);
      ctx.moveTo(bx + 20, by - 38); ctx.lineTo(bx + 30, by - 38); ctx.moveTo(bx + 52, by - 30); ctx.lineTo(bx + 50, by - 42); ctx.stroke();
    }
    ctx.fillStyle = '#100d16';                                       // a lawnmower
    ctx.fillRect(d.x + 372, d.y + d.h - 26, 44, 18);
    ctx.fillRect(d.x + 410, d.y + d.h - 62, 4, 40);
    ctx.restore();
  }
  // the door itself: four sections, the top one with windows, rolling up into the ceiling
  if (hv > 0) {
    ctx.save();
    ctx.beginPath(); ctx.rect(d.x, d.y, d.w, hv); ctx.clip();
    const sh = d.h / 4, y0 = d.y + hv - d.h;
    for (let i = 0; i < 4; i++) {
      const sy = y0 + i * sh;
      ctx.fillStyle = '#857e90';
      ctx.fillRect(d.x, sy, d.w, sh);
      ctx.fillStyle = '#5e586c';
      ctx.fillRect(d.x, sy + sh - 3, d.w, 3);
      for (let k = 0; k < 6; k++) {
        const px = d.x + 10 + k * (d.w - 20) / 6, pw = (d.w - 20) / 6 - 10;
        if (i === 0) {
          ctx.fillStyle = '#2a2438';
          ctx.fillRect(px, sy + 9, pw, sh - 22);
          ctx.fillStyle = '#1d2340';
          ctx.fillRect(px + 3, sy + 12, pw - 6, sh - 28);
        } else {
          ctx.fillStyle = '#787184';
          ctx.fillRect(px, sy + 9, pw, sh - 22);
          ctx.fillStyle = '#958ea0';
          ctx.fillRect(px, sy + 9, pw, 2);
        }
      }
    }
    ctx.fillStyle = '#2a2438';                                       // handle
    ctx.fillRect(d.x + d.w / 2 - 16, d.y + hv - 18, 32, 5);
    ctx.restore();
  }

  // coach lamps
  for (const lx of GAR_LAMPS) {
    ctx.fillStyle = '#1c1a22';
    ctx.fillRect(lx - 3, 148, 6, 14);
    ctx.fillRect(lx - 12, 160, 24, 6);
    ctx.fillRect(lx - 10, 166, 20, 34);
    glow(() => { ctx.fillStyle = '#f0c868'; ctx.fillRect(lx - 7, 169, 14, 27); });
    solid(() => {
      ctx.fillStyle = '#1c1a22';
      ctx.fillRect(lx - 1, 169, 2, 27);
      ctx.fillRect(lx - 13, 197, 26, 5);
    });
    live(() => drawMoths(lx, 182, 22, 2, lx % 31));
  }
  // foundation, with a concrete apron under the door
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(0, base, R, 22);
  ctx.fillStyle = '#8a8476';
  ctx.fillRect(d.x - 8, base, d.w + 16, 22);
}

// the garage's left side and back: plain wall with a window (w px wide, drawn from x = 0)
function drawGarageWall(w, door) {
  const top = GAR_EAVE, base = MANSION_BASE;
  solid(() => { ctx.fillStyle = '#585070'; ctx.fillRect(0, top, w, base - top); });
  ctx.fillStyle = '#4a4260';
  ctx.fillRect(0, top, w, 16);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(w * 0.3 - 46, 140, 92, 82);
  ctx.fillStyle = '#1d2340';
  ctx.fillRect(w * 0.3 - 40, 146, 80, 70);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(w * 0.3 - 2, 146, 4, 70);
  if (door) {
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(w * 0.7 - 44, 126, 88, 174);
    ctx.fillStyle = '#4a3a30';
    ctx.fillRect(w * 0.7 - 38, 132, 76, 168);
    ctx.fillStyle = '#d9b44a';
    ctx.fillRect(w * 0.7 + 24, 214, 6, 6);
  }
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(0, base, w, 22);
}

// the roof: a hip at the far end, running into the house at the other
function garageRoofFaces() {
  const X0 = GAR.x0 / U2X - 25, X1 = GAR.x1 / U2X, zf = DP - 25, zb = DP + GAR_D + 25, zr = DP + GAR_D / 2;
  const hE = hAt(GAR_EAVE), hR = hE + 125, xr = X0 + GAR_D / 2 + 25;
  return [
    { c: '#22202e', p: [[X0, hE, zb], [X1, hE, zb], [X1, hR, zr], [xr, hR, zr]] },
    { c: '#1f1d2b', p: [[X0, hE, zf], [xr, hR, zr], [X0, hE, zb]] },
    { c: '#2c2a3a', p: [[X0, hE, zf], [X1, hE, zf], [X1, hR, zr], [xr, hR, zr]] },
  ];
}
// ... drawn from the street camera, in world px (the street view's own coordinates)
function drawGarageRoof() {
  const cam = streetCam(camX);
  const scr = p => { const v = camSpace(cam, ...p), q = toScreen(v); return [q[0] + camX, q[1]]; };
  const [hip, front] = [garageRoofFaces()[1], garageRoofFaces()[2]];
  solid(() => { poly(hip.p.map(scr), hip.c); poly(front.p.map(scr), front.c); });
  ctx.strokeStyle = '#242232';                                     // shingle courses
  ctx.lineWidth = 2;
  const [a, b, c, d] = front.p;
  for (let k = 1; k < 6; k++) {
    const t = k / 6, mix = (p, q) => p.map((v, i) => v + (q[i] - v) * t);
    const p0 = scr(mix(a, d)), p1 = scr(mix(b, c));
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
  }
}
function drawDriveway() {
  const X0 = GAR.x0 + GDOOR.x - 24, X1 = GAR.x0 + GDOOR.x + GDOOR.w + 24, y0 = PAVE_BACK, y1 = SCENE_H;
  poly([[X0, y0], [X1, y0], [persp(X1, y1), y1], [persp(X0, y1), y1]], '#938d7f');
  ctx.strokeStyle = '#7a7466';
  ctx.lineWidth = 2;
  const mid = (X0 + X1) / 2;
  ctx.beginPath(); ctx.moveTo(mid, y0); ctx.lineTo(persp(mid, y1), y1); ctx.stroke();
  for (const y of [348, 385]) { ctx.beginPath(); ctx.moveTo(persp(X0, y), y); ctx.lineTo(persp(X1, y), y); ctx.stroke(); }
}
function garageSound() {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime, len = GARAGE_SECONDS;
  const env = (g, v) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.15);
    g.gain.setValueAtTime(v, t + len - 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  };
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();   // motor hum
  o.type = 'sawtooth'; o.frequency.value = 58;
  f.type = 'lowpass'; f.frequency.value = 260;
  env(g, 0.12);
  o.connect(f); f.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + len + 0.05);
  const n = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();   // chain rattle
  n.buffer = noiseBuffer(ac); n.loop = true;
  nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.8;
  env(ng, 0.05);
  n.connect(nf); nf.connect(ng); ng.connect(ac.destination);
  n.start(t); n.stop(t + len + 0.05);
}
function setGarage(me, open) {
  if (tNow - state.garageMovedAt < GARAGE_SECONDS) { say(me, "Hang on, it's still moving."); return; }
  if (state.garageOpen === open) { say(me, open ? "It's already open." : "It's already closed."); return; }
  setState({ garageOpen: open, garageMovedAt: tNow });
  garageSound();
  say(me, open ? "There's a button by the door. Whirrrr..." : "Closing it up.");
}

function drawPaving() {
  const vpx = camX + W / 2, back = PAVE_BACK, front = SCENE_H;
  const xAt = (xBack, y) => vpx + (xBack - vpx) * (y - OUT_VPY) / (back - OUT_VPY);
  const zFront = (back - OUT_VPY) / (front - OUT_VPY);
  const rowLines = n => {
    const a = [];
    for (let r = 0; r <= n; r++) a.push(OUT_VPY + (back - OUT_VPY) / (1 - (1 - zFront) * r / n));
    return a;
  };
  const seam = y => xAt(YARD_END, y);                // where the yard paving meets the street sidewalk
  const lo = camX - 300, hi = camX + W + 300;        // only bother with lines near the screen

  // fills
  poly([[-3000, back], [YARD_END, back], [seam(front), front], [-3000, front]], '#8c8470');
  poly([[YARD_END, back], [WORLD_W + 3000, back], [WORLD_W + 3000, front], [seam(front), front]], '#7d7f8c');

  ctx.lineWidth = 2;
  // yard: staggered flagstones, 3 rows
  ctx.strokeStyle = '#6f6858';
  const yr = rowLines(3);
  for (let r = 0; r < 3; r++) {
    const y0 = yr[r], y1 = yr[r + 1];
    const start = Math.floor(lo / 70) * 70 + (r % 2) * 35;
    for (let X = start; X < Math.min(hi, YARD_END); X += 70) {
      ctx.beginPath(); ctx.moveTo(xAt(X, y0), y0); ctx.lineTo(xAt(X, y1), y1); ctx.stroke();
    }
  }
  for (const y of yr) { ctx.beginPath(); ctx.moveTo(-3000, y); ctx.lineTo(seam(y), y); ctx.stroke(); }

  // street: concrete slabs, 2 rows
  ctx.strokeStyle = '#6a6c78';
  const sr = rowLines(2);
  for (let X = YARD_END + 40; X < WORLD_W; X += 80) {
    if (X < lo || X > hi) continue;
    ctx.beginPath(); ctx.moveTo(xAt(X, back), back); ctx.lineTo(xAt(X, front), front); ctx.stroke();
  }
  for (const y of sr) { ctx.beginPath(); ctx.moveTo(seam(y), y); ctx.lineTo(WORLD_W + 3000, y); ctx.stroke(); }

  // the seam itself
  ctx.strokeStyle = '#55524a';
  ctx.beginPath(); ctx.moveTo(YARD_END, back); ctx.lineTo(seam(front), front); ctx.stroke();
}

// ---------- The gate ----------
// The property line runs straight away from the viewer at x = YARD_END, so the
// fence and gate stand on that plane and are drawn in perspective (like the
// foyer's side wall). The walkway passes through the gateway: one pillar stands
// just behind the area people walk on, the other just in front of it, in the
// foreground. So anyone going from the sidewalk to the mansion walks between them.
const GATE_BACK_Y = 329, GATE_FRONT_Y = 408;   // ground y of the far and near pillars

function outScale(y) { return (y - OUT_VPY) / (STAGE_FOOT_Y - OUT_VPY); }
function outYForScale(sc) { return OUT_VPY + sc * (STAGE_FOOT_Y - OUT_VPY); }
// x of the property line at ground height y (same perspective as the paving)
function seamX(y) {
  const vpx = camX + W / 2;
  return vpx + (YARD_END - vpx) * (y - OUT_VPY) / (PAVE_BACK - OUT_VPY);
}
// a point on the fence plane: depth given by its size scale sc, height h in normal-size px
function fencePt(sc, h) { const y = outYForScale(sc); return [seamX(y), y - h * sc]; }
// step evenly in depth between two scales (depth is 1/scale)
function depthLerp(s0, s1, t) { return 1 / (1 / s0 + (1 / s1 - 1 / s0) * t); }

function drawPillar(y) { drawPillarAt(seamX(y), y, outScale(y)); }
function drawPillarAt(x, y, sc) {
  const w = 40 * sc, h = 190 * sc;
  ctx.fillStyle = '#7a7468';
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = '#6a655a';
  ctx.fillRect(x - w / 2, y - h, w * 0.28, h);                        // shaded side
  ctx.fillStyle = '#5a554c';
  ctx.fillRect(x - w / 2 - 3 * sc, y - 14 * sc, w + 6 * sc, 14 * sc); // plinth
  ctx.fillStyle = '#625d53';
  ctx.fillRect(x - w / 2 - 5 * sc, y - h - 10 * sc, w + 10 * sc, 12 * sc);   // cap
  ctx.fillStyle = '#8a8478';
  ctx.beginPath(); ctx.arc(x, y - h - 22 * sc, 12 * sc, 0, Math.PI * 2); ctx.fill();   // ball
}

// iron bars along the fence plane between two depths, with top and bottom rails
function drawFenceRun(s0, s1, height, step, barW) {
  ctx.strokeStyle = '#15151c';
  const n = Math.max(1, Math.round(Math.abs(1 / s1 - 1 / s0) / step));
  const tops = [], lows = [];
  for (let i = 0; i <= n; i++) {
    const sc = depthLerp(s0, s1, i / n);
    const [bx, by] = fencePt(sc, 0), [tx, ty] = fencePt(sc, height);
    ctx.lineWidth = Math.max(1, barW * sc);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    tops.push([tx, ty]);
    lows.push(fencePt(sc, 18));
  }
  ctx.lineWidth = 3;
  for (const rail of [tops, lows]) {
    ctx.beginPath();
    rail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
}

// far half: fence running back along the property line, the open gate leaf, far pillar.
// Drawn in two parts: whatever is further back than the mansion's front wall goes
// in before the mansion (so from the left the house hides it), the rest after.
function drawGateBack(part) {
  const sb = outScale(GATE_BACK_Y), sw = outScale(PAVE_BACK);       // sw: the depth of the front wall
  const run = (s0, s1, ...rest) => {                                // s0 near, s1 far
    if (part === 'far') { if (s1 < sw) drawFenceRun(Math.min(s0, sw), s1, ...rest); }
    else if (s0 > sw) drawFenceRun(s0, Math.max(s1, sw), ...rest);
  };
  solid(() => {
    run(sb, outScale(HORIZON), 105, 0.06, 2.5);
    run(depthLerp(sb, sb / 2, 0.06), depthLerp(sb, sb / 2, 0.55), 150, 0.025, 3);   // gate leaf, swung open
    if (part !== 'far') drawPillar(GATE_BACK_Y);
  });
}

// near half, drawn AFTER the people: the arch over the gateway and the near pillar
let gateFade = 1;   // the near pillar turns see-through while it hides the person you play
function drawGateFront() {
  const sb = outScale(GATE_BACK_Y), sf = outScale(GATE_FRONT_Y);
  const me = activeChar(), cb = charBounds(me);
  const px = seamX(GATE_FRONT_Y), pw = 50 * sf;
  const hidden = me.room === "street" && cb.x < px + pw / 2 && cb.x + cb.w > px - pw / 2;
  gateFade += ((hidden ? 0.35 : 1) - gateFade) * 0.15;
  ctx.globalAlpha = gateFade;
  solid(() => {
    ctx.strokeStyle = '#15151c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const [x, y] = fencePt(depthLerp(sb, sf, t), 172 + 62 * Math.sin(Math.PI * t));
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    const sm = depthLerp(sb, sf, 0.5), [rx, ry] = fencePt(sm, 250);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(rx, ry, 9 * sm, 0, Math.PI * 2); ctx.stroke();
    drawPillar(GATE_FRONT_Y);
  });
  ctx.globalAlpha = 1;
}

// a house across the street: left edge of its wall at x = hx, standing on ground y = gy, scale hs
function drawHouse(h, hx, gy, hs) {
  const w = h.w * hs, hh = h.h * hs, roof = h.roof * hs, top = gy - hh;
  solid(() => {
    ctx.fillStyle = '#14162a';
    ctx.fillRect(hx + w * 0.7, top - roof * 0.8, 34 * hs, roof * 0.6);          // chimney
    ctx.fillStyle = '#1c1f38';
    ctx.fillRect(hx, top, w, hh);
    poly([[hx - 24 * hs, top], [hx + w + 24 * hs, top], [hx + w / 2, top - roof]], '#14162a');
  });
  const dw = 70 * hs, dh = 150 * hs;                                             // front door
  ctx.fillStyle = '#101226';
  ctx.fillRect(hx + w * h.doorAt - dw / 2, gy - dh, dw, dh);
  const ww = 80 * hs, wh = 95 * hs, wy = gy - 170 * hs;                          // windows
  [0.15, 0.5, 0.85].forEach((f, i) => {
    const wx = hx + w * f - ww / 2;
    if (h.lit[i]) glow(() => { ctx.fillStyle = '#8a7548'; ctx.fillRect(wx, wy, ww, wh); });
    else { ctx.fillStyle = '#2a2d4a'; ctx.fillRect(wx, wy, ww, wh); }
    solid(() => {
      ctx.fillStyle = '#1c1f38';
      ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);
    });
  });
}

function drawWorld() {
  drawSkyBehindWorld();

  // ===== Front yard of the mansion (x < YARD_END) =====
  // lawn, running back past the house to the trees
  const yb = OUT_VPY + F * EYE / (YARD_BACK3 + 150);
  solid(() => poly([[-3000, yb], [seamX(yb), yb], [seamX(SCENE_H), SCENE_H], [-3000, SCENE_H]], '#24452a'));
  // from the 3D layout: the side yard beyond the corner (trees, side wall, stepping stones),
  // the fence running back along it, and the houses across the street with their yards
  renderYard(streetCam(camX), { backdrop: true });
  drawGateBack('far');

  drawMansion();
  drawGarageRoof();
  ctx.save();
  ctx.translate(GAR.x0, 0);
  drawGarage();
  ctx.restore();
  // bushes along the foundation (gap at the front steps)
  ctx.fillStyle = '#1b3a20';
  for (const bx of [170, 350, 530, 1112, 1250]) {      // (1112: clear of the basement window)
    ctx.beginPath(); ctx.ellipse(bx, 318, 44, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  // ===== The street (x >= YARD_END) =====
  // far sidewalk, road, curb, near sidewalk
  // street side of the property line (its edge follows the fence, in perspective)
  const streetBand = (y0, y1, color) =>
    poly([[seamX(y0), y0], [WORLD_W + 3000, y0], [WORLD_W + 3000, y1], [seamX(y1), y1]], color);
  // a strip of ground between world x X0 and X1, from ground y0 back to y1, in perspective
  const strip = (X0, X1, y0, y1, color) =>
    poly([[persp(X0, y0), y0], [persp(X1, y0), y0], [persp(X1, y1), y1], [persp(X0, y1), y1]], color);
  const FAR = WORLD_W + 3000;
  streetBand(HORIZON, HORIZON + 12, '#55576a');                       // far sidewalk
  strip(ROAD_START, FAR, HORIZON + 12, HORIZON + 15, '#8a8c98');      // far curb
  strip(ROAD_START, FAR, HORIZON + 15, PAVE_BACK - 6, '#2a2a33');     // road
  // sidewalk where the road ends, running along the fence
  strip(YARD_END, ROAD_START, HORIZON + 12, PAVE_BACK, '#7d7f8c');
  ctx.strokeStyle = '#6a6c78';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 9; i++) {                                       // slab joints, evenly spaced in depth
    const y = OUT_VPY + 1 / (1 / (HORIZON + 12 - OUT_VPY) + (1 / (PAVE_BACK - OUT_VPY) - 1 / (HORIZON + 12 - OUT_VPY)) * i / 9);
    ctx.beginPath(); ctx.moveTo(persp(YARD_END, y), y); ctx.lineTo(persp(ROAD_START, y), y); ctx.stroke();
  }
  strip(ROAD_START, ROAD_START + 10, HORIZON + 12, PAVE_BACK - 6, '#b0b0b8');   // curb at the road's end
  ctx.fillStyle = '#d8c24a';
  const kd = depthK(272);
  for (let X = ROAD_START + 60; X < WORLD_W + 600; X += 70) {          // lane dashes
    const x = persp(X, 272);
    if (x < camX + W + 40) ctx.fillRect(x, 270, 36 * kd, 4);
  }
  const car = carRect();
  ctx.save();
  ctx.translate(car.x + car.w, CAR.y);
  ctx.scale(-car.k, car.k);                                         // nose to the left: it pulled up from the right (intro.js)
  drawCar(0, 0);
  ctx.restore();
  if (state.carOpen) drawWorldItem('spraytan', carKitAt);          // Mom's spray tan kit, on the back seat
  strip(ROAD_START, FAR, PAVE_BACK - 6, PAVE_BACK, '#b0b0b8');       // near curb
  drawPaving();
  drawDriveway();
  for (const lx of LAMPS) drawLamp(lx);

  drawGateBack('near');
  drawIntroStreet();                                                // Norman, in the opening scene (intro.js)
}

// The sky is drawn in screen space, so undo the camera scroll while drawing it.
function drawSkyBehindWorld() {
  live(() => {
    ctx.save();
    ctx.translate(Math.round(camX), -Math.round(viewY));      // the sky stays put when the view tilts
    drawSky();
    ctx.restore();
  });
}

function streetLights(t) {
  const L = [];
  L.push({ x: moonScreenX() + camX, y: 60, r: 900, i: 0.14, c: MOON });
  for (const lx of LAMPS) {
    const g = lampGeom(lx);
    L.push({ x: g.x, y: g.top + 20 * g.sc, r: 300, i: 1.25, c: WARM });
    L.push({ x: persp(lx, 370), y: 370, r: 240, i: 0.6, c: WARM });   // pool of light on the sidewalk
  }
  MANSION_WINDOWS.forEach((wx, i) => {
    if (MANSION_LIT[i]) L.push({ x: wx + WIN_W / 2, y: 200, r: 230, i: 0.55, c: WARM });
  });
  UPPER_WINDOWS.forEach((wx, i) => {
    if (UPPER_LIT[i]) L.push({ x: wx + UPPER_W / 2, y: UPPER_Y + UPPER_H * 0.6, r: 200, i: i === UPPER_OPEN ? 0.8 : 0.5, c: WARM });
  });
  if (state.frontDoorOpen) L.push({ x: DOOR.x + DOOR.w / 2, y: 260, r: 320, i: 1.0, c: WARM });
  for (const lx of GAR_LAMPS) L.push({ x: GAR.x0 + lx, y: 182, r: 190, i: 0.8 * flicker(13 + lx, t), c: WARM });
  const go = garageOpenness();
  if (go > 0) L.push({ x: GAR.x0 + GDOOR.x + GDOOR.w / 2, y: 240, r: 300, i: 0.55 * go, c: WARM });
  return L;
}

rooms.street = {
  label: 'Outside', left: GAR.x0 - 130, width: WORLD_W, draw: drawWorld, drawFront: drawGateFront, lights: streetLights,
  ambient: [0.30, 0.33, 0.50], fog: 1,
  floor: { top: 335, bottom: 392, vpY: OUT_VPY },
  spots: [
    { name: 'Front door', x: DOOR.x, y: DOOR.y, w: DOOR.w, h: DOOR.h,
      walkX: DOOR.x + DOOR.w / 2, walkY: 337,
      desc: "The mansion's front door. It's enormous.", verbs: frontDoorVerbs, suggest: () => state.frontDoorOpen ? 'Go' : 'Open' },
    { name: 'Open window', x: UPPER_WINDOWS[UPPER_OPEN] - 8, y: UPPER_Y - 8, w: UPPER_W + 16, h: UPPER_H + 30,
      walkX: UPPER_WINDOWS[UPPER_OPEN] + UPPER_W / 2, walkY: 337, fromTop: true, suggest: 'Go',
      desc: "One of the upstairs windows is wide open, and the light's on. Is that... a drum solo?",
      verbs: { 'Go': goInWindow,
               'Open': me => say(me, "It's already open. That's the good news."),
               'Close': me => say(me, "Close our only way in? No way."),
               'Pick up': me => say(me, "It's a window.") } },
    { name: 'Keycard reader', x: READER.x - 14, y: READER.y - 20, w: 28, h: 40,
      walkX: READER.x - 50, walkY: 337, suggest: 'Push',
      get desc() { return state.frontDoorLocked ? "A keycard reader. Its little red light means the door is locked." : "A keycard reader, where the doorbell should be. Fancy."; },
      verbs: readerVerbs('front') },
    basementWindowSpot,
    itemSpot('spraytan', carKitAt, () => ({ x: CAR.X + 250, y: 340 }), { gone: () => !!state.taken.spraytan || !state.carOpen }),
    { name: 'Car', get x() { return carRect().x; }, get y() { return carRect().y; },
      get w() { return carRect().w; }, get h() { return carRect().h; }, walkX: CAR.X + 220, walkY: 340,
      desc: "Our car. Somebody left a juice box on the dashboard again.",
      verbs: { 'Open': openCar, 'Pull': openCar,
               'Close': me => { if (!state.carOpen) say(me, "It's already closed."); else setState({ carOpen: false }); },
               'Unlock': me => say(me, "It isn't locked. Dad never locks it.") } },
    { name: 'Side yard', x: MANSION_RIGHT + 2, y: 130,
      get w() { return Math.max(8, seamX(300) - MANSION_RIGHT - 10); }, h: 334 - 130,
      walkX: (MANSION_RIGHT + YARD_END) / 2, walkY: 336,
      desc: "A strip of lawn runs down the side of the house.",
      verbs: { 'Go': me => startTurn(me, 'side') } },
    { name: 'Garage door', x: GAR.x0 + GDOOR.x, y: GDOOR.y, w: GDOOR.w, h: GDOOR.h,
      walkX: GAR.x0 + GDOOR.x + GDOOR.w / 2, walkY: 337,
      suggest: () => state.garageOpen ? 'Close' : 'Open',
      get desc() { return state.garageOpen ? "The garage is open. Bikes, boxes, and the lawnmower." : "The garage door. It's closed."; },
      verbs: { 'Open': me => setGarage(me, true), 'Close': me => setGarage(me, false),
               'Turn on': me => setGarage(me, true), 'Turn off': me => setGarage(me, false),
               'Push': me => setGarage(me, true), 'Pull': me => setGarage(me, false),
               'Go': me => say(me, state.garageOpen ? "Nothing in there I need right now." : "It's closed."),
               'Pick up': me => say(me, "It's a garage door.") } },
    { name: 'Garage', x: GAR.x0, y: 0, w: GAR_W, h: 322,
      desc: "The garage. Big enough for two cars and a lot of junk." },
    { name: 'Mansion', x: 0, y: 0, w: MANSION_RIGHT, h: 322,
      desc: "The Miller mansion. It's even bigger up close." },
  ],
};
