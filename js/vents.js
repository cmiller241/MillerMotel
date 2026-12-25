// The air ducts. The basement's air-return vent (basement.js) opens, and Adriana (only she's
// small enough) can crawl inside. The ducts run all over the motel, and there's a little vent
// high up on the back wall of each guest room: from one she can see and hear everything, but
// she can't get out (only back in the basement). She crawls from one vent to the next, round
// and round (VENT_RING). People alone in a room do funny things, and she's the only one who
// ever sees them (VENT_SCENES). In the penthouse she overhears the two men in black: they have
// Norman, locked in a crate. (Ride up under the room service cart afterwards, and they don't
// have to tell you all that again: penthouse.js.)
//
// While she's in the ducts, c.inVent is set and c.room is the room she's looking into. Like
// someone under the cart (penthouse.js), she isn't drawn and can't be clicked: you see what she
// sees, framed by the duct (drawVentPeek), and her speech comes from the vent.

const VENT_RING = [
  { room: 'basement', label: 'Basement: the way out' },
  { room: 'room4', label: 'Room 4', x: 700 },
  { room: 'room3', label: 'Room 3', x: 700 },
  { room: 'motel', label: 'Room 9', x: 700 },
  { room: 'room6', label: 'Room 6', x: 250 },
  { room: 'lab', label: 'Room 2', x: 700 },
  { room: 'room12', label: 'Room 12', x: 700 },
  { room: 'penthouse', label: 'The penthouse', x: 215 },
];
const WALL_VENT = { w: 64, h0: 204, h1: 236 };          // a little grille, high on the back wall
const VENT_CRAWL_SECS = 1.4;
function ventAt(room) { return VENT_RING.find(v => v.room === room); }
function adriana() { return characters.find(c => c.name === 'Adriana'); }

// ---------- the little vents in the rooms ----------
function wallVentRect(v) {
  const [ax, ay] = hallPt(v.x - WALL_VENT.w / 2, WALL_VENT.h1, 0), [bx, by] = hallPt(v.x + WALL_VENT.w / 2, WALL_VENT.h0, 0);
  return [ax, ay, bx, by];
}
function drawWallVent(v) {
  const [ax, ay, bx, by] = wallVentRect(v);
  ctx.fillStyle = '#8a8c86'; ctx.fillRect(ax - 3, ay - 3, bx - ax + 6, by - ay + 6);              // the frame
  ctx.fillStyle = '#121412'; ctx.fillRect(ax, ay, bx - ax, by - ay);
  ctx.fillStyle = '#9a9c96'; for (let y = ay + 2; y < by - 2; y += 5) ctx.fillRect(ax + 2, y, bx - ax - 4, 2.5);   // slats
  for (const [px, py] of [[ax - 1, ay - 1], [bx + 1, ay - 1], [ax - 1, by + 1], [bx + 1, by + 1]]) circle(px, py, 1.6, '#b0b2ac');
  live(() => {                                                   // someone's in there: two eyes, glinting between the slats
    const a = adriana();
    if (!a || !a.inVent || a.room !== v.room || a.ventCrawl) return;
    const blink = (tNow % 4) < 0.15, cx = (ax + bx) / 2 + Math.sin(tNow * 0.7) * (bx - ax) * 0.18, cy = (ay + by) / 2;
    if (!blink) glow(() => { for (const s of [-1, 1]) circle(cx + s * 5, cy, 1.8, '#f4f0e0'); });
  });
}
for (const v of VENT_RING) {
  if (v.room === 'basement') continue;
  const room = rooms[v.room], draw = room.draw;
  room.draw = function (...a) { const r = draw.apply(this, a); drawWallVent(v); return r; };
}

// ---------- the basement vent: it opens, and Adriana fits ----------
{ const old = drawVent;                                    // (basement.js)
  drawVent = function () {
    if (!state.ventOpen) { old(); return; }
    const { x0, x1, h0, h1 } = VENT;
    const [ax, ay] = hallPt(x0, h1, 0), [bx, by] = hallPt(x1, h0, 0);
    ctx.fillStyle = '#5a5e58'; ctx.fillRect(ax - 4, ay - 4, bx - ax + 8, by - ay + 8);
    ctx.fillStyle = '#050605'; ctx.fillRect(ax, ay, bx - ax, by - ay);                      // a dark hole, into the walls
    ctx.save(); ctx.translate(bx + 10, by); ctx.rotate(0.12);                              // the grille, leaning against the wall beside it
    ctx.fillStyle = '#5a5e58'; ctx.fillRect(0, -(by - ay) - 4, bx - ax, by - ay + 4);
    ctx.fillStyle = '#6a6e68'; for (let y = -(by - ay); y < -2; y += 6) ctx.fillRect(2, y, bx - ax - 4, 3);
    ctx.restore();
  }; }
function openBasementVent(me) {
  if (state.ventOpen) { say(me, "It's already open."); return; }
  setState({ ventOpen: true });
  say(me, me.name === 'Adriana' ? "The screws are all rusty... *creak*... *creak*... Got it! It goes way back. I bet I'd fit in there."
                                : "The screws are rusted almost through... *creak*... There. ...It's a big duct. Too small for me, though. Adriana might fit.");
}
function goIntoVent(me) {
  if (!state.ventOpen) { say(me, me.name === 'Adriana' ? "It's screwed on. Maybe I can get it open." : "It's screwed shut. And I'd never fit in there anyway."); return; }
  if (me.name !== 'Adriana') { say(me, VENT_TOO_BIG[me.name] || "I'd never fit. Adriana might."); return; }
  if (me.carrying || me.carriedBy) { say(me, "Not while I'm in a stack!"); return; }
  if (state.normanFree && NORMAN.follow === me) { say(me, "Norman, stay. STAY. ...I'll be right back. Probably."); }
  me.inVent = true;
  me.ventIdx = 0;
  me.targetX = me.targetY = null; me.onArrive = null; me.danceUntil = 0;
  say(me, "Here I go! ...It's dusty in here. And it goes EVERYWHERE.");
  crawlTo(me, 1);
}
const VENT_TOO_BIG = {
  Dad: "My shoulders wouldn't make it past the grille. ...Adriana, on the other hand.",
  Mom: "In THERE? Not a chance. Adriana could, though.",
  Anthony: "I'd get stuck halfway, and you'd have to butter me. Adriana's the one for this.",
  Ava: "Nope. I'd fit maybe one leg. Adriana could do it, though.",
};
{ const sp = rooms.basement.spots.find(s => s.name === 'Vent');
  const desc = Object.getOwnPropertyDescriptor(sp, 'desc').get;
  Object.defineProperty(sp, 'desc', { configurable: true, get() { return state.ventOpen ? "The air-return vent, with its grille off. A dark duct goes back into the walls, and up, and everywhere." : desc.call(this); } });
  Object.defineProperty(sp, 'suggest', { configurable: true, get() { return state.ventOpen ? 'Go' : 'Open'; } });
  Object.assign(sp.verbs, { 'Open': openBasementVent, 'Go': goIntoVent }); }

// ---------- crawling from one vent to the next ----------
function crawlTo(me, idx) {
  me.ventCrawl = { t: 0, to: (idx + VENT_RING.length) % VENT_RING.length };
  playClank();
}
// halfway along, while the duct fills the screen, she's already there (the view swaps over quietly,
// with no melt from the old room: main.js), and when the duct clears, she's looking into the new one
let ventQuietSwap = false;
function moveInVent(me, idx) {
  const v = VENT_RING[idx];
  me.ventIdx = idx;
  me.room = v.room;
  if (v.room === 'basement') { me.x = VENT.x0 + 57; me.y = 312; }
  else { const [x, y] = hallPt(v.x, 0, 30); me.x = x; me.y = y; }
  me.facing = 1;
  if (me === activeChar()) { snapCamera(); ventQuietSwap = true; }
  sceneChanged();
}
function arriveAt(me, idx) {
  if (me.ventIdx !== idx || me.room !== VENT_RING[idx].room) moveInVent(me, idx);
  me.ventCrawl = null;
  startVentScene(me, VENT_RING[idx].room);
}
function leaveVent(me) {
  me.inVent = false; me.ventCrawl = null; ventScene = null;
  me.room = 'basement'; me.x = 1015; me.y = 318; me.facing = 1;
  if (me === activeChar()) snapCamera();
  sceneChanged();
  say(me, "Ta-da! ...I'm covered in dust bunnies. They're my friends now.");
}
function playClank() {
  const ac = getAudio();
  if (!ac) return;
  for (let i = 0; i < 3; i++) {
    const t = ac.currentTime + 0.05 + i * 0.32, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(180 - i * 20, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.18);
  }
}

// ---------- what she sees ----------
const VENT_SCENES = {
  room4: { here: () => HAROLD.room === 'room4' && !HAROLD.roaming && !isKO(HAROLD),
    lines: () => [[HAROLD, "♪ Now tell me what you want what you really really want... ♪"], [HAROLD, "♪ I'll tell you what I want what I really really want... ♪"],
                  [HAROLD, "♪ I wanna, I wanna, I wanna, I wanna..."],
                  [HAROLD, "♪ I wanna really really really wanna ZIGAZIG AHHHHHH! ♪"], ['pause', 2.2], [HAROLD, "...Man, I'm bored."],
                  ['me', "(Did the preacher just sing... Spice Girls?)"]],
    again: "(Harold's reading his Bible. Upside down. He hasn't noticed.)", empty: "(Nobody's home. It smells like coconut oil.)" },
  room3: { here: () => PAINTER.room === 'room3' && !isKO(PAINTER),
    lines: () => [[PAINTER, "*whispering, to the canvas* You are doing so well. ...No. YOU are doing so well."], ['pause', 1.4],
                  [PAINTER, "One more black. Just one. ...Nobody can stop me."], [PAINTER, "*dab*"],
                  ['me', "(He just painted black on top of black. He looks SO happy about it.)"]],
    again: "(The painter's staring at his painting. It's staring back.)", empty: "(Nobody's home. Just a lot of black paintings.)" },
  motel: { here: () => ROCKER.room === 'motel' && !isKO(ROCKER),
    lines: () => [[ROCKER, "Thank you, CLEVELAND! You've been AMAZING! Good NIGHT!"], ['pause', 1.2],
                  [ROCKER, "...*whispering* Thank you, Room 9. You've been... a room."],
                  ['me', "(He's bowing to the bed. The bed doesn't clap.)"]],
    again: "(He's playing air guitar. On an actual guitar. Without plugging it in.)", empty: "(Nobody's home. There's a guitar pick stuck to the ceiling.)" },
  room6: { here: () => SKYE.room === 'room6' && !isKO(SKYE),
    lines: () => [[SKYE, "Bump... set... SPIKE! *THWACK* ...*thud*"], ['pause', 1.0], [SKYE, "Okay. The wall wins again. Best of a hundred?"],
                  ['me', "(She's playing volleyball against the wall. And losing. Ava would love her.)"]],
    again: "(Skye's icing her knee and watching the door. For the ice machine, probably.)", empty: "(Nobody's home. The ice machine's humming.)" },
  lab: { here: () => SCIENTIST.room === 'lab' && !SCIENTIST.roaming && !isKO(SCIENTIST),
    lines: () => state.taken.piranhas
      ? [[SCIENTIST, "Good evening, my beauties! Who's a fearsome-- ...Oh. Right. The bowl's empty."], ['pause', 1.2], [SCIENTIST, "*sniff* I keep talking to it anyway. Force of habit."],
         ['me', "(...I feel a little bad about the fish now.)"]]
      : [[SCIENTIST, "Who's a fearsome apex predator? YOU are! Yes you are! Yes you ARE!"], ['pause', 1.2],
         [SCIENTIST, "...Please stop biting the glass, Bartholomew. It's expensive glass."],
         ['me', "(He does baby talk to his piranhas. One of them's called Bartholomew.)"]],
    again: "(The scientist's muttering to his invention. It's not answering.)", empty: "(Nobody's home. Something on the workbench is going 'bzzt'.)" },
  room12: { here: () => CELEB.room === 'room12' && !isKO(CELEB),
    lines: () => [[CELEB, "*to the mirror* I'd like to thank the Academy... my director... and ME. Mostly me."], ['pause', 1.2],
                  [CELEB, "...Again. With tears this time."], [CELEB, "*sob* I'd like to thank... *sob*... ME!"],
                  ['me', "(She's practicing crying at a mirror. She's really good at it.)"]],
    again: "(Desiree's signing photos of herself. For herself.)", empty: "(Nobody's home. There are a LOT of mirrors.)" },
  penthouse: { here: () => thugsWatching() && !state.normanFree,
    lines: () => [
      [THUG2, "I still can't believe it. That dog ate our hard drive. The WHOLE hard drive. Right off the coffee table, like a cracker."],
      [THUG, "Do you understand what is ON that drive? Do you?"],
      [THUG2, "...Your vacation photos?"],
      [THUG, "GOVERNMENT SECRETS. Classified. Top secret. The kind of secrets that come in a folder stamped TOP SECRET. In RED."],
      [THUG, "Codes. Plans. Names. Everything we came here to sell. And right now, all of it is inside a big, white, fluffy dog."],
      [THUG2, "Okay, but technically it's not LOST. We know exactly where it is."],
      [THUG, "If we don't hand that drive over by morning, it's our heads. Do you hear me? Our HEADS. On a PLATTER."],
      [THUG2, "He wouldn't really..."],
      [THUG, "He would. He has a platter. I have SEEN the platter."],
      [THUG2, "So the dog just stays in the crate?"],
      [THUG, "The dog stays in the crate. Locked. Where he cannot eat ANYTHING else."],
      ['heard'],
      ['me', VENT_NORMAN_LINE],
    ],
    again: "(Norman's still in there somewhere. In a crate. ...We have to get into the penthouse.)", empty: "(Nobody's out here. I can hear whimpering from the bedroom... Norman!)" },
};
const VENT_NORMAN_LINE = "(They have NORMAN! Locked in a crate, up here in the penthouse! ...Hang on, Norman. We'll find a way into the penthouse and get you out of there.)";
let ventScene = null;
function startVentScene(me, room) {
  ventScene = null;
  const sc = VENT_SCENES[room];
  if (!sc) { say(me, "(Back in the basement. I could climb out here.)"); return; }
  const seen = (state.ventSeen || {})[room];
  if (room === 'penthouse' && (state.normanFree || state.deliveryDone || state.ventHeardThugs) && sc.here()) { ventScene = { room, me, lines: [['me', state.normanFree ? "(Those two again. At least Norman's not up here anymore.)" : sc.again]], wait: 0.6, last: null }; return; }
  if (!sc.here()) { ventScene = { room, me, lines: [['me', room === 'penthouse' && state.normanFree ? "(Nobody's up here. Norman's not here anymore either. Good.)" : sc.empty]], wait: 0.6, last: null }; return; }
  if (characters.some(c => c !== me && c.room === room && !c.inVent && !c.underCart)) { ventScene = { room, me, lines: [['me', "(They're not doing anything weird. Not with company.)"]], wait: 0.6, last: null }; return; }
  ventScene = { room, me, lines: seen ? [['me', sc.again]] : sc.lines(), wait: 0.8, last: null, full: !seen };
}
function updateVents(dt) {
  const a = adriana();
  if (!a || !a.inVent) return;
  if (a.ventCrawl) {
    const half = a.ventCrawl.t < VENT_CRAWL_SECS / 2;
    if ((a.ventCrawl.t += dt) >= VENT_CRAWL_SECS) arriveAt(a, a.ventCrawl.to);
    else if (half && a.ventCrawl.t >= VENT_CRAWL_SECS / 2) moveInVent(a, a.ventCrawl.to);
    return;
  }
  const S = ventScene;
  if (!S) return;
  if (a.room !== S.room || cutscene) { ventScene = null; return; }
  if (S.last && S.last.speech) return;
  if ((S.wait -= dt) > 0) return;
  if (!S.lines.length) {
    if (S.full) setState({ ventSeen: Object.assign({}, state.ventSeen, { [S.room]: true }) });
    ventScene = null;
    return;
  }
  const [w, text] = S.lines.shift();
  if (w === 'pause') { S.wait = text; S.last = null; return; }
  if (w === 'heard') { setState({ ventHeardThugs: true }); return; }
  const c = w === 'me' ? a : w;
  say(c, text);
  S.last = c; S.wait = 0.45;
}

// ---------- clicking, from inside a vent ----------
const VENT_ARROWS = { w: 64, h: 96, y: 150 };
function ventArrowAt(p) {
  const { w, h, y } = VENT_ARROWS;
  if (p.y < y || p.y > y + h) return 0;
  return p.x < w ? -1 : p.x > W - w ? 1 : 0;
}
function ventClick(me, verb, target, spot, item, p) {
  if (me.ventCrawl) return;
  const dir = ventArrowAt(p);
  if (dir) { crawlTo(me, me.ventIdx + dir); return; }
  if (verb === 'What is') {
    if (target) say(me, target.desc || "That's " + target.name + ".");
    else if (spot) say(me, spot.desc || "It's a " + spot.name.toLowerCase() + ".");
    return;
  }
  if (me.room === 'basement' && (verb === 'Go' || (spot && spot.name === 'Vent'))) { leaveVent(me); return; }
  say(me, verb === 'Talk to' ? "(If I say anything, they'll know I'm up here.)"
        : item ? "(I can't reach anything from up here.)"
        : "(I can only look from up here. The arrows take me to the next vent.)");
}
// her speech balloon points at the vent she's looking out of
function ventFace(c) {
  if (c.room === 'basement') { const [ax, ay] = hallPt(VENT.x0, VENT.h1, 0), [bx, by] = hallPt(VENT.x1, VENT.h0, 0); return [ax - camX, ay + viewY, bx - camX, by + viewY]; }
  const [ax, ay, bx, by] = wallVentRect(ventAt(c.room));
  return [ax - camX, ay + viewY, bx - camX, by + viewY];
}

// ---------- the view from inside: the duct round the edges, and which way to crawl ----------
function drawVentPeek(me) {
  const { w, h, y } = VENT_ARROWS;
  ctx.save();
  if (me.ventCrawl) {                                            // crawling: dark, and the duct going on ahead
    const u = me.ventCrawl.t / VENT_CRAWL_SECS, fade = Math.min(1, Math.min(u, 1 - u) * 6);
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#0c0d0c'; ctx.fillRect(0, 0, W, SCENE_H);
    ctx.strokeStyle = '#3a3e3a'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {                                // rings of the duct, rushing past
      const k = ((i / 6 + u * 1.5) % 1), s = 40 + k * k * 520;
      ctx.strokeRect(W / 2 - s, SCENE_H / 2 - s * 0.6, s * 2, s * 1.2);
    }
    ctx.fillStyle = '#c8c8c0'; ctx.font = 'bold 22px Courier New, monospace'; ctx.textAlign = 'center';
    ctx.fillText('*clank... clank... clank...*', W / 2, SCENE_H / 2 + 8);
    ctx.fillStyle = '#8a8c86'; ctx.font = 'bold 16px Courier New, monospace';
    ctx.fillText('to ' + VENT_RING[me.ventCrawl.to].label, W / 2, SCENE_H / 2 + 36);
    ctx.restore();
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, 60);               // the top of the duct
  g.addColorStop(0, '#1a1c1a'); g.addColorStop(1, 'rgba(60,64,60,0.9)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 52);
  for (const s of [-1, 1]) {                                     // the sides
    const x0 = s < 0 ? 0 : W, gs = ctx.createLinearGradient(x0, 0, x0 - s * 40, 0);
    gs.addColorStop(0, '#141614'); gs.addColorStop(1, 'rgba(40,44,40,0)');
    ctx.fillStyle = gs; ctx.fillRect(s < 0 ? 0 : W - 40, 0, 40, SCENE_H);
  }
  ctx.fillStyle = '#e8e4d0'; ctx.font = 'bold 18px Courier New, monospace'; ctx.textAlign = 'center';
  ctx.fillText('IN THE VENT: ' + VENT_RING[me.ventIdx].label.toUpperCase(), W / 2, 32);
  for (const dir of [-1, 1]) {                                   // which way to crawl
    const x = dir < 0 ? 8 : W - 8 - w, next = VENT_RING[(me.ventIdx + dir + VENT_RING.length) % VENT_RING.length];
    ctx.fillStyle = 'rgba(16,18,16,0.75)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#8a8c86'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#e8e4d0';
    ctx.beginPath(); const cx = x + w / 2, cy = y + 36;
    ctx.moveTo(cx - dir * 12, cy - 16); ctx.lineTo(cx + dir * 14, cy); ctx.lineTo(cx - dir * 12, cy + 16); ctx.closePath(); ctx.fill();
    ctx.font = 'bold 12px Courier New, monospace';
    const words = next.label.replace('Basement: the way out', 'Way out').split(' ');
    words.slice(0, 3).forEach((wd, i) => ctx.fillText(wd, cx, y + 68 + i * 13));
  }
  ctx.restore();
}
