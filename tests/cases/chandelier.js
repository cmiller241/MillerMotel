// THE LOBBY CHANDELIER: Ava brings it down with the volleyball. Glass all over the rug, and one candle
// still burning. The clerk blows his top: no keycard, and the guard throws you out; a keycard, and
// it's "not a problem". The candle lights up whichever room its holder's in.
function test() {
let T = 0;
const timers = [];
setTimeout = (f, ms) => timers.push([T + (ms || 0), f]);
const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); for (const t of timers.filter(t => t[0] <= T)) { timers.splice(timers.indexOf(t), 1); t[1](); } } };
const until = (cond, max) => { let f = 0; for (; f < max && !cond(); f++) run(1); return f; };
const out = [];
for (const c of characters) { c.carrying = c.carriedBy = null; Object.assign(c, { room: 'street', x: 1400, y: 350, items: [] }); }
setState({ introDone: true });
const ava = characters[3], dad = characters[0];
const lines = [], sayWas = say;
say = function (c, text) { lines.push(c.name + ': ' + text); return sayWas(c, text); };
const spot = n => rooms.foyer.spots.find(s => s.name === n && !(s.gone && s.gone()));
const chans = () => rooms.foyer.spots.filter(s => s.name === 'Chandelier');

// by the stairs, where the desk can't see her (so the guard leaves her alone till it falls)
Object.assign(ava, { room: 'foyer', x: 700, y: 352, items: ['volleyball'] }); chooseCharacter(3); snapCamera(); run(5);
out.push('chandelier: ' + chans()[1].desc + ' | lights: ' + rooms.foyer.lights(1).length);
out.push('the far one: ' + (lines.length = 0, useSpot(ava, chans()[0], 'Use', 0, 'volleyball'), run(120), lines.join(' / ')));
out.push('Dad tries: ' + (Object.assign(dad, { room: 'foyer', x: 680, y: 352, items: ['volleyball'] }), lines.length = 0, useSpot(dad, chans()[1], 'Use', 0, 'volleyball'), run(10), lines.join(' / ')));
dad.room = 'street';
lines.length = 0; useSpot(ava, chans()[1], 'Use', 0, 'volleyball'); run(150);
out.push('smash: ' + lines.join(' / '));
out.push('  broken=' + state.chandelierBroken + ' | guard: ' + GUARD.mode + ' after ' + (GUARD.target && GUARD.target.name) + ' | lights: ' + rooms.foyer.lights(1).length);
out.push('  chandelier now: ' + chans()[1].desc);
out.push('  glass: ' + spot('Broken glass').desc + ' | pick it up: ' + (lines.length = 0, useSpot(ava, spot('Broken glass'), 'Pick up', 0), until(() => lines.length, 300), lines.join(' / ')));
until(() => ava.room === 'street', 900); run(10);
out.push('  thrown out: Ava in ' + ava.room + ' | banned=' + state.bannedFromLobby);
out.push('again: ' + (Object.assign(ava, { room: 'foyer', x: 700, y: 352 }), GUARD.offDuty = true, lines.length = 0, useSpot(ava, chans()[1], 'Use', 0, 'volleyball'), run(150), lines.join(' / ')));

// the candle
out.push('the candle: ' + spot('Candle').desc);
lines.length = 0; useSpot(ava, spot('Candle'), 'Pick up', 0); until(() => hasItem(ava, 'candle'), 600); run(5);
out.push('  ' + lines.join(' / ') + ' | Ava has: ' + ava.items.join(',') + ' | still there? ' + !!spot('Candle'));
const candleIn = room => rooms[room].lights(1).filter(L => L.r === 440).length;
out.push('candle light: foyer ' + candleIn('foyer') + ', basement ' + candleIn('basement'));
Object.assign(ava, { room: 'basement', x: 600, y: 340 }); run(2);
out.push('  Ava in the basement: foyer ' + candleIn('foyer') + ', basement ' + candleIn('basement') + ' | first light is hers? ' + (rooms.basement.lights(1)[0].r === 440));
for (const v of ['What is', 'Turn off', 'Use']) { ava.speech = null; useItem(ava, 'candle', v); out.push('  ' + v + ': ' + ava.speech); }

// a fresh start, with a keycard: not a problem
for (const k of Object.keys(state.taken)) delete state.taken[k];
GUARD.offDuty = false; GUARD.mode = 'post'; GUARD.room = 'foyer'; GUARD.roaming = false; placeNPC(GUARD);
setState({ chandelierBroken: false, bannedFromLobby: false });
Object.assign(ava, { room: 'foyer', x: 700, y: 352, items: ['volleyball', 'keycard'] }); snapCamera(); run(5);
lines.length = 0; useSpot(ava, chans()[1], 'Use', 0, 'volleyball'); run(400);
out.push('with a keycard: ' + lines.join(' / '));
out.push('  guard: ' + GUARD.mode + ' | Ava in ' + ava.room + ' | welcome=' + !!ava.welcome);
return out;
}
