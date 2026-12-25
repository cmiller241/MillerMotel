// Knockout gas. Harold keeps a bag of it in Room 4 (it can only be taken while he's not
// watching). Put it in the air-return vent in the basement and, a moment later, the gas has
// gone through the whole motel: everyone inside (the clerk, the guard, the guests, and any
// of the family who are indoors, the one who used it included, and the two men up in the penthouse) is out
// cold for five minutes. (A countdown shows how long is left: escape.js.)
// People outside (the street, the yard, the pool) aren't touched. But the gas hangs about
// till it wears off (a haze along the floors: drawGasHaze): anyone who comes inside meanwhile
// drops off too. Unless they're wearing the gas mask from the security office (c.masked): with
// that on, you can walk round the motel while everyone else snores. While someone's out, they
// can't stop you taking things they wouldn't let you have before.
//
// Someone knocked out has c.koUntil (game seconds): they lie on the floor (drawCharacter),
// snore (drawSnores), can't walk or do anything, and come round when it runs out.

const KO_SECONDS = 300;
let koEndsAt = 0;                      // when the gas wears off (for the countdown: escape.js)
const KO_DELAY = 2600;                 // ms from the gas going in to the motel dropping off
const HOTEL_ROOMS = ['foyer', 'upstairs', 'motel', 'room3', 'room4', 'room6', 'basement', 'kitchen', 'floor3', 'penthouse', 'lab', 'security', 'room12', 'roof'];   // indoors

function isKO(c) { return !!c && c.koUntil != null && tNow < c.koUntil; }
// on the floor and going nowhere: out cold, or tied up and gagged by the men in black (escape.js)
function isDown(c) { return isKO(c) || !!(c && c.tied); }
// is n there, and awake, to see what you're doing in that room?
function watching(n, room) { return n.room === room && !isKO(n); }

const KO_WAKE = {
  Clerk: "Whuh-- I was NOT asleep. I was resting my eyes. Professionally.",
  'Security guard': "...I saw nothing. I mean: nothing happened. I was watching. With my eyes shut.",
  Painter: "I dreamed I was a dog. Then I dreamed the dog was dreaming me. Then I woke up. Or did I.",
  Harold: "Mm? Goodness. I must have dozed off in the middle of Leviticus. Happens to the best of us.",
  Rocker: "WHOA. Best. Nap. EVER.",
  Skye: "Whoa. Did I just nap? Coach is gonna make me run lines for that.",
  'Man in black': "Wha-- Who turned out the lights?! ...Somebody check on the dog.",
  'Short man in black': "I wasn't asleep. I was... guarding. With my eyes.",
};
let koWakeN = 0;
const KO_FAMILY_WAKE = ["Wha...? How long was I out?", "Ugh. My head. Did I miss anything?", "...Five more minutes. Wait. Where am I?"];

function gasVent(me, item) {
  if (!item) { say(me, "It's a vent. It pulls the air in from down here and sends it all over the motel."); return; }
  if (item !== 'kogas') { say(me, "I'm not stuffing a " + ITEMS[item].name.toLowerCase() + " in the vent."); return; }
  me.items.splice(me.items.indexOf('kogas'), 1);
  setState({ ventGassed: true });
  gasStartAt = tNow;
  playSpray();
  say(me, "Into the vent you go... *fsssssssss*. Huh. That smells like... lavender... and...");
  setTimeout(knockOutHotel, KO_DELAY);
}

let gasStartAt = -1;                    // when it went into the vent (the haze: drawGasHaze)
// someone breathing it in: is there gas where they are, and nothing over their face?
function breathesGas(c) { return HOTEL_ROOMS.includes(c.room) && !isKO(c) && !c.masked && c !== PHONE_VOICE; }
function dropOff(c, until) {
  c.koUntil = until;
  c.koSide = c.facing || 1;
  c.targetX = c.targetY = null; c.path = c.path3 = null; c.onArrive = null; c.walkPhase = 0; c.depthDir = null;
  c.danceUntil = 0;
  if (characters.includes(c)) c.pose = null;
  if (c.pianist) stopPiano(c, true);
  c.speech = null;
}
function knockOutHotel() {
  const until = tNow + KO_SECONDS;
  koEndsAt = until;
  const out = [...characters, ...NPCS].filter(breathesGas);
  for (const c of characters) if (out.includes(c) && c.carrying) unstack(c);
  for (const c of out) dropOff(c, until);
  // the guard lets go of anyone he's got hold of, and gives up the chase when he comes round
  if (out.includes(GUARD) && ['chase', 'caught', 'alert'].includes(GUARD.mode)) {
    if (GUARD.mode === 'caught' && GUARD.target) GUARD.target.held = false;
    GUARD.mode = 'return';
  }
  if (out.includes(SKYE)) { VB.rally = false; VB.flights.length = 0; for (const c of characters) c.pose = null; }   // the rally's over
  if (elevatorPanel && isKO(elevatorPanel.me)) { elevatorPanel = null; hoverElevBtn = null; }
  const me = activeChar();
  if (isKO(me)) say(me, "So... sleepy...");
  sceneChanged();
}
// everyone on someone's shoulders comes down first (top one first)
function unstack(base) {
  let top = base;
  while (top.carrying) top = top.carrying;
  while (top !== base) { const below = top.carriedBy; setDown(top); top = below; }
}

// every frame: anyone whose two minutes are up comes round; and while the gas is still about, anyone
// who walks into it (or takes their mask off in it) drops off, till it clears
function updateKnockout() {
  let woke = false;
  for (const c of characters) if (c.masked && !hasItem(c, 'gasmask')) c.masked = false;   // (handed it over)
  if (tNow < koEndsAt && !cutscene) {
    const late = [...characters, ...NPCS].filter(c => breathesGas(c) && !c.carriedBy);
    for (const c of late) {
      if (c.carrying) unstack(c);
      dropOff(c, koEndsAt);
      if (c === GUARD && ['chase', 'caught', 'alert'].includes(GUARD.mode)) { if (GUARD.mode === 'caught' && GUARD.target) GUARD.target.held = false; GUARD.mode = 'return'; }
      if (c === activeChar()) say(c, "*sniff*... Lavender...? So... sleepy...");
    }
    if (late.length) sceneChanged();
  }
  for (const c of [...characters, ...NPCS]) {
    if (c.koUntil == null || tNow < c.koUntil) continue;
    c.koUntil = null;
    woke = true;
    if (c === CLERK && CLERK.mode !== 'desk') clerkGoBack();
    if (characters.includes(c)) say(c, KO_FAMILY_WAKE[koWakeN++ % KO_FAMILY_WAKE.length]);
    else if (KO_WAKE[c.name]) say(c, KO_WAKE[c.name]);
  }
  if (woke) sceneChanged();
}

// lying on the floor, head one way or the other (opts as drawCharacter's)
function koBodySize(c) { const d = c.dims; return { H: d.height, hw: d.body / 2 + d.armW + 2 }; }
function drawKnockedOut(c, opts) {
  const x = opts.x ?? c.x, y = opts.y ?? c.y, s = opts.scale ?? charScale(c), f = c.koSide || 1;
  const { H, hw } = koBodySize(c);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y, H * 0.55 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(x, y);
  ctx.rotate(-f * Math.PI / 2);
  drawCharacter(c, { still: true, ko: true, fresh: true, noShadow: true, solo: true, x: f * hw * s, y: H * s / 2, scale: s });
  if (c.tied) drawRopes(c, f * hw * s, H * s / 2, s);
  ctx.restore();
}
// tied up: rope round the ankles, the knees, the arms and the middle, and a gag over the mouth.
// (Drawn in the lying person's own frame: as if they were standing, feet at (x, y).)
function drawRopes(c, x, y, s) {
  const d = c.dims, TR = torsoRadii(d), hip = d.footH + d.shin + d.thigh;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const band = (h, half, th) => {
    ctx.fillStyle = '#c8a868'; ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 1.2;
    ctx.fillRect(-half, -h - th / 2, half * 2, th); ctx.strokeRect(-half, -h - th / 2, half * 2, th);
    for (let k = -half + 3; k < half; k += 5) { ctx.beginPath(); ctx.moveTo(k, -h - th / 2); ctx.lineTo(k + 3, -h + th / 2); ctx.stroke(); }   // the twist of the rope
  };
  const armsW = TR.rx + d.armW + 3;
  band(d.footH + 6, d.footW * 0.75, 6);                                   // ankles
  band(d.footH + d.shin, d.legW + 6, 6);                                  // knees
  band(hip + d.body * 0.3, armsW, 7);                                     // round the middle, arms and all
  band(hip + d.body * 0.75, armsW, 7);
  { const h = hip + d.body + 2 + d.head * 0.72;                           // the gag: a sock, tied round the head
    ctx.fillStyle = '#f2efe6'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.fillRect(-d.head * 1.02, -h - 4, d.head * 2.04, 8); ctx.strokeRect(-d.head * 1.02, -h - 4, d.head * 2.04, 8);
    ctx.fillStyle = '#c83a3a'; ctx.fillRect(-d.head * 1.02, -h - 4, 5, 8); }   // (the sock's red toe)
  ctx.restore();
}
// where a sleeper's head is, in the room
function koHead(c, s) {
  const { H, hw } = koBodySize(c), d = c.dims, f = c.koSide || 1;
  return { x: c.x - f * (H / 2 - d.head) * s, y: c.y - hw * s };
}
function koBounds(c) {
  const s = charScale(c), { H, hw } = koBodySize(c);
  return { x: c.x - H * s / 2, y: c.y - hw * 2 * s - 4, w: H * s, h: hw * 2 * s + 10 };
}

// little Zs drifting up from everyone asleep in the room you're looking at
function drawSnores(room) {
  const who = [...characters, ...NPCS].filter(c => c.room === room && isKO(c) && !c.carriedBy && !c.dead);   // (not the men in black, after the rat poison: escape.js)
  if (!who.length) return;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const c of who) {
    const s = charScale(c), h = koHead(c, s), base = c.name.length;
    for (let i = 0; i < 3; i++) {
      const u = (tNow * 0.45 + i / 3 + base * 0.13) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
      ctx.font = 'bold ' + Math.round((12 + u * 10) * Math.max(0.7, s)) + 'px Georgia, serif';
      ctx.fillStyle = '#e8f0ff';
      ctx.strokeStyle = '#16121e'; ctx.lineWidth = 3;
      const zx = h.x - camX + (8 + u * 26 + Math.sin(u * 5 + i) * 4) * s, zy = h.y + viewY - (14 + u * 60) * s;
      ctx.strokeText('Z', zx, zy); ctx.fillText('Z', zx, zy);
    }
  }
  ctx.restore();
}

// ---------- the gas mask (on the desk in the security office) ----------
// Use it to put it on (or take it off). On, the gas can't get you.
ITEMS.gasmask = {
  name: 'Gas mask', wscale: 0.6,
  desc: "A rubber gas mask with big round goggles and a filter on the front. 'EMERGENCY USE ONLY'.",
  read: "Stenciled on the strap: 'PROPERTY OF MOTEL SECURITY. EMERGENCY USE ONLY. NOT A TOY. THIS MEANS YOU, GARY.'",
  verbs: { 'Use': me => wearMask(me, !me.masked), 'Turn on': me => wearMask(me, true), 'Open': me => wearMask(me, true),
           'Turn off': me => wearMask(me, false), 'Close': me => wearMask(me, false), 'Pull': me => wearMask(me, false) },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.fillStyle = '#3a3e3a'; ctx.beginPath(); ctx.ellipse(0, -18, 17, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // the rubber face
    for (const s of [-1, 1]) { ctx.fillStyle = '#9ab8c8'; ctx.beginPath(); ctx.arc(s * 7, -22, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }   // the goggles
    ctx.fillStyle = '#5a5e5a'; ctx.beginPath(); ctx.arc(0, -8, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();                 // the filter
    ctx.fillStyle = '#2a2c2a'; for (let i = -1; i <= 1; i++) ctx.fillRect(-4, -8 + i * 2.5, 8, 1.2);
  },
};
function wearMask(me, on) {
  if (on === !!me.masked) { say(me, on ? "It's already on. *hhhhhh... hhhhhhh...*" : "It's not on."); return; }
  me.masked = on;
  sceneChanged();
  say(me, on ? (tNow < koEndsAt ? "*snap* *hhhhh... hhhhh...* Okay. I can breathe. I sound like a vacuum cleaner." : "*snap* *hhhhh... hhhhh...* How do I look? Don't answer that.")
             : (tNow < koEndsAt && HOTEL_ROOMS.includes(me.room) ? "*pop* Ahh, fresh-- ...wait, the gas--" : "*pop* Ahh. Fresh air. And my face back."));
}
// worn: big goggles over the eyes, a snout and a filter over the mouth, a strap round the back
function drawGasMask(x, y, r, view, f) {
  ctx.save();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  if (view === 'away') {
    ctx.strokeStyle = '#2a2c2a'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.moveTo(x - r * 0.95, y - r * 0.05); ctx.quadraticCurveTo(x, y + r * 0.1, x + r * 0.95, y - r * 0.05); ctx.stroke();
    ctx.restore(); return;
  }
  const side = view === 'side', cx = side ? x + f * r * 0.35 : x;
  ctx.fillStyle = '#3a3e3a';                                     // the rubber, over the face
  ctx.beginPath(); ctx.ellipse(cx, y + r * 0.12, side ? r * 0.62 : r * 0.82, r * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (const s of side ? [1] : [-1, 1]) {                        // the goggles
    const gx = side ? cx + f * r * 0.2 : x + s * r * 0.36;
    ctx.fillStyle = '#7a9aac'; ctx.beginPath(); ctx.arc(gx, y - r * 0.08, r * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(gx - r * 0.08, y - r * 0.16, r * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  const fx = side ? cx + f * r * 0.55 : x, fy = y + r * 0.52;    // the filter, on the snout
  ctx.fillStyle = '#5a5e5a'; ctx.beginPath(); ctx.arc(fx, fy, r * 0.27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a2c2a'; for (let i = -1; i <= 1; i++) ctx.fillRect(fx - r * 0.15, fy + i * r * 0.09 - r * 0.025, r * 0.3, r * 0.05);
  ctx.restore();
}
// the gas, hanging along the floors while it's about: a faint, slow, drifting haze (on top of the room, under the speech)
function drawGasHaze(roomId) {
  if (!HOTEL_ROOMS.includes(roomId) || gasStartAt < 0) return;
  const live = tNow < koEndsAt || tNow < gasStartAt + KO_DELAY / 1000;
  if (!live) return;
  const fadeIn = clamp((tNow - gasStartAt) / 4, 0, 1), fadeOut = koEndsAt > tNow ? clamp((koEndsAt - tNow) / 25, 0, 1) : 1;
  const a = 0.32 * fadeIn * fadeOut;
  if (a <= 0.003) return;
  const fl = rooms[roomId].floor || {}, top = Math.max((fl.top || 0) - 30, SCENE_H * 0.45);
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, SCENE_H);
  g.addColorStop(0, 'rgba(176,214,150,0)'); g.addColorStop(0.5, 'rgba(176,214,150,' + a * 0.6 + ')'); g.addColorStop(1, 'rgba(176,214,150,' + a + ')');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, SCENE_H - top);
  for (let i = 0; i < 9; i++) {                                   // soft wisps, drifting along
    const sp = 9 + (i % 4) * 5, wx = ((i * 173 + tNow * sp * (i % 2 ? 1 : -1)) % (W + 400) + W + 400) % (W + 400) - 200;
    const wy = top + (SCENE_H - top) * (0.35 + ((i * 37) % 60) / 100), rw = 140 + (i * 53) % 120, rh = 18 + (i * 7) % 16;
    const rg = ctx.createRadialGradient(wx, wy, 0, wx, wy, rw);
    rg.addColorStop(0, 'rgba(200,230,180,' + a * 0.9 + ')'); rg.addColorStop(1, 'rgba(200,230,180,0)');
    ctx.fillStyle = rg; ctx.save(); ctx.translate(wx, wy); ctx.scale(1, rh / rw); ctx.translate(-wx, -wy);
    ctx.beginPath(); ctx.arc(wx, wy, rw, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
