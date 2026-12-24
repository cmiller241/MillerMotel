// Adriana climbing in Room 9's open window from the top of the stack, and back out.
function test() {
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const [dad,mom,ant,ava,adr]=characters;
out.push("start: "+characters.map(c=>c.name+"@"+c.room+(c.carrying?">"+c.carrying.name:"")).join(" ")+" active="+activeChar().name);
const win=rooms.street.spots.find(s=>s.name==="Open window");
const waitSay=(c)=>{ let f=0; while(!c.speech&&f<1500){run(1);f++;} return c.speech; };
activeIdx=0; dad.speech=null; useSpot(dad,win,"Go",0); out.push("Dad Go: "+waitSay(dad));
activeIdx=4; adr.speech=null; useSpot(adr,win,"Go",0); out.push("Adriana Go (all stacked): "+waitSay(adr)+" room="+adr.room+" dad.x="+Math.round(dad.x));
run(80); out.push("ava top now? "+(ava.carrying===null)+" viewY="+Math.round(viewY)+" camX="+camX);
const ow=rooms.motel.spots.find(s=>s.name==="Window");
adr.speech=null; useSpot(adr,ow,"Go",0); out.push("Adriana out: "+waitSay(adr)+" room="+adr.room+" carriedBy="+(adr.carriedBy&&adr.carriedBy.name));
// leave Mom out
setDown(adr); relinkStack(dad,[ant,ava]); mom.carriedBy=null; mom.carrying=null; mom.x=700; mom.y=360; relinkStack(dad,[ant,ava,adr]); syncRiders();
adr.speech=null; useSpot(adr,win,"Go",0); out.push("Mom missing: "+waitSay(adr));
// walk the stack away then try from inside
relinkStack(dad,[mom,ant,ava,adr]); syncRiders(); adr.speech=null; useSpot(adr,win,"Go",0); waitSay(adr);
walkTo(dad, 1500, 345); { let f=0; while(dad.targetX!==null&&f<2000){run(1);f++;} }
adr.speech=null; useSpot(adr,ow,"Go",0); out.push("stack moved away: "+waitSay(adr));
const rk=rooms.motel.spots.find(s=>s.name==="Rocker"); for (let i=0;i<2;i++){ adr.speech=null; useSpot(adr,rk,"Talk to",0); out.push("talk: "+waitSay(adr)); }
const dr=rooms.motel.spots.find(s=>s.name==="Drum kit"); adr.speech=null; useSpot(adr,dr,"Push",0); out.push("drums: "+waitSay(adr)+" at "+Math.round(adr.x)+","+Math.round(adr.y));
try { ctx=uiCtx; drawUI(); run(3); out.push("draw ok"); } catch(e){ out.push("ERR "+e.stack.slice(0,300)); }
return out;
}
