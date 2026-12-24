// Talking to the clerk and the guard.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const mo=characters[1]; activeIdx=1; snapCamera();
const sp=n=>rooms.foyer.spots.find(s=>s.name===n);
const wait=(c)=>{let f=0; while(!c.speech&&f<900){run(1);f++;} return f;};
for (const [who, n] of [["Clerk",3],["Security guard",2]]) for (let i=0;i<n;i++){ mo.speech=null; useSpot(mo,sp(who),"Talk to",0); wait(mo); out.push(mo.name+": "+mo.speech); }
const cl=sp("Clerk"), gd=sp("Security guard"); out.push("clerk spot "+Math.round(cl.x)+","+Math.round(cl.y)+"  guard spot "+Math.round(gd.x)+","+Math.round(gd.y)+" "+Math.round(gd.w)+"x"+Math.round(gd.h));
mo.speech=null; useSpot(mo,sp("Fern"),"Talk to",0); wait(mo); out.push("fern: "+mo.speech);
mo.speech=null; useSpot(mo,sp("Grandfather clock"),"Talk to",0); wait(mo); out.push("clock: "+mo.speech);
out.push("verbs: "+JSON.stringify(VERBS[1]));
return out;
}
