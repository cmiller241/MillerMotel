// The first time someone's thrown out (guard.js), once the guard has had his say they notice the open
// window upstairs, and the view pans over to it while they say so; then back. Only the first time.
function test() {
let T = 0;
const timers = [], realTimeout = setTimeout;
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
const [dad, mom] = characters;
Object.assign(dad, { room: 'foyer', x: 700, y: 360 }); chooseCharacter(0); snapCamera(); run(2);
const winX = UPPER_WINDOWS[UPPER_OPEN] + UPPER_W / 2;
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
throwOut(dad);
const view = () => 'camera centre ' + Math.round(camX + W / 2) + (Math.abs(camX + W / 2 - winX) < 60 ? ' (on the window)' : '');
out.push('thrown out: Dad on the ' + dad.room + ' at ' + Math.round(dad.x) + ' | the open window at ' + Math.round(winX) + ' | ' + view());
let f = 0; while (!state.windowHinted && f < 600) { run(1); f++; }
out.push('after ' + f + ' frames: windowHinted=' + state.windowHinted);
run(45); out.push('  a moment later: ' + view());
while (dad.speech && f < 2000) { run(1); f++; }
run(60); out.push('  when Dad has finished: ' + view());
// a second time: no hint
lines.push('--- again ---');
Object.assign(dad, { room: 'foyer', x: 700, y: 360 }); snapCamera(); run(2);
throwOut(dad); run(400);
say = sayWas;
for (const l of lines) out.push('  ' + l);
setTimeout = realTimeout;
return out;
}
