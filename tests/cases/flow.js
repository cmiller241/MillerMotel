// Front door: open it, walk into the foyer and back out again.
function test() {
classicStart();
characters.forEach((c, i) => { c.room = "street"; c.x = 1880 + i * 130; c.y = STAGE_FOOT_Y; });
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out = [];
useSpot(me, door, 'Open', 0); run(400);
out.push('after Open: doorOpen=' + state.frontDoorOpen + ' dadX=' + Math.round(me.x));
useSpot(me, door, 'Go', 0); run(50);
out.push('after Walk to door: room=' + me.room + ' x=' + Math.round(me.x));
useSpot(me, rooms.foyer.spots[0], 'Go', 0); run(100);
out.push('after Walk to foyer front door: room=' + me.room + ' x=' + Math.round(me.x));
click(portraitX(3), PORTRAIT_Y);
out.push("portrait click, modal=" + switchOpen);
out.push('after choosing card 3: active=' + activeChar().name + ' modal=' + switchOpen + ' camX=' + Math.round(camX));
useSpot(activeChar(), door, 'Go', 0); run(600);
out.push('Ava: room=' + activeChar().room + ' x=' + Math.round(activeChar().x));
useSpot(activeChar(), rooms.foyer.spots[0], 'Close', 0); run(100);
out.push('at front door: y=' + Math.round(activeChar().y) + ' scale=' + charScale(activeChar()).toFixed(2));
walkTo(activeChar(), 300, 390); run(200);
out.push('front of room: y=' + Math.round(activeChar().y) + ' scale=' + charScale(activeChar()).toFixed(2));
useSpot(activeChar(), rooms.foyer.spots[0], 'Go', 0); run(120);
out.push('door closed: open=' + state.frontDoorOpen + ', Ava still in ' + activeChar().room + ', says: ' + activeChar().speech);
out.push("suggest: front door=" + suggestVerb(door) + " bell=" + suggestVerb(rooms.foyer.spots.find(s=>s.name==="Bell")) + " portrait=" + suggestVerb(rooms.foyer.spots.find(s=>s.name==="Portrait")) + " clerk=" + suggestVerb(rooms.foyer.spots.find(s=>s.name==="Clerk")) + " Mom=" + suggestVerb(characters[1]) + " self=" + suggestVerb(activeChar()));
const pr = rooms.foyer.spots.find(s=>s.name==="Portrait"); activeChar().speech=null;
if (listeners.contextmenu) { listeners.contextmenu({ clientX: pr.x + 50 - camX, clientY: pr.y + 50, preventDefault(){} }); { let f=0; while(!activeChar().speech && f<900){run(1);f++;} } out.push("right-click portrait: " + activeChar().speech); } else out.push("no contextmenu listener in stub");
return out;
}
