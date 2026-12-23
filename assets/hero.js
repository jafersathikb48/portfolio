// Hero scene: a few thousand points that move between five forms.
// Understand: a scanned sphere with orbit rings. Design: a blueprint of connected boxes on a grid.
// Build: a stack of three layers. Test: a shield with a check mark. Deploy: a paper plane with a trail.
(function () {
  const W = window, doc = document, root = doc.documentElement;
  const cv = doc.getElementById("gl"), slot = doc.getElementById("gl-slot"), heroEl = doc.getElementById("hero");
  if (!cv || !slot) return;
  const calm = root.classList.contains("calm");
  const H = W.__hero || (W.__hero = { m: 0, p: 0 });
  if (calm) return; // the poster image stays as a calm, static version
  const posterQ = /[?&]poster=([\d.]+)/.exec(location.search);
  const pause = () => new Promise((r) => setTimeout(r, 0));
  let booted = false;

  async function boot() {
  if (booted) return; booted = true;
  const phone = innerWidth < 760;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const N = phone ? 1100 : weak ? 1800 : 2600;
  const DPR = Math.min(W.devicePixelRatio || 1, phone ? 1.5 : 2);

  // seeded random so the shapes are the same on every visit
  let seed = 7;
  const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const C = { gr: hex("#10b981"), grd: hex("#047857"), cy: hex("#06b6d4"), cyd: hex("#0e7490"), in: hex("#4f46e5"), ind: hex("#3730a3"), pk: hex("#ec4899"), co: hex("#ff6b35"), am: hex("#f59e0b"), vi: hex("#8b5cf6") };
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  // ---- form A: sphere + rings + satellites
  const A = [], cA = [], fA = [];
  const nS = Math.floor(N * 0.6), nR = Math.floor(N * 0.3);
  for (let k = 0; k < nS; k++) {
    const y = 1 - 2 * (k + 0.5) / nS, r = Math.sqrt(1 - y * y), th = k * 2.399963;
    const R = 1.42;
    A.push([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R]);
    cA.push(mixc(C.cy, C.in, (1 - y) * 0.5 * 0.85)); fA.push(0);
  }
  for (let k = 0; k < nR; k++) {
    const ring = k % 2, a = rnd() * Math.PI * 2, rr = (ring ? 1.95 : 2.3) + (rnd() - 0.5) * 0.06;
    let x = Math.cos(a) * rr, y = (rnd() - 0.5) * 0.04, z = Math.sin(a) * rr;
    const tilt = ring ? -0.95 : 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
    const y2 = y * ct - z * st, z2 = y * st + z * ct;
    if (ring) { const cz = Math.cos(0.5), sz = Math.sin(0.5); A.push([x * cz - y2 * sz, x * sz + y2 * cz, z2]); }
    else A.push([x, y2, z2]);
    cA.push(ring ? C.pk : C.in); fA.push(2);
  }
  while (A.length < N) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = 2.5 + rnd() * 0.7, s = Math.sqrt(1 - u * u);
    A.push([Math.cos(a) * s * r, u * r * 0.8, Math.sin(a) * s * r]); cA.push(rnd() < 0.5 ? C.vi : C.cy); fA.push(0);
  }

  // ---- form B: three stacked layers
  const B = [], cB = [];
  const layers = [{ y: -0.86, h: 1.42, c: C.cy }, { y: 0, h: 1.18, c: C.in }, { y: 0.86, h: 0.94, c: C.co }];
  const per = Math.floor(N / 3);
  layers.forEach((L, li) => {
    const cnt = li === 2 ? N - per * 2 : per, hy = 0.17, hx = L.h;
    const nE = Math.floor(cnt * 0.42), G = Math.max(5, Math.floor(Math.sqrt(cnt * 0.4))), nF = G * G;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < nE; k++) {
      // 12 edges, evenly spaced points
      const e = k % 12, t = ((k / 12) | 0) / Math.ceil(nE / 12) + 0.5 / Math.ceil(nE / 12);
      let p;
      if (e < 4) { const a = corners[e], b = corners[(e + 1) % 4]; p = [hx * (a[0] + (b[0] - a[0]) * t), hy, hx * (a[1] + (b[1] - a[1]) * t)]; }
      else if (e < 8) { const a = corners[e - 4], b = corners[(e - 3) % 4]; p = [hx * (a[0] + (b[0] - a[0]) * t), -hy, hx * (a[1] + (b[1] - a[1]) * t)]; }
      else { const a = corners[e - 8]; p = [hx * a[0], -hy + 2 * hy * t, hx * a[1]]; }
      B.push([p[0], p[1] + L.y, p[2]]); cB.push(mixc(L.c, [0.05, 0.06, 0.13], 0.18));
    }
    let k = 0;
    for (; k < Math.min(nF, cnt - nE); k++) {
      const ix = k % G, iz = (k / G) | 0;
      B.push([-hx + (ix + 0.5) * (2 * hx / G), hy + L.y, -hx + (iz + 0.5) * (2 * hx / G)]);
      cB.push(mixc(L.c, [1, 1, 1], 0.12 + 0.2 * ((ix + iz) % 2)));
    }
    for (let j = nE + k; j < cnt; j++) {
      const side = j % 4, t = rnd() * 2 - 1, v = rnd() * 2 - 1;
      const p = side === 0 ? [hx, v * hy, t * hx] : side === 1 ? [-hx, v * hy, t * hx] : side === 2 ? [t * hx, v * hy, hx] : [t * hx, v * hy, -hx];
      B.push([p[0], p[1] + L.y, p[2]]); cB.push(mixc(L.c, [1, 1, 1], 0.3));
    }
  });
  // shuffle B so pieces fly across while forming
  for (let i = B.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [B[i], B[j]] = [B[j], B[i]]; [cB[i], cB[j]] = [cB[j], cB[i]]; }

  // ---- form C: paper plane + trail
  const Cc = [], cC = [], tr = [];
  const rotZ = 0.42, rotY = -0.2;
  const xf = (p) => { let [x, y, z] = p; const cz = Math.cos(rotZ), sz = Math.sin(rotZ); [x, y] = [x * cz - y * sz, x * sz + y * cz]; const cy = Math.cos(rotY), sy = Math.sin(rotY); [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x * 1.18 + 0.4, y * 1.18 + 0.2, z * 1.18]; };
  const Nn = [1.7, 0.05, 0], Lw = [-1.05, 0.12, 1.25], Rw = [-1.05, 0.12, -1.25], T = [-0.8, 0, 0], K = [-0.95, -0.5, 0];
  const tris = [[Nn, Lw, T], [Nn, T, Rw], [Nn, T, K]];
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const nPlane = Math.floor(N * 0.56);
  const edges = [[Nn, Lw], [Lw, T], [Nn, Rw], [Rw, T], [Nn, K], [K, T], [Nn, T]];
  for (let k = 0; k < nPlane; k++) {
    let p;
    if (k < nPlane * 0.62) { const e = edges[k % edges.length]; p = lerp3(e[0], e[1], rnd()); }
    else { const tt = tris[k % 3]; let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } p = [tt[0][0] + (tt[1][0] - tt[0][0]) * a + (tt[2][0] - tt[0][0]) * b, tt[0][1] + (tt[1][1] - tt[0][1]) * a + (tt[2][1] - tt[0][1]) * b, tt[0][2] + (tt[1][2] - tt[0][2]) * a + (tt[2][2] - tt[0][2]) * b]; }
    Cc.push(xf(p)); const g = Math.min(1, Math.max(0, (p[0] + 1.05) / 2.75)); cC.push(p[1] < -0.05 ? mixc(C.pk, C.vi, 0.3) : mixc(C.pk, C.am, g * 0.9)); tr.push([0, 0]);
  }
  const tail = xf(T), nose = xf(Nn), back = [tail[0] - nose[0], tail[1] - nose[1], tail[2] - nose[2]];
  const bl = Math.hypot(back[0], back[1], back[2]); back[0] /= bl; back[1] /= bl; back[2] /= bl;
  while (Cc.length < N) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    Cc.push([Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, (rnd() - 0.5) * 0.5]); cC.push(C.co); tr.push([1, rnd()]);
  }

  const shuffle = (P, Q) => { for (let i = P.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; [Q[i], Q[j]] = [Q[j], Q[i]]; } };
  const seg = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const z0 = () => (rnd() - 0.5) * 0.08;

  // ---- form D: blueprint, three boxes joined by connectors on a grid
  const D = [], cD = [];
  const boxes = [{ x: -1.3, y: 0.7, w: 0.6, h: 0.34, c: C.cy }, { x: 1.3, y: 0.7, w: 0.6, h: 0.34, c: C.vi }, { x: 0, y: -0.72, w: 0.78, h: 0.36, c: C.co }];
  const links = [[[-1.3, 0.36], [-1.3, -0.72], [-0.78, -0.72]], [[1.3, 0.36], [1.3, -0.72], [0.78, -0.72]], [[-0.7, 0.7], [0.7, 0.7]]];
  const nBox = Math.floor(N * 0.4), nLink = Math.floor(N * 0.16), nFill = Math.floor(N * 0.12);
  for (let k = 0; k < nBox; k++) {
    const b = boxes[k % 3], t = rnd() * 4, sgn = [[-1, -1], [1, -1], [1, 1], [-1, 1]], e = Math.floor(t), f = t - e;
    const a = sgn[e], c = sgn[(e + 1) % 4], q = seg(a, c, f);
    D.push([b.x + q[0] * b.w, b.y + q[1] * b.h, z0()]); cD.push(b.c);
  }
  for (let k = 0; k < nLink; k++) {
    const L = links[k % 3], u = rnd() * (L.length - 1), i = Math.floor(u), q = seg(L[i], L[i + 1], u - i);
    D.push([q[0], q[1], z0()]); cD.push(mixc(C.in, [1, 1, 1], 0.15));
  }
  for (let k = 0; k < nFill; k++) {
    const b = boxes[k % 3];
    D.push([b.x + (rnd() * 2 - 1) * b.w * 0.86, b.y + (rnd() * 2 - 1) * b.h * 0.7, z0()]); cD.push(mixc(b.c, [1, 1, 1], 0.55));
  }
  while (D.length < N) {
    const v = rnd() < 0.5, line = Math.floor(rnd() * (v ? 11 : 8)), t = rnd();
    D.push(v ? [-2 + line * 0.4, -1.4 + t * 2.8, -0.12] : [-2 + t * 4, -1.4 + line * 0.4, -0.12]); cD.push(mixc(C.in, [1, 1, 1], 0.6));
  }
  shuffle(D, cD);

  // ---- form T: shield with a check mark
  const Tt = [], cT = [];
  const side = (t) => { const a = [1.12, 1.05], c = [1.12, -0.55], b = [0, -1.5]; const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
  const top = (t) => { const x = -1.12 + 2.24 * t; return [x, 1.05 + 0.3 * (1 - Math.abs(x) / 1.12)]; };
  const outline = (s0) => { const t = rnd(); if (rnd() < 0.3) { const q = top(t); return [q[0] * s0, (q[1] - 0.1) * s0 + 0.1]; } const q = side(t), sx = rnd() < 0.5 ? -1 : 1; return [q[0] * sx * s0, (q[1] - 0.1) * s0 + 0.1]; };
  const nOut = Math.floor(N * 0.36), nIn = Math.floor(N * 0.14), nChk = Math.floor(N * 0.26);
  for (let k = 0; k < nOut; k++) { const q = outline(1); Tt.push([q[0], q[1], (rnd() - 0.5) * 0.3]); cT.push(mixc(C.gr, C.cy, (1.4 - q[1]) / 3 * 0.8)); }
  for (let k = 0; k < nIn; k++) { const q = outline(0.8); Tt.push([q[0], q[1], z0()]); cT.push(mixc(C.gr, [1, 1, 1], 0.35)); }
  const chk = [[-0.55, 0.02], [-0.12, -0.42], [0.62, 0.48]];
  for (let k = 0; k < nChk; k++) {
    const u = rnd() * 1.55, q = u < 0.55 ? seg(chk[0], chk[1], u / 0.55) : seg(chk[1], chk[2], (u - 0.55) / 1.0);
    Tt.push([q[0] + (rnd() - 0.5) * 0.12, q[1] + (rnd() - 0.5) * 0.12, z0() + 0.12]); cT.push(mixc(C.grd, C.gr, rnd() * 0.6));
  }
  while (Tt.length < N) {
    const t = rnd(), q = side(t), x = (rnd() * 2 - 1) * q[0] * 0.95;
    Tt.push([x, q[1] + (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.4]); cT.push(mixc(C.gr, [1, 1, 1], 0.6));
  }
  shuffle(Tt, cT);

  await pause();
  const gl = cv.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!posterQ });
  if (!gl) return;
  await pause();

  // ---- buffers
  const S = 34, data = new Float32Array(N * S), PS = [A, D, B, Tt, Cc], CS = [cA, cD, cB, cT, cC];
  for (let i = 0; i < N; i++) {
    const o = i * S;
    for (let k = 0; k < 5; k++) { data.set(PS[k][i], o + k * 3); data.set(CS[k][i], o + 15 + k * 3); }
    data[o + 30] = 0.55 + rnd() * 0.9; data[o + 31] = rnd(); data[o + 32] = fA[i] || tr[i][0]; data[o + 33] = tr[i][0] ? tr[i][1] : rnd();
  }

  const vs = `
attribute vec3 aA,aD,aB,aT,aC,cA,cD,cB,cT,cC; attribute vec4 aR;
uniform float uT,uM,uI,uPx,uAsp,uSc,uPush,uSize,uK; uniform vec2 uSh,uMs; uniform mat3 uRot; uniform vec3 uTail,uBack;
varying vec3 vC; varying float vA;
float ez(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
void main(){
  float d=aR.y*.5;
  float e1=ez(uM*1.5-d), e2=ez((uM-1.)*1.5-d), e3=ez((uM-2.)*1.5-d), e4=ez((uM-3.)*1.5-d);
  float fl=aR.z;
  vec3 a=aA; float an=uT*(fl>1.5?.32:.16); float ca=cos(an), sa=sin(an); a.xz=mat2(ca,-sa,sa,ca)*a.xz;
  vec3 b=aB; b.y+=sin(uT*1.3+aB.y*2.2)*.025*(1.+step(.5,abs(aB.y)));
  vec3 dz=aD; dz.y+=sin(uT*1.1+aD.x*1.7)*.02;
  vec3 tt=aT; tt.y+=sin(uT*.9)*.04;
  vec3 c=aC; float u=0.;
  if(fl>.5&&fl<1.5&&uM>2.9){ u=fract(aR.w+uT*.3); c=uTail+uBack*(u*3.8)+aC*(.15+u*1.1); c.y+=sin(uT*2.+u*8.)*.06*u; }
  c+=vec3(sin(uT*.9)*.04,sin(uT*1.4)*.07,0.);
  vec3 rd=fract(sin(vec3(aR.y,aR.w,aR.x)*vec3(127.1,311.7,74.7))*43758.5)*2.-1.;
  vec3 p=mix(mix(mix(mix(a,dz,e1),b,e2),tt,e3),c,e4);
  p+=rd*(sin(3.1416*e1)+sin(3.1416*e2)+sin(3.1416*e3)+sin(3.1416*e4))*.5;
  float ei=ez(uI*1.7-d*1.2);
  p=mix(rd*6.+vec3(0.,0.,3.),p,ei);
  vec3 col=mix(mix(mix(mix(cA,cD,e1),cB,e2),cT,e3),cC,e4);
  float band=0.;
  if(fl<.5){ band=smoothstep(.16,0.,abs(aA.y-sin(uT*.7)*1.2))*(1.-e1); col=mix(col,vec3(.93,.28,.6),band*.85); }
  if(fl>.5&&fl<1.5) col=mix(col,mix(vec3(1.,.42,.21),vec3(.31,.27,.9),u),e4);
  vec3 q=uRot*p*uSc;
  float w=6.5-q.z;
  gl_Position=vec4(q.x*3.4/uAsp,q.y*3.4,0.,w);
  vec2 nd=gl_Position.xy/w+uSh;
  vec2 dm=(nd-uMs)*vec2(uAsp,1.); float dl=length(dm);
  nd+=dm/(dl+1e-4)*smoothstep(.42,0.,dl)*.11*uPush*vec2(1./uAsp,1.);
  gl_Position.xy=nd*w;
  float tf=(fl>.5&&fl<1.5)?mix(1.,1.-u*.9,e4):1.;
  gl_PointSize=aR.x*uSize*uK*uPx*(6.5/w)*(1.+band*.9)*mix(.6,1.,ei)*mix(1.,tf,.5);
  vA=clamp(.38+.62*(q.z*.28+.6),.25,1.)*ei*tf;
  vC=col;
}`;
  const fs = `
precision mediump float; varying vec3 vC; varying float vA;
void main(){ vec2 c=gl_PointCoord-.5; float r=length(c); if(r>.5) discard;
  float a=smoothstep(.5,.34,r)*vA; vec3 col=mix(vC,vec3(1.),smoothstep(.3,0.,length(c+vec2(.13)))*.5);
  gl_FragColor=vec4(col*a,a); }`;

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); } catch (e) { console.warn(e); return; }
  await pause();
  gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [["aA", 3, 0], ["aD", 3, 3], ["aB", 3, 6], ["aT", 3, 9], ["aC", 3, 12], ["cA", 3, 15], ["cD", 3, 18], ["cB", 3, 21], ["cT", 3, 24], ["cC", 3, 27], ["aR", 4, 30]].forEach(([n, s, o]) => {
    const l = gl.getAttribLocation(pr, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, S * 4, o * 4);
  });
  const U = {}; ["uT", "uM", "uI", "uPx", "uAsp", "uSc", "uPush", "uSize", "uK", "uSh", "uMs", "uRot", "uTail", "uBack"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.uniform3fv(U.uTail, tail); gl.uniform3fv(U.uBack, back);
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // ---- layout
  let cw = 1, ch = 1, scale = 1, shx = 0, shy = 0, PK = 1;
  function layout() {
    const r = cv.getBoundingClientRect(), s = slot.getBoundingClientRect();
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
    gl.viewport(0, 0, cv.width, cv.height);
    shx = ((s.left - r.left + s.width / 2) / cw) * 2 - 1;
    shy = -(((s.top - r.top + s.height / 2) / ch) * 2 - 1);
    const ppu = (3.4 / 6.5) * (ch / 2);
    scale = Math.min(s.width, s.height) / 2 / (2.6 * ppu);
    scale = Math.max(0.35, Math.min(scale, 1.25));
    PK = posterQ ? +posterQ[1] : Math.pow((scale * ppu) / 138, 0.35);
  }

  // ---- input
  let mx = 9, my = 9, tx = 0, ty = 0, push = 1, pushT = phone ? 0 : 1;
  addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    mx = ((e.clientX - r.left) / cw) * 2 - 1; my = -(((e.clientY - r.top) / ch) * 2 - 1);
    tx = Math.max(-1, Math.min(1, mx)); ty = Math.max(-1, Math.min(1, my));
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.target.closest && e.target.closest("a,button")) return;
    const r = cv.getBoundingClientRect();
    if (e.clientY > r.bottom) return;
    mx = ((e.clientX - r.left) / cw) * 2 - 1; my = -(((e.clientY - r.top) / ch) * 2 - 1);
    push = 3.2;
  }, { passive: true });
  addEventListener("pointerleave", () => { mx = my = 9; tx = ty = 0; });

  // ---- loop
  let m = 0, intro = 1, yaw = 0, pitch = 0.3, last = 0, t = 0, running = false, visible = true;
  const views = [[0, 0.3], [0.32, 0.16], [0.68, 0.52], [-0.28, 0.12], [-0.5, 0.62]];
  function draw() {
    const vi = Math.min(3.999, Math.max(0, m)), i0 = Math.floor(vi), f = vi - i0;
    const vy = views[i0][0] + (views[i0 + 1][0] - views[i0][0]) * f, vp = views[i0][1] + (views[i0 + 1][1] - views[i0][1]) * f;
    const ty2 = vy + (tx * 0.5 + Math.sin(t * 0.25) * 0.1), tp = vp + (-ty * 0.28);
    yaw += (ty2 - yaw) * 0.06; pitch += (tp - pitch) * 0.06;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    // R = Rx(pitch) * Ry(yaw), column-major
    const R = [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
    gl.uniformMatrix3fv(U.uRot, false, R);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uM, m); gl.uniform1f(U.uI, intro);
    gl.uniform1f(U.uPx, DPR); gl.uniform1f(U.uAsp, cw / ch); gl.uniform1f(U.uSc, scale);
    gl.uniform1f(U.uPush, push); gl.uniform1f(U.uSize, 5.2); gl.uniform1f(U.uK, PK);
    gl.uniform2f(U.uSh, shx, shy); gl.uniform2f(U.uMs, mx, my);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  }
  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    m += ((H.m || 0) - m) * (1 - Math.exp(-dt * 3.4));
    push += (pushT - push) * (1 - Math.exp(-dt * 2.5));
    draw();
    requestAnimationFrame(tick);
  }
  function setRun(on) {
    if (on && !running) { running = true; last = 0; requestAnimationFrame(tick); }
    else if (!on) running = false;
  }
  layout();
  if (posterQ) { yaw = 0; pitch = 0.3; t = 0; draw(); W.__poster = cv.toDataURL("image/png"); return; }
  if (W.ResizeObserver) new ResizeObserver(layout).observe(cv);
  draw();
  cv.classList.add("on");
  heroEl.classList.add("live");
  H.liveAt = performance.now();
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; setRun(visible && !doc.hidden); }).observe(heroEl);
  doc.addEventListener("visibilitychange", () => setRun(visible && !doc.hidden));
  setRun(true);
  }

  // Start on the first sign of a visitor, or a few seconds after load. Until then the poster image shows the same scene.
  const evs = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"];
  const go = () => { evs.forEach((e) => removeEventListener(e, go)); boot(); };
  if (posterQ) boot();
  else {
    evs.forEach((e) => addEventListener(e, go, { passive: true }));
    const later = () => setTimeout(go, 6000);
    if (doc.readyState === "complete") later(); else addEventListener("load", later);
  }
})();
