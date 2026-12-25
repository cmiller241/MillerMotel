// The lobby chandelier, by the desk (foyer.js), and the candle in it. Ava can bring it down with the
// volleyball (room6.js: spot.volley): it drops, smashes on the rug, and crystal goes everywhere. One
// of its candles is still burning, down in the glass: pick it up, and wherever its holder goes, it
// lights up the room around them.
// The clerk sees red. If whoever's done it hasn't got a keycard (in the stack they're in: guard.js
// cardHolder), he sends the guard to throw them out. If they have, he swallows it: it's not a
// problem, most honoured guest, not a problem at all. (Asleep, or off on an errand, he doesn't see it.)

const CHAN_X = CHANDELIERS[0];
const CHAN_FALL_SECS = 0.5;
let chanFallAt = -1;                                   // when it started to drop (the fall: drawChandelierFall)
function chanDown() { return state.chandelierBroken || chanFallAt >= 0; }

ITEMS.candle = {
  name: 'Candle', wscale: 0.5, the: 'a candle',
  desc: "A white candle from the lobby chandelier, still burning. Wherever I take it, it lights the place up.",
  read: "Nothing written on it. It's a candle. A brave little candle that survived a volleyball.",
  verbs: { 'Turn off': me => say(me, "And go back to squinting? No way."), 'Close': me => say(me, "And go back to squinting? No way."),
           'Use': me => say(me, "It's lit. I'm using it. I'm basically a lighthouse."),
           'Turn on': me => say(me, "It's already lit.") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.fillStyle = '#c9a646'; ctx.beginPath(); ctx.ellipse(0, -2, 11, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // a little gold cup, off the chandelier
    ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-4, -30, 8, 28); ctx.strokeRect(-4, -30, 8, 28);
    ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.ellipse(-4, -22, 2, 4, 0, 0, Math.PI * 2); ctx.fill();               // a drip
    ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.ellipse(0, -36, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff4c0'; ctx.beginPath(); ctx.ellipse(0, -35, 2, 4, 0, 0, Math.PI * 2); ctx.fill();
  },
};

// ---------- drawing it: hanging, falling, and in bits on the floor ----------
const CHAN_FLOOR_Y = 360;                              // where it lands, on the rug
function chanFloorPt(x, y) { return hallPt(x, 0, floorDAt(y)); }
// the chandelier itself, at height y (42 when it's hanging): a gold ring, four candles, crystal drops
function drawChandelierAt(cx, y, lit) {
  ctx.fillStyle = '#c9a646';
  ctx.beginPath(); ctx.ellipse(cx, y, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 9; i++) {                        // the crystal drops, hanging off the ring
    const dx = -36 + i * 9, dy = 8 + (i % 2) * 4;
    ctx.fillStyle = 'rgba(200,230,255,0.85)';
    ctx.beginPath(); ctx.moveTo(cx + dx, y + 4); ctx.lineTo(cx + dx + 2.5, y + dy); ctx.lineTo(cx + dx, y + dy + 4); ctx.lineTo(cx + dx - 2.5, y + dy); ctx.closePath(); ctx.fill();
  }
  for (const dx of [-34, -12, 12, 34]) {
    ctx.fillStyle = '#eee';
    ctx.fillRect(cx + dx - 2, y - 16, 4, 10);
    if (lit) glow(() => { ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.ellipse(cx + dx, y - 20, 3, 5, 0, 0, Math.PI * 2); ctx.fill(); });
  }
}
// what's left: a bit of chain up top, and the wreck on the rug
const CHAN_SHARDS = Array.from({ length: 46 }, (_, i) => {
  const a = i * 2.39996, r = 18 + ((i * 37) % 100) * 1.5;
  return { x: CHAN_X + Math.cos(a) * r * 1.6, y: CHAN_FLOOR_Y + Math.sin(a) * r * 0.16, s: 2 + (i % 4), rot: i * 0.9 };
});
function drawChain() {                                            // the chain, snapped
  ctx.strokeStyle = '#c9a646'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(CHAN_X, 0); ctx.lineTo(CHAN_X, 16); ctx.lineTo(CHAN_X + 4, 20); ctx.stroke();
}
function drawChandelierWreck() {                                  // (drawn with the floor, under the rest of the room: foyer.js)
  const cx = CHAN_X;
  for (const sh of CHAN_SHARDS) {                                   // glass, all over the floor
    const [px, py] = chanFloorPt(sh.x, sh.y);
    ctx.save(); ctx.translate(px, py); ctx.rotate(sh.rot);
    ctx.fillStyle = 'rgba(210,235,255,0.8)'; ctx.beginPath(); ctx.moveTo(-sh.s, 0); ctx.lineTo(0, -sh.s * 0.6); ctx.lineTo(sh.s, 0.4); ctx.lineTo(0, sh.s * 0.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const [rx, ry] = chanFloorPt(cx, CHAN_FLOOR_Y);                   // the ring, bent, lying on its side
  ctx.strokeStyle = '#a8862e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(rx, ry - 6, 40, 10, 0.12, 0.2, Math.PI * 1.7); ctx.stroke();
  ctx.strokeStyle = '#c9a646'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(rx, ry - 7, 40, 10, 0.12, 0.2, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#eee';                                           // two snapped candles (the third's the one you can take)
  ctx.save(); ctx.translate(rx - 30, ry - 4); ctx.rotate(1.3); ctx.fillRect(-2, -10, 4, 10); ctx.restore();
  ctx.save(); ctx.translate(rx + 24, ry - 2); ctx.rotate(-1.45); ctx.fillRect(-2, -8, 4, 8); ctx.restore();
  for (const [dx, dy] of [[-12, 4], [8, 6], [30, -2], [-40, 2]]) {   // and bigger bits of crystal
    const [px, py] = [rx + dx, ry + dy];
    ctx.fillStyle = 'rgba(200,230,255,0.9)'; ctx.beginPath(); ctx.moveTo(px, py - 6); ctx.lineTo(px + 3, py); ctx.lineTo(px, py + 2); ctx.lineTo(px - 3, py); ctx.closePath(); ctx.fill();
  }
}
// (foyer.js's drawChandelier hands this one over, once it's coming down)
function drawBrokenChandelier() {
  if (state.chandelierBroken) { drawChain(); return; }
  live(() => {                                                      // falling: faster and faster
    const u = Math.min(1, (tNow - chanFallAt) / CHAN_FALL_SECS), [, fy] = chanFloorPt(CHAN_X, CHAN_FLOOR_Y);
    ctx.strokeStyle = '#c9a646'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(CHAN_X, 0); ctx.lineTo(CHAN_X, 16); ctx.stroke();
    drawChandelierAt(CHAN_X, 42 + (fy - 50) * u * u, true);
  });
}

// the candle, lying in the glass
const CANDLE_AT = { x: CHAN_X + 52, y: CHAN_FLOOR_Y + 8 };
function candleAt() { const [x, y] = chanFloorPt(CANDLE_AT.x, CANDLE_AT.y); return { x, y, k: 1 / hallZ(floorDAt(CANDLE_AT.y)) }; }

// ---------- bringing it down ----------
function smashChandelier(me) {
  if (chanDown()) { say(me, "*BONK.* There's nothing left up there but chain."); return; }
  chanFallAt = tNow;
  sceneChanged();
  say(me, "*THWACK!*");
  setTimeout(() => {
    playSmash();
    setState({ chandelierBroken: true });
    chanFallAt = -1;
    say(me, "*CRASH!!* ...Oops.");
    clerkSeesChandelier(me);
  }, CHAN_FALL_SECS * 1000);
}
function clerkSeesChandelier(me) {
  if (CLERK.room !== 'foyer' || CLERK.mode !== 'desk' || isKO(CLERK)) return;   // nobody saw a thing
  const base = stackBase(me), holder = cardHolder(base);
  setTimeout(() => {
    if (holder) {
      say(CLERK, "MY CHANDELIER!!! Imported crystal! Two HUNDRED years old! You little-- ...is that a keycard?");
      afterSpeech(CLERK, () => {
        holder.welcome = true;
        say(CLERK, "*deep breath* ...It is not a problem. It is not a problem AT ALL, most honoured guest. Accidents happen. Crystal... falls. I shall sweep it up. Personally. With my tears.");
      });
      return;
    }
    const g = GUARD, free = g.room === 'foyer' && g.mode === 'post' && !g.offDuty && !isKO(g);
    say(CLERK, free ? "MY CHANDELIER!!! Imported crystal! Two HUNDRED years old! You vandal! You hooligan! SECURITY! Get this delinquent OUT of my lobby!"
                    : "MY CHANDELIER!!! Imported crystal! Two HUNDRED years old! SECURITY! ...SECURITY?! Where is that man when you need him?!");
    if (free) { g.target = base; g.mode = 'alert'; g.timer = GUARD_ALERT; }
  }, 900);
}
function playSmash() {
  const ac = getAudio();
  if (!ac) return;
  const t0 = ac.currentTime + 0.02, len = 1.2, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();         // the crash
  src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 1800; g.gain.value = 0.35;
  src.connect(hp).connect(g).connect(ac.destination); src.start(t0);
  for (let k = 0; k < 14; k++) {                                                                // and the tinkle of glass after
    const o = ac.createOscillator(), gg = ac.createGain(), t = t0 + 0.05 + Math.random() * 0.9;
    o.type = 'sine'; o.frequency.value = 2500 + Math.random() * 3500;
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.05, t + 0.005); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(gg).connect(ac.destination); o.start(t); o.stop(t + 0.3);
  }
}

// ---------- the lobby: its spots, its light ----------
{ const sp = rooms.foyer.spots.find(s => s.name === 'Chandelier' && s.walkX === CHAN_X);
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return state.chandelierBroken ? "Where the chandelier used to be. Now it's just a bit of chain. And a lot of ceiling." : "A fancy chandelier with real candles, and crystal drops all round it."; } });
  sp.volley = smashChandelier;
  Object.assign(sp.verbs, { 'Turn off': me => say(me, state.chandelierBroken ? "It's about as off as it gets." : "I can't reach it."),
                            'Fix': me => say(me, state.chandelierBroken ? "With what, glue? It's in about four hundred pieces." : "It's not broken. ...Yet.") });
  const other = rooms.foyer.spots.find(s => s.name === 'Chandelier' && s.walkX !== CHAN_X);
  other.volley = me => say(me, "*THWACK!* ...It swung. It held. ...Phew. Probably for the best.");
  rooms.foyer.spots.push(
    { name: 'Broken glass', gone: () => !state.chandelierBroken,
      get x() { return chanFloorPt(CHAN_X - 110, CHAN_FLOOR_Y)[0]; }, get y() { return chanFloorPt(CHAN_X, CHAN_FLOOR_Y - 16)[1]; }, w: 220, h: 30,
      walkX: CHAN_X, walkY: 340,
      desc: "Crystal everywhere, all over the rug. And a bent gold ring. That used to be a chandelier.",
      verbs: { 'Pick up': me => say(me, "Ow. No. It's all tiny sharp bits."), 'Push': me => say(me, "*crunch crunch* ...I'm making it worse."),
               'Fix': me => say(me, "That's not a fix job. That's a broom job."), 'Go': me => say(me, "*crunch* *crunch* *crunch*...") } },
    Object.assign(itemSpot('candle', candleAt, () => ({ x: CANDLE_AT.x, y: 350 })), { gone: () => !state.chandelierBroken || !!state.taken.candle }));
  const draw = rooms.foyer.draw;
  rooms.foyer.draw = function (...a) {
    const r = draw.apply(this, a);
    if (state.chandelierBroken && !state.taken.candle) {
      drawWorldItem('candle', candleAt);
      glow(() => { const p = candleAt(), s = p.k * ITEMS.candle.wscale * ITEM_BOOST; ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 36 * s, 4 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill(); });
    }
    return r;
  };
  const lights = rooms.foyer.lights;
  rooms.foyer.lights = function (t) {
    let L = lights.call(this, t);
    if (chanDown()) L = L.filter(l => !(l.x === CHAN_X && l.y === 40));              // that one's out
    if (state.chandelierBroken && !state.taken.candle) { const p = candleAt(); L.push({ x: p.x, y: p.y - 20, r: 170, i: 0.55 * flicker(23, t), c: CANDLE }); }
    return L;
  };
}

// ---------- carrying it: a light that goes where you go ----------
function candleHand(c) {
  const s = charScale(c);
  return { x: c.x + (c.facing || 1) * 22 * s, y: c.y - (rideLift(c) + c.dims.height * 0.5) * s, s };
}
function candleCarriers(roomId) {
  return characters.filter(c => c.room === roomId && hasItem(c, 'candle') && !c.inVent && !c.underCart && !c.inCar);
}
function candleLights(roomId, t) {
  return candleCarriers(roomId).map(c => { const h = candleHand(c); return { x: h.x, y: h.y - 10 * h.s, r: 440, i: 1.25 * flicker(31 + characters.indexOf(c), t), c: CANDLE }; });
}
// the candle in their hand (main.js), over the people
function drawHeldCandles(roomId) {
  for (const c of candleCarriers(roomId)) {
    if (isDown(c) || (c.carriedBy && !peopleToDraw().includes(stackBase(c)))) continue;
    const { x, y, s } = candleHand(c), k = s * 0.85;
    solid(() => { ctx.fillStyle = '#f4f0e6'; ctx.fillRect(x - 3 * k, y - 24 * k, 6 * k, 24 * k); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.strokeRect(x - 3 * k, y - 24 * k, 6 * k, 24 * k); });
    glow(() => { ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.ellipse(x, y - 30 * k, 3.5 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
                 ctx.fillStyle = '#fff4c0'; ctx.beginPath(); ctx.ellipse(x, y - 29 * k, 1.8 * k, 3.5 * k, 0, 0, Math.PI * 2); ctx.fill(); });
  }
}
// every room's lights, plus the candle, if someone's carrying it in there
for (const id of Object.keys(rooms)) {
  const r = rooms[id], base = r.lights;
  if (typeof base !== 'function') continue;
  r.lights = function (t) { const L = base.call(this, t); return hasCandleOut() ? candleLights(id, t).concat(L) : L; };   // (first: the shader only takes so many, webgl.js)
}
function hasCandleOut() { return !!state.taken.candle; }
