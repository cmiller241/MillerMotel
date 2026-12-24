// The third floor (bar.js): up in the elevator to the Top Shelf lounge, Lou the bartender, and
// the three arcade machines (arcade.js), each played by an autopilot: Brick Tower, Spike! and
// Rainbow Dash. A quarter a play (quarters.js): no quarters, no game. High scores, and what everyone says.
function test() {
classicStart();
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava, adr] = characters;
for (const c of characters) { c.carriedBy = c.carrying = null; c.room = 'street'; c.x = 300; c.y = 350; }
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
const spot = n => rooms.floor3.spots.find(s => s.name === n);

// up in the elevator
Object.assign(ant, { room: 'foyer', x: ELEV.x + ELEV.w / 2, y: 310 }); activeIdx = 2; snapCamera();
setElevator({ elevatorAt: 'foyer', elevatorOpen: 'foyer' });
rideElevator(ant, 'floor3');
out.push('ride to 3: ' + ant.room + ' "' + ant.speech + '"  doors open on: ' + state.elevatorOpen);
out.push('Lou: ' + act(ant, spot('Lou'), 'What is'));
ant.speech = null; useSpot(ant, spot('Lou'), 'Talk to', 0); until(() => ant.speech, 900); const antSaid = ant.speech; until(() => LOU.speech, 900);
out.push('talk: ' + antSaid + ' / ' + LOU.speech);
out.push('machine: ' + act(ant, spot('BRICK TOWER machine'), 'What is'));
out.push('no quarters: ' + act(ant, spot('BRICK TOWER machine'), 'Use') + '  arcade=' + arcade);
addQuarters(ant, 2); addQuarters(ava, 1); addQuarters(adr, 1);

// Anthony: Brick Tower. Drop each brick right on top (the autopilot lines it up), twenty times;
// one a little off (it gets trimmed); then miss on purpose.
useSpot(ant, spot('BRICK TOWER machine'), 'Use', 0); until(() => arcade, 900);
out.push('playing: ' + (arcade && arcade.id) + ' "' + arcade.quote + '"  phase ' + arcade.phase);
arcadePress(); out.push('after a click: ' + arcade.phase + ', quarters left ' + ant.quarters + ', pockets ' + ant.items.join(','));
let placed = 0;
for (let i = 0; i < 20; i++) { run(10); const g = arcade.g; g.cur.x = g.stack[g.stack.length - 1].x + 2; arcadePress(); }
{ const g = arcade.g, top = g.stack[g.stack.length - 1]; g.cur.x = top.x + 30; arcadePress(); out.push('20 perfect, then 30px off: width ' + top.w + ' -> ' + g.stack[g.stack.length - 1].w + ', bits falling: ' + g.debris.length); }
until(() => { const g = arcade.g, top = g.stack[g.stack.length - 1]; return Math.abs(g.cur.x - top.x) > top.w + 10; }, 3000);
arcadePress();
until(() => arcade.phase === 'over', 200);
out.push('brick tower: ' + arcade.g.n + ' bricks, score ' + arcade.score + ', new best: ' + arcade.best + ' -> ' + JSON.stringify(state.arcadeHi.brick));
out.push('  "' + arcade.after + '"');
run(30); arcadePress(); out.push('play again: ' + arcade.phase + ', quarters left ' + ant.quarters + ', pockets [' + ant.items.join(',') + ']');
arcade.g.over = true; until(() => arcade.phase === 'over', 200); run(30);
arcadePress(); out.push('again, broke: ' + arcade.phase + ', quarters ' + ant.quarters);
closeArcade();
out.push('left the machine: arcade=' + arcade + '  Anthony says: ' + ant.speech);

// Ava: Spike!  Follow the ball; jump when it's close and up high
Object.assign(ava, { room: 'floor3', x: 1520, y: 360 }); activeIdx = 3; snapCamera();
useSpot(ava, spot('SPIKE! machine'), 'Use', 0); until(() => arcade, 900);
out.push('playing: ' + arcade.id + ' "' + arcade.quote + '"');
arcadePress();
let frames = until(() => {
  const g = arcade.g, b = g.ball;
  arcade.mx = b.x < SP_NET ? b.x - 8 : 150;
  if (b.x < SP_NET && Math.abs(b.x - g.p.x) < 30 && b.y < SP_FLOOR - 150 && b.y > SP_FLOOR - 200 && b.vy > 0) arcadePress();
  return arcade.phase === 'over';
}, 30 * 300);
out.push('spike: ' + arcade.g.ps + '-' + arcade.g.cs + (arcade.g.won ? ' won' : ' lost') + ' in ' + Math.round(frames * 33 / 1000) + 's, ' + arcade.g.touches + ' touches, score ' + arcade.score + ' -> ' + JSON.stringify(state.arcadeHi.spike));
out.push('  "' + arcade.after + '"');
arcadeKey({ key: 'Escape', preventDefault() {} }, true);
out.push('Esc: arcade=' + arcade + '  Ava says: ' + ava.speech);

// Adriana: Rainbow Dash. Jump at rocks and fences, not under clouds.
Object.assign(adr, { room: 'floor3', x: 1650, y: 360 }); activeIdx = 4; snapCamera();
useSpot(adr, spot('RAINBOW DASH machine'), 'Use', 0); until(() => arcade, 900);
out.push('playing: ' + arcade.id + ' "' + arcade.quote + '"');
arcadePress();
frames = until(() => {
  const g = arcade.g;
  const ahead = g.things.find(o => (o.kind === 'rock' || o.kind === 'fence') && o.x - UN_X > 50 && o.x - UN_X < 50 + g.speed * 0.2);
  const cloud = g.things.find(o => o.kind === 'cloud' && Math.abs(o.x - UN_X) < 120);
  if (ahead && !cloud && g.y >= UN_GROUND) arcadePress();
  return arcade.phase === 'over' || arcade.g.t > 45;
}, 30 * 60);
out.push('rainbow dash: ' + Math.round(arcade.g.t) + 's, hearts ' + arcade.g.hearts + ', stars ' + arcade.g.stars + ', score ' + UNICORN.score(arcade.g));
arcade.g.hearts = 1; arcade.g.inv = 0;                               // ...and run into the next thing
until(() => { const g = arcade.g; return arcade.phase === 'over'; }, 30 * 60);
out.push('  over: score ' + arcade.score + ', new best: ' + arcade.best + ' -> ' + JSON.stringify(state.arcadeHi.unicorn) + '  "' + arcade.after + '"');
closeArcade();
out.push('the machine now: ' + act(adr, spot('RAINBOW DASH machine'), 'Read'));
// back down
setElevator({ elevatorOpen: 'floor3', elevatorAt: 'floor3' });
rideElevator(adr, 'foyer');
out.push('down: ' + adr.room + ' "' + adr.speech + '"');
return out;
}
