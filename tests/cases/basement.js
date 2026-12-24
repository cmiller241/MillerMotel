// The basement window at the front of the motel: it starts open, opens and shuts, nobody fits
// through it, and sunscreen makes it the Slick basement window, which someone can slide through.
function test() {
classicStart();
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const out = [];
const [dad, mom, ant, ava] = characters;
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
for (const c of characters) { c.carriedBy = null; c.carrying = null; }
Object.assign(ava, { room: 'street', x: 1150, y: 350 }); Object.assign(dad, { room: 'street', x: 1250, y: 350 }); activeIdx = 3; snapCamera();
const win = rooms.street.spots.find(s => s.name === 'Basement window');
out.push('starts open: ' + state.basementWindowOpen + ', suggest=' + suggestVerb(win));
out.push('what is: ' + act(ava, win, 'What is'));
out.push('Ava goes in: ' + act(ava, win, 'Go'));
out.push('Dad goes in: ' + act(dad, win, 'Go'));
useSpot(ava, win, 'Close', 0); until(() => !state.basementWindowOpen, 300);
out.push('closed: open=' + state.basementWindowOpen + ', suggest=' + suggestVerb(win) + ', go: ' + act(ava, win, 'Go'));
ava.items.push('sunscreen', 'duck');
out.push('sunscreen on the shut window: ' + act(ava, win, 'Use', 'sunscreen'));
useSpot(ava, win, 'Open', 0); until(() => state.basementWindowOpen, 300);
out.push('opened again: ' + state.basementWindowOpen);
out.push('the duck on it: ' + act(ava, win, 'Use', 'duck'));
useItem(ava, 'sunscreen', 'Use');
out.push('Use sunscreen with...: held=' + giveItemId + ' ' + heldVerb);
out.push('...the window: ' + act(ava, win, 'Use', giveItemId)); giveItemId = null;
out.push('slick=' + state.basementSlick + ', name=' + win.name + ', Ava has: ' + ava.items.join(','));
out.push('what is: ' + act(ava, win, 'What is'));
out.push('suggest=' + suggestVerb(win) + ', Ava goes in: ' + act(ava, win, 'Go'));
mom.items.push('spraytan'); Object.assign(mom, { room: 'street', x: 1100, y: 350 });
out.push('Mom tries the spray tan on it: ' + act(mom, win, 'Give', 'spraytan'));
return out;
}
