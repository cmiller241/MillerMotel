// A stack is always in family order: Dad, Mom, Anthony, Ava, Adriana.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const [dad,mom,ant,ava,adr]=characters; activeIdx=0;
for (const [c,x] of [[dad,1500],[mom,1600],[ant,1650],[ava,1700],[adr,1800]]) { c.room="street"; c.x=x; c.y=340; c.p3=null; c.targetX=null; }
snapCamera();
const go=(m,tg)=>{ pickUpPerson(m,tg); let f=0; while(!tg.carriedBy&&f<1500){run(1);f++;} run(30); };
const st=()=>{ const r=[]; for(let c=dad;c;c=c.carrying) r.push(c.name); return r.join(">"); };
go(dad,adr); out.push(st()); go(dad,ava); out.push(st()); go(dad,ant); out.push(st()); go(dad,mom); out.push(st());
pickUpPerson(dad,ant); out.push("pick up Anthony again: "+dad.speech+" -> "+st());
activeIdx=4; walkTo(adr,1200,360); out.push("adr hops: "+st());
for (const c of [dad,mom,ant,ava,adr]) { c.carrying=c.carriedBy=null; }
go(ant,mom); out.push("Anthony lifts Mom: "+ant.name+">"+(ant.carrying&&ant.carrying.name));
pickUpPerson(ant,dad); out.push(ant.speech);
pickUpPerson(dad,ant); out.push("dad lifts loaded Anthony: "+dad.speech);
return out;
}
