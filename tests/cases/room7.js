// ROOM 7: the old "linen closet" door upstairs is Room 7, where three Twilight fans in costume are
// half way through a movie marathon. Anyone can go in; Adriana gets her own lines with all three.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true });
GUARD.offDuty = true;
const dad = characters[0], adri = characters[4];
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const door = rooms.upstairs.spots.find(s => s.door && s.door.room7);
const spot = n => rooms.room7.spots.find(s => s.name === n && !(s.gone && s.gone()));
const act = (me, sp, verb, frames) => { lines.length = 0; useSpot(me, sp, verb, 0); until(() => lines.length, 900); run(frames || 200); const l = lines.join(' / '); lines.length = 0; return l; };

// the hall
const at = hallAt3('left', 650, 0, 70);
Object.assign(adri, { room: 'upstairs', p3: { x: at[0], z: at[2] } }); chooseCharacter(4); snapCamera(); run(3);
out.push('the door: ' + door.desc);
out.push('read it: ' + act(adri, door, 'Read', 20));
out.push('knock: ' + act(adri, door, 'Talk to', 20));
out.push('open it: ' + act(adri, door, 'Open', 20) + ' | open=' + state.room7DoorOpen + ' | now: ' + door.desc);
lines.length = 0; useSpot(adri, door, 'Go', 0); until(() => adri.room === 'room7', 600); run(300);
out.push('Adriana goes in: ' + lines.join(' / ') + ' | in ' + adri.room);
out.push('spots: ' + rooms.room7.spots.filter(s => !(s.gone && s.gone())).map(s => s.name).join(', '));
for (const n of ['Tyler', 'Dakota', 'Becca']) {
  out.push(n + ': ' + spot(n).desc);
  for (let i = 0; i < 4; i++) out.push('  Adriana talks: ' + act(adri, spot(n), 'Talk to', 360));
}
out.push('the banners: ' + act(adri, spot('Banners'), 'Read', 20));

// Dad: the same three, but he doesn't get it
Object.assign(dad, { room: 'upstairs', p3: { x: at[0], z: at[2] } }); chooseCharacter(0); run(2);
lines.length = 0; useSpot(dad, door, 'Go', 0); until(() => dad.room === 'room7', 600); run(300);
out.push('Dad goes in: ' + lines.join(' / '));
for (const n of ['Tyler', 'Dakota', 'Becca']) out.push('  Dad talks to ' + n + ': ' + act(dad, spot(n), 'Talk to', 360));
out.push('the forest: ' + act(dad, spot('Forest'), 'Read', 20));
out.push('gas reaches it? ' + HOTEL_ROOMS.includes('room7'));
lines.length = 0; useSpot(dad, spot('Door'), 'Go', 0); until(() => dad.room === 'upstairs', 600);
out.push('back out: Dad in ' + dad.room);
return out;
}
