// The panel at the bottom (verbs, portraits, inventory), speech, and the Switch window.

// ---------- UI (drawn on the ui canvas, on top of the WebGL scene) ----------
function verbAt(mx, my) {
  if (inRect({ x: mx, y: my }, DANCE_BTN)) return 'Dance';
  if (my < VERB_Y || my >= VERB_Y + VERB_ROW_H * VERB_ROWS || mx < VERB_X || mx >= VERB_X + VERB_COL_W * VERB_COLS) return null;
  const col = Math.floor((mx - VERB_X) / VERB_COL_W);
  const row = Math.floor((my - VERB_Y) / VERB_ROW_H);
  return VERBS[row] && VERBS[row][col] ? VERBS[row][col] : null;
}
function portraitX(i) { return SIDE_X + 28 + i * PORTRAIT_STEP; }
function portraitAt(mx, my) {
  for (let i = 0; i < characters.length; i++) if (Math.hypot(mx - portraitX(i), my - PORTRAIT_Y) <= PORTRAIT_R + 3) return i;
  return -1;
}

// the verb that most likely makes sense for a thing (lit up on hover; right-click does it)
const SUGGEST_ORDER = ['Talk to', 'Open', 'Go', 'Read', 'Push', 'Turn on'];
function suggestVerb(t) {
  if (characters.includes(t)) return t === activeChar() ? 'What is' : 'Talk to';
  if (t.npc && isKO(t.npc) && t.koVerbs && t.koVerbs.Loot && (!t.lootLeft || t.lootLeft())) return 'Loot';   // (out cold, with something on them: knockout.js)
  if (t.suggest) return typeof t.suggest === 'function' ? t.suggest() : t.suggest;
  const v = t.verbs || {};
  for (const k of SUGGEST_ORDER) if (v[k]) return k;
  return 'What is';
}

function panelRRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}
// a sunken box in the wood, with a thin lit edge along its bottom
function insetBox(g, x, y, w, h, r) {
  panelRRect(g, x, y + 1, w, h, r); g.strokeStyle = 'rgba(240,190,120,0.22)'; g.lineWidth = 1.5; g.stroke();
  panelRRect(g, x, y, w, h, r); g.fillStyle = 'rgba(8,4,2,0.45)'; g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.65)'; g.lineWidth = 2; g.stroke();
}
// the wood-and-brass panel is the same every frame: draw it once
let panelBg = null;
function buildPanelBg() {
  const cv = document.createElement('canvas'), ph = H - SCENE_H;
  cv.width = W; cv.height = ph;
  const g = cv.getContext('2d');
  const wood = g.createLinearGradient(0, 0, 0, ph);
  wood.addColorStop(0, '#3c2515'); wood.addColorStop(1, '#1c1009');
  g.fillStyle = wood; g.fillRect(0, 0, W, ph);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 80; i++) {                                   // wood grain
    const y = rnd() * ph, al = 0.05 + rnd() * 0.09, amp = 1 + rnd() * 3, fr = 0.003 + rnd() * 0.01, p0 = rnd() * 6;
    g.strokeStyle = rnd() < 0.6 ? 'rgba(0,0,0,' + al + ')' : 'rgba(255,190,130,' + al * 0.45 + ')';
    g.lineWidth = 1 + rnd() * 1.5;
    g.beginPath();
    for (let x = 0; x <= W; x += 12) { const yy = y + Math.sin(x * fr + p0) * amp; if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
    g.stroke();
  }
  const brass = g.createLinearGradient(0, 0, 0, 7);               // brass rail along the top
  brass.addColorStop(0, '#f6dc96'); brass.addColorStop(0.45, '#c09040'); brass.addColorStop(1, '#4e3210');
  g.fillStyle = brass; g.fillRect(0, 0, W, 7);
  insetBox(g, 170, 13, 620, 30, 9);                                // sentence plaque
  insetBox(g, 6, VERB_Y - SCENE_H - 3, VERB_X + VERB_COL_W * VERB_COLS - 2, VERB_ROW_H * VERB_ROWS + 2, 10);   // verbs
  insetBox(g, SIDE_X - 6, VERB_Y - SCENE_H - 3, W - SIDE_X, VERB_ROW_H * VERB_ROWS + 2, 10);           // family + inventory
  for (let r = 0; r < INV.rows; r++) for (let c = 0; c < INV.cols; c++) {                  // inventory slots
    const x = INV.x + c * (INV.w + INV.gap), y = INV.y - SCENE_H + r * (INV.h + INV.gap);
    panelRRect(g, x, y, INV.w, INV.h, 6);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.fill();
    g.strokeStyle = 'rgba(200,150,80,0.28)'; g.lineWidth = 1; g.stroke();
  }
  for (const [x, y] of [[12, 22], [W - 12, 22], [12, ph - 10], [W - 12, ph - 10]]) {       // brass rivets
    const rv = g.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4);
    rv.addColorStop(0, '#fbe6a8'); rv.addColorStop(1, '#6a4818');
    g.fillStyle = rv; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
  }
  return cv;
}

// The panel is painted into its own canvas and only repainted when something on it changes;
// the pulsing glow on the suggested verb is drawn on top every frame.
let panelCache = null, panelKey = null;
const verbHalos = new Map();
function verbCell(v) {
  for (let r = 0; r < VERBS.length; r++) {
    const c = VERBS[r].indexOf(v);
    if (c >= 0) return { bx: VERB_X + c * VERB_COL_W, by: VERB_Y + r * VERB_ROW_H };
  }
  return null;
}
// a verb's soft golden glow, blurred once and kept as a picture (shadowBlur every frame is slow)
function verbHalo(v) {
  if (verbHalos.has(v)) return verbHalos.get(v);
  const cv = document.createElement('canvas'), pad = 24;
  cv.width = VERB_COL_W + pad * 2; cv.height = VERB_ROW_H + pad * 2;
  const g = cv.getContext('2d');
  g.font = UI_FONT(20); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,190,80,0.9)'; g.shadowBlur = 10;
  g.fillStyle = '#ffd77a';
  g.fillText(v, cv.width / 2, cv.height / 2);
  const h = { cv, pad };
  verbHalos.set(v, h);
  return h;
}
function drawUI() {
  const target = hoverChar || hoverSpot;
  const hint = target ? suggestVerb(target) : null;
  let verbText = currentVerb === 'Go' && target ? 'Go to' : currentVerb, objText = target ? target.name : '';
  if (hoverPortrait >= 0) {
    const c = characters[hoverPortrait];
    verbText = hoverPortrait === activeIdx ? 'Playing as' : 'Switch to';
    objText = c.name + '  \u00b7  ' + rooms[c.room].label;
  } else if (giveItemId) {                                       // Give the towel to ... / Use the towel with ...
    verbText = heldVerb;
    objText = ITEMS[giveItemId].name + (heldVerb === 'Use' ? ' with' : ' to') + (target ? ' ' + target.name : '');
  } else if (hoverInv >= 0) {
    objText = ITEMS[activeChar().items[hoverInv]].name;
  }
  const key = [currentVerb, hoverVerb, hint, hoverPortrait, activeIdx, verbText, objText, hoverInv, giveItemId, heldVerb, activeChar().items.join(','), activeChar().quarters, activeChar().airbuds].join('|');
  if (!panelCache) panelCache = makeLayer(W, H);
  if (key !== panelKey) {
    panelKey = key;
    const saved = ctx;
    ctx = panelCache.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    paintPanel(hint, verbText, objText);
    ctx = saved;
  }
  ctx.drawImage(panelCache, 0, SCENE_H, W, H - SCENE_H, 0, SCENE_H, W, H - SCENE_H);
  const cell = hint && verbCell(hint);
  if (cell) {                                                      // the suggested verb glows and pulses
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 1000 * 4);
    panelRRect(ctx, cell.bx + 5, cell.by + 6, VERB_COL_W - 10, VERB_ROW_H - 12, 9);
    ctx.strokeStyle = 'rgba(255,205,100,' + (0.35 + 0.45 * pulse) + ')';
    ctx.lineWidth = 2; ctx.stroke();
    const h = verbHalo(hint);
    ctx.globalAlpha = 0.45 + 0.55 * pulse;
    ctx.drawImage(h.cv, cell.bx - h.pad, cell.by - h.pad);
    ctx.globalAlpha = 1;
    ctx.font = UI_FONT(20); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd77a';
    ctx.fillText(hint, cell.bx + VERB_COL_W / 2, cell.by + VERB_ROW_H / 2);
  }
}
function paintPanel(hint, verbText, objText) {
  if (!panelBg) panelBg = buildPanelBg();
  ctx.drawImage(panelBg, 0, SCENE_H);
  ctx.textBaseline = 'middle';

  // sentence line: the verb in gold, the thing in cream
  const sy = SENTENCE_Y + 28;
  ctx.font = UI_FONT(21);
  const vw = ctx.measureText(verbText).width, ow = objText ? ctx.measureText(' ' + objText).width : 0;
  let x = W / 2 - (vw + ow) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffcf6a'; ctx.fillText(verbText, x, sy);
  if (objText) { ctx.fillStyle = '#f3e6c8'; ctx.fillText(' ' + objText, x + vw, sy); }
  if (hint && hint !== currentVerb && currentVerb === 'Go') {
    ctx.font = UI_FONT(12);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(243,230,200,0.5)';
    ctx.fillText('right-click: ' + hint, 780, sy + 1);
  }

  // verbs
  ctx.font = UI_FONT(20);
  ctx.textAlign = 'center';
  for (let r = 0; r < VERBS.length; r++) {
    for (let c = 0; c < VERBS[r].length; c++) {
      const v = VERBS[r][c];
      const bx = VERB_X + c * VERB_COL_W, by = VERB_Y + r * VERB_ROW_H;
      const cx = bx + VERB_COL_W / 2, cy = by + VERB_ROW_H / 2;
      const chosen = v === currentVerb, hovered = v === hoverVerb, hinted = v === hint;
      if (chosen || hovered) {
        panelRRect(ctx, bx + 5, by + 6, VERB_COL_W - 10, VERB_ROW_H - 12, 9);
        ctx.fillStyle = chosen ? '#5e3c1c' : 'rgba(255,205,110,0.14)';
        ctx.fill();
        if (chosen) { ctx.strokeStyle = '#d6a54a'; ctx.lineWidth = 1.5; ctx.stroke(); }
      }
      if (hinted) {
        // drawn every frame on top (drawUI)
      } else {
        ctx.fillStyle = chosen ? '#fff3d0' : hovered ? '#ffe3a0' : '#cdb78c';
        ctx.fillText(v, cx, cy);
      }
    }
  }

  // family portraits: click one to play as that person
  characters.forEach((c, i) => {
    const px = portraitX(i), py = PORTRAIT_Y, active = i === activeIdx, hov = i === hoverPortrait;
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, PORTRAIT_R, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(px, py - 8, 2, px, py, PORTRAIT_R);
    bg.addColorStop(0, active || hov ? '#6a4a30' : '#4a3222'); bg.addColorStop(1, '#1c120a');
    ctx.fillStyle = bg; ctx.fill();
    ctx.clip();
    const d = c.dims, s = 0.72, headUp = d.footH + d.shin + d.thigh + d.body + 2 + d.head;
    drawCharacter(c, { x: px, y: py + headUp * s + 5, scale: s, still: true, depth: 'toward', solo: true });
    if (!active && !hov) { ctx.fillStyle = 'rgba(20,10,5,0.35)'; ctx.fillRect(px - PORTRAIT_R, py - PORTRAIT_R, PORTRAIT_R * 2, PORTRAIT_R * 2); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(px, py, PORTRAIT_R, 0, Math.PI * 2);
    ctx.save();
    if (active) { ctx.shadowColor = 'rgba(255,200,90,0.8)'; ctx.shadowBlur = 10; }
    ctx.strokeStyle = active ? '#ffd36b' : hov ? '#f3e6c8' : '#8a6a3a';
    ctx.lineWidth = active ? 3 : 2;
    ctx.stroke();
    ctx.restore();
  });

  // Dance button
  const dh = hoverVerb === 'Dance';
  panelRRect(ctx, DANCE_BTN.x, DANCE_BTN.y, DANCE_BTN.w, DANCE_BTN.h, 9);
  ctx.fillStyle = dh ? '#5e3c1c' : 'rgba(0,0,0,0.3)'; ctx.fill();
  ctx.strokeStyle = dh ? '#d6a54a' : 'rgba(200,150,80,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = UI_FONT(15); ctx.textAlign = 'center';
  ctx.fillStyle = dh ? '#ffe3a0' : '#cdb78c';
  ctx.fillText('\u266a Dance', DANCE_BTN.x + DANCE_BTN.w / 2, DANCE_BTN.y + DANCE_BTN.h / 2 + 1);

  // what's in the pockets of the person you're playing
  activeChar().items.forEach((id, i) => {
    const x = INV.x + (i % INV.cols) * (INV.w + INV.gap), y = INV.y + Math.floor(i / INV.cols) * (INV.h + INV.gap);
    if (i === hoverInv || id === giveItemId) {
      panelRRect(ctx, x, y, INV.w, INV.h, 6);
      ctx.fillStyle = 'rgba(255,205,110,0.16)'; ctx.fill();
      ctx.strokeStyle = '#d6a54a'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    drawItemArt(id, x + INV.w / 2, y + INV.h - 5, 0.8);
    if (id === 'quarter' && activeChar().quarters > 1) {                  // how many (quarters.js)
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.lineWidth = 3; ctx.strokeStyle = '#1a1008'; ctx.strokeText('x' + activeChar().quarters, x + INV.w - 4, y + INV.h - 4);
      ctx.fillStyle = '#ffe3a0'; ctx.fillText('x' + activeChar().quarters, x + INV.w - 4, y + INV.h - 4);
    }
  });
}

// little arrow over the person you're playing
function drawMarker(c) {
  const x = c.x - camX, top = c.y + viewY - (rideLift(c) + c.dims.height) * charScale(c) - 10;
  ctx.fillStyle = '#ffe14d';
  ctx.beginPath();
  ctx.moveTo(x - 7, top - 8);
  ctx.lineTo(x + 7, top - 8);
  ctx.lineTo(x, top);
  ctx.closePath();
  ctx.fill();
}

// what comes out through a gag: every word a "mmf", as loud as it was meant
function muffled(text) {
  return text.replace(/\(.*?\)/g, '').replace(/[A-Za-z'*-]+/g, w => {
    const n = Math.max(2, Math.min(5, w.replace(/[^A-Za-z]/g, '').length)), m = 'M' + 'm'.repeat(n - 2) + 'f';
    return w === w.toUpperCase() && /[A-Z]{2}/.test(w) ? m.toUpperCase() : m;
  }).replace(/\s+/g, ' ').trim() || 'Mmmf!';
}
function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) { lines.push(line); line = w; }
    else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

// Comic-strip speech balloons: a dark box with a border in the speaker's colour, and a tail
// pointing at their head. They're laid out together, so a balloon keeps off everyone's face
// (whoever's answering should be seen saying it), off other balloons, and off anything the
// room wants kept in view (bubbleKeepClear: a volleyball in the air, say). Above the head if
// it fits; else nudged sideways or higher; else beside the head.
const BUBBLE = { lineH: 22, padX: 12, padY: 8, tail: 16, charW: 12, r: 10 };   // bold 20px Courier New: 12px a letter
function faceRect(c) {                          // the head, on screen: [x0, y0, x1, y1]
  if (c.underCart) return cartRiderFace(c);     // (hidden: it comes from the cart, penthouse.js)
  if (c.inVent) return ventFace(c);             // (or from a vent: vents.js)
  if (isDown(c)) { const b = charBounds(c); return [b.x - camX, b.y + viewY, b.x + b.w - camX, b.y + b.h + viewY]; }
  const s = charScale(c), hd = c.dims.head, x = c.x - camX;
  const top = c.y + viewY - (rideLift(c) + (c.lift || 0) + c.dims.height) * s;
  return [x - (hd + 8) * s, top - 12 * s, x + (hd + 8) * s, top + (2 * hd + 10) * s];
}
function overlapArea(a, b) {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? w * h : 0;
}
function drawSpeeches(people) {
  const talkers = people.filter(c => c.speech).sort((a, b) => (a.speechAt || 0) - (b.speechAt || 0));
  if (!talkers.length) return;
  const room = activeChar().room;
  const faces = people.map(c => [c, faceRect(c)]);
  const keep = [];
  for (const f of bubbleKeepClear) keep.push(...f(room));
  const placed = [];
  const { lineH, padX, padY, tail, charW } = BUBBLE;
  for (const c of talkers) {
    const f = faces.find(p => p[0] === c)[1], hx = (f[0] + f[2]) / 2, hy = f[1] + 6, fy = (f[1] + f[3]) / 2;
    let best = null;
    const kept = c.bubble && c.bubble.at === c.speechAt && c.bubble.text === c.speech ? c.bubble : null;   // once placed, a balloon stays put (next to its speaker) until it's gone
    if (kept) best = { x: clamp(hx + kept.dx, 6, W - 6 - kept.bw), y: clamp(hy + kept.dy, 6, SCENE_H - 6 - kept.bh), lines: kept.lines, bw: kept.bw, bh: kept.bh };
    else for (const wrap of [32, 22]) {                                     // the usual shape, or narrower and taller
      const lines = wrapText(c.speech, wrap);
      const bw = Math.max(...lines.map(l => l.length)) * charW + padX * 2, bh = lines.length * lineH + padY * 2;
      const fit = (x, y) => [clamp(x, 6, W - 6 - bw), clamp(y, 6, SCENE_H - 6 - bh)];
      const cands = [], up = hy - tail - bh, narrow = wrap < 32 ? 40 : 0;
      for (const lift of [0, 40, 80, 120]) for (const dx of [0, -0.3, 0.3, -0.6, 0.6, -0.9, 0.9, -1.2, 1.2]) cands.push([hx - bw / 2 + dx * bw, up - lift, Math.abs(dx) * 60 + lift]);
      for (const side of [-1, 1]) for (const dy of [0, -0.4, 0.4, -0.8]) cands.push([side < 0 ? f[0] - tail - bw : f[2] + tail, fy - bh / 2 + dy * bh, 90 + Math.abs(dy) * 40]);
      for (const [cx, cy, pen] of cands) {
        const [x, y] = fit(cx, cy), r = [x - 3, y - 3, x + bw + 3, y + bh + 3];
        let cost = pen + narrow + Math.abs(x - cx) * 0.5 + Math.abs(y - cy) * 0.5;
        for (const [p, fr] of faces) cost += overlapArea(r, fr) * (p === c ? 3 : p.speech ? 4 : 1.5);   // most of all, the faces of people talking
        for (const k of keep) cost += overlapArea(r, k) * 2;
        for (const q of placed) cost += overlapArea(r, q) * 6;          // text over text is the worst
        // a long tail is clumsy; a balloon nearer someone else's head than the speaker's looks like theirs
        const { base, tip } = balloonTail(x, y, bw, bh, f, hx, hy, fy), mx = (base[0][0] + base[1][0]) / 2, my = (base[0][1] + base[1][1]) / 2;
        const mine = Math.hypot(tip[0] - mx, tip[1] - my);
        cost += mine * 0.6;
        for (const [p, fr] of faces) if (p !== c && Math.hypot((fr[0] + fr[2]) / 2 - mx, (fr[1] + fr[3]) / 2 - my) < Math.hypot(hx - mx, fy - my)) cost += 3000;
        if (!best || cost < best.cost) best = { x, y, cost, lines, bw, bh };
      }
    }
    if (!kept) c.bubble = { at: c.speechAt, text: c.speech, dx: best.x - hx, dy: best.y - hy, lines: best.lines, bw: best.bw, bh: best.bh };
    placed.push([best.x - 4, best.y - 4, best.x + best.bw + 4, best.y + best.bh + 4]);
    drawBalloon(c, best.lines, best.x, best.y, best.bw, best.bh, f, hx, hy, fy);
  }
}
// the tail: from the box edge nearest the head, all the way to the head (so it's plain who's talking)
function balloonTail(bx, by, bw, bh, f, hx, hy, fy) {
  const r = BUBBLE.r, x1 = bx + bw, y1 = by + bh, hw = (f[2] - f[0]) / 2;
  if (y1 <= hy - 2) { const tx = clamp(hx, bx + 20, x1 - 20); return { base: [[tx - 9, y1], [tx + 9, y1]], tip: [hx, Math.max(hy - 2, y1 + 6)] }; }
  const ty = clamp(fy, by + r + 9, y1 - r - 9);
  if (x1 <= hx) return { base: [[x1, ty - 9], [x1, ty + 9]], tip: [Math.max(hx - hw * 0.55, x1 + 6), fy - 4] };
  if (bx >= hx) return { base: [[bx, ty - 9], [bx, ty + 9]], tip: [Math.min(hx + hw * 0.55, bx - 6), fy - 4] };
  const tx = clamp(hx, bx + 20, x1 - 20);                                // squeezed: below the head
  return { base: [[tx - 9, by], [tx + 9, by]], tip: [hx, Math.min(f[3] - 6, by - 6)] };
}
function drawBalloon(c, lines, bx, by, bw, bh, f, hx, hy, fy) {
  const color = c.speechColor || c.colors.shirt;
  const { lineH, padY, r } = BUBBLE, x1 = bx + bw, y1 = by + bh;
  const { base, tip } = balloonTail(bx, by, bw, bh, f, hx, hy, fy);
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(bx + r, by); ctx.arcTo(x1, by, x1, y1, r); ctx.arcTo(x1, y1, bx, y1, r); ctx.arcTo(bx, y1, bx, by, r); ctx.arcTo(bx, by, x1, by, r); ctx.closePath();
    ctx.moveTo(base[0][0], base[0][1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(base[1][0], base[1][1]); ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round';
  // outline round box and tail as one: a double-width stroke, then the fill over its inner half
  shape(); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = 'rgb(14, 12, 22)'; ctx.fill('nonzero');
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = color;
  lines.forEach((ln, i) => ctx.fillText(ln, bx + bw / 2, by + padY + (i + 1) * lineH - 2));
  ctx.restore();
}

let speechSeq = 0;
function say(c, text) {
  if (c.tied) text = muffled(text);              // gagged (escape.js)
  c.speech = text;
  c.speechAt = ++speechSeq;                     // newer balloons are laid out after older ones
  c.speechTimer = 2.2 + text.length * 0.05;
}

// ---------- Switch character modal ----------
let switchOpen = false;
let hoverCard = -1;
const PANEL = { x: 90, y: 60, w: 780, h: 420 };
const CARD_W = 136, CARD_H = 290, CARD_GAP = 12, CARD_Y = 122;

function cardRect(i) {
  const total = characters.length * CARD_W + (characters.length - 1) * CARD_GAP;
  return { x: (W - total) / 2 + i * (CARD_W + CARD_GAP), y: CARD_Y, w: CARD_W, h: CARD_H };
}

function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

function cardAt(mx, my) {
  for (let i = 0; i < characters.length; i++) if (inRect({ x: mx, y: my }, cardRect(i))) return i;
  return -1;
}

function drawSwitchModal() {
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1a1426';
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  ctx.strokeStyle = '#c86bfa';
  ctx.lineWidth = 3;
  ctx.strokeRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px "Courier New", monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Who do you want to play as?', W / 2, PANEL.y + 32);

  characters.forEach((c, i) => {
    const r = cardRect(i);
    const isActive = i === activeIdx, isHover = i === hoverCard;
    ctx.fillStyle = isHover ? '#3a2f50' : '#261e34';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = isHover ? '#ffe14d' : isActive ? '#ffffff' : '#4a3d60';
    ctx.lineWidth = isHover || isActive ? 3 : 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);

    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    drawCharacter(c, { x: r.x + r.w / 2, y: r.y + 220, scale: 1, still: true, solo: true });
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = c.colors.shirt;
    ctx.fillText(c.name, r.x + r.w / 2, r.y + 244);
    ctx.font = '13px "Courier New", monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText(isActive ? '(playing now)' : rooms[c.room].label, r.x + r.w / 2, r.y + 268);
  });

  ctx.font = '15px "Courier New", monospace';
  ctx.fillStyle = '#888';
  ctx.fillText('Click a person - or press Esc / click outside to cancel', W / 2, PANEL.y + PANEL.h - 22);
}

function openSwitch() {
  switchOpen = true;
  hoverCard = cardAt(mouse.x, mouse.y);
  hoverVerb = null; hoverChar = null; hoverSpot = null;
}

function chooseCharacter(i) {
  switchOpen = false;
  hoverCard = -1;
  giveItemId = null;
  if (i !== activeIdx) {
    activeIdx = i;
    snapCamera();
    say(characters[i], "OK, I'm on it!");
  }
  currentVerb = 'Go';
  updateHover();
}
