/*
 * The Skin Den — the lit wall (hero).
 * Draws Rachel's tongue-and-groove panelling on a canvas and moves a lamp across it: the grooves
 * catch the light, steam rises behind the words, and the plaque's shadow and gloss answer the lamp.
 * One WebGL quad, no library. The CSS-painted .wall underneath is the first paint and the fallback:
 * if WebGL is missing or fails, nothing here runs and the page looks the same, only still.
 */
(function () {
  'use strict';

  var hero = document.querySelector('[data-wall]');
  var canvas = hero && hero.querySelector('canvas');
  if (!canvas) return;

  var gl = null;
  try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
  if (!gl) return;

  var VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',     // canvas size, device px
    'uniform float uPx;',     // device px per CSS px
    'uniform float uTime;',
    'uniform vec2 uLight;',   // lamp position, CSS px from the hero\'s top left
    'uniform float uPlank;',  // board width, CSS px
    'uniform float uOn;',     // lamp brightness, 0..1
    'uniform vec2 uSteam;',   // where the steam rises from, CSS px
    'uniform float uReach;',  // how far the lamp carries, CSS px
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; } return s; }',
    'void main(){',
    '  vec2 c = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx;',  // CSS px, origin top left
    // Which board, and how far from the nearest joint
    '  float x = c.x / uPlank;',
    '  float joint = floor(x + 0.5);',
    '  float dj = (x - joint) * uPlank;',
    '  float ad = abs(dj);',
    '  float sgn = dj < 0.0 ? -1.0 : 1.0;',
    // Surface normal: a V groove at the joint, a rounded bead beside it, flat board elsewhere
    '  float wallMask = smoothstep(0.0, 1.0, ad) * smoothstep(3.8, 1.8, ad);',
    '  float t = clamp((ad - 3.6) / 6.0, 0.0, 1.0);',
    '  float bead = step(3.6, ad) * step(ad, 9.6) * cos(3.14159 * t);',
    '  vec3 n = normalize(vec3(-sgn * (1.25 * wallMask + 0.34 * bead), 0.0, 1.0));',
    // The lamp, held a little off the wall
    '  vec2 toL = uLight - c;',
    '  float d2 = dot(toL, toL);',
    '  vec3 L = normalize(vec3(toL, uReach * 0.42));',
    '  float diff = max(dot(n, L), 0.0);',
    '  float att = 1.0 / (1.0 + d2 / (uReach * uReach));',
    '  float lit = 0.40 + uOn * 0.80 * diff * att;',
    // Satin paint catches a little of the lamp on the beads
    '  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 26.0);',
    '  lit += uOn * 0.16 * spec * att * (0.35 + 0.65 * abs(bead));',
    // Shadow gathers in the groove; each board is a touch different; brush marks run with the grain
    '  lit *= 1.0 - 0.34 * smoothstep(2.6, 0.0, ad);',
    '  lit += (hash(vec2(floor(x), 3.1)) - 0.5) * 0.030;',
    '  lit += (noise(vec2(c.x * 0.9, c.y * 0.018)) - 0.5) * 0.022;',
    // The ring of the lamp itself, faint
    '  float dist = sqrt(d2);',
    '  float ringR = uReach * 0.30;',
    '  lit += uOn * 0.05 * exp(-pow((dist - ringR) / 7.0, 2.0));',
    // Darker towards the skirting board and the corners
    '  vec2 uv = c * uPx / uRes;',
    '  lit *= 1.0 - 0.13 * smoothstep(0.86, 1.0, uv.y);',
    '  lit *= 1.0 - 0.10 * smoothstep(0.55, 1.15, length((uv - 0.5) * vec2(1.15, 1.0)) * 1.5);',
    // Stay on the brand palette whatever the light does: shade, wood, cream, ivory
    '  vec3 col = mix(vec3(0.647, 0.541, 0.396), vec3(0.831, 0.722, 0.588), smoothstep(0.0, 0.5, lit));',
    '  col = mix(col, vec3(0.961, 0.922, 0.855), smoothstep(0.42, 0.92, lit));',
    '  col = mix(col, vec3(0.992, 0.973, 0.933), smoothstep(0.90, 1.25, lit));',
    // Steam: a slow plume from below the frame, leaning with the air in the room
    '  float H = uRes.y / uPx;',
    '  vec2 s = (c - uSteam) / H;',
    '  float h = -s.y;',
    '  vec2 q = vec2(s.x * 1.7 + 0.22 * s.y, s.y + uTime * 0.040);',
    '  vec2 w = vec2(fbm(q * 1.7 + vec2(0.0, uTime * 0.021)), fbm(q * 1.7 + vec2(5.2, -uTime * 0.017)));',
    '  float f = fbm(q * 2.1 + 1.5 * w);',
    '  float lean = 0.24 * h * h + 0.05 * sin(h * 5.0 + uTime * 0.23);',
    '  float m = smoothstep(0.10 + 0.50 * h, 0.0, abs(s.x + lean)) * smoothstep(-0.03, 0.14, h) * smoothstep(1.30, 0.30, h);',
    '  float dens = smoothstep(0.36, 0.80, f) * m;',
    '  col = mix(col, vec3(1.0, 0.994, 0.978), dens * 0.62 * (0.50 + 0.65 * att));',
    // A little grain keeps the soft gradients from banding
    '  col += (hash(gl_FragCoord.xy) - 0.5) * 0.012;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }
  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);

  var U = {};
  // Called once the shader has linked (see the end of the file)
  function setup() {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle covering the view
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uPx', 'uTime', 'uLight', 'uPlank', 'uOn', 'uSteam', 'uReach'].forEach(function (name) { U[name] = gl.getUniformLocation(prog, name); });
    return true;
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var coarse = window.matchMedia('(pointer: coarse)');
  var plaque = hero.querySelector('.plaque');

  var W = 0, H = 0, px = 1, quality = 1;
  var plank = 80, reach = 520;
  var rest = { x: 0, y: 0 };        // where the lamp sits when nobody is steering it
  var light = { x: 0, y: 0 };
  var target = null;                // set while a pointer steers the lamp
  var steeredAt = 0;
  var plaqueAt = null;              // plaque centre and radius, CSS px in the hero
  var steam = { x: 0, y: 0 };
  var visible = true, running = false, raf = 0, last = 0, clock = 0, startedAt = 0, live = false;
  var slow = 0, frames = 0, ready = false, skip = false;

  function measure() {
    var r = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    var cap = coarse.matches ? 1.5 : 1.75;
    px = Math.min(window.devicePixelRatio || 1, cap) * quality;
    canvas.width = Math.max(1, Math.round(W * px));
    canvas.height = Math.max(1, Math.round(H * px));
    gl.viewport(0, 0, canvas.width, canvas.height);

    plank = Math.max(60, Math.min(100, window.innerWidth * 0.066)); // matches --plank in tokens.css
    reach = Math.max(360, Math.min(760, Math.max(W, H) * 0.46));

    if (plaque) {
      var pr = plaque.getBoundingClientRect();
      plaqueAt = { x: pr.left - r.left + pr.width / 2, y: pr.top - r.top + pr.height / 2, r: pr.width / 2 };
    }
    var wide = W > 900;
    // The lamp rests up and to the left of the plaque, so the sign is lit and throws its shadow down-right
    rest.x = plaqueAt ? plaqueAt.x - plaqueAt.r * (wide ? 1.5 : -1.7) : W * 0.6;
    rest.y = plaqueAt ? plaqueAt.y - plaqueAt.r * (wide ? 1.1 : -0.4) : H * 0.4;
    steam.x = wide ? W * 0.60 : W * 0.82;
    steam.y = H * 1.04;
    if (!live) { light.x = rest.x; light.y = rest.y; }
  }

  function shadePlaque() {
    if (!plaque || !plaqueAt) return;
    var dx = plaqueAt.x - light.x, dy = plaqueAt.y - light.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var throwPx = Math.min(30, 8 + d * 0.035);
    var near = 1 / (1 + (d * d) / (reach * reach));
    plaque.style.setProperty('--shadow-x', ((dx / d) * throwPx).toFixed(1) + 'px');
    plaque.style.setProperty('--shadow-y', ((dy / d) * throwPx).toFixed(1) + 'px');
    plaque.style.setProperty('--gloss-x', (50 - (dx / d) * 34 * Math.min(1, d / (plaqueAt.r * 2))).toFixed(1) + '%');
    plaque.style.setProperty('--gloss-y', (50 - (dy / d) * 34 * Math.min(1, d / (plaqueAt.r * 2))).toFixed(1) + '%');
    plaque.style.setProperty('--gloss', (0.35 + 0.65 * near).toFixed(2));
  }

  function draw(now) {
    var still = reduce.matches;
    var on = still ? 1 : Math.min(1, 0.3 + 0.7 * (1 - Math.pow(1 - Math.min(1, (now - startedAt) / 1500), 3)));
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uPx, px);
    gl.uniform1f(U.uTime, still ? 12 : clock);
    gl.uniform2f(U.uLight, light.x, light.y);
    gl.uniform1f(U.uPlank, plank);
    gl.uniform1f(U.uOn, on);
    gl.uniform2f(U.uSteam, steam.x, steam.y);
    gl.uniform1f(U.uReach, reach);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    shadePlaque();
    if (!live) { live = true; canvas.classList.add('is-live'); }
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    // Left alone, the lamp and the steam move slowly: every other frame is plenty. Steered, every frame.
    skip = !skip && !target;
    if (skip) { raf = requestAnimationFrame(frame); return; }
    var dt = Math.min(64, now - (last || now));
    last = now;
    clock += dt / 1000;

    // Unsteered, the lamp wanders slowly around its resting place; steered, it follows with a little lag
    var goal;
    if (target && now - steeredAt < 3200) goal = target;
    else {
      target = null;
      goal = { x: rest.x + Math.cos(clock * 0.21) * W * 0.10, y: rest.y + Math.sin(clock * 0.17) * H * 0.07 };
    }
    var k = 1 - Math.pow(target ? 0.0016 : 0.12, dt / 1000);
    light.x += (goal.x - light.x) * k;
    light.y += (goal.y - light.y) * k;

    draw(now);

    // If frames run long, give up some resolution rather than smoothness
    frames++;
    if (dt > (target ? 26 : 44)) slow++;
    if (frames === 40) {
      if (slow > 18 && quality > 0.5) { quality = Math.max(0.5, quality * 0.75); measure(); }
      frames = 0; slow = 0;
    }
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    if (!ready) return;
    var should = visible && !document.hidden && !reduce.matches;
    if (should && !running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
    else if (!should && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if (reduce.matches) { light.x = rest.x; light.y = rest.y; draw(performance.now()); }
  }

  function steer(e) {
    if (reduce.matches) return;
    var r = hero.getBoundingClientRect();
    target = { x: e.clientX - r.left, y: e.clientY - r.top };
    steeredAt = performance.now();
  }
  hero.addEventListener('pointermove', steer, { passive: true });
  hero.addEventListener('pointerdown', steer, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; sync(); }, { threshold: 0 }).observe(hero);
  }
  document.addEventListener('visibilitychange', sync);
  if (reduce.addEventListener) reduce.addEventListener('change', sync);
  var resized = function () { if (!ready) return; measure(); if (!running) draw(performance.now()); };
  if ('ResizeObserver' in window) new ResizeObserver(resized).observe(hero);
  else window.addEventListener('resize', resized);

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    running = false;
    canvas.classList.remove('is-live'); // the CSS wall shows through
  });

  // Start once the shader has linked. Where the browser can compile in the background we wait for it there,
  // so the page is never held up; the CSS wall is on screen meanwhile.
  function begin() {
    if (!setup()) return;
    ready = true;
    measure();
    startedAt = performance.now();
    sync();
  }
  var parallel = gl.getExtension('KHR_parallel_shader_compile');
  (function wait() {
    if (!parallel || gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) begin();
    else requestAnimationFrame(wait);
  })();
})();
