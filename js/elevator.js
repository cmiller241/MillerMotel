// The motel's elevator: one car. Its doors are beside the stairs in the foyer, in the back
// wall of the hall upstairs, and in the basement (right under the foyer's). Push the button
// beside the doors to call it; Go into it and pick a floor. Its panel goes B, 1, 2, 3 and
// Penthouse: 3 is the Top Shelf lounge (bar.js), and the penthouse button needs the maid's penthouse keycard.
// Above that, R: the roof (roof.js), where the scientist goes to look at the stars.

const ELEV_FLOORS = ['basement', 'foyer', 'upstairs', 'floor3', 'penthouse', 'roof'];   // the floors you can get out at, bottom to top (going UP to the penthouse takes a keycard)
const ELEV_BUTTONS = ['basement', 'foyer', 'upstairs', 'floor3', 'penthouse', 'roof'];   // every button on the panel (and mark on the dial)
const ELEV_LABEL = { basement: 'B', foyer: '1', upstairs: '2', floor3: '3', penthouse: 'P', roof: 'R' };
const ELEV_NAME = { basement: 'Basement', foyer: 'Lobby', upstairs: 'Guest rooms', floor3: 'Top Shelf lounge', penthouse: 'Penthouse', roof: 'Roof' };
const ELEV = { x: 1140, y: 110, w: 132, h: 180 };                   // its doors in the foyer and the basement back walls
const ELEV_HALL_AT = 260;                                           // ...and along the back wall of the hall upstairs (right of the stairs)
const ELEV_WAIT = 2.4;                                              // seconds for the car to come when it's called
let elevatorArriveAt = 0, elevatorCaller = null;

// setting its state: the hall upstairs keeps a picture of its back wall, so that's repainted too
function setElevator(changes) {
  setState(changes);
  if (typeof hallPics !== 'undefined') delete hallPics.back;
}
function elevatorFloorOf(me) { return ELEV_FLOORS.includes(me.room) ? me.room : null; }

// the doors, the floor dial above them and the call button beside them.
// (x, y) is the top left of the doorway, in the current drawing's units.
function drawElevator(x, y, w, h, floor) {
  const open = state.elevatorOpen === floor;
  ctx.fillStyle = '#4a3818'; ctx.fillRect(x - 12, y - 12, w + 24, h + 12);     // brass surround
  ctx.fillStyle = '#a8843a'; ctx.fillRect(x - 8, y - 8, w + 16, h + 8);
  if (open) {
    ctx.fillStyle = '#b8945a'; ctx.fillRect(x, y, w, h);                      // the lit car...
    glow(() => { ctx.fillStyle = '#fff2c8'; ctx.fillRect(x + w * 0.15, y + 2, w * 0.7, Math.max(3, h * 0.035)); });   // ...and its ceiling light
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(x + w * 0.12, y + h * 0.08, w * 0.76, h * 0.86);   // wood panelling inside
    ctx.strokeStyle = '#5a3e22'; ctx.lineWidth = 2;
    ctx.strokeRect(x + w * 0.18, y + h * 0.14, w * 0.29, h * 0.36); ctx.strokeRect(x + w * 0.53, y + h * 0.14, w * 0.29, h * 0.36);
    ctx.fillStyle = '#d8b050'; ctx.fillRect(x + w * 0.12, y + h * 0.56, w * 0.76, Math.max(2, h * 0.018));   // handrail
    ctx.fillStyle = '#3a2c20'; ctx.fillRect(x, y + h * 0.94, w, h * 0.06);   // floor of the car
    ctx.fillStyle = '#b89448'; ctx.fillRect(x + w * 0.8, y + h * 0.34, w * 0.07, h * 0.2);   // its button panel
    ctx.fillStyle = '#9a9ca4';                                                // the doors, slid back into the frame
    ctx.fillRect(x, y, w * 0.08, h); ctx.fillRect(x + w * 0.92, y, w * 0.08, h);
  } else {
    ctx.fillStyle = '#868892'; ctx.fillRect(x, y, w, h);                     // brushed steel doors
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.fillRect(x + w * 0.1, y, w * 0.07, h); ctx.fillRect(x + w * 0.6, y, w * 0.07, h);
    ctx.fillStyle = '#34363e'; ctx.fillRect(x + w / 2 - 1.5, y, 3, h);      // the seam between them
    ctx.fillStyle = '#8a6a2a'; ctx.fillRect(x, y + h * 0.9, w, h * 0.1);     // kick plate
  }
  // the dial over the doors: a needle pointing at the floor the car is on
  const cx = x + w / 2, cy = y - 15, r = Math.min(24, w * 0.19);
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#a8843a'; ctx.fill(); ctx.strokeStyle = '#4a3818'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#1a1410'; ctx.fill();
  ctx.font = 'bold ' + Math.round(r * 0.34) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const NB = ELEV_BUTTONS.length;
  ELEV_BUTTONS.forEach((f, i) => {
    const a = Math.PI + (i + 0.5) / NB * Math.PI, tx = cx + Math.cos(a) * r * 0.6, ty = cy + Math.sin(a) * r * 0.6;
    if (f === state.elevatorAt) glow(() => { ctx.fillStyle = '#ffd36a'; ctx.fillText(ELEV_LABEL[f], tx, ty); });
    else { ctx.fillStyle = '#7a6a4a'; ctx.fillText(ELEV_LABEL[f], tx, ty); }
  });
  const na = Math.PI + (ELEV_BUTTONS.indexOf(state.elevatorAt) + 0.5) / NB * Math.PI;
  ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * r * 0.32, cy + Math.sin(na) * r * 0.32); ctx.stroke();
  // the call button, on a little brass plate to the right
  const bx = x + w + 22, by = y + h * 0.48;
  ctx.fillStyle = '#a8843a'; ctx.fillRect(bx - 7, by - 12, 14, 24);
  ctx.strokeStyle = '#4a3818'; ctx.lineWidth = 1.5; ctx.strokeRect(bx - 7, by - 12, 14, 24);
  if (state.elevatorCalledTo === floor) glow(() => circle(bx, by, 4.5, '#ff9a4a'));
  else circle(bx, by, 4.5, '#e8dcc0');
}
// a little warm light spilling out of the open car
function elevatorLight(floor, x, y, r = 240) {
  return state.elevatorOpen === floor ? [{ x, y, r, i: 0.6, c: WARM }] : [];
}

// ---- calling it, riding it ----
function callElevator(me, floor) {
  if (state.elevatorOpen === floor) { say(me, "It's already here. The doors are open."); return; }
  if (state.elevatorCalledTo === floor) { say(me, "I already pushed it. Patience."); return; }
  playElevatorButton();
  if (state.elevatorAt === floor && !state.elevatorCalledTo) {
    setElevator({ elevatorOpen: floor });
    playDing();
    say(me, "*Ding!*");
    return;
  }
  elevatorArriveAt = tNow + ELEV_WAIT;
  elevatorCaller = me;
  setElevator({ elevatorCalledTo: floor, elevatorOpen: null });
  say(me, "*Click.* ...I can hear it coming.");
}
function updateElevator() {
  const f = state.elevatorCalledTo;
  if (!f || tNow < elevatorArriveAt) return;
  setElevator({ elevatorAt: f, elevatorOpen: f, elevatorCalledTo: null });
  playDing();
  if (elevatorCaller && elevatorCaller.room === f) say(elevatorCaller, "*Ding!*");
  elevatorCaller = null;
}
function enterElevator(me, floor) {
  if (state.elevatorOpen !== floor) { say(me, "The doors are closed. I should push the button."); return; }
  if (me.carrying || me.carriedBy) { say(me, "We won't all fit in there stacked up like this."); return; }
  if (me === activeChar()) { elevatorPanel = { me, from: floor }; hoverElevBtn = null; }
}
const ELEV_ARRIVE_LINES = {
  basement: "Ugh. It smells like wet socks down here.",
  foyer: "Back in the lobby.",
  upstairs: "Second floor. Guest rooms.",
  floor3: "Third floor. Ooh, it's a lounge! And are those ARCADE GAMES?",
  roof: "The roof! Whoa. You can see the whole town from up here. And SO many stars.",
};
function rideElevator(me, to) {
  elevatorPanel = null;
  const from = elevatorFloorOf(me);
  if (to === from) { say(me, "We're already on this floor."); return; }
  if (to === 'penthouse') {            // (it takes the maid's keycard: penthouse.js)
    playElevatorButton();
    if (hasItem(me, 'phcard')) rideToPenthouse(me);
    else say(me, "The Penthouse button won't light up. There's a little card slot beside it: PENTHOUSE KEYCARD REQUIRED.");
    return;
  }
  me.targetX = me.targetY = null; me.path = me.path3 = null; me.onArrive = null;
  if (to === 'upstairs') {
    const p = hallAt3('back', ELEV_HALL_AT, 0, 70);
    me.room = 'upstairs';
    me.p3 = { x: p[0], z: p[2] };
    me.facing = 1; me.depthDir = 'toward';
    if (me === activeChar()) snapCamera();
    syncHallPerson(me);
    if (!state.reachedUpstairs) setState({ reachedUpstairs: true });   // (see cutscene.js)
  } else {
    enterRoom(me, to, ELEV.x + ELEV.w / 2, 306);
    me.depthDir = 'toward';
  }
  setElevator({ elevatorAt: to, elevatorOpen: to, elevatorCalledTo: null });
  playDing();
  say(me, ELEV_ARRIVE_LINES[to]);
}
// what the doors on each floor do
function elevatorVerbs(floor) {
  const call = me => callElevator(me, floor);
  return {
    'Push': call, 'Turn on': call, 'Turn off': me => say(me, "There's no off switch. There's a big red STOP button, and I'm not pressing it."), 'Use': (me, item) => (item ? say(me, "There's no slot for that. It just has a button.") : call(me)),
    'Open': me => (state.elevatorOpen === floor ? say(me, "It's already open.") : call(me)),
    'Close': me => { if (state.elevatorOpen !== floor) say(me, "It's already closed."); else setElevator({ elevatorOpen: null }); },
    'Go': me => enterElevator(me, floor),
    'Pull': me => say(me, "Elevator doors don't open that way. Push the button."),
    'Read': me => say(me, "A little brass plaque: 'CAPACITY 8 PERSONS OR 1 TUBA.'"),
    'Unlock': me => say(me, "It isn't locked. It just needs the button."),
    'Fix': me => say(me, "It works. Probably. I'd rather not know."),
    'Pick up': me => say(me, "It's an elevator."),
  };
}
function elevatorDesc(floor) {
  if (state.elevatorOpen === floor) return "The elevator's here, doors open. Wood panels and a brass handrail. Fancy.";
  if (state.elevatorCalledTo === floor) return "The elevator. It's on its way.";
  return "An elevator, with an old-timey floor dial over the doors. The needle's on " + ELEV_LABEL[state.elevatorAt] + ".";
}

// ---- the panel of floor buttons, inside the car ----
let elevatorPanel = null, hoverElevBtn = null;
const EP = { x: W / 2 - 150, y: 18, w: 300, h: 368 };
function elevatorButtons() {
  return ELEV_BUTTONS.slice().reverse().map((f, i) => ({ f, x: EP.x + 36, y: EP.y + 52 + i * 49, w: EP.w - 72, h: 42 }));
}
function elevatorButtonAt(mx, my) {
  const b = elevatorButtons().find(b => inRect({ x: mx, y: my }, b));
  return b ? b.f : null;
}
function closeElevatorPanel() {
  if (elevatorPanel) say(elevatorPanel.me, "Never mind.");
  elevatorPanel = null; hoverElevBtn = null;
}
function drawElevatorPanel() {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = '#6a4a26'; ctx.fillRect(EP.x - 6, EP.y - 6, EP.w + 12, EP.h + 12);
  ctx.fillStyle = '#b89448'; ctx.fillRect(EP.x, EP.y, EP.w, EP.h);
  ctx.strokeStyle = '#4a3818'; ctx.lineWidth = 3; ctx.strokeRect(EP.x, EP.y, EP.w, EP.h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = UI_FONT(22); ctx.fillStyle = '#3a2810';
  ctx.fillText('Which floor?', W / 2, EP.y + 30);
  const here = elevatorPanel.from;
  for (const b of elevatorButtons()) {
    const hov = b.f === hoverElevBtn, cur = b.f === here;
    panelRRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fillStyle = hov ? '#d8b868' : '#c8a458'; ctx.fill();
    ctx.strokeStyle = '#4a3818'; ctx.lineWidth = 2; ctx.stroke();
    const cx = b.x + 34, cy = b.y + b.h / 2;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fillStyle = cur ? '#ffb85a' : hov ? '#fff4d8' : '#efe4c8'; ctx.fill(); ctx.stroke();
    ctx.font = UI_FONT(20); ctx.fillStyle = '#3a2810'; ctx.fillText(ELEV_LABEL[b.f], cx, cy + 1);
    ctx.textAlign = 'left'; ctx.font = UI_FONT(17);
    ctx.fillText(ELEV_NAME[b.f] + (cur ? '  (here)' : ''), b.x + 66, cy + 1);
    ctx.textAlign = 'center';
  }
  ctx.font = UI_FONT(12); ctx.fillStyle = '#4a3818';
  ctx.fillText('Esc or click outside to step back out', W / 2, EP.y + EP.h - 14);
}
