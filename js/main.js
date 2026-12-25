// Where everyone starts, and the main loop that runs every frame.

// Where everyone starts. The usual start, spread around the house (switch to someone
// to jump to where they are):
//   Object.assign(characters[1], { room: 'foyer', x: 640, y: 352 });                       // Mom, in the foyer
//   Object.assign(characters[2], { room: 'upstairs', p3: { x: -280, z: 300 } });           // Anthony, upstairs
//   Object.assign(characters[3], { room: 'back', x: 980, y: 352 });                        // Ava, by the pool
//   Object.assign(characters[4], { room: 'side', x: 1100, y: 362 });                       // Adriana, in the side yard
// The opening scene (intro.js): Norman squeezes into the basement window, the family's car pulls
// up, everyone piles out. Set this to false to skip it: everyone then starts stacked up in front of
// the motel, under the open window (Dad > Mom > Anthony > Ava > Adriana), for testing.
// (The tests and screenshot tool always skip it: they set window.NO_INTRO.)
const PLAY_INTRO = true;
if (PLAY_INTRO && !window.NO_INTRO) showTitle();                // the title screen first; a key starts the opening (title.js)
else {
  for (let i = 0; i < characters.length; i++) {
    Object.assign(characters[i], { room: 'street', x: 1005, y: 337, facing: 1,
      carriedBy: characters[i - 1] || null, carrying: characters[i + 1] || null });
  }
  camX = 1005 - W / 2;
}

// ---------- Main loop ----------
let last = performance.now();
let shownRoom = null, fadeStart = 0;
// Going from room to room, the old picture melts into the new one: the last frame of the old room is
// kept, and laid over the new room, fading away. (The very first room just fades up from black.)
const TRANSITION_MS = 650;
const transCanvas = document.createElement('canvas');
transCanvas.width = W; transCanvas.height = SCENE_H;
let transStart = -1e9;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  tNow = t;
  if (titleScreen) { drawTitle(now); requestAnimationFrame(frame); return; }   // (title.js)

  updateCharacters(dt);
  updateGuard(dt);
  updateCutscene(dt);
  updateGig(dt);                                                   // (gig.js)
  updateEscape(dt);                                                // (escape.js)
  updatePool(dt);
  updatePiano();
  updateElevator();
  updateKnockout();
  updateVolleyballs();
  updatePulls();                                                   // things flying to the metal attractor (lab.js)
  updateRoof(dt);                                                  // the scientist's trips up to look at the stars (roof.js)
  updateHarold(dt);                                                // Harold, down to the pool when Gloria's phone rings him (harold.js)
  updateVents(dt);                                                 // Adriana, crawling through the air ducts (vents.js)
  updateMural();                                                   // the clerk, the graffiti and the phone call (mural.js)
  updateHeater(dt);                                                // the water heater, and the call about it (heater.js)
  updatePiranhas(dt);                                              // the pool, the kid and the old woman (piranha.js)
  if (arcade) updateArcade(dt);                                    // (arcade.js)
  if (turning) updateTurn(dt);
  syncRiders();
  updateHallCam(dt);
  syncHallPeople();
  syncBackPeople();                                                // (yard.js)
  if (!state.loungeSeen && characters.some(c => c.room === 'floor3')) setState({ loungeSeen: true });   // (quarters.js)
  updateDanceMusic();
  updateAirbuds();                                                 // (music.js)

  // Camera: scroll when the active character nears the screen edge (in a cutscene: keep whoever
  // it's about in the middle)
  const me = activeChar();
  const room = currentRoom();
  if (!turning) {
    const maxCam = Math.max(0, room.width - W);
    let want = camX;
    const sx = me.x - camX, focus = (cutscene && cutscene.focus) || (camLook && tNow < camLook.until && me.room === 'street' ? camLook : null);
    if (focus) want = focus.x - W / 2;
    else if (sx < CAM_MARGIN) want = me.x - CAM_MARGIN;
    else if (sx > W - CAM_MARGIN) want = me.x - (W - CAM_MARGIN);
    want = clamp(want, room.left || 0, maxCam);
    camX += (want - camX) * Math.min(1, dt * 6);
    if (Math.abs(want - camX) < 0.5) camX = want;
  }

  // tilt up to follow someone high on a stack (front of the motel only)
  const vr = viewRoomId();                                         // (the room on the screen: usually where you are)
  if (turning || vr !== 'street') viewY = 0;
  else {
    const head = me.y - (rideLift(me) + me.dims.height) * charScale(me);
    let wantY = clamp((VIEW_FREE_Y - head) * VIEW_TILT, 0, VIEW_Y_MAX);
    if (camLook && tNow < camLook.until && camLook.viewY) wantY = Math.max(wantY, camLook.viewY);   // looking up at something (the open window: guard.js)
    viewY += (wantY - viewY) * Math.min(1, dt * 3);
    if (Math.abs(wantY - viewY) < 0.5) viewY = wantY;
  }

  // fade in whenever the view changes rooms
  if (!turning && vr !== shownRoom) {
    if (shownRoom === null) fadeStart = now;
    else if (ventQuietSwap) {}                                     // (Adriana, mid-crawl in the ducts: the crawl covers it, vents.js)
    else { const tc = transCanvas.getContext('2d'); tc.clearRect(0, 0, W, SCENE_H); tc.drawImage(glCanvas, 0, 0, W, SCENE_H); transStart = now; }
    shownRoom = vr;
  }
  ventQuietSwap = false;
  const fade = clamp((now - fadeStart) / 450, 0, 1);

  if (!switchOpen && !elevatorPanel && !arcade && !turning && !cutscene) updateHover();
  else if (cutscene) hoverChar = hoverSpot = null;

  // 1. draw the room + people into the scene and glow canvases
  ctx = sceneCtx;
  glowCtx.setTransform(1, 0, 0, 1, 0, 0);
  glowCtx.clearRect(0, 0, W, SCENE_H);
  sceneCtx.setTransform(1, 0, 0, 1, 0, 0);
  sceneCtx.fillStyle = '#000';
  sceneCtx.fillRect(0, 0, W, SCENE_H);
  if (turning) {
    drawTurnScene(turning);
  } else {
    drawRoom(room);
    if (!room.drawsPeople) for (const c of peopleToDraw()) solid(() => drawCharacter(c));
    if (room.drawFront) room.drawFront();     // foreground pieces (e.g. the near gate pillar)
    if (VB.flights.length) solid(() => drawVolleyballs(viewRoomId()));   // (room6.js)
    if (PULLS.length) solid(() => drawPulls(viewRoomId()));              // (lab.js)
    if (state.taken.candle) drawHeldCandles(viewRoomId());              // the lobby chandelier's candle, in someone's hand (chandelier.js)
  }
  sceneCtx.setTransform(1, 0, 0, 1, 0, 0);

  // 2. shaders
  if (renderGL) {
    const lights = turning ? turnLights(turning, t) : room.lights(t)
      .filter(L => L.x + L.r > camX && L.x - L.r < camX + W)
      .map(L => Object.assign({}, L, { x: L.x - camX, y: L.y + viewY }));
    renderGL({ lights, ambient: room.ambient, fog: room.fog, fade, time: t });
  } else {
    fallbackCtx.drawImage(sceneCanvas, 0, 0);
  }

  // 3. crisp UI on top
  ctx = uiCtx;
  uiCtx.clearRect(0, 0, W, H);
  { const u = (now - transStart) / TRANSITION_MS;                 // the old room, melting away
    if (u < 1) { uiCtx.globalAlpha = 1 - u * u * (3 - 2 * u); uiCtx.drawImage(transCanvas, 0, 0); uiCtx.globalAlpha = 1; } }
  if (!turning) {
    if (cutaway) {}                                                // (the view has cut away to another room for a moment: heater.js)
    else if (me.underCart) drawCartPeek();                              // (the view from under the tablecloth: penthouse.js)
    else if (me.inVent) drawVentPeek(me);                          // (the view from a vent: vents.js)
    else if (!switchOpen && !me.inCar && !cutaway) drawMarker(me);
    const vr = viewRoomId();
    drawGasHaze(vr);                                               // (the knockout gas, along the floors: knockout.js)
    drawSnores(vr);
    drawSpeeches([...peopleInRoom(), ...characters.filter(c => (c.underCart || c.inVent) && c.room === vr), ...NPCS.filter(n => n.room === vr), ...(NORMAN.speech && NORMAN.room === vr ? [NORMAN] : [])]);   // (Norman barks in the opening, intro.js, and once he's out, escape.js)
  }
  drawUI();
  drawCountdowns();                                                // the knockout gas, the bathroom (escape.js)
  if (switchOpen) drawSwitchModal();
  if (elevatorPanel) drawElevatorPanel();
  if (arcade) drawArcade();
  if (cutscene && cutscene.kind === 'tape') drawTape();             // the security tape (security.js)
  if (state.gameWon) drawEnding();                                 // (escape.js)
  if (state.gameOver) drawGameOver();
  ctx = sceneCtx;

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
