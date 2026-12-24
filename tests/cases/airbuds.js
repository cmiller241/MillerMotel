// Airbuds (music.js, items.js): everyone starts with a pair, playing their own song. You hear the song
// of whoever you're playing as; switching switches it (and each song carries on from where it was);
// Turn off / Turn on / Use; nobody hands theirs over; the dance groove and the piano hush them.
// The songs themselves: each MIDI file reads, and the synth lines up notes a little ahead.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
// a pretend Web Audio, that counts the notes it's asked to play
let notes = 0;
const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
const node = () => ({ connect(n) { return n; }, disconnect() {}, start() { notes++; }, stop() {}, gain: param(), frequency: param(), type: '' });
const fakeAC = { state: 'running', currentTime: 0, sampleRate: 8000, destination: node(),
  createGain: node, createOscillator: node, createBiquadFilter: node, createBufferSource: node,
  createBuffer: (ch, n) => ({ getChannelData: () => new Float32Array(n) }) };
audioCtx = fakeAC;
const run = n => { for (let k = 0; k < n; k++) { T += 33; fakeAC.currentTime = T / 1000; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const out = [];
const [dad, mom, ant, ava, adr] = characters;

out.push('pockets at the start: ' + characters.map(c => c.name + ' [' + c.items.join(',') + '] ' + (c.airbuds ? 'on' : 'off')).join(' | '));
for (const c of characters) {
  const s = songFor(c.name);
  out.push('  ' + c.name + "'s song: " + (s ? s.notes.length + ' notes, ' + Math.round(s.length) + 's' : 'NONE'));
}
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, danceUntil: 0, pianist: null }); }
chooseCharacter(0); run(3);
const hearing = () => (airbudPlaying ? airbudPlaying.who : 'nothing');
notes = 0; run(60);
out.push('playing as Dad: hearing ' + hearing() + ', ' + (notes > 10 ? 'notes playing' : 'only ' + notes + ' notes'));
const dadAt = airbudPlaying.startAt;
chooseCharacter(3); run(3);
out.push('switch to Ava: hearing ' + hearing());
run(30); chooseCharacter(0); run(3);
out.push('back to Dad: hearing ' + hearing() + ', carried on from where he was: ' + (Math.abs(fakeAC.currentTime - airbudPlaying.startAt - (60 + 6) * 0.033) < 0.25));

// the verbs
const lines = [];
const sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const use = (c, verb) => { lines.length = 0; useItem(c, 'airbuds', verb); return lines.join(' / ') + (giveItemId ? ' [waiting for who]' : ''); };
out.push('What is: ' + use(dad, 'What is'));
out.push('Turn off: ' + use(dad, 'Turn off') + ' | on=' + dad.airbuds);
run(3); out.push('  hearing ' + hearing());
out.push('Turn off again: ' + use(dad, 'Turn off'));
out.push('What is (off): ' + use(dad, 'What is'));
chooseCharacter(1); run(3); out.push('switch to Mom: hearing ' + hearing());
chooseCharacter(0); run(3); out.push('back to Dad (still off): hearing ' + hearing());
out.push('Turn on: ' + use(dad, 'Turn on') + ' | on=' + dad.airbuds);
run(3); out.push('  hearing ' + hearing());
out.push('Use: ' + use(dad, 'Use') + ' | on=' + dad.airbuds);
out.push('Use: ' + use(dad, 'Use') + ' | on=' + dad.airbuds);
out.push('Give: ' + use(dad, 'Give') + ' | still has them: ' + hasItem(dad, 'airbuds'));
giveItemId = null;
for (const c of [mom, ant, ava, adr]) out.push('  ' + c.name + ': ' + use(c, 'What is') + ' | off: ' + use(c, 'Turn off') + ' | on: ' + use(c, 'Turn on'));

// other music hushes them
dad.danceUntil = tNow + 3; run(3);
out.push('Dad dancing: hearing ' + hearing());
dad.danceUntil = 0; run(3);
out.push('done dancing: hearing ' + hearing());
Object.assign(ant, { room: 'street', pianist: { until: tNow + 5, music: { stop() {} } } }); updateAirbuds();   // (updatePiano would stop a pretend pianist: just the airbuds' frame)
out.push('Anthony at a piano nearby: hearing ' + hearing());
ant.pianist = null; updateAirbuds();
out.push('he stops: hearing ' + hearing());

// round and round
const s = airbudPlaying.song;
airbudPlaying.startAt = fakeAC.currentTime - s.length + 0.2; airbudPlaying.i = s.notes.length;
const was = airbudPlaying.startAt;
run(80);
out.push('the end of the song: starts again=' + (airbudPlaying.startAt > was && airbudPlaying.i > 0));
audioCtx = null;
return out;
}
