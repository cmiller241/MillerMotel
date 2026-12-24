// The opening scene (intro.js): Norman runs to the basement window and squeezes in, the car
// pulls up, the family climbs out one by one, and Dad says his line. Then it's yours to play.
// Also: Escape skips straight to the end.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const out = [];
const seen = () => characters.filter(c => !c.inCar).map(c => c.name).join(',') || 'nobody';
startIntro();
out.push('start: cutscene=' + cutscene.kind + ' family out: ' + seen() + '  car x: ' + CAR.X + '  Norman: ' + NORMAN.mode);
let steps = [], f = 0;
while (cutscene && f < 2000) {
  const st = cutscene.step;
  run(1); f++;
  if (cutscene && cutscene.step !== st) steps.push(cutscene.step);
  if (NORMAN.mode === 'wiggle' && !out.wiggle) { out.wiggle = 1; out.push('wiggling at the window: x ' + Math.round(NORMAN.x) + ' (window ' + INTRO_WINDOW_X + ')'); }
  if (cutscene && cutscene.step === 'out' && !out.outs) { out.outs = 1; out.push('car parked at ' + Math.round(CAR.X) + ', door open: ' + introDoor); }
}
out.push('steps: ' + steps.join(' > '));
out.push('ended after ' + (f * 33 / 1000).toFixed(1) + 's: cutscene=' + cutscene + ' introDone=' + state.introDone + ' door open: ' + introDoor + ' Norman: ' + NORMAN.mode);
out.push('family out: ' + seen());
out.push('Dad: ' + characters[0].speech);
out.push('playing: ' + activeChar().name);
for (const c of characters) out.push('  ' + c.name + ' at ' + Math.round(c.x) + ',' + Math.round(c.y) + ' facing ' + c.facing + ' walking: ' + (c.targetX !== null));
// skipping
startIntro(); run(40);
skipIntro();
out.push('skipped: cutscene=' + cutscene + ' car x: ' + CAR.X + ' family out: ' + seen() + ' Norman: ' + NORMAN.mode);
return out;
}
