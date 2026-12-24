// Shoulder rides: Dad and Anthony lifting the others, and stacking them up.

// ---------- Shoulder rides ----------
// Dad and Anthony can lift the others onto their shoulders, and keep stacking:
// c.carrying = who's on c's shoulders, c.carriedBy = whose shoulders c is on.
// The person at the bottom (the base) does all the walking.
const STRONG = new Set(['Dad', 'Anthony']);
const MAX_RIDERS = 4;
// a stack always goes in this order from the bottom up, whoever gets lifted first
const STACK_RANK = { Dad: 0, Mom: 1, Anthony: 2, Ava: 3, Adriana: 4 };
const RIDE_UP = 1.5;               // how far a rider's hips sit above the neck below (in head radii)
const RIDE_UP_SIDE = 0.25;         // ...seen from the side, where they sit back behind the head
const RIDE_LINES = { Anthony: "Dad. This is so embarrassing.", Mom: "Careful! Careful!", Ava: "Wheee!", Adriana: "I can see everything from up here!" };
function stackBase(c) { while (c.carriedBy) c = c.carriedBy; return c; }
function stackTop(c) { while (c.carrying) c = c.carrying; return c; }
function riderCount(base) { let n = 0; for (let c = base.carrying; c; c = c.carrying) n++; return n; }
function stackLevel(c) { let n = 0; for (let p = c.carriedBy; p; p = p.carriedBy) n++; return n; }
// how far up (unscaled) a rider's feet are drawn, above the base's feet
function rideLift(c) {
  const p = c.carriedBy;
  if (!p) return 0;
  const pd = p.dims, cd = c.dims;
  return rideLift(p) + pd.footH + pd.shin + pd.thigh + torsoRadii(pd).ry + pd.head * RIDE_UP - (cd.footH + cd.shin + cd.thigh);
}
// riders go wherever the base goes
function syncRiders() {
  for (const b of characters) {
    if (b.carriedBy || !b.carrying) continue;
    for (let r = b.carrying; r; r = r.carrying) {
      r.room = b.room; r.x = b.x; r.y = b.y; r.facing = b.facing; r.depthDir = b.depthDir;
      if (b.p3) r.p3 = { x: b.p3.x, z: b.p3.z };
      r.targetX = r.targetY = null; r.path = r.path3 = null; r.onArrive = null; r.climb = null; r.danceUntil = 0;
    }
  }
}
// link base -> riders[0] -> riders[1] ... with everyone in family order
function relinkStack(base, riders) {
  riders.sort((p, q) => STACK_RANK[p.name] - STACK_RANK[q.name]);
  let below = base;
  for (const r of riders) { below.carrying = r; r.carriedBy = below; below = r; }
  below.carrying = null;
}
function ridersOf(base) { const out = []; for (let c = base.carrying; c; c = c.carrying) out.push(c); return out; }
function liftOnto(base, target) {
  const hadRiders = !!base.carrying;
  target.targetX = target.targetY = null; target.path = target.path3 = null; target.onArrive = null; target.danceUntil = 0;
  relinkStack(base, [...ridersOf(base), target]);
  syncRiders();
  say(base, hadRiders ? "Hup! Everybody shuffle up!" : "Hup!");
  setTimeout(() => say(target, RIDE_LINES[target.name] || "Whoa!"), 900);
}
// the top rider climbs down beside the stack
function setDown(r) {
  const base = stackBase(r), room = rooms[base.room];
  r.carriedBy.carrying = null;
  r.carriedBy = null;
  r.room = base.room;
  r.facing = base.facing;
  if (room.plan && base.p3) {
    const P = room.plan, s = P.flip ? -1 : 1;
    r.p3 = P.clamp(base.p3.x - s * base.facing * 50, base.p3.z);
    if (P.placed) P.placed(r);
    P.sync(r);
  } else {
    r.x = clamp(base.x - base.facing * 50 * charScale(base), (room.left || 0) + r.dims.body, room.width - r.dims.body);
    r.y = base.y;
    if (room.floor.minY) r.y = Math.max(r.y, room.floor.minY(r.x));
  }
}
// someone up on a stack who's told to go somewhere climbs down first
function hopDown(c) {
  if (!c.carriedBy) return true;
  if (c.carrying) { say(c, "I can't get down with someone on my shoulders!"); return false; }
  if (stackBase(c).climb) { say(c, "Not on the stairs!"); return false; }
  setDown(c);
  return true;
}
// Pick up on a person: the base of your stack walks over and lifts them onto the top.
// Pick up on someone already in your stack sets them down again.
function pickUpPerson(me, target) {
  const base = stackBase(me);
  if (target === me) { say(me, me.carriedBy ? "I'm already up here!" : "That's not how lifting works."); return; }
  if (stackBase(target) === base) {
    if (target.carrying) say(me, "Whoever's on top has to get down first.");
    else { setDown(target); say(base, "Down you go."); }
    return;
  }
  if (!STRONG.has(base.name)) { say(me, "I'm not strong enough. Dad or Anthony could lift people."); return; }
  if (target.name === 'Dad') { say(me, "Lift Dad? My back hurts just thinking about it."); return; }
  if (target.name === 'Anthony' && base.name !== 'Dad') { say(me, "Anthony? Only Dad could lift Anthony."); return; }
  if (target.carrying) { say(me, target.name + " needs to put everyone down first."); return; }
  if (target.carriedBy) { say(me, stackBase(target).name + " already has " + target.name + " up there."); return; }
  if (base.climb || target.climb) { say(me, "Not on the stairs!"); return; }
  if (riderCount(base) >= MAX_RIDERS) { say(me, "Any higher and we'll topple over!"); return; }
  const lift = () => { if (target.room === base.room && !target.carriedBy && !target.climb) liftOnto(base, target); };
  if (rooms[base.room].plan && base.p3 && target.p3) walkTo3(base, target.p3.x + (base.p3.x < target.p3.x ? -45 : 45), target.p3.z, lift);
  else walkTo(base, target.x + (base.x < target.x ? -45 : 45) * charScale(target), target.y, lift);
}
