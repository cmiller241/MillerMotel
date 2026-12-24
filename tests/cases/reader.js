// The keycard readers (front door and pool doors), picking things up, and handing them over.
function test() {
classicStart();
characters.forEach((c, i) => { c.room = "street"; c.x = 1880 + i * 130; c.y = STAGE_FOOT_Y; });
const dad = characters[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const out = [];
const act = (me, spot, verb, item) => { me.speech = null; useSpot(me, spot, verb, 0, item); let f = 0; while (!me.speech && f < 900) { run(1); f++; } return me.speech; };
const st = n => rooms.street.spots.find(s => s.name === n);
const door = st("Front door"), reader = st("Keycard reader");
out.push("doorbell gone: " + !st("Doorbell") + ", reader there: " + !!reader);

// the front door: open until the guard locks it, then it takes the keycard
out.push("reader, no card: " + act(dad, reader, "Push") + "  ok=" + state.readerOk + " door open=" + state.frontDoorOpen);
useSpot(dad, door, "Open", 0); run(200); out.push("not locked yet, Open: door open=" + state.frontDoorOpen);
setState({ frontDoorOpen: false, frontDoorLocked: true });
out.push("locked, Open: " + act(dad, door, "Open") + "  open=" + state.frontDoorOpen);
out.push("locked, Unlock: " + act(dad, door, "Unlock"));
dad.items.push("keycard");
out.push("with the card, reader: " + act(dad, reader, "Push") + "  ok=" + state.readerOk + " open=" + state.frontDoorOpen + " locked=" + state.frontDoorLocked);
out.push("give it the duck: " + act(dad, reader, "Give", "duck"));

// the pool doors: always locked from outside
const ava = characters[3]; Object.assign(ava, { room: "back", x: 700, y: 360 }); activeIdx = 3; snapCamera();
const bk = n => rooms.back.spots.find(s => s.name === n);
out.push("French doors, Open: " + act(ava, bk("Back door"), "Open"));
out.push("French doors, Go: " + act(ava, bk("Back door"), "Go") + "  Ava in " + ava.room);
ava.items.push("keycard");
out.push("pool reader with the card: " + act(ava, bk("Keycard reader"), "Push") + "  poolDoorOpen=" + state.poolDoorOpen);
useSpot(ava, bk("Back door"), "Go", 0); run(250);
out.push("through the doors: Ava in " + ava.room + " at " + Math.round(ava.x) + "," + Math.round(ava.y));
const fb = rooms.foyer.spots.find(s => s.name === "Pool door");
useSpot(ava, fb, "Go", 0); run(250);
out.push("back out the pool door: Ava in " + ava.room + " at " + Math.round(ava.x) + "," + Math.round(ava.y));
setState({ poolDoorOpen: false });
Object.assign(ava, { room: "foyer", x: FOYER_W - 270, y: 352 }); snapCamera();
useSpot(ava, fb, "Open", 0); run(150);
out.push("closed behind her, opened again from inside: " + state.poolDoorOpen);
Object.assign(ava, { room: "back", x: 700, y: 360 }); snapCamera();

// picking things up, and giving them to each other
const duck = bk("Rubber duck");
out.push("duck: " + act(ava, duck, "What is"));
out.push("pick it up: " + act(ava, duck, "Pick up") + "  taken=" + !!state.taken.duck + " spot gone=" + duck.gone());
out.push("Ava has: " + ava.items.join(","));
const adr = characters[4]; Object.assign(adr, { room: "back", x: 900, y: 360 });
adr.speech = null; handOver(ava, adr, "duck"); { let f = 0; while (!adr.speech && f < 600) { run(1); f++; } }
out.push("gave the duck: Ava has " + ava.items.join(",") + "; Adriana has " + adr.items.join(",") + "; Adriana says: " + adr.speech);
useItem(adr, "duck", "Push"); out.push("squeeze it: " + adr.speech);
useItem(adr, "duck", "Give"); out.push("Give, then the duck: waiting for who=" + giveItemId);

// Room 9: the keycard is on the nightstand
Object.assign(adr, { room: "motel", x: 480, y: 370 }); activeIdx = 4; snapCamera();
const m = n => rooms.motel.spots.find(s => s.name === n);
out.push("Room 9 items: " + ROOM9_ITEMS.map(it => it.id).join(","));
out.push("keycard: " + act(adr, m("Keycard"), "Pick up") + "  Adriana has " + adr.items.join(","));
act(adr, m("Guitar pick"), "Pick up");
ROCKER.speech = null; useSpot(adr, m("Rocker"), "Give", 0, "pick");
{ let f = 0; while (!ROCKER.speech && f < 600) { run(1); f++; } }
out.push("give the rocker his pick: " + ROCKER.speech + "  (Adriana still has: " + adr.items.join(",") + ")");
return out;
}
