// Mouse and keyboard.

// ---------- Input ----------
function toCanvas(e) {
  const r = uiCanvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}

function updateHover() {
  if (mouse.y >= 0 && mouse.y < SCENE_H) {
    hoverChar = charAt(mouse.x + camX, mouse.y - viewY);
    hoverSpot = hoverChar ? null : spotAt(mouse.x + camX, mouse.y - viewY);
  } else {
    hoverChar = null;
    hoverSpot = null;
  }
}

uiCanvas.addEventListener('mousemove', (e) => {
  mouse = toCanvas(e);
  if (arcade) { arcadeMouse(mouse); uiCanvas.style.cursor = 'default'; return; }   // playing an arcade game (arcade.js)
  if (elevatorPanel) {
    hoverElevBtn = elevatorButtonAt(mouse.x, mouse.y);
    uiCanvas.style.cursor = hoverElevBtn ? 'pointer' : 'default';
    return;
  }
  if (switchOpen) {
    hoverCard = cardAt(mouse.x, mouse.y);
    uiCanvas.style.cursor = hoverCard >= 0 ? 'pointer' : 'default';
    return;
  }
  hoverVerb = verbAt(mouse.x, mouse.y);
  hoverPortrait = portraitAt(mouse.x, mouse.y);
  hoverInv = invSlotAt(mouse.x, mouse.y);
  if (turning || cutscene) { hoverChar = hoverSpot = null; return; }
  updateHover();
  uiCanvas.style.cursor = (hoverVerb || hoverPortrait >= 0 || hoverInv >= 0 || hoverChar || hoverSpot) ? 'pointer' : 'crosshair';
});

uiCanvas.addEventListener('mouseleave', () => {
  hoverVerb = null; hoverChar = null; hoverSpot = null; hoverCard = -1; hoverPortrait = -1; hoverInv = -1;
  mouse = { x: -1, y: -1 };
});

window.addEventListener('keydown', (e) => {
  if (titleScreen) { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) { e.preventDefault(); leaveTitle(); } return; }   // (title.js)
  if (state.gameWon || state.gameOver) return;
  if (cutscene) { if (e.key === 'Tab') e.preventDefault(); if (e.key === 'Escape') { skipIntro(); skipTape(); } return; }   // (cutscene.js: the game's showing you something. Escape skips the opening: intro.js)
  if (arcade) { arcadeKey(e, true); return; }                      // (arcade.js)
  if (elevatorPanel) { if (e.key === 'Escape') closeElevatorPanel(); return; }
  if (e.key === 'Escape' && switchOpen) { switchOpen = false; hoverCard = -1; }
  else if (e.key === 'Tab' && !turning) { e.preventDefault(); if (switchOpen) { switchOpen = false; hoverCard = -1; } else openSwitch(); }
  else if (!turning && e.key >= '1' && e.key <= String(characters.length)) chooseCharacter(+e.key - 1);
});

window.addEventListener('keyup', (e) => { if (arcade) arcadeKey(e, false); });

uiCanvas.addEventListener('click', (e) => {
  getAudio();   // browsers only allow sound after the player has clicked
  if (leaveTitle()) return;                                        // (title.js)
  if (state.gameWon) { endingClick(); return; }                    // the end (escape.js)
  if (state.gameOver) { endingClick(); return; }                   // ...or everyone's tied up
  if (turning || cutscene) return;
  const p = toCanvas(e);
  if (arcade) { arcadeClick(p); return; }

  if (elevatorPanel) {                             // the elevator's floor buttons
    const f = elevatorButtonAt(p.x, p.y);
    if (f) rideElevator(elevatorPanel.me, f);
    else if (!inRect(p, EP)) closeElevatorPanel();
    return;
  }
  if (switchOpen) {
    const i = cardAt(p.x, p.y);
    if (i >= 0) chooseCharacter(i);
    else if (!inRect(p, PANEL)) { switchOpen = false; hoverCard = -1; }
    return;
  }

  const pi = portraitAt(p.x, p.y);
  if (pi >= 0) { giveItemId = null; chooseCharacter(pi); return; }
  const v = verbAt(p.x, p.y);
  if (v) {
    giveItemId = null;
    if (v === 'Dance') { if (isKO(activeChar())) say(activeChar(), 'Zzz...'); else if (activeChar().tied) say(activeChar(), "I can't dance! I'm tied up!"); else danceVerb(activeChar()); }
    else currentVerb = v;
    return;
  }
  const ii = invSlotAt(p.x, p.y);                 // something in your pockets
  if (ii >= 0) { useItem(activeChar(), activeChar().items[ii], currentVerb); return; }
  if (p.y >= SCENE_H) return;
  sceneClick(p, currentVerb);
});

// right-click does the suggested verb for whatever is under the mouse
uiCanvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  getAudio();
  if (turning || switchOpen || elevatorPanel || arcade || cutscene || state.gameWon || state.gameOver) return;
  const p = toCanvas(e);
  const ii = invSlotAt(p.x, p.y);
  if (ii >= 0) { giveItemId = null; useItem(activeChar(), activeChar().items[ii], 'What is'); return; }
  if (p.y >= SCENE_H) return;
  const t = charAt(p.x + camX, p.y - viewY) || spotAt(p.x + camX, p.y - viewY);
  sceneClick(p, t ? suggestVerb(t) : 'Go');
});

function sceneClick(p, verb) {
  p = { x: p.x, y: p.y - viewY };          // screen -> scene (the view may be tilted up)
  const me = activeChar();
  const worldX = p.x + camX;
  const target = charAt(worldX, p.y);
  if (isKO(me)) { say(me, 'Zzz...'); currentVerb = 'Go'; giveItemId = null; return; }   // out cold (knockout.js)
  if (me.tied) { say(me, "Help! I'm tied up! Somebody untie me!"); currentVerb = 'Go'; giveItemId = null; return; }   // (escape.js)
  if (target && target !== me && target.tied && !isKO(target)) { tiedClick(me, target, verb); currentVerb = 'Go'; giveItemId = null; return; }
  if (me.inVent) { ventClick(me, verb, target, spotAt(worldX, p.y), giveItemId, p); currentVerb = 'Go'; giveItemId = null; return; }   // in the air ducts (vents.js)
  if (me.underCart) { cartRiderClick(me, verb, target, spotAt(worldX, p.y), giveItemId); currentVerb = 'Go'; giveItemId = null; return; }   // hiding (penthouse.js)

  if (target && target !== me && isKO(target) && verb !== 'What is' && verb !== 'Go') {
    say(me, verb === 'Talk to' ? "Out cold. Snoring, too." : "I'll let them sleep it off.");
    currentVerb = 'Go'; giveItemId = null;
    return;
  }
  if (target) {
    switch (verb) {
      case 'What is':
        say(me, target === me ? "That's me." : isKO(target) ? "Out cold. Snoring like a leaf blower." : target.desc);
        break;
      case 'Go':
        if (target !== me) walkTo(me, target.x + (me.x < target.x ? -60 : 60) * charScale(target), target.y);
        break;
      case 'Use':
        if (giveItemId) handOver(me, target, giveItemId);
        else say(me, target === me ? "Use myself? For what?" : "That's no way to treat family.");
        break;
      case 'Give':
        if (giveItemId) handOver(me, target, giveItemId);
        else say(me, target === me ? "I already have everything I have." : "Give what? I need to pick something from my pockets first.");
        break;
      case 'Talk to':
        if (target === me) { say(me, "I talk to myself enough already."); break; }
        say(me, "Any sign of the dog?");
        setTimeout(() => say(target, ["Not yet. Keep looking!", "Nothing. Have you checked upstairs?", "No... I miss him."][Math.floor(Math.random() * 3)]), 1300);
        break;
      case 'Pick up':
        pickUpPerson(me, target);
        break;
      case 'Push':
      case 'Pull':
        say(target, target === me ? "Very funny." : "Hey! Cut it out!");
        break;
      default:
        say(me, "I can't " + verb.toLowerCase() + " " + (target === me ? 'myself' : target.name) + ".");
    }
    currentVerb = 'Go';
    giveItemId = null;
    return;
  }

  const spot = spotAt(worldX, p.y);
  if (spot) {
    useSpot(me, spot, verb, worldX, (verb === 'Give' || verb === 'Use') && giveItemId ? giveItemId : undefined);
    currentVerb = 'Go';
    giveItemId = null;
    return;
  }
  giveItemId = null;

  // clicked empty scene: walk there (clicking a wall walks to the floor right below it)
  if (verb === 'Go') walkTo(me, worldX, p.y);
  currentVerb = 'Go';
}
