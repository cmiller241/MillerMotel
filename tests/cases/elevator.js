// The basement and the elevator: in through the slick window, around the basement, calling
// the elevator and riding it to every floor, and back out of the window.
function test() {
classicStart();
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const until = (cond, max = 3000) => { let f = 0; while (!cond() && f < max) { run(1); f++; } return f; };
const where = c => c.room + ' ' + (c.room === 'upstairs' ? Math.round(c.p3.x) + ',' + Math.round(c.p3.z) : Math.round(c.x) + ',' + Math.round(c.y));
const out = [];
const [dad, mom, ant, ava] = characters;
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); until(() => me.speech, 900); return me.speech; };
for (const c of characters) { c.carriedBy = null; c.carrying = null; }
Object.assign(ava, { room: 'street', x: 1150, y: 350 }); activeIdx = 3; snapCamera();
setState({ basementSlick: true });
const st = n => rooms.street.spots.find(s => s.name === n), bs = n => rooms.basement.spots.find(s => s.name === n);
out.push('in the slick window: ' + act(ava, st('Slick basement window'), 'Go') + '  -> ' + where(ava));
out.push('basement spots: ' + [...new Set(rooms.basement.spots.map(s => s.name))].join(', '));
for (const n of ['Washer', 'Dryer', 'Water heater', 'Toolbox', 'Goldfish bowl', 'Framed photo']) out.push('  ' + n + ': ' + act(ava, bs(n), 'What is'));
out.push('open the dryer: ' + act(ava, bs('Dryer'), 'Open'));
out.push('pick up the toolbox: ' + act(ava, bs('Toolbox'), 'Pick up') + '  at ' + where(ava));

// the elevator: it's up in the lobby, so calling it takes a moment
const el = bs('Elevator');
out.push('elevator: ' + act(ava, el, 'What is') + '  suggest=' + suggestVerb(el));
out.push('go in, doors shut: ' + act(ava, el, 'Go'));
out.push('push the button: ' + act(ava, el, 'Push') + '  calledTo=' + state.elevatorCalledTo + ' open=' + state.elevatorOpen);
const f = until(() => state.elevatorOpen === 'basement', 400);
out.push('it arrives after ' + f + ' frames: at=' + state.elevatorAt + ' open=' + state.elevatorOpen + ', Ava says ' + ava.speech + ', suggest=' + suggestVerb(el));
useSpot(ava, el, 'Go', 0); until(() => elevatorPanel, 300);
out.push('Go: the floor panel is up for ' + (elevatorPanel && elevatorPanel.me.name) + ' (from ' + (elevatorPanel && elevatorPanel.from) + ')');
rideElevator(ava, 'foyer');
out.push('ride to 1: ' + ava.speech + '  -> ' + where(ava) + ', at=' + state.elevatorAt + ' open=' + state.elevatorOpen);
const fe = rooms.foyer.spots.find(s => s.name === 'Elevator');
out.push('foyer elevator: ' + act(ava, fe, 'What is'));
rideElevator(ava, 'upstairs');
out.push('ride to 2: ' + ava.speech + '  -> ' + where(ava) + ', at=' + state.elevatorAt);
const he = rooms.upstairs.spots.find(s => s.name === 'Elevator');
out.push('upstairs elevator: ' + act(ava, he, 'What is') + '  doors left on the hall: ' + rooms.upstairs.spots.filter(s => s.name === 'Door').length);
out.push('close it: ' + (useSpot(ava, he, 'Close', 0), until(() => !state.elevatorOpen, 300), 'open=' + state.elevatorOpen));
out.push('call it again (it is here): ' + act(ava, he, 'Push') + ' open=' + state.elevatorOpen);
rideElevator(ava, 'upstairs');
out.push('pick the floor you are on: ' + ava.speech);
rideElevator(ava, 'basement');
out.push('ride to B: ' + where(ava));

// someone else calls it away while it's down here
Object.assign(mom, { room: 'foyer', x: 1150, y: 330 });
out.push('Mom calls it from the lobby: ' + act(mom, fe, 'Push') + ', basement doors open=' + (state.elevatorOpen === 'basement'));
until(() => state.elevatorOpen === 'foyer', 400);
out.push('...it goes up: at=' + state.elevatorAt + ' open=' + state.elevatorOpen);

// stacked people don't fit
mom.carrying = ant; ant.carriedBy = mom;
out.push('Mom with Anthony on her shoulders: ' + act(mom, fe, 'Go'));
mom.carrying = null; ant.carriedBy = null;

// out of the window again
out.push('out the window: ' + act(ava, bs('Slick basement window'), 'Go') + '  -> ' + where(ava));
return out;
}
