// The lighting: WebGL shaders for lights, glow (bloom), fog and fades.

// =====================================================================
//  WebGL post-processing
// =====================================================================
const MAX_LIGHTS = 16;
const BRIGHTNESS = 1.2;                 // how bright the whole picture is, over all (1 = as lit)

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

// glow layer -> bloom buffer (premultiplied so transparent areas are black)
const FRAG_GLOW = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
void main() { vec4 g = texture2D(uTex, vUv); gl_FragColor = vec4(g.rgb * g.a, 1.0); }`;

// one direction of a 9-tap gaussian blur
const FRAG_BLUR = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb * 0.2270270270;
  c += texture2D(uTex, vUv + uDir * 1.3846153846).rgb * 0.3162162162;
  c += texture2D(uTex, vUv - uDir * 1.3846153846).rgb * 0.3162162162;
  c += texture2D(uTex, vUv + uDir * 3.2307692308).rgb * 0.0702702703;
  c += texture2D(uTex, vUv - uDir * 3.2307692308).rgb * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`;

// final picture: lighting, glow, bloom, fog, vignette, grain, fade
const FRAG_COMPOSITE = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uScene, uGlow, uBloom;
uniform vec2 uRes;
uniform vec3 uAmbient;
uniform vec4 uLightA[${MAX_LIGHTS}];   // x, y (screen px, top-left origin), radius, intensity
uniform vec3 uLightC[${MAX_LIGHTS}];   // color
uniform int uCount;
uniform float uTime, uFog, uFade, uCam;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uRes;

  // a touch of chromatic aberration toward the edges
  vec2 ca = (uv - 0.5) * 0.003;
  vec3 scene = vec3(texture2D(uScene, uv + ca).r, texture2D(uScene, uv).g, texture2D(uScene, uv - ca).b);
  float glowMask = texture2D(uGlow, uv).a;

  // point lights
  vec3 light = uAmbient;
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= uCount) break;
    vec2 d = (px - uLightA[i].xy) * vec2(1.0, 1.2);
    float t = clamp(1.0 - length(d) / uLightA[i].z, 0.0, 1.0);
    light += uLightC[i] * uLightA[i].w * t * t;
  }
  vec3 col = scene * light;
  col = mix(col, scene * 1.2, glowMask);                 // glowing things ignore the lighting
  col += texture2D(uBloom, uv).rgb * 1.35;               // bloom halo

  // drifting ground fog (outside only)
  if (uFog > 0.0) {
    float f = fbm(vec2(px.x + uCam * 0.9, px.y * 2.0) * 0.006 + vec2(uTime * 0.05, uTime * 0.01));
    float band = smoothstep(180.0, 320.0, px.y);
    col += vec3(0.32, 0.36, 0.5) * f * band * 0.28 * uFog;
  }

  col = col / (1.0 + col * 0.22) * 1.18;                 // soft tone curve
  float v = length((uv - 0.5) * vec2(1.0, 0.8));
  col *= 1.0 - smoothstep(0.32, 0.78, v) * 0.6;          // vignette
  col *= ${BRIGHTNESS.toFixed(3)};                        // over all brightness
  col += (hash(px + fract(uTime * 7.0) * 113.0) - 0.5) * 0.04;   // film grain
  col *= 0.975 + 0.025 * sin(px.y * 3.14159);            // faint scanlines
  gl_FragColor = vec4(col * uFade, 1.0);
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(frag) {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const locs = {};
    p.u = (name) => (name in locs ? locs[name] : (locs[name] = gl.getUniformLocation(p, name)));
    return p;
  }
  function texture(w, h) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }
  function target(w, h) {
    const tex = texture(w, h);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  }

  const progGlow = program(FRAG_GLOW);
  const progBlur = program(FRAG_BLUR);
  const progComp = program(FRAG_COMPOSITE);
  const sceneTex = texture(), glowTex = texture();
  const BW = W / 2, BH = SCENE_H / 2;          // bloom is computed at half resolution
  const bloomA = target(BW, BH), bloomB = target(BW, BH);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const lightA = new Float32Array(MAX_LIGHTS * 4), lightC = new Float32Array(MAX_LIGHTS * 3);

  function upload(tex, source) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }
  function pass(prog, dest, textures) {
    gl.useProgram(prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dest ? dest.fb : null);
    gl.viewport(0, 0, dest ? dest.w : W, dest ? dest.h : SCENE_H);
    textures.forEach(([name, tex], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(prog.u(name), unit);
    });
  }

  return function render(s) {
    upload(sceneTex, sceneCanvas);
    upload(glowTex, glowCanvas);

    // 1. glow layer -> bloomA
    pass(progGlow, bloomA, [['uTex', glowTex]]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    // 2. blur it: horizontal + vertical, twice (second time wider)
    for (const spread of [1.0, 2.6]) {
      pass(progBlur, bloomB, [['uTex', bloomA.tex]]);
      gl.uniform2f(progBlur.u('uDir'), spread / BW, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      pass(progBlur, bloomA, [['uTex', bloomB.tex]]);
      gl.uniform2f(progBlur.u('uDir'), 0, spread / BH);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    // 3. composite to the screen
    pass(progComp, null, [['uScene', sceneTex], ['uGlow', glowTex], ['uBloom', bloomA.tex]]);
    const n = Math.min(s.lights.length, MAX_LIGHTS);
    for (let i = 0; i < n; i++) {
      const L = s.lights[i];
      lightA.set([L.x, L.y, L.r, L.i], i * 4);
      lightC.set(L.c, i * 3);
    }
    gl.uniform4fv(progComp.u('uLightA[0]'), lightA);
    gl.uniform3fv(progComp.u('uLightC[0]'), lightC);
    gl.uniform1i(progComp.u('uCount'), n);
    gl.uniform3fv(progComp.u('uAmbient'), s.ambient);
    gl.uniform2f(progComp.u('uRes'), W, SCENE_H);
    gl.uniform1f(progComp.u('uTime'), s.time);
    gl.uniform1f(progComp.u('uFog'), s.fog);
    gl.uniform1f(progComp.u('uFade'), s.fade);
    gl.uniform1f(progComp.u('uCam'), camX);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
}

let renderGL = null;
try { renderGL = createRenderer(glCanvas); } catch (err) { console.error('WebGL setup failed:', err); }
// Fallback if WebGL isn't available: just show the plain scene.
const fallbackCtx = renderGL ? null : glCanvas.getContext('2d');
if (fallbackCtx) fallbackCtx.filter = 'brightness(' + BRIGHTNESS + ')';
