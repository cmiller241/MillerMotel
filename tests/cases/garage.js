// The garage door, and the turn round the house.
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
const gd=rooms.street.spots.find(s=>s.name==="Garage door"); camX=957; me.room="street"; me.x=1400; me.y=340;
useSpot(me,gd,"Open",0); f=0; while(state.garageMovedAt<0&&f<900){run(1);f++;} out.push("walked to garage in "+f+" frames, x="+Math.round(me.x)+" camX="+Math.round(camX)+" open="+state.garageOpen);
run(100); useSpot(me,gd,"Close",0); run(10); out.push("closed? open="+state.garageOpen); return out;
}
