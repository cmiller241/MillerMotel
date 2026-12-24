// The extra reactions upstairs (extras.js): each verb tried on its spot, with whoever's there to react.
// Plus the two that change the picture: the smiley face on the painter's self-portrait, and the
// mirror in Room 12.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
GUARD.offDuty = true;
sciTrip.timer = 1e9;
const [dad, mom, anthony, ava, adriana] = characters;
// try a verb on a spot directly (no walking over), and collect everything said for a few seconds after
const tryIt = (me, room, name, verb, item, pick) => {
  const s = rooms[room].spots.find(s => s.name === name && (!pick || pick(s)));
  const lines = [], sayWas = say;
  say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
  me.room = room; s.verbs[verb](me, item); run(240);
  say = sayWas;
  out.push(room + ' / ' + name + ' / ' + verb + (item ? ' ' + item : '') + (me !== dad ? ' (' + me.name + ')' : '') + ':');
  for (const l of lines) out.push('  ' + l);
};
tryIt(dad, 'upstairs', 'Window', 'Go');
tryIt(adriana, 'upstairs', 'Window', 'Go');
tryIt(dad, 'upstairs', 'Window', 'Close');
tryIt(dad, 'upstairs', 'Sconce', 'Push');
tryIt(dad, 'upstairs', 'Sconce', 'Turn on');
tryIt(dad, 'upstairs', 'Door', 'Talk to', null, s => s.door && s.door.room9);
tryIt(dad, 'upstairs', 'Door', 'Talk to', null, s => s.door && s.door.room6);
tryIt(dad, 'upstairs', 'Elevator', 'Turn off');
tryIt(dad, 'lab', 'Tesla coil', 'Turn on');
tryIt(dad, 'lab', 'Tesla coil', 'Push');
tryIt(dad, 'lab', 'Chalkboard', 'Fix');
tryIt(dad, 'lab', 'Piranhas', 'Push');
tryIt(dad, 'lab', 'Piranhas', 'Close');
tryIt(dad, 'lab', 'Scientist', 'Turn off');
out.push('portrait before: ' + rooms.room3.spots.find(s => s.name === 'Self-portrait').desc);
tryIt(dad, 'room3', 'Self-portrait', 'Fix');
out.push('  portraitSmile=' + state.portraitSmile + ' | ' + rooms.room3.spots.find(s => s.name === 'Self-portrait').desc);
tryIt(dad, 'room3', 'Self-portrait', 'Read');
tryIt(dad, 'room3', 'Self-portrait', 'Use');
tryIt(dad, 'room3', 'Paw prints', 'Go');
tryIt(dad, 'room3', 'Fruit bowl', 'Give');
tryIt(dad, 'room3', 'Canvas', 'Talk to');
tryIt(dad, 'room4', 'Bed', 'Go');
tryIt(dad, 'room4', 'Photos', 'Give');
tryIt(dad, 'room4', 'Passports', 'Give');
tryIt(dad, 'room4', 'Vanity', 'Open');
tryIt(dad, 'room4', 'Picture', 'Push');
tryIt(dad, 'room6', 'Medals', 'Use');
tryIt(dad, 'room6', 'Poster', 'Talk to');
tryIt(dad, 'room6', 'Bed', 'Go');
tryIt(ava, 'room6', 'Skye', 'Give', 'volleyball');
tryIt(dad, 'room6', 'Skye', 'Give', 'tape');
tryIt(dad, 'room6', 'Skye', 'Give', 'duck');
tryIt(dad, 'motel', 'Rocker', 'Turn off');
tryIt(dad, 'motel', 'Rocker', 'Give', 'signedphoto');
tryIt(dad, 'motel', 'Amp', 'Use');
tryIt(dad, 'motel', 'Bed', 'Go');
tryIt(dad, 'motel', 'Painting', 'Read');
tryIt(dad, 'motel', 'Drum kit', 'Use', 'drumstick');
tryIt(dad, 'room12', 'Mirror', 'Read');
tryIt(dad, 'room12', 'Mirror', 'Fix');
out.push('  mirrorFixed=' + state.mirrorFixed + ' | ' + rooms.room12.spots.find(s => s.name === 'Mirror').desc);
tryIt(dad, 'room12', 'Mirror', 'Read');
tryIt(dad, 'room12', 'Award', 'Push');
tryIt(dad, 'room12', 'Award', 'Talk to');
tryIt(dad, 'room12', 'Sleeping bag', 'Use');
tryIt(dad, 'room12', 'Desiree Dazzle', 'Give', 'hairspray');
tryIt(dad, 'room12', 'Desiree Dazzle', 'Give', 'cake');
// the kid, home from the pool
Object.assign(SWIMMER, { room: 'room12', at: KID_HOME_AT }); setState({ kidHome: true, kidHomeSeen: true });
tryIt(dad, 'room12', 'Kid', 'Give', 'signedphoto');
tryIt(dad, 'room12', 'Sleeping bag', 'Use');
setTimeout = realTimeout;
return out;
}
