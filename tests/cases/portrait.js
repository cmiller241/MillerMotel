// Reading the foyer portrait never walks anyone through the counter.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[]; const mo=characters[1]; activeIdx=1;
const sp=n=>rooms.foyer.spots.find(s=>s.name===n);
for (const [sx,sy] of [[640,352],[900,380],[560,360],[400,390]]) {
  mo.x=sx; mo.y=sy; mo.room="foyer"; mo.speech=null; mo.path=null; mo.targetX=null; snapCamera();
  useSpot(mo,sp("Portrait"),"Read",0);
  let bad=0,f=0; while(!mo.speech&&f<1500){run(1);f++;
    const half=22*charScale(mo); if (mo.y<DESK_FRONT_Y-1 && mo.x+half>deskLeftX() && mo.x-half<hallPt(DESK.x1+6,0,DESK.d+6)[0]) bad++; }
  out.push("from "+sx+","+sy+": end "+Math.round(mo.x)+","+Math.round(mo.y)+" camX="+Math.round(camX)+" deskLeft="+Math.round(deskLeftX())+" frames-in-desk="+bad+" says: "+mo.speech);
}
mo.speech=null; useSpot(mo,sp("Fern"),"Pick up",0); let f=0; while(!mo.speech&&f<900){run(1);f++;} out.push("fern: "+Math.round(mo.x)+","+Math.round(mo.y)+" "+mo.speech);
return out;
}
