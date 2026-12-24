// The view tilts up when the person on top of a tall stack is selected.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const [dad,mom,ant,ava,adr]=characters;
for (const c of characters) { c.room="street"; c.x=940; c.y=345; c.p3=null; c.targetX=null; c.carrying=c.carriedBy=null; }
activeIdx=0; snapCamera(); run(60); out.push("Dad alone: viewY="+Math.round(viewY));
relinkStack(dad,[mom]); syncRiders(); run(90); out.push("Mom on Dad, Dad active: viewY="+Math.round(viewY));
activeIdx=1; run(90); out.push("Mom active: viewY="+Math.round(viewY));
relinkStack(dad,[mom,ant,ava,adr]); syncRiders(); activeIdx=4; run(120); out.push("Adriana on top: viewY="+Math.round(viewY));
const wx=UPPER_WINDOWS[UPPER_OPEN]+40; mouse={x:wx-camX, y:UPPER_Y+100+viewY}; updateHover(); out.push("hover at open window: "+(hoverSpot&&hoverSpot.name)+" / char="+(hoverChar&&hoverChar.name));
const bb=charBounds(adr); mouse={x:bb.x+bb.w/2-camX, y:bb.y+10+viewY}; updateHover(); out.push("hover at Adriana head: "+(hoverChar&&hoverChar.name));
activeIdx=0; run(120); out.push("switch to Dad (bottom): viewY="+Math.round(viewY));
return out;
}
