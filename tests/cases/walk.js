// Walking toward or away from the camera uses the right view.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; try { for (const dep of ["away","toward"]) for (const c of characters) { c.walkPhase=1; drawCharacter(c,{x:100,y:300,scale:1,walking:true,depth:dep}); } out.push("draw ok"); } catch(e) { out.push("ERR "+e.stack); }
const mo=characters[1]; activeIdx=1; snapCamera(); walkTo(mo, mo.x, 300); run(5); out.push("foyer walk depthDir="+mo.depthDir);
const a=characters[2]; activeIdx=2; snapCamera(); walkTo3(a, a.p3.x, a.p3.z-300); run(5); out.push("hall walk toward depthDir="+a.depthDir);
return out;
}
