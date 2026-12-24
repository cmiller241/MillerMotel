// Foyer front desk: the bell, and nobody walks through or behind the counter.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[];
const mo=characters[1]; activeIdx=1; snapCamera(); mo.x=250; mo.y=370;
const bell=rooms.foyer.spots.find(s=>s.name==="Bell"); useSpot(mo,bell,"Push",0);
let f=0, worst=0; while(!mo.speech&&f<900){run(1);f++; if(mo.x>230&&mo.x<640) worst=Math.max(worst, DESK_FRONT_Y-mo.y);} out.push("bell: "+mo.speech+" at "+Math.round(mo.x)+","+Math.round(mo.y)+" intrusion="+worst.toFixed(1));
run(100); out.push("later: "+mo.speech);
walkTo(mo, 300, 300); run(300); out.push("try to walk behind desk -> "+Math.round(mo.x)+","+Math.round(mo.y));
walkTo(mo, 1500, 300); worst=0; for(let i=0;i<900&&mo.targetX!==null;i++){run(1); if(Math.abs(mo.x-STAIR.cx)<140) worst=Math.max(worst, STAIR_FOOT_Y-mo.y);} out.push("walk past stairs: "+Math.round(mo.x)+","+Math.round(mo.y)+" stair intrusion="+worst.toFixed(1));
return out;
}
