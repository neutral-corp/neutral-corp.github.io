// Re-lights the Blender stills in the browser. Light adds up, so the page shows
//   base + white + beam0..3   (each beam = its render minus the unlit render, in linear light)
// and can grow each beam out of the prism, let it shimmer, or brighten the one a visitor points at.
window.Light = (() => {
  const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
  const FS = `precision highp float;
  varying vec2 uv;
  uniform sampler2D base, white, b0, b1, b2, b3;
  uniform vec4 view;          // image uv = view.xy + uv * view.zw
  uniform vec2 ws, we;        // white beam: start, end (image uv)
  uniform vec2 s[4], e[4];    // coloured beams
  uniform float rw, r[4];     // how far each beam has grown, 0..1
  uniform float g[4];         // emphasis per beam
  uniform float t;
  uniform float dust;         // 0..1, the motes drifting in the light
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // sparse specks on a moving grid; image uv is 1.6:1, so 160x100 cells are square
  float motes(vec2 q, float k, float speed, float seed){
    vec2 p = q * vec2(160., 100.) * k;
    p.x -= t * speed; p.y += sin(t * .23 + q.x * 7. + seed) * .35;
    vec2 c = floor(p), f = fract(p);
    float h = hash(c + seed);
    if (h > .32) return 0.;
    vec2 o = vec2(hash(c + 1.3 + seed), hash(c + 7.1 + seed)) * .7 + .15;
    float tw = .5 + .5 * sin(t * (.8 + h * 2.6) + h * 40.);
    return smoothstep(.16, .0, length(f - o)) * tw;
  }
  // soft volume around a beam, measured in screen-shaped units
  float near(vec2 q, vec2 a, vec2 b){
    vec2 pa = q - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
    vec2 d = (pa - ba * h) * vec2(1.6, 1.);
    return exp(-pow(length(d) / .03, 2.)) * smoothstep(1., .55, h);
  }
  vec3 srgb(vec3 c){ return pow(max(c, 0.), vec3(1. / 2.2)); }
  float grow(vec2 q, vec2 a, vec2 b, float k){
    vec2 d = b - a; float L = length(d);
    float along = dot(q - a, d / L) / L;               // 0 at the start, 1 at the end
    float front = k * 1.15 - .05;
    float m = 1. - smoothstep(front - .06, front + .02, along);
    float flow = .92 + .08 * sin(along * 18. - t * 1.6); // light gently travelling outwards
    return m * flow;
  }
  void main(){
    vec2 q = view.xy + uv * view.zw;
    vec3 B = lin(texture2D(base, q).rgb);
    vec3 c = B;
    c += max(lin(texture2D(white, q).rgb) - B, 0.) * grow(q, ws, we, rw);
    c += max(lin(texture2D(b0, q).rgb) - B, 0.) * grow(q, s[0], e[0], r[0]) * g[0];
    c += max(lin(texture2D(b1, q).rgb) - B, 0.) * grow(q, s[1], e[1], r[1]) * g[1];
    c += max(lin(texture2D(b2, q).rgb) - B, 0.) * grow(q, s[2], e[2], r[2]) * g[2];
    c += max(lin(texture2D(b3, q).rgb) - B, 0.) * grow(q, s[3], e[3], r[3]) * g[3];
    if (dust > 0.) {
      float m = motes(q, 1., .5, 0.) + .7 * motes(q, .62, .3, 9.);
      c += vec3(1., .55, .58) * m * near(q, s[0], e[0]) * r[0] * g[0] * dust * .55;
      c += vec3(1., .85, .45) * m * near(q, s[1], e[1]) * r[1] * g[1] * dust * .55;
      c += vec3(.55, 1., .75) * m * near(q, s[2], e[2]) * r[2] * g[2] * dust * .55;
      c += vec3(.6, .7, 1.) * m * near(q, s[3], e[3]) * r[3] * g[3] * dust * .55;
    }
    gl_FragColor = vec4(srgb(c), 1.);
  }`;
  const NAMES = ['base', 'white', 'b0', 'b1', 'b2', 'b3'];
  let gl, U = {}, P, cv, raf = 0, t0 = 0, view = [0, 0, 1, 1], ready = false;
  const grow = { w: 0, b: [0, 0, 0, 0] }, gain = [1, 1, 1, 1], target = [1, 1, 1, 1];
  let onArrive = () => {}, reduce = false, introAt = 0;

  function init(canvas, dir, points, opts) {
    cv = canvas; P = points; onArrive = opts.onArrive || onArrive; reduce = !!opts.reduce;
    gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return Promise.resolve(false);
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return gl.getShaderParameter(x, gl.COMPILE_STATUS) ? x : null; };
    const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return Promise.resolve(false);
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return Promise.resolve(false);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(pr, n);
    ['view', 'ws', 'we', 'rw', 't', 'dust'].forEach(n => U[n] = u(n));
    U.s = [0, 1, 2, 3].map(i => u(`s[${i}]`)); U.e = [0, 1, 2, 3].map(i => u(`e[${i}]`));
    U.r = [0, 1, 2, 3].map(i => u(`r[${i}]`)); U.g = [0, 1, 2, 3].map(i => u(`g[${i}]`));
    NAMES.forEach((n, i) => gl.uniform1i(u(n), i));
    gl.uniform2fv(U.ws, P.src); gl.uniform2fv(U.we, P.entry);
    P.beams.forEach((b, i) => { gl.uniform2fv(U.s[i], b.start); gl.uniform2fv(U.e[i], b.end); });

    return Promise.all(NAMES.map((n, i) => new Promise((res, rej) => {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + i);
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        res();
      };
      img.onerror = rej; img.src = `${dir}/${n}.jpg`;
    }))).then(() => (ready = true), () => false);
  }

  // which part of the image fills the canvas: {x, y, w, h} in image uv
  function setView(v) { view = [v.x, v.y, v.w, v.h]; }

  // image uv -> canvas css px, so the page can pin its words to the light
  function toScreen(p) {
    const r = cv.getBoundingClientRect();
    return { x: (p[0] - view[0]) / view[2] * r.width, y: (p[1] - view[1]) / view[3] * r.height };
  }

  const ease = k => 1 - Math.pow(1 - Math.min(Math.max(k, 0), 1), 3);
  const arrived = [false, false, false, false];
  function frame(now) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.75);
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    const s = (now - introAt) / 1000;
    grow.w = reduce ? 1 : ease(s / 1.0);
    for (let i = 0; i < 4; i++) {
      grow.b[i] = reduce ? 1 : ease((s - 0.95 - i * 0.14) / 1.1);
      if (!arrived[i] && grow.b[i] > 0.82) { arrived[i] = true; onArrive(i); }
      gain[i] += (target[i] - gain[i]) * 0.12;
    }
    gl.uniform4fv(U.view, view);
    gl.uniform1f(U.rw, grow.w);
    U.r.forEach((u, i) => gl.uniform1f(u, grow.b[i]));
    U.g.forEach((u, i) => gl.uniform1f(u, gain[i]));
    gl.uniform1f(U.t, reduce ? 0 : (now - t0) / 1000);
    gl.uniform1f(U.dust, reduce ? 0 : Math.min(Math.max((s - 2.2) / 2, 0), 1));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // settle after the intro and a few seconds of shimmer; wake again on focus or resize
    const busy = !reduce || gain.some((g, i) => Math.abs(target[i] - g) > 0.003);
    raf = busy ? requestAnimationFrame(frame) : 0;
  }

  return {
    init, setView, toScreen,
    intro() { introAt = performance.now(); },
    focus(i) { for (let j = 0; j < 4; j++) target[j] = i < 0 ? 1 : j === i ? 1.9 : 0.3; this.start(); },
    start() { if (!ready || raf) return; t0 = t0 || performance.now(); raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
})();
