// Picking people up onto your shoulders, and putting them down.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const [dad,mom,ant,ava,adr]=characters; activeIdx=0;
for (const [c,x] of [[dad,1500],[mom,1600],[ava,1700],[adr,1800]]) { c.room="street"; c.x=x; c.y=340; c.p3=null; c.targetX=null; }
snapCamera();
const waitSay=(c)=>{let f=0; c.speech=null; while(!c.speech&&f<900){run(1);f++;} return c.speech;};
const settle=(c)=>{let f=0; while(c.targetX!==null&&f<2000){run(1);f++;} run(40);};
const st=()=>"stack: "+[dad,mom,ava,adr].map(c=>c.name+(c.carrying?">"+c.carrying.name:"")).join(" ");
pickUpPerson(dad,mom); out.push("dad lifts mom: "+waitSay(dad)); run(40); out.push(st()+" momLift="+Math.round(rideLift(mom))+" momAt="+Math.round(mom.x));
pickUpPerson(dad,ava); waitSay(dad); run(40); out.push(st()+" avaLift="+Math.round(rideLift(ava))+" level="+stackLevel(ava));
pickUpPerson(mom,adr); waitSay(dad); run(40); out.push(st()+" riders="+riderCount(dad));
pickUpPerson(dad,ant); out.push("dad lifts ant: "+dad.speech);
walkTo(dad, 1300, 360); settle(dad); out.push("dad walked: dad "+Math.round(dad.x)+","+Math.round(dad.y)+" adr "+Math.round(adr.x)+","+Math.round(adr.y)+" room "+adr.room);
const bd=charBounds(dad), ba=charBounds(adr); out.push("bounds dad y="+Math.round(bd.y)+" adr y="+Math.round(ba.y)+" charAt adr head -> "+(charAt(adr.x, ba.y+10)||{}).name);
walkTo(mom, 1200, 360); out.push("mom told to walk: "+mom.speech+" "+st());
walkTo(adr, 1200, 360); settle(adr); out.push("adr hops down & walks: "+Math.round(adr.x)+" "+st());
pickUpPerson(dad, ava); waitSay(dad); out.push("pick up own top rider: "+dad.speech+" "+st());
pickUpPerson(mom, ava); out.push("mom lifts ava (mom on dad): "+waitSay(dad)+" "+st());
danceVerb(mom); out.push("mom dance: "+mom.speech);
pickUpPerson(ava, adr); out.push("ava (on mom on dad) lifts adr: "+waitSay(dad)+" "+st());
pickUpPerson(dad, ant); out.push(dad.speech);
// through the front door and up the stairs
state.frontDoorOpen=true; const fdoor=rooms.street.spots.find(s=>s.name==="Front door"); useSpot(dad, fdoor, "Go", 0); run(300);
out.push("after front door: dad "+dad.room+" mom "+mom.room+" ava "+ava.room+" adr "+adr.room);
goUpstairs(dad); run(200); out.push("upstairs: dad "+dad.room+" adr "+adr.room+" adr.p3 "+JSON.stringify(adr.p3&&{x:Math.round(adr.p3.x),z:Math.round(adr.p3.z)}));
activeIdx=4; walkTo(adr, 500, 360); settle(adr); out.push("adr hops down upstairs: "+adr.room+" carriedBy="+(adr.carriedBy&&adr.carriedBy.name)+" p3="+JSON.stringify({x:Math.round(adr.p3.x),z:Math.round(adr.p3.z)}));
try { ctx=uiCtx; drawUI(); run(5); out.push("draw ok"); } catch(e){ out.push("ERR "+e.stack.slice(0,300)); }
return out;
}
