// More things to try upstairs: reactions for verbs that used to get only the stock "It won't budge."
// (and a few new things to give people). Each one is added onto a room's existing spot; whatever the
// spot already did with other verbs, or with other items, is left as it was.
//
// Two of them change things you can see: a smiley face drawn on the painter's faceless self-portrait
// (state.portraitSmile, room3.js), and 'AND SO IS BRAYDEN!' written back on Desiree's mirror, in her
// lipstick (state.mirrorFixed, room12.js).

// add verbs to every spot called name in a room (pick: only some of them). Each handler gets the
// spot's old one for that verb too (prev), to fall back on.
function addVerbs(roomId, name, verbs, pick) {
  for (const s of rooms[roomId].spots.filter(s => s.name === name && (!pick || pick(s)))) {
    const old = s.verbs || {};
    s.verbs = Object.assign({}, old);
    for (const [v, f] of Object.entries(verbs)) {
      const prev = old[v] || ((me, item) => say(me, item ? "I don't think it needs a " + ITEMS[item].name.toLowerCase() + "." : DEFAULT_LINES[v] || "Nothing happens."));
      s.verbs[v] = (me, item) => f(me, item, prev);
    }
  }
}
const awake = (n, me) => n.room === me.room && !isKO(n);                    // someone there to react
const later = (fn, ms) => setTimeout(fn, ms);

// ---------- the hall ----------
addVerbs('upstairs', 'Window', {
  'Go': me => say(me, me.name === 'Adriana' ? "I have a theory I could climb down the drainpipe. ...I have another theory that I'd fall."
                                            : "Out a second-floor window? Not without a very, very long ladder."),
  'Close': me => say(me, "It's painted shut. Closed is all it does."),
});
addVerbs('upstairs', 'Sconce', {
  'Push': me => say(me, "It wiggles. It's not a secret passage. ...I checked."),
  'Pull': me => say(me, "It wiggles. It's not a secret passage. ...I checked."),
  'Turn on': me => say(me, "It's already on."),
});
addVerbs('upstairs', 'Door', {
  'Talk to': (me, item, prev) => {
    say(me, "*knock knock*");
    later(() => { if (!isKO(ROCKER) && ROCKER.room === 'motel') say(ROCKER, "It's OPEN, dude! ...Wait. Is it? I never checked."); }, 1300);
  } }, s => s.door && s.door.room9);
addVerbs('upstairs', 'Door', {
  'Talk to': me => {
    say(me, "*knock knock*");
    later(() => { if (!isKO(SKYE) && SKYE.room === 'room6') say(SKYE, "Come in! Mind the ball!"); }, 1300);
  } }, s => s.door && s.door.room6);

// ---------- Room 2: the scientist's lab ----------
addVerbs('lab', 'Tesla coil', {
  'Turn on': me => say(me, "It's already on. VERY on."),
  'Push': me => say(me, "Touch it? My hair's already standing up, thanks."),
});
addVerbs('lab', 'Chalkboard', {
  'Use': chalkPlusOne, 'Fix': chalkPlusOne,
});
function chalkPlusOne(me) {
  say(me, "I add '+ 1' to the bottom line. There. Now it's even more science.");
  if (awake(SCIENTIST, me)) later(() => say(SCIENTIST, "WHO touched my proof?! ...Hm. Actually, that's better. Don't tell anyone."), 2400);
}
addVerbs('lab', 'Piranhas', {
  'Push': me => say(me, "*tap tap* ...They all lunged at once. I'm never doing that again."),
  'Close': me => say(me, "There's no lid. That's the whole problem."),
});
addVerbs('lab', 'Scientist', {
  'Turn off': me => say(SCIENTIST, "Doctor's orders: I do not have an off switch. Believe me, I've looked."),
});

// ---------- Room 3: the painter ----------
addVerbs('room3', 'Self-portrait', { 'Use': drawSmiley, 'Fix': drawSmiley });
function drawSmiley(me) {
  if (state.portraitSmile) { say(me, "It's already got a face. A very happy one."); return; }
  say(me, "He left the face blank. I'll just... draw a little smiley face. There.");
  later(() => setState({ portraitSmile: true }), 1200);
  if (awake(PAINTER, me)) {
    later(() => say(PAINTER, "You've RUINED it."), 2800);
    later(() => say(PAINTER, "...No. Wait. You've FINISHED it. 'ME!' ...With an exclamation mark."), 4600);
  }
}
{ const s = rooms.room3.spots.find(s => s.name === 'Self-portrait');
  Object.defineProperty(s, 'desc', { get: () => state.portraitSmile ? "A self-portrait of the painter. It has a face now: a big smiley one. He keeps glancing at it, and very nearly smiling back."
                                                                     : "A self-portrait of the painter. He's left the face blank. The title is 'ME?'", configurable: true });
  addVerbs('room3', 'Self-portrait', { 'Read': (me, item, prev) => state.portraitSmile ? say(me, "'ME?' ...Somebody's crossed out the question mark and put an exclamation mark.") : prev(me, item) }); }
addVerbs('room3', 'Paw prints', {
  'Go': me => say(me, "I follow them. Round the room, over the bed, through the paint, out the door... Norman, you menace."),
});
addVerbs('room3', 'Fruit bowl', {
  'Give': (me, item, prev) => {
    if (item) { prev(me, item); return; }
    say(me, "Here. A snack?");
    if (awake(PAINTER, me)) later(() => say(PAINTER, "Ah. 'Still Life, Getting Less Still.' ...I'll call it that. Keep it away from me."), 1500);
  },
});
addVerbs('room3', 'Canvas', {
  'Talk to': me => { say(me, "Hello? ...Anybody in there?"); if (awake(PAINTER, me)) later(() => say(PAINTER, "It won't answer you. That's the point."), 1500); },
});

// ---------- Room 4: Harold and Gloria's ----------
addVerbs('room4', 'Bed', {
  'Go': me => awake(HAROLD, me) ? say(HAROLD, "That's Gloria's side, friend. I wouldn't. She can smell it on you.") : say(me, "I'd better not. That's somebody's side."),
});
const haroldOwns = (line, mine) => (me, item, prev) => {
  if (item) { prev(me, item); return; }
  say(me, mine);
  if (awake(HAROLD, me)) later(() => say(HAROLD, line), 1500);
};
addVerbs('room4', 'Photos', { 'Give': haroldOwns("Oh! Those. Old friends. From... the choir. Lovely singers. Terrible men.", "Harold, are these yours?") });
addVerbs('room4', 'Passports', { 'Give': haroldOwns("Ah. Those are for a, er, mission trip. You have to have a different name for those. It's a church thing.", "Harold, you dropped these.") });
addVerbs('room4', 'Vanity', {
  'Open': me => say(me, "The drawers: bronzer. More bronzer. EMERGENCY bronzer. And one little packet of sunscreen, unopened, with a sad face drawn on it."),
});
addVerbs('room4', 'Picture', {
  'Push': straightenPic, 'Pull': straightenPic,
});
function straightenPic(me) {
  say(me, "It's a little crooked. I'll straighten it.");
  if (awake(HAROLD, me)) later(() => say(HAROLD, "*gets up, tilts it back exactly how it was* ...It goes like that, friend."), 1600);
}

// ---------- Room 6: Skye's ----------
addVerbs('room6', 'Medals', {
  'Use': me => { say(me, "I'll just try one on. ...I feel faster already."); if (awake(SKYE, me)) later(() => say(SKYE, "Hey! Earn your own! ...Okay, fine. You can wear it for one minute."), 1500); },
});
addVerbs('room6', 'Poster', {
  'Talk to': me => { say(me, "Hi, Skye."); if (awake(SKYE, me)) later(() => say(SKYE, "She can't hear you. ...I can, though."), 1300); },
});
addVerbs('room6', 'Bed', {
  'Go': me => say(me, "Forty protein bars. It's less of a bed than a pantry."),
});
addVerbs('room6', 'Skye', {
  'Give': (me, item, prev) => {
    if (item === 'volleyball') { say(SKYE, "Two balls? Watch this. *sets both at once, without looking* ...Okay, show's over. That one's still yours."); return; }
    if (item === 'tape') { say(SKYE, "Power ballads? ...Okay, don't tell anyone, but these are my warm-up songs. Keep it. I know them all by heart."); return; }
    prev(me, item);
  },
});

// ---------- Room 9: the rocker's ----------
addVerbs('motel', 'Rocker', {
  'Turn off': me => rockerSays(me, "You can't turn off rock and roll, {dude}. It's not a lamp."),
  'Give': (me, item, prev) => item === 'signedphoto' ? rockerSays(me, "Desiree Dazzle?! She was in Moonlight Kiss II! I CRIED, {dude}. ...Keep it safe. That's a treasure.") : prev(me, item),
});
addVerbs('motel', 'Amp', {
  'Use': ampCheck, 'Talk to': ampCheck,
});
function ampCheck(me) {
  say(me, "*taps the mic* CHECK ONE TWO-- *SKREEEEEEEEEE*");
  later(() => say(me, "...The window rattled. My teeth rattled."), 2000);
  later(() => rockerSays(me, "Now THAT'S a sound check, {dude}!"), 3600);
}
addVerbs('motel', 'Bed', {
  'Go': me => { say(me, "*boing* *boing* *boing*"); later(() => rockerSays(me, "Rock and roll, {dude}!"), 1200); },
});
addVerbs('motel', 'Painting', {
  'Read': me => say(me, "Down in the corner: 'MIAMI, 1986.' ...Of course it is."),
});
addVerbs('motel', 'Drum kit', {
  'Use': (me, item, prev) => item === 'drumstick' ? (say(me, "*ba-dum-TSS*"), later(() => rockerSays(me, "Ha! Nice, {dude}!"), 900)) : prev(me, item),
});

// ---------- Room 12: Desiree's ----------
addVerbs('room12', 'Mirror', {
  'Fix': me => {
    if (state.mirrorFixed) { say(me, "It's fixed. Brayden keeps looking at it."); return; }
    say(me, "Somebody rubbed out the bottom line. I'll find a lipstick and write it back in, nice and big.");
    later(() => setState({ mirrorFixed: true }), 1500);
    if (SWIMMER.room === 'room12' && !isKO(SWIMMER)) later(() => say(SWIMMER, "...Thanks."), 3200);
    if (awake(CELEB, me)) later(() => say(CELEB, "Darling, is that MY lipstick? ...It's a good color on that mirror. Leave it."), 5200);
  },
  'Read': (me, item, prev) => state.mirrorFixed ? say(me, "'YOU ARE A STAR.' And underneath, big and red: 'AND SO IS BRAYDEN!'") : prev(me, item),
});
{ const s = rooms.room12.spots.find(s => s.name === 'Mirror');
  Object.defineProperty(s, 'desc', { get: () => state.mirrorFixed ? "A dressing-table mirror ringed with light bulbs. In lipstick: 'YOU ARE A STAR.' And under it, just as big: 'AND SO IS BRAYDEN!'"
                                                                   : "A dressing-table mirror ringed with light bulbs, like backstage. Lipstick on it says: 'YOU ARE A STAR'.", configurable: true }); }
addVerbs('room12', 'Award', {
  'Push': me => { say(me, "*wobble wobble*"); if (awake(CELEB, me)) later(() => say(CELEB, "*GASP!* Don't you DARE! That is my RUNNER-UP!"), 900); },
  'Talk to': me => { say(me, "Congratulations?"); if (awake(CELEB, me)) later(() => say(CELEB, "It can't hear you, darling. It's runner-up."), 1300); },
});
addVerbs('room12', 'Sleeping bag', {
  'Use': me => { say(me, "I'll fluff his little pillow. ...There. That's better."); if (SWIMMER.room === 'room12' && !isKO(SWIMMER)) later(() => say(SWIMMER, "Nobody ever fluffs it."), 1600); },
});
addVerbs('room12', 'Kid', {
  'Give': (me, item, prev) => {
    if (item !== 'signedphoto') { prev(me, item); return; }
    say(SWIMMER, "From my mom? ...She signed it to YOU. Mom never signs anything for ME.");
    if (awake(CELEB, me)) later(() => say(CELEB, "...Sweetie. Come here. *scribble* There. 'To Brayden.' ...Don't tell anyone. It'll ruin my image."), 3600);
  },
});
addVerbs('room12', 'Desiree Dazzle', {
  'Give': (me, item, prev) => item === 'hairspray' ? say(CELEB, "MEGA HOLD! Finally, somebody who understands me. ...No, keep it, darling. I couldn't. I've got eleven.") : prev(me, item),
});
