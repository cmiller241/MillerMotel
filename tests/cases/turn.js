// Walking round the corner of the house: the camera swings round with you.
function test() {
classicStart();
const me = activeChar(), door = rooms.street.spots[0];
let T = 0; const run = n => { for (let k = 0; k < n; k++) { T += 33; frame(T); } };
const click = (x, y) => listeners.click({ clientX: x, clientY: y });
const out=[];
camX = 1000; me.x = 1300; me.y = 360;
const sy = rooms.street.spots.find(s=>s.name==="Side yard");
useSpot(me, sy, "Go", 0); let f=0; while(!turning && f<500){run(1);f++;} out.push("turn starts after "+f+" frames at x="+Math.round(me.x)+" y="+Math.round(me.y)); f=0; while(turning && f<500){run(1);f++; if(f%20==0) out.push("  u="+turning?.u?.toFixed(2)+" facing="+me.facing);} out.push("turn took "+f+" frames");
out.push("turning=" + !!turning + " room=" + me.room);
run(80);
out.push("after turn: room=" + me.room + " x=" + Math.round(me.x) + " y=" + Math.round(me.y) + " camX=" + Math.round(camX));
const fy = rooms.side.spots.find(s=>s.name==="Front yard");
useSpot(me, fy, "Go", 0); f=0; while(!turning && f<500){run(1);f++;} out.push("back turn starts after "+f+" at x="+Math.round(me.x)); f=0; while(turning && f<500){run(1);f++;} out.push("took "+f);
out.push("back: turning=" + !!turning + " room=" + me.room); run(80);
out.push("after turn back: room=" + me.room + " x=" + Math.round(me.x) + " y=" + Math.round(me.y) + " camX=" + Math.round(camX));

const goTurn=(room,name,label)=>{const sp=rooms[room].spots.find(s=>s.name===name);useSpot(me,sp,"Go",0);let f=0;while(!turning&&f<800){run(1);f++;}out.push(label+" starts after "+f+" at x="+Math.round(me.x)+" camX="+Math.round(camX));f=0;while(turning&&f<800){run(1);f++;}run(40);out.push("  -> room="+me.room+" x="+Math.round(me.x)+" y="+Math.round(me.y)+" camX="+Math.round(camX)+" frames="+f);};
goTurn("street","Side yard","to side");
goTurn("side","Backyard","to back");
const pool=rooms.back.spots.find(s=>s.name==="Pool"); out.push("pool spot x="+Math.round(pool.x)+" y="+Math.round(pool.y)+" w="+Math.round(pool.w)+" h="+Math.round(pool.h)+" walkX="+Math.round(pool.walkX));
useSpot(me,pool,"Turn off",0); run(200); out.push("poolLit="+state.poolLit);
useSpot(me,pool,"Turn on",0); run(200); out.push("poolLit="+state.poolLit+" me at "+Math.round(me.x)+","+Math.round(me.y));
for(const sp of rooms.back.spots) out.push("  spot "+sp.name+" x="+Math.round(sp.x)+" y="+Math.round(sp.y)+" w="+Math.round(sp.w)+" h="+Math.round(sp.h));
goTurn("back","Side yard","back to side");
goTurn("side","Front yard","to street");
return out;
}
