// Keeps each room as a saved picture while nothing changes, so it isn't redrawn every frame.

// ---------- Room picture cache ----------
// Redrawing a whole room every frame is slow, so while the camera holds still the room is
// drawn once into hidden canvases and copied to the screen each frame after that.
// Anything that moves on its own (twinkling stars, a swinging pendulum, a blowing curtain)
// is wrapped in live(fn): the recording stops there and fn is run fresh every frame, so the
// room becomes picture, live part, picture, live part... in the same order it was drawn.
// The picture is thrown away whenever the game state changes (setState calls sceneChanged).
let sceneVersion = 0;
function sceneChanged() { sceneVersion++; }
let cacheRecording = false;   // true while a room is being drawn into the cache
let cacheVolatile = false;    // something is mid-change this frame (a door moving): don't keep the picture
function noCache() { cacheVolatile = true; }
const roomCache = { key: null, segs: [], live: [], pool: [], lastKey: null, lastVolatile: true };

// The cache canvases keep track of their save() stack, so when the recording moves on to the
// next canvas partway through a room, the drawing state (and any save()s still open) comes along.
const CTX_PROPS = ['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'globalCompositeOperation', 'font',
  'textAlign', 'textBaseline', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset',
  'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'imageSmoothingEnabled'];
function ctxState(c) {
  const st = { m: c.getTransform(), dash: c.getLineDash() };
  for (const p of CTX_PROPS) st[p] = c[p];
  return st;
}
function setCtxState(c, st) {
  c.setTransform(st.m);
  c.setLineDash(st.dash);
  for (const p of CTX_PROPS) c[p] = st[p];
}
function trackedLayer() {
  const cv = makeLayer(W, SCENE_H), c = cv.getContext('2d');
  const save = c.save.bind(c), restore = c.restore.bind(c);
  c.stack = [];
  c.save = () => { c.stack.push(ctxState(c)); save(); };
  c.restore = () => { c.stack.pop(); restore(); };
  for (const f of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'drawImage', 'putImageData']) {
    const draw = c[f].bind(c);
    c[f] = (...a) => { c.touched = true; return draw(...a); };   // so empty layers can be skipped
  }
  return c;
}
function cacheSeg(i) {
  const pool = roomCache.pool;
  if (!pool[i]) pool[i] = { s: trackedLayer(), g: trackedLayer() };
  for (const c of [pool[i].s, pool[i].g]) {
    c.canvas.width = W;          // wipes the pixels and all drawing state
    c.stack.length = 0;
    c.touched = false;
  }
  return pool[i];
}
function carryState(from, to) {
  for (const st of from.stack) { setCtxState(to, st); to.save(); }
  setCtxState(to, ctxState(from));
}

// Something that moves by itself: drawn every frame, never baked into the room picture.
function live(fn) {
  if (!cacheRecording) return fn();
  roomCache.live.push({ fn, st: ctxState(sceneCtx) });
  const seg = cacheSeg(roomCache.segs.length);
  roomCache.segs.push(seg);
  carryState(sceneCtx, seg.s);
  carryState(glowCtx, seg.g);
  sceneCtx = seg.s; glowCtx = seg.g; ctx = sceneCtx;
}

function recordRoom(room, key) {
  const saved = [ctx, sceneCtx, glowCtx];
  roomCache.segs = [cacheSeg(0)];
  roomCache.live = [];
  sceneCtx = roomCache.segs[0].s; glowCtx = roomCache.segs[0].g; ctx = sceneCtx;
  sceneCtx.translate(-Math.round(camX), Math.round(viewY));
  cacheRecording = true;
  try { room.draw(); }
  finally {
    cacheRecording = false;
    [ctx, sceneCtx, glowCtx] = saved;
  }
  roomCache.key = key;
}
function replayRoom() {
  const { segs, live } = roomCache;
  for (let i = 0; i < segs.length; i++) {
    sceneCtx.setTransform(1, 0, 0, 1, 0, 0);
    glowCtx.setTransform(1, 0, 0, 1, 0, 0);
    const { s, g } = segs[i];
    if (s.touched) {
      if (i > 0) {      // what this picture covers hides any glow behind it
        glowCtx.globalCompositeOperation = 'destination-out';
        glowCtx.drawImage(s.canvas, 0, 0);
        glowCtx.globalCompositeOperation = 'source-over';
      }
      sceneCtx.drawImage(s.canvas, 0, 0);
    }
    if (g.touched) glowCtx.drawImage(g.canvas, 0, 0);
    const L = live[i];
    if (!L) continue;
    sceneCtx.save(); glowCtx.save();
    setCtxState(sceneCtx, L.st);
    ctx = sceneCtx;
    L.fn();
    ctx = sceneCtx;
    sceneCtx.restore(); glowCtx.restore();
  }
}

// Draw the current room: from the cache when the view and the game state haven't changed.
// The frame where the camera comes to rest is drawn directly; the cache is made on the next one.
function drawRoom(room) {
  const key = activeChar().room + '|' + Math.round(camX) + '|' + Math.round(viewY) + '|' + sceneVersion +
    (room.cacheKey ? '|' + room.cacheKey() : '');
  const rc = roomCache;
  cacheVolatile = false;
  if (!room.noCache && key === rc.lastKey && !rc.lastVolatile) {
    if (key !== rc.key || !rc.segs.length) recordRoom(room, key);
    if (cacheVolatile) rc.key = null;
    replayRoom();
  } else {
    sceneCtx.translate(-Math.round(camX), Math.round(viewY));
    room.draw();
  }
  rc.lastKey = key;
  rc.lastVolatile = cacheVolatile;
  sceneCtx.setTransform(1, 0, 0, 1, -Math.round(camX), Math.round(viewY));
  glowCtx.setTransform(1, 0, 0, 1, 0, 0);
  ctx = sceneCtx;
}
