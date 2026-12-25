// The title screen: MILLER MOTEL in neon, THE SEARCH FOR NORMAN under it, and PRESS ANY KEY TO
// CONTINUE. Any key (or a click) and the opening scene starts (intro.js). It's only shown when the
// opening is (main.js): the tests and the screenshot tool skip both.

let titleScreen = null;                     // { t0 } while it's up

function showTitle() { titleScreen = { t0: null }; }
function leaveTitle() {
  if (!titleScreen) return false;
  titleScreen = null;
  getAudio();                               // (the key press counts as the player's go-ahead for sound: sound.js)
  startIntro();
  return true;
}

// a few stars, fixed, so they don't jump about
const TITLE_STARS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % W, y: (i * 151) % Math.round(H * 0.62), r: 0.6 + (i % 3) * 0.5, p: i * 0.7 }));

function neonText(text, x, y, size, color, glowCol, on) {
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (on) { ctx.shadowColor = glowCol; for (const b of [28, 14, 6]) { ctx.shadowBlur = b; ctx.fillStyle = color; ctx.fillText(text, x, y); } }
  ctx.shadowBlur = 0;
  ctx.fillStyle = on ? color : 'rgba(90,40,60,0.9)';
  ctx.fillText(text, x, y);
}

function drawTitle(now) {
  if (titleScreen.t0 === null) titleScreen.t0 = now;
  const t = (now - titleScreen.t0) / 1000;
  ctx = uiCtx;
  uiCtx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save();
  // the night sky, and the stars
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#05040e'); sky.addColorStop(0.6, '#161032'); sky.addColorStop(1, '#2a1838');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (const s of TITLE_STARS) {
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.6 + s.p);
    ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4ecd0'; ctx.beginPath(); ctx.arc(W * 0.84, H * 0.16, 30, 0, Math.PI * 2); ctx.fill();   // the moon
  ctx.fillStyle = 'rgba(200,190,160,0.5)'; for (const [dx, dy, r] of [[-9, -6, 6], [8, 7, 5], [6, -11, 3.5]]) { ctx.beginPath(); ctx.arc(W * 0.84 + dx, H * 0.16 + dy, r, 0, Math.PI * 2); ctx.fill(); }

  // the sign: a dark board on two posts
  const cx = W / 2, top = H * 0.2, bw = 780, bh = 190;
  ctx.fillStyle = '#2a2230';
  ctx.fillRect(cx - bw * 0.32, top + bh, 14, H - top - bh); ctx.fillRect(cx + bw * 0.32 - 14, top + bh, 14, H - top - bh);
  ctx.fillStyle = '#120e18'; ctx.strokeStyle = '#3a3044'; ctx.lineWidth = 6;
  roundRectPath(cx - bw / 2, top, bw, bh, 14); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 28; i++) {                                                   // chaser bulbs round the edge
    const lit = Math.floor(t * 6 + i) % 3 === 0;
    for (const y of [top + 12, top + bh - 12]) {
      ctx.fillStyle = lit ? '#ffe9a0' : '#5a4a30';
      if (lit) { ctx.shadowColor = '#ffd060'; ctx.shadowBlur = 10; }
      ctx.beginPath(); ctx.arc(cx - bw / 2 + 24 + i * (bw - 48) / 27, y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  // MILLER MOTEL, flickering on as it warms up (and the odd stutter after)
  const flick = t < 1.2 ? (Math.sin(t * 40) > 0.2 && t > 0.3) : !((t % 5.3) < 0.2 && Math.sin(t * 50) > 0);   // (a quick double blink every few seconds)
  neonText('MILLER MOTEL', cx, top + 84, 72, '#ffd8ec', '#ff3c9a', flick);
  // THE SEARCH FOR NORMAN
  const sub = t > 1.4;
  neonText('THE SEARCH FOR NORMAN', cx, top + 148, 28, '#fff2b0', '#ffb030', sub);

  // a little VACANCY sign hanging under it
  ctx.fillStyle = '#120e18'; ctx.strokeStyle = '#3a3044'; ctx.lineWidth = 3;
  ctx.fillRect(cx - 2, top + bh + 3, 4, 14);
  roundRectPath(cx - 70, top + bh + 16, 140, 34, 6); ctx.fill(); ctx.stroke();
  neonText('VACANCY', cx, top + bh + 34, 20, '#c8ffd0', '#40e070', t > 1.8);

  // PRESS ANY KEY TO CONTINUE, blinking
  if (t > 2 && Math.floor(t * 1.6) % 2 === 0) {
    ctx.font = 'bold 22px Courier New, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f2efe6'; ctx.fillText('PRESS ANY KEY TO CONTINUE', cx, H * 0.86);
  }
  ctx.restore();
  ctx = sceneCtx;
}
