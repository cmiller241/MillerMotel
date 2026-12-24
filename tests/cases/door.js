// Room 9's door to the upstairs hall, from both sides.
function test() {
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const [dad,mom,ant,ava,adr]=characters;
const waitSay=(c)=>{ let f=0; while(!c.speech&&f<1500){run(1);f++;} return c.speech; };
const settle=(c)=>{ let f=0; while(c.targetX!==null&&f<3000){run(1);f++;} run(5); };
const win=rooms.street.spots.find(s=>s.name==="Open window");
activeIdx=4; adr.speech=null; useSpot(adr,win,"Go",0); waitSay(adr); out.push("in: "+adr.room);
const rdoor=rooms.motel.spots.find(s=>s.name==="Door");
adr.speech=null; useSpot(adr,rdoor,"Go",0); settle(adr); out.push("walk to closed door: "+adr.speech+" at "+Math.round(adr.x)+","+Math.round(adr.y));
ROCKER.speech=null; useSpot(adr,rdoor,"Open",0); settle(adr); run(5); out.push("open: room9DoorOpen="+state.room9DoorOpen+" rocker: "+ROCKER.speech);
useSpot(adr,rdoor,"Go",0); settle(adr); out.push("go through: room="+adr.room+" p3="+JSON.stringify({x:Math.round(adr.p3.x),z:Math.round(adr.p3.z)})+" screen="+Math.round(adr.x)+","+Math.round(adr.y));
const hd=hallSpots.find(s=>s.name==="Door"&&s.desc.includes("9")); out.push("hall door desc: "+hd.desc+" suggest="+suggestVerb(hd));
walkTo3(adr, 0, 200); settle(adr); out.push("walked in hall: "+Math.round(adr.p3.x)+","+Math.round(adr.p3.z));
useSpot(adr,hd,"Go",0); settle(adr); out.push("back in: room="+adr.room+" at "+Math.round(adr.x)+","+Math.round(adr.y));
useSpot(adr,rdoor,"Close",0); settle(adr); out.push("closed: "+state.room9DoorOpen);
room9ToHall(adr); const hd2=hallSpots.find(s=>s.name==="Door"&&s.desc.includes("brass 9")); adr.speech=null; useSpot(adr,hd2,"Go",0); settle(adr); out.push("hall, closed door: "+adr.speech);
adr.speech=null; useSpot(adr,hd2,"Open",0); settle(adr); useSpot(adr,hd2,"Go",0); settle(adr); out.push("open from hall and go: room="+adr.room);
try { ctx=uiCtx; drawUI(); run(3); out.push("draw ok"); } catch(e){ out.push("ERR "+e.stack.slice(0,300)); }
return out;
}
