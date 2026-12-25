// THE GAS MASK: it's on the desk in the security office. Put it on and you can walk about the motel
// while the knockout gas is still in the vents; walk in without it (or take it off in there) and you
// drop off till the gas clears. Outside, the air's fine.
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
const [dad, mom] = characters;
const sec = n => rooms.security.spots.find(s => s.name === n && !(s.gone && s.gone()));
const act = (me, sp, verb, item) => { me.speech = null; useSpot(me, sp, verb, item); until(() => me.speech, 900); return me.speech; };
const use = (me, verb) => { me.speech = null; useItem(me, 'gasmask', verb); return me.speech; };

Object.assign(dad, { room: 'security', x: 350, y: 356 }); chooseCharacter(0); snapCamera(); run(2);
out.push('on the desk: ' + !!sec('Gas mask'));
out.push('what is it: ' + act(dad, sec('Gas mask'), 'What is'));
out.push('pick it up: ' + act(dad, sec('Gas mask'), 'Pick up')); until(() => hasItem(dad, 'gasmask'), 300);
out.push('  Dad has: ' + dad.items.join(',') + ' | still on the desk? ' + !!sec('Gas mask'));
out.push('read it: ' + use(dad, 'Read'));
out.push('put it on: ' + use(dad, 'Use') + ' | masked=' + !!dad.masked);
out.push('take it off: ' + use(dad, 'Use') + ' | masked=' + !!dad.masked);
out.push('turn it on: ' + use(dad, 'Turn on') + ' | masked=' + !!dad.masked);

// the gas goes in: Dad's masked, Mom's out by the pool
Object.assign(mom, { room: 'back', x: 500, y: 360 });
gasStartAt = tNow; knockOutHotel(); run(2);
out.push('the gas: Dad asleep? ' + isKO(dad) + ' | Mom asleep? ' + isKO(mom) + ' | guard asleep? ' + isKO(GUARD) + ' | haze on? ' + (tNow < koEndsAt));
Object.assign(dad, { room: 'foyer', x: 500, y: 356 }); snapCamera(); run(5);
out.push('Dad walks the foyer in it: asleep? ' + isKO(dad));
// Mom walks in without one
Object.assign(mom, { room: 'foyer', x: 600, y: 356 }); run(3);
out.push('Mom walks in without one: asleep? ' + isKO(mom) + ' | until the gas clears? ' + (mom.koUntil === koEndsAt));
// Dad takes his off in there
out.push('Dad takes it off: ' + use(dad, 'Pull')); run(3);
out.push('  asleep? ' + isKO(dad));
// once it's cleared, everyone's up and the air's fine again
until(() => tNow >= koEndsAt, 20000); run(5);
out.push('cleared: Dad asleep? ' + isKO(dad) + ' | Mom asleep? ' + isKO(mom));
Object.assign(characters[2], { room: 'foyer', x: 400, y: 356 }); run(3);
out.push('walk in after: asleep? ' + isKO(characters[2]));
out.push('put it on after: ' + use(dad, 'Use'));
return out;
}
