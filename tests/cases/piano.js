// The piano in the foyer: Anthony plays it (the first time, the clerk comes over to gush and gives
// him a keycard); anyone else plinks, and without a keycard the clerk has them thrown out.
function test() {
classicStart();
GUARD.offDuty = false;      // the clerk only reacts while the lobby staff are on duty
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const where = c => c.room + ' ' + Math.round(c.x) + ',' + Math.round(c.y);
const out = [];
const [dad, mom, ant] = characters;
Object.assign(ant, { room: 'foyer', x: 1450, y: 360 }); Object.assign(mom, { room: 'street', x: 1400, y: 350 });
activeIdx = 2; snapCamera();
const piano = rooms.foyer.spots.find(s => s.name === 'Piano');
out.push('suggested verb for Anthony: ' + suggestVerb(piano));

// Anthony's first time: the clerk comes over, waits for the end, gushes, and hands over a keycard
useSpot(ant, piano, 'Turn on', 0);
let f = until(() => ant.pianist); out.push('Anthony sits down after ' + f + ' frames: playing=' + !!ant.pianist + ' | clerk: ' + CLERK.speech + ' (clerk ' + CLERK.mode + ')');
f = until(() => CLERK.mode === 'there'); out.push('the clerk reaches the piano after ' + f + ' frames, at ' + where(CLERK) + '; still playing=' + !!ant.pianist);
f = until(() => !ant.pianist); out.push('the tune ends ' + f + ' frames later: Anthony: ' + ant.speech);
CLERK.speech = null; f = until(() => CLERK.speech); out.push(f + ' frames later, clerk: ' + CLERK.speech);
CLERK.speech = null; f = until(() => CLERK.speech); out.push(f + ' frames later, clerk: ' + CLERK.speech);
out.push('Anthony now has: ' + ant.items.join(',') + ', welcome=' + !!ant.welcome + ', praised=' + state.pianoPraised);
f = until(() => CLERK.mode === 'desk'); out.push('clerk back behind his desk after ' + f + ' frames, roaming=' + CLERK.roaming + ' at ' + where(CLERK));
walkTo(ant, 860, 350); run(200); out.push('Anthony strolls past the desk: guard ' + GUARD.mode);

// again: no fuss this time
Object.assign(ant, { x: 1450, y: 360 }); snapCamera();
useSpot(ant, piano, 'Turn on', 0); until(() => ant.pianist); run(5);
out.push('playing again: clerk ' + CLERK.mode);
walkTo(ant, 1300, 370); run(2);
out.push('told to walk away mid-tune: playing=' + !!ant.pianist + ', walking=' + (ant.targetX !== null));

// Mom, no keycard: the clerk storms over, rants, and she's thrown out
Object.assign(ant, { room: 'street', x: 1400, y: 350 });
Object.assign(mom, { room: 'foyer', x: 1450, y: 360 }); activeIdx = 1; snapCamera();
out.push('suggested verb for Mom: ' + suggestVerb(piano));
mom.speech = null; useSpot(mom, piano, 'Turn on', 0);
f = until(() => mom.speech); out.push('Mom plinks: ' + mom.speech + ' | held=' + !!mom.held + ', clerk ' + CLERK.mode);
walkTo(mom, 1300, 370); out.push('she tries to slip away: walking=' + (mom.targetX !== null));
f = until(() => CLERK.mode === 'there'); out.push('clerk arrives after ' + f + ' frames');
CLERK.speech = null; f = until(() => CLERK.speech); out.push('clerk: ' + CLERK.speech);
f = until(() => mom.room === 'street'); out.push('thrown out ' + f + ' frames later: mom at ' + where(mom) + ' | guard: ' + GUARD.speech + ' | banned=' + state.bannedFromLobby);
f = until(() => CLERK.mode === 'desk' && GUARD.mode === 'post'); out.push('both back at their posts after ' + f + ' frames; front door locked=' + state.frontDoorLocked);

// Mom with a keycard: tolerated
mom.items.push('keycard'); mom.welcome = true;
Object.assign(mom, { room: 'foyer', x: 1450, y: 360 }); snapCamera(); CLERK.speech = null;
useSpot(mom, piano, 'Turn on', 0); f = until(() => CLERK.speech);
out.push('with a keycard: clerk ' + CLERK.mode + ' says ' + CLERK.speech + ' | mom held=' + !!mom.held);
return out;
}
