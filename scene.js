// Un seul nuage de points, qui change de forme à chaque chapitre.
(() => {
  const cv = document.getElementById('scene'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  window.Scene = { attaque() {} };
  if (!gl) { cv.hidden = true; document.documentElement.classList.add('sans-gl'); return; }
  const petit = innerWidth < 861, N = petit ? 5400 : 9000, TAU = Math.PI * 2;
  let g = 7; const rnd = () => ((g = (g * 16807) % 2147483647) / 2147483647);
  const sph = (r) => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; };
  const POS = { equipe: [[-0.78, 0.5], [0.78, 0.5], [0, -0.72]] };
  const formes = {
    noyau: (i) => { const k = (i * 0.6180339887) % 1, r = k < 0.72 ? 1 : 0.2 + rnd() * 0.34, p = sph(r); return [...p, k < 0.72 ? (rnd() < 0.16 ? 1 : rnd() < 0.2 ? 3 : 0) : (rnd() < 0.5 ? 2 : 1)]; },
    equipe: (i) => {
      if (i % 5 === 0) { const k = i % 3, a = POS.equipe[k], b = POS.equipe[(k + 1) % 3], t = rnd(), c = Math.sin(t * Math.PI) * 0.12; return [a[0] + (b[0] - a[0]) * t + c * (a[1] + b[1]), a[1] + (b[1] - a[1]) * t + c, (rnd() - 0.5) * 0.04, 3]; }
      const k = i % 3, p = sph(rnd() < 0.8 ? 0.34 : 0.34 * Math.cbrt(rnd())); return [p[0] + POS.equipe[k][0], p[1] + POS.equipe[k][1], p[2], [0, 1, 2][k]]; },
    onze: (i) => { const c = i % 12, x = c % 4, y = (c / 4) | 0, h = 0.19, f = (rnd() * 6) | 0, u = (rnd() * 2 - 1) * h, v = (rnd() * 2 - 1) * h, s = f % 2 ? h : -h, q = f < 2 ? [s, u, v] : f < 4 ? [u, s, v] : [u, v, s]; return [(x - 1.5) * 0.54 + q[0], (1 - y) * 0.54 + q[1], q[2], c === 11 ? 2 : c % 3 === 0 ? 1 : 0]; },
    bouclier: (i) => { const c = i % 225, x = (c % 15 - 7) / 7, y = (((c / 15) | 0) - 7) / 7, a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.043; return [x * 0.98 + Math.cos(a) * r, y * 0.98 + Math.sin(a) * r, 0.45 - (x * x + y * y) * 0.42, (c * 7) % 11 === 0 ? 1 : 0]; },
    actions: (i) => { const c = i % 48, x = c % 12, y = (c / 12) | 0, h = 0.25 + 1.15 * Math.abs(Math.sin(c * 12.9898) * 0.6 + Math.sin(c * 4.1) * 0.4), w = 0.056, f = (rnd() * 4) | 0, u = (rnd() * 2 - 1) * w, s = f % 2 ? w : -w, haut = rnd() < 0.12; return [(x - 5.5) * 0.18 + (haut ? u : f < 2 ? s : u), -0.75 + (haut ? h : rnd() * h), (y - 1.5) * 0.36 + (haut ? (rnd() * 2 - 1) * w : f < 2 ? u : s), haut ? 1 : c % 5 === 0 ? 3 : 0]; },
    audit: (i) => { const c = i % 10, a = c / 10 * TAU + Math.PI / 2, p = sph(c === 0 ? 0.2 + rnd() * rnd() * 0.22 : 0.2); return [Math.cos(a) * 0.82 + p[0], Math.sin(a) * 0.82 + p[1], p[2], c === 0 ? 2 : c % 3 === 0 ? 1 : 0]; },
    omar: (() => { const c = document.createElement('canvas'); c.width = 640; c.height = 200; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '800 190px "Funnel Display", "Segoe UI", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('OMAR', 320, 108, 620); const d = x.getImageData(0, 0, 640, 200).data, P = []; for (let y = 0; y < 200; y += 2) for (let k = 0; k < 640; k += 2) if (d[(y * 640 + k) * 4 + 3] > 128) P.push([k, y]); return () => { const q = P[(rnd() * P.length) | 0] || [320, 100]; return [(q[0] - 320) / 200 + rnd() * 0.01, (100 - q[1]) / 200 + rnd() * 0.01, (rnd() - 0.5) * 0.12, rnd() < 0.1 ? 2 : rnd() < 0.3 ? 1 : 0]; }; })(),
  };
  // tourne, inclinaison, cote (1 = objet à droite)
  const R = { noyau: [1, 0.2, 1], equipe: [0, 0, 0], onze: [0.35, 0.18, 1], bouclier: [0.3, 0.05, 0], actions: [0.5, 0.34, 1], audit: [0, 0, 0], omar: [0.06, 0, 0.5] };
  const el = [...document.querySelectorAll('[data-f]')], noms = el.map((e) => e.dataset.f);
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  const P = prog(`precision highp float;attribute vec4 a,b;attribute float s;uniform float T,m,dpr,vie;uniform vec2 res,cen,sA,sB,ptr;uniform float ech;uniform vec4 hit[3];uniform vec3 c[4];varying vec4 col;
  vec3 tour(vec3 p,vec2 r){float x=cos(r.x),y=sin(r.x);p=vec3(p.x*x+p.z*y,p.y,p.z*x-p.x*y);x=cos(r.y);y=sin(r.y);return vec3(p.x,p.y*x-p.z*y,p.y*y+p.z*x);}
  vec3 teinte(float i){return i<.5?c[0]:i<1.5?c[1]:i<2.5?c[2]:c[3];}
  void main(){float t=clamp(m*1.6-s*.6,0.,1.);t=t*t*(3.-2.*t);
  vec3 A=a.xyz;A*=1.+vie*(.045*sin(A.x*4.+T*1.1)+.045*sin(A.y*5.-T*.9)+.03*sin(A.z*7.+T));
  vec3 p=mix(tour(A,sA),tour(b.xyz,sB),t);float v=sin(t*3.14159);p+=v*.38*vec3(sin(s*61.+t*3.),cos(s*83.+t*2.),sin(s*37.));
  float k=4.2/(4.2-p.z);vec2 q=p.xy*k;float feu=0.;
  for(int i=0;i<3;i++){vec2 d=q-hit[i].xy;float l=length(d)+.001,e=(l-hit[i].z*1.7)*4.5,w=exp(-e*e)*exp(-hit[i].z*1.3)*hit[i].w;q+=d/l*w*.3;feu+=w*1.6;}
  vec2 d=q-ptr;float l=length(d)+.001;q+=d/l*.13*exp(-l*l*14.);
  vec3 cc=mix(teinte(a.w),teinte(b.w),t);float z=smoothstep(-1.1,1.,p.z);col=vec4(mix(cc,c[2],clamp(feu,0.,1.)),mix(.3,1.,z));
  vec2 px=cen+q*ech;gl_Position=vec4(px.x/res.x*2.-1.,1.-(res.y-px.y)/res.y*2.,0.,1.);gl_Position.y=px.y/res.y*2.-1.;gl_PointSize=dpr*(1.5+1.5*z+.7*s)*k*clamp(ech/dpr/280.,.75,1.25)+feu*2.*dpr;}`,
  `precision mediump float;varying vec4 col;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.36,r)*col.a;gl_FragColor=vec4(col.rgb*a,a);}`);
  const F = prog(`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
  `precision highp float;varying vec2 v;uniform float T,asp;uniform vec3 f,x,y;float h(vec2 p){vec3 q=fract(vec3(floor(p.xyx+.5))*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}
  void main(){vec2 p=vec2(v.x*asp,v.y)*1.5;vec2 w=vec2(n(p+T*.05),n(p+7.-T*.04));float a=n(p*.9+w*1.8+T*.03),b=n(p*.8-w*1.6+11.);vec3 c=mix(f,x,smoothstep(.42,1.,a)*.72);c=mix(c,y,smoothstep(.42,1.,b)*.72);gl_FragColor=vec4(c,1.);}`);
  const Z = prog(`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
  `precision highp float;varying vec2 v;uniform sampler2D t;void main(){vec3 q=fract(vec3(gl_FragCoord.xyx)*.1031);q+=dot(q,q.yzx+33.33);gl_FragColor=vec4(texture2D(t,v).rgb+(fract((q.x+q.y)*q.z)-.5)/200.,1.);}`);
  const FW = 192, FH = 120, tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FW, FH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3])), graine = buf(Float32Array.from({ length: N }, () => rnd()));
  let B; const batir = () => { B = noms.map((n) => { const d = new Float32Array(N * 4); for (let i = 0; i < N; i++) d.set(formes[n](i), i * 4); return buf(d); }); }; batir();
  const hex = (n) => { const h = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  let W, H, D, sale = true; const C = { p: ['--p0', '--p1', '--p2', '--p3'].flatMap(hex), f: hex('--bg'), x: hex('--a1'), y: hex('--a2') };
  let tops = [], plafond = 1.5, NB = N, nf = 0, tf = 0; const mesure = () => { D = Math.min(devicePixelRatio || 1, plafond); W = document.documentElement.clientWidth; H = cv.clientHeight || innerHeight; const w = Math.round(W * D), h = Math.round(H * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } tops = el.map((e) => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.height]; }); sale = true; };
  new ResizeObserver(mesure).observe(document.body); addEventListener('resize', mesure); mesure();
  const place = (n) => { const et = W < 861, w = n === 'omar'; if (w) return [W / 2, H * (et ? 0.36 : 0.4), Math.min(W * 0.27, H * 0.5)]; if (et) return H < 740 ? [W / 2, H * 0.255, Math.min(W * 0.27, H * 0.125)] : [W / 2, H * 0.31, Math.min(W * 0.33, H * 0.19)]; const g = R[n][2], r = Math.min(H * 0.33, W * (g ? 0.22 : 0.19)); return [W * (g ? 0.72 : 0.26), H * 0.52, r]; };
  const hits = [0, 1, 2].map(() => [0, 0, 9, 0]); let hi = 0, cur = [0, 0, 1], ptr = [9, 9], but = [9, 9];
  Scene.attaque = (x, y) => { const h = hits[hi++ % 3]; if (x === undefined) { const a = Math.random() * TAU; x = Math.cos(a) * 0.8; y = Math.sin(a) * 0.6; } else { x = (x - cur[0]) / cur[2]; y = (cur[1] - y) / cur[2]; if (Math.hypot(x, y) > 1.9) return; } h[0] = x; h[1] = y; h[2] = 0; h[3] = 1; };
  addEventListener('pointermove', (e) => { but = e.pointerType === 'touch' ? [9, 9] : [e.clientX, e.clientY]; }, { passive: true });
  addEventListener('click', (e) => { if (!e.target.closest('a,button,dialog,.plein-s')) Scene.attaque(e.clientX, e.clientY); });
  const lab = ['Cadre', 'Exécute', 'Relit'].map((t) => { const s = document.createElement('span'); s.className = 'lab'; s.textContent = t; s.setAttribute('aria-hidden', 'true'); document.body.append(s); return s; }), iE = noms.indexOf('equipe');
  const attr = (p, n, b, k) => { const l = gl.getAttribLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); };
  const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let av = performance.now(), T = 0, dernier = -1;
  const img = (now) => {
    requestAnimationFrame(img); const dt = Math.min(0.05, (now - av) / 1000); av = now; const y = scrollY, n = tops.length, finChap = tops[n - 2][0] + tops[n - 2][1];
    const cache = y > finChap && y + H < tops[n - 1][0]; if (cache) { lab.forEach((s) => (s.style.opacity = 0)); return; }
    if (calme && y === dernier && !sale && hits.every((h) => !h[3])) return; dernier = y; sale = false; if (!calme) { T += dt; nf++; tf += dt; if (nf === 60) { if (tf > 2.4 && plafond > 0.8) { plafond = plafond > 1 ? 1 : 0.75; NB = Math.round(NB * 0.75); mesure(); } nf = tf = 0; } }
    let i = 0, m = 0; if (y + H > tops[n - 1][0]) { i = n - 2; m = S(0.1, 0.85, (y + H - tops[n - 1][0]) / H); } else { for (let k = 0; k < n - 1; k++) if (y >= tops[k][0]) i = k; m = i < n - 2 ? S(0.42, 0.98, (y - tops[i][0]) / tops[i][1]) : 0; } if (calme) m = Math.round(m);
    const j = Math.min(i + 1, n - 1), a = place(noms[i]), b = place(noms[j]); cur = a.map((v, k) => v + (b[k] - v) * m);
    hits.forEach((h) => { if (h[3]) { h[2] += calme ? 0.05 : dt; if (h[2] > 3.2) h[3] = 0; } });
    const pt = but[0] === 9 ? [9, 9] : [(but[0] - cur[0]) / cur[2], (cur[1] - but[1]) / cur[2]]; ptr = ptr[0] === 9 ? pt : ptr.map((v, k) => v + (pt[k] - v) * 0.14);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, FW, FH); gl.disable(gl.BLEND); gl.useProgram(F.p); attr(F.p, 'a', quad, 2); gl.uniform1f(F.u.T, T); gl.uniform1f(F.u.asp, W / H); gl.uniform3fv(F.u.f, C.f); gl.uniform3fv(F.u.x, C.x); gl.uniform3fv(F.u.y, C.y); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(Z.p); attr(Z.p, 'a', quad, 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.p); attr(P.p, 'a', B[i], 4); attr(P.p, 'b', B[j], 4); attr(P.p, 's', graine, 1);
    const tour = (n) => { const r = R[n]; return [r[0] === 1 ? T * 0.22 : Math.sin(T * 0.5) * r[0], r[1]]; }, u = P.u;
    gl.uniform1f(u.T, T); gl.uniform1f(u.m, m); gl.uniform1f(u.dpr, D); gl.uniform1f(u.vie, noms[i] === 'noyau' ? 1 : 0); gl.uniform2f(u.res, W * D, H * D); gl.uniform2f(u.cen, cur[0] * D, (H - cur[1]) * D); gl.uniform1f(u.ech, cur[2] * D); gl.uniform2fv(u.sA, tour(noms[i])); gl.uniform2fv(u.sB, tour(noms[j])); gl.uniform2fv(u.ptr, ptr); gl.uniform4fv(u.hit, hits.flat()); gl.uniform3fv(u.c, C.p); gl.drawArrays(gl.POINTS, 0, NB);
    const vis = i === iE ? 1 - S(0, 0.25, m) : j === iE ? S(0.8, 1, m) : 0; lab.forEach((s, k) => { s.style.opacity = vis; if (vis) { const q = POS.equipe[k]; s.style.transform = `translate(${cur[0] + q[0] * cur[2]}px,${cur[1] - (q[1] - 0.42) * cur[2]}px) translateX(-50%)`; } });
  };
  requestAnimationFrame(img);
  document.fonts?.load('800 190px "Funnel Display"').catch(() => {});
})();
