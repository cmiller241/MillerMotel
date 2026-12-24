// Upstairs hall: getting there, walking round the stairwell without falling in.
function test() {
setState({ thugSceneDone: true });   // (the man from the penthouse has been and gone: see thug.js)
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[];
out.push("start: "+characters.map(c=>c.name+"@"+c.room).join(", "));
run(5);
// Mom (in the foyer) climbs the stairs
activeIdx=1; snapCamera(); const mom=characters[1];
const st=rooms.foyer.spots.find(s=>s.name==="Staircase"); useSpot(mom,st,"Go",0);
let f=0; while(mom.room!=="upstairs"&&f<1500){run(1);f++;} run(80);
out.push("Mom upstairs after "+f+": p3="+JSON.stringify({x:Math.round(mom.p3.x),z:Math.round(mom.p3.z)})+" screen="+Math.round(mom.x)+","+Math.round(mom.y)+" camZ="+Math.round(hallCamZ));
// walk to the far front-right corner: must go round the stairwell
let minIn=1e9; const HH=HALL;
const goto=(x,z,label)=>{ walkTo3(mom,x,z); let g=0; while(mom.targetX!==null&&g<2000){run(1);g++; const p=mom.p3; if(Math.abs(p.x)<HH.HX && p.z>HH.HZ0 && p.z<HH.HZ1) minIn=0;} out.push(label+": at "+Math.round(mom.p3.x)+","+Math.round(mom.p3.z)+" frames="+g+" camZ="+Math.round(hallCamZ)+" screen y="+Math.round(mom.y)+" entered hole? "+(minIn===0)); };
goto(300,-150,"front-right"); goto(-300,-150,"front-left"); goto(0,700,"back middle");
// click on screen: a left wall door
const hdoor=rooms.upstairs.spots.filter(s=>s.name==="Door")[3]; useSpot(mom,hdoor,"Open",0); f=0; mom.speech=null; while(!mom.speech&&f<2000){run(1);f++;} out.push("left front door: "+mom.speech+" at "+Math.round(mom.p3.x)+","+Math.round(mom.p3.z));
// clicking the screen to walk
walkTo(mom, 700, 360); f=0; while(mom.targetX!==null&&f<2000){run(1);f++;} out.push("click-walk to (700,360): p3="+Math.round(mom.p3.x)+","+Math.round(mom.p3.z));
// spots hit-test
const dp=hdoor.poly; out.push("door poly ok: "+!!dp);
// downstairs
const dn=rooms.upstairs.spots.find(s=>s.name==="Stairs"); useSpot(mom,dn,"Go",0); f=0; while(mom.room!=="foyer"&&f<2000){run(1);f++;} while(mom.climb&&f<3000){run(1);f++;} run(60);
out.push("back down: room="+mom.room+" at "+Math.round(mom.x)+","+Math.round(mom.y));
// switch to Anthony upstairs
activeIdx=2; snapCamera(); run(3); out.push("Anthony screen "+Math.round(characters[2].x)+","+Math.round(characters[2].y)+" camZ="+Math.round(hallCamZ));
return out;
}
