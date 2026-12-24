// The scientist's piranhas. They live in a fish bowl in his lab (lab.js), and he won't let anyone
// touch them while he's there and awake: but every so often he goes up to the roof to look at the
// stars (roof.js), and then the lab is empty.
//
// Tip them into the pool, and the kid who won't get out gets out: fast. He's off across the patio
// and into the house, yelling for his mother, and up to Room 12 (room12.js). The lifeguard doesn't
// lift a finger: he can't swim.
//
// And the old woman on the lounge chair: once she's asleep (the spray tan, pool.js), she can be pushed
// into the pool. She flails about for ten seconds or so, hauls herself out, swears a blue streak at
// you (every word of it bleeped), sits back down on her chair, and after a while nods off again. With
// the piranhas in there, she's a LOT madder. The lifeguard doesn't help her either.

ITEMS.piranhas = {
  name: 'Piranhas', wscale: 0.55, the: 'a fish bowl full of piranhas',
  desc: "A fish bowl full of red-bellied piranhas. They're all staring at me. Hungrily.",
  read: "A label on the bowl: 'PYGOCENTRUS NATTERERI. DO NOT FEED FINGERS.'",
  verbs: { 'Talk to': me => say(me, "Hi, little guys. ...They all just bared their teeth at me. In unison."),
           'Use': me => say(me, "I'm not putting my hand in there! ...They need somewhere bigger to swim, though. Somewhere with lots of room."),
           'Open': me => say(me, "It's a bowl. It's already open. That's what worries me.") },
  art() {
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(200,230,250,0.35)'; ctx.beginPath(); ctx.arc(0, -24, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // the glass
    ctx.save(); ctx.beginPath(); ctx.arc(0, -24, 21, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(90,170,220,0.6)'; ctx.fillRect(-24, -34, 48, 40);                                                     // the water
    ctx.fillStyle = '#c8b890'; ctx.fillRect(-24, -8, 48, 8);                                                                     // gravel
    for (const [fx, fy, f] of [[-8, -26, 1], [8, -18, -1], [2, -30, -1]]) {                                                      // three piranhas
      ctx.fillStyle = '#7a7a88'; ctx.beginPath(); ctx.ellipse(fx, fy, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d83a2a'; ctx.beginPath(); ctx.ellipse(fx, fy + 1.5, 6, 2.6, 0, 0, Math.PI); ctx.fill();               // the red belly
      ctx.fillStyle = '#7a7a88'; ctx.beginPath(); ctx.moveTo(fx - f * 6, fy); ctx.lineTo(fx - f * 11, fy - 4); ctx.lineTo(fx - f * 11, fy + 4); ctx.fill();   // tail
      ctx.fillStyle = '#fff'; ctx.fillRect(fx + f * 4 - 1, fy + 0.5, 2, 1.5);                                                   // teeth
      circle(fx + f * 3.5, fy - 1.5, 1, '#ffe040');
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -24, 16, -2.4, -1.6); ctx.stroke();   // a glint
    ctx.fillStyle = 'rgba(200,230,250,0.6)'; ctx.beginPath(); ctx.ellipse(0, -44, 13, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.stroke();   // the rim
  },
};

// ---------- in the lab: on a little stand by the chalkboard ----------
const R2_FISH = { x0: 548, x1: 604, d0: 4, d1: 34, h: 54 };
const fishBowlAt = () => { const [x, y] = hallPt((R2_FISH.x0 + R2_FISH.x1) / 2, R2_FISH.h, (R2_FISH.d0 + R2_FISH.d1) / 2); return { x, y, k: 1 / hallZ(20) }; };
{ const draw = rooms.lab.draw;
  rooms.lab.draw = function () {
    draw.apply(this, arguments);
    mrBox(R2_FISH.x0, R2_FISH.x1, R2_FISH.d0, R2_FISH.d1, R2_FISH.h, '#5a4632', '#4a3a2a', '#3a2c20');
    drawWorldItem('piranhas', fishBowlAt);
  }; }
function takePiranhas(me) {
  if (watching(SCIENTIST, 'lab')) { say(SCIENTIST, "Hands OFF Pygocentrus! They're in the middle of an experiment. And they haven't been fed since Tuesday."); return; }
  say(me, "Easy... eeeasy... Nobody bite anybody...");
  setTimeout(() => pickUpItem(me, 'piranhas'), 1800);
}
rooms.lab.spots.splice(1, 0, itemSpot('piranhas', fishBowlAt, () => ({ x: hallPt(576, 0, 60)[0], y: 352 }), {
  get desc() { return watching(SCIENTIST, 'lab') ? "A fish bowl, full of piranhas. Little red bellies, big sharp teeth. They're all watching the scientist. He's watching them back, lovingly."
                                                 : "A fish bowl, full of piranhas. Little red bellies, big sharp teeth. With nobody watching them, they're watching ME."; },
  verbs: { 'Pick up': takePiranhas, 'Pull': takePiranhas,
           'Talk to': me => watching(SCIENTIST, 'lab') ? say(SCIENTIST, "They don't talk. Although Gerald does click his teeth in Morse code. Mostly the word 'MEAT'.") : say(me, "Hi, little guys. ...They all bared their teeth at me. At the same time."),
           'Use': me => say(me, "I'm not sticking my hand in there.") } }));

// ---------- tipping them into the pool ----------
const KID_OUT_Z = POOL.z1 + 40;                                     // the patio, on our side of the pool
const BACK_DOOR3 = { x: HOUSE_R3 - (BACK_DOOR.x + BACK_DOOR.w / 2) / U2X, z: HOUSE_BACK3 + 12 };   // the French doors, in the yard's 3D
const NAP_SWIM = { x: POOL.x1 - 70, z: NAP_LOUNGER.z };             // where the old woman lands
const PIRANHA_N = 7;
function kidInPool() { return SWIMMER.room === 'back' && !state.kidHome; }
let kidRun = null, napSwim = null, napMadUntil = 0, napDozeAt = 0;

function pourPiranhas(me) {
  if (state.piranhasInPool) { say(me, "There are already piranhas in there. That's plenty."); return; }
  if (napSwim) { say(me, "Not while she's in there!"); return; }
  me.items.splice(me.items.indexOf('piranhas'), 1);
  setState({ piranhasInPool: true });
  playSplash(0.4);
  say(me, "*sploosh* In you go, little guys. ...Very little guys. With very, very big teeth.");
  if (kidInPool()) kidRun = { step: 'notice', t: 2.2 };
}
// the pool's own spot (yard.js) learns about them
{ const sp = rooms.back.spots.find(s => s.name === 'Pool');
  const desc = Object.getOwnPropertyDescriptor(sp, 'desc').get;
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return state.piranhasInPool ? "A swimming pool, glowing from underneath. Little red fish are zipping round and round in it. Lots of little teeth." : desc.call(this); } });
  const go = sp.verbs.Go;
  Object.assign(sp.verbs, {
    'Use': (me, item) => item === 'piranhas' ? pourPiranhas(me) : say(me, item ? "I don't want to throw that in the pool." : "It's way too cold for a swim."),
    'Give': (me, item) => item === 'piranhas' ? pourPiranhas(me) : say(me, "The pool doesn't want that."),
    'Go': me => state.piranhasInPool ? say(me, "With PIRANHAS in it? Not a chance.") : go(me),
  }); }
const LIFEGUARD_FISH_TALK = [
  ["Where did the kid go?", "Ran inside screaming for his mom. First time he's been out of that pool in three hours. I'm counting that as a save."],
  ["Aren't you going to do something about the piranhas?", "Me? Go in THERE? I can't swim, man. I've told you. I'm a chair guy."],
  ["Wait. You can't swim?", "Never learned. They don't ask in the interview. They just ask if you like sitting down."],
  [null, "No running on the deck. ...Or swimming. Ever again, probably."],
];

// ---------- where they are while it's all happening (pool.js asks) ----------
function poolSpotOverride(n) {
  if (n === SWIMMER && kidRun && kidRun.at) return kidRun.at;
  if (n === NAPPER && napSwim) return NAP_SWIM;
  return null;
}

// ---------- every frame ----------
function updatePiranhas(dt) {
  updateKidRun(dt);
  updateNapSwim(dt);
}
const KID_RUN_SPEED = 300;                                          // person units a second: he is MOVING
function updateKidRun(dt) {
  const r = kidRun;
  if (!r) return;
  if (r.t > 0) { r.t -= dt; return; }
  const s = SWIMMER;
  switch (r.step) {
    case 'notice': say(s, "Marco! ...Marco? ...Hey, what's that? ...Is that a FISH? With TEETH?!"); r.step = 'yell'; r.t = 3.6; return;
    case 'yell':                                                    // out he comes
      say(s, "AAAAAAAAH! PIRANHAS!!!");
      playSplash(0.3);
      s.face = Object.assign({}, s.face, { hair: { color: '#ffd23a', kind: 'flat' }, mouth: 'o', brows: 'worried' });   // (his yellow swim cap)
      s.lift = 0;
      r.at = { x: s.wx, z: KID_OUT_Z };
      r.path = [{ x: POOL.x1 + 70, z: KID_OUT_Z }, { x: POOL.x1 + 70, z: HOUSE_BACK3 + 50 }, { x: BACK_DOOR3.x, z: HOUSE_BACK3 + 50 }, BACK_DOOR3];
      sceneChanged();
      r.step = 'guard'; r.t = 1.6;
      return;
    case 'guard':
      say(LIFEGUARD, "Whoa! Don't look at me, kid. I can't swim. Never learned. I just really like the chair.");
      r.step = 'run';
      return;
    case 'run': {                                                   // across the patio and in through the French doors
      const p = r.path[0], dx = p.x - r.at.x, dz = p.z - r.at.z, d = Math.hypot(dx, dz), step = KID_RUN_SPEED * dt;
      s.walkPhase = (s.walkPhase || 0) + dt * 9;
      if (Math.abs(dx) > 1) s.facing = dx > 0 ? -1 : 1;              // (the backyard's x runs right to left on screen)
      if (d > step) { r.at = { x: r.at.x + dx / d * step, z: r.at.z + dz / d * step }; return; }
      r.at = { x: p.x, z: p.z }; r.path.shift();
      if (r.path.length === 2) say(s, "MOOOOOOOM!");
      if (r.path.length) return;
      kidRun = null;                                                // ...and up to Room 12
      Object.assign(s, { room: 'room12', at: KID_HOME_AT, facing: -1, targetX: null, targetY: null, walkPhase: 0, speech: null });
      setState({ kidHome: true });
      sceneChanged();
      kidGotHome();                                                 // (room12.js)
      return;
    }
  }
}

// ---------- pushing the old woman in ----------
function pushNapper(me) {
  if (napSwim) return;
  say(me, "Sorry, ma'am... *heave*");
  setTimeout(() => {
    if (napSwim || !state.napperAsleep) return;
    const bite = state.piranhasInPool, kid = kidInPool() && !kidRun;
    const L = bite ? [[0.2, NAPPER, "*SPLOOSH!* AAAH! COLD! ...OW! OW! Something's BITING me!"],
                      [3.6, NAPPER, "FISH! FISH WITH TEETH! OW! OW! #@$%! OWWW! GET OFF MY FOOT!"],
                      [6.8, LIFEGUARD, "Yeah, I'm not going in THERE. I can't swim on a GOOD day."]]
                   : [[0.2, NAPPER, "*SPLOOSH!* AAAH! COLD! COLD! COLD! COLD!"],
                      [3.4, NAPPER, "HELP! Lifeguard! LIFEGUARD! I can't touch the bottom!"],
                      [6.8, LIFEGUARD, "Uh... you're gonna have to save yourself, ma'am. I don't really do the swimming part. I'm more of a chair guy."]];
    if (kid && !bite) L.push([5.0, SWIMMER, "Marco!"], [5.8, NAPPER, "POLO! HELP! POLO!!"]);
    napSwim = { t: 0, bite, lines: L.sort((a, b) => a[0] - b[0]), by: me };
    setState({ napperAsleep: false });
    NAPPER.lift = -(NAPPER.dims.height - 26);
    playSplash(1);
    sceneChanged();
  }, 1200);
}
const NAP_OUT = {
  plain: ["WHO DID THAT?! You little #@$%! Of all the %$#@-ing, &*%$-brained... I'll tan YOUR @#$% so hard you'll glow in the dark!",
          "...And don't you DARE tell Harold I said any of that."],
  bite: ["MY SLIPPER! THEY ATE MY SLIPPER! You %$#@-ing little @#$%&! You #@$%-brained, %&*#-faced, *&^%$#@!! I'll have your #@$% stuffed and mounted on my WALL!",
         "...I need a minute. And a tetanus shot. And don't you DARE tell Harold I said ANY of that."],
};
function updateNapSwim(dt) {
  if (napSwim) {
    const sw = napSwim;
    sw.t += dt;
    while (sw.lines.length && sw.lines[0][0] <= sw.t) { const [, who, text] = sw.lines.shift(); if (who !== SWIMMER || kidInPool()) say(who, text); }
    if (sw.t < 10.5) return;
    napSwim = null;                                                 // out she climbs, dripping, and back to her chair
    NAPPER.lift = -15;
    const [rant, after] = NAP_OUT[sw.bite ? 'bite' : 'plain'];
    say(NAPPER, rant);
    setTimeout(() => say(NAPPER, after), lineTime(rant) * 1000 + 900);
    napMadUntil = tNow + 25; napDozeAt = tNow + 32;
    sceneChanged();
    return;
  }
  if (napDozeAt && tNow >= napDozeAt && !NAPPER.speech && !state.napperAsleep) {   // and after a while, she nods off again
    napDozeAt = 0;
    say(NAPPER, "Hmph. All this excitement... I'll just rest my eyes... for one... Zzz...");
    setState({ napperAsleep: true });
    NAPPER.lift = -45;
    sceneChanged();
  }
}
{ const face = NAPPER.face;                                        // in the water: eyes wide; out of it, furious
  NAPPER.face = () => napSwim ? { style: 'classic', eyes: 'open', brows: 'worried', mouth: 'o', nose: 'up' }
                     : napMadUntil > tNow && !state.napperAsleep ? { style: 'classic', eyes: 'open', brows: 'angry', mouth: 'frown', nose: 'up' }
                     : face(); }

// ---------- drawing them, in the backyard (pool.js calls this, inside renderYard) ----------
function piranhaPoolItems(out, cam) {
  const mid = camSpace(cam, (POOL.x0 + POOL.x1) / 2, 0, (POOL.z0 + POOL.z1) / 2);
  if (state.piranhasInPool && mid[2] >= NEAR) out.push({ d: mid[2] + 1, draw: () => live(() => drawPiranhas(cam)) });
  if (kidRun && kidRun.at) { const v = camSpace(cam, kidRun.at.x, 0, kidRun.at.z); if (v[2] >= NEAR) out.push({ d: v[2] - 200, draw: () => live(() => drawKidRunning(cam)) }); }
  if (napSwim) { const v = camSpace(cam, NAP_SWIM.x, 0, NAP_SWIM.z); if (v[2] >= NEAR) out.push({ d: v[2], draw: () => live(() => drawNapperSwim(cam)) }); }
}
// little red backs and fins, zipping round just under the surface
function drawPiranhas(cam) {
  for (let i = 0; i < PIRANHA_N; i++) {
    const a = tNow * (0.6 + (i % 3) * 0.25) * (i % 2 ? 1 : -1) + i * 2.3;
    const x = (POOL.x0 + POOL.x1) / 2 + Math.cos(a) * (220 + (i * 53) % 150), z = (POOL.z0 + POOL.z1) / 2 + Math.sin(a) * (70 + (i * 31) % 60);
    const v = camSpace(cam, x, 0, z);
    if (v[2] < NEAR) continue;
    const [sx, sy] = toScreen(v), k = F / v[2], dir = Math.sin(a) * (i % 2 ? 1 : -1) > 0 ? 1 : -1;
    solid(() => {
      ctx.fillStyle = 'rgba(120,20,20,0.85)'; ctx.beginPath(); ctx.ellipse(sx, sy + 3 * k, 20 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();   // its body, under the water
      ctx.fillStyle = '#2a2a34'; ctx.beginPath(); ctx.moveTo(sx - dir * 9 * k, sy); ctx.lineTo(sx + dir * 3 * k, sy - 14 * k); ctx.lineTo(sx + dir * 9 * k, sy); ctx.fill();   // its fin
    });
    glow(() => { ctx.strokeStyle = 'rgba(200,240,255,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx, sy, 10 * k, 2.5 * k, 0, 0, Math.PI * 2); ctx.stroke(); });
  }
}
function drawKidRunning(cam) {
  if (!kidRun || !kidRun.at) return;
  const v = camSpace(cam, kidRun.at.x, 0, kidRun.at.z);
  if (v[2] < NEAR) return;
  const [x, y] = toScreen(v), k = F / v[2];
  solid(() => drawCharacter(SWIMMER, { x, y, scale: k, walking: true, fresh: true }));
  glow(() => { ctx.fillStyle = 'rgba(170,220,255,0.8)'; for (let i = 0; i < 4; i++) { const u = (tNow * 3 + i / 4) % 1; ctx.fillRect(x + (i - 1.5) * 8 * k, y - (60 - u * 50) * k, 2 * k, 4 * k); } });   // dripping
}
// the old woman, in the deep end: arms everywhere, splashing
function drawNapperSwim(cam) {
  const v = camSpace(cam, NAP_SWIM.x, 0, NAP_SWIM.z);
  if (v[2] < NEAR) return;
  const [x, y] = toScreen(v), k = F / v[2], n = NAPPER, d = n.dims, col = n.colors, ph = tNow * 9;
  ctx.save();
  ctx.translate(x, y + Math.sin(tNow * 5) * 3 * k); ctx.scale(k, k);
  glow(() => {                                                      // splashes
    ctx.strokeStyle = 'rgba(200,240,255,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const u = (tNow * 1.5 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(0, 2, 20 + u * 40, 5 + u * 8, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(220,245,255,0.85)';
    for (let i = 0; i < 6; i++) { const a = ph * 0.7 + i, r = 18 + (Math.sin(ph + i * 3) + 1) * 12; ctx.beginPath(); ctx.arc(Math.cos(a) * r, -Math.abs(Math.sin(a * 1.3)) * 30 - 4, 3, 0, Math.PI * 2); ctx.fill(); }
  });
  solid(() => {
    ctx.save();
    ctx.beginPath(); ctx.rect(-200, -200, 400, 201); ctx.clip();    // only what's above the water
    for (const [off, dark, side] of [[0, true, 6], [Math.PI, false, -6]]) drawArm(side, 4, d, col, Math.PI + side * 0.08 + Math.sin(ph + off) * 0.9, -0.6 + Math.cos(ph + off) * 0.5, dark);   // flailing, over her head
    drawGloriaHair(0, -8, d.head, false);
    headBall(0, -8, d.head, col.skin);
    drawFaceOn(n, 0, -8, d.head, 'front', 1);
    drawGloriaHair(0, -8, d.head, true);
    ctx.restore();
  });
  glow(() => { ctx.strokeStyle = 'rgba(170,230,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 1, 22, 4, 0, 0, Math.PI); ctx.stroke(); });
  ctx.restore();
}
// *SPLOOSH*
function playSplash(size) {
  const ac = getAudio();
  if (!ac) return;
  const t = ac.currentTime + 0.02, len = 0.25 + size * 0.5;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(300, t + len);
  g.gain.setValueAtTime(0.25 + size * 0.2, t);
  src.connect(f).connect(g).connect(ac.destination); src.start(t);
}
