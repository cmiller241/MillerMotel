// The people at the pool: the kid swims laps, yells "Marco!", and the lifeguard answers.
function test() {
classicStart();
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const out = [];
const ava = characters[3]; activeIdx = 3; snapCamera();
out.push("Ava in " + ava.room + "; pool people: " + POOL_PEOPLE.map(n => n.name + "@" + n.room).join(", "));

// the kid swims to one end, turns round, and swims back
const x0 = SWIMMER.wx, turns = [];
let dir = SWIMMER.dir;
for (let f = 0; f < 1200; f++) { run(1); if (SWIMMER.dir !== dir) { dir = SWIMMER.dir; turns.push(f + ":" + Math.round(SWIMMER.wx)); } }
out.push("kid started at " + Math.round(x0) + ", turned at frames " + turns.join(" "));
out.push("lane " + KID_LANE.x0 + ".." + KID_LANE.x1 + ", kid always in it: " + (SWIMMER.wx >= KID_LANE.x0 && SWIMMER.wx <= KID_LANE.x1));

// Marco... Polo
marcoTimer = 0.01; poloTimer = 0; SWIMMER.speech = LIFEGUARD.speech = null;
run(1); out.push("kid: " + SWIMMER.speech + "  lifeguard: " + LIFEGUARD.speech);
let f = 0; while (!LIFEGUARD.speech && f < 200) { run(1); f++; }
out.push("lifeguard answers after " + f + " frames: " + LIFEGUARD.speech);
// ...but only while someone's out there to hear it
activeIdx = 1; snapCamera(); marcoTimer = 0.01; SWIMMER.speech = LIFEGUARD.speech = null;
run(60); out.push("from the foyer: kid " + SWIMMER.speech + ", lifeguard " + LIFEGUARD.speech);
activeIdx = 3; snapCamera();

// talking to each of them, and their spots
const sp = n => rooms.back.spots.find(s => s.name === n);
for (const n of ["Lifeguard", "Old woman", "Kid"]) {
  const s = sp(n);
  ava.speech = null; useSpot(ava, s, "Talk to", 0);
  f = 0; while (!ava.speech && f < 900) { run(1); f++; }
  out.push(n + ": spot " + (s.w > 0 && s.h > 0) + ", Ava says: " + ava.speech);
}
ava.speech = null; useSpot(ava, sp("Old woman"), "Push", 0);
f = 0; while (!ava.speech && f < 900) { run(1); f++; }
out.push("push the old woman: " + ava.speech);
return out;
}
