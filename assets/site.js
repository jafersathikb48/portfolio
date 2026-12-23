(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var btn = document.querySelector(".menu-btn"), menu = document.getElementById("nav-links");
  function setMenu(open) { menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
  btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav")) setMenu(false); });

  /* section highlight */
  var links = {};
  menu.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var ids = ["experience", "projects", "open-source", "skills", "about", "contact"];
  var secs = ids.map(function (id) { return document.getElementById(id); });
  var cur = null, tick = false;
  function spy() {
    tick = false;
    var line = innerHeight * 0.35, hit = null;
    for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top < line) hit = ids[i];
    if (hit !== cur) {
      if (cur && links[cur]) links[cur].classList.remove("on");
      if (hit && links[hit]) links[hit].classList.add("on");
      cur = hit;
    }
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();

  /* reveals with a small stagger inside grids */
  var rv = document.querySelectorAll(".rv");
  if (root.classList.contains("motion") && "IntersectionObserver" in window) {
    document.querySelectorAll(".bento, .two, .grid2, .grid4, .skills").forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (el, i) { el.style.setProperty("--d", ((i % 4) * 0.06) + "s"); });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }

  /* counters, from numbers already in the page */
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = +el.getAttribute("data-n"), t0 = 0;
        if (end < 10) return;
        (function step(t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1200);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
          if (k < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-n]").forEach(function (el) { co.observe(el); });
  }

  /* the knot */
  var cv = document.getElementById("knot");
  if (!cv || reduce) return;
  var started = false, evs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
  function kick() {
    if (started) return;
    started = true;
    evs.forEach(function (ev) { removeEventListener(ev, kick); });
    if (window.requestIdleCallback) requestIdleCallback(scene, { timeout: 1000 }); else setTimeout(scene, 1);
  }
  evs.forEach(function (ev) { addEventListener(ev, kick, { passive: true }); });
  setTimeout(kick, 7000);

  function scene() {
    var gl = cv.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) return;
    var small = innerWidth < 760, SEG = small ? 150 : 260, RAD = small ? 18 : 28;
    var S = 0.55, TR = 0.36;
    function curve(t) { var r = Math.cos(3 * t) + 2; return [r * Math.cos(2 * t) * S, r * Math.sin(2 * t) * S, -Math.sin(3 * t) * S]; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    var V = new Float32Array((SEG + 1) * (RAD + 1) * 6), k = 0;
    for (var i = 0; i <= SEG; i++) {
      var t = i / SEG * Math.PI * 2, e = 0.001, P = curve(t), A = curve(t + e), B = curve(t - e);
      var T = norm(sub(A, B)), Nn = norm([A[0] + B[0] - 2 * P[0], A[1] + B[1] - 2 * P[1], A[2] + B[2] - 2 * P[2]]);
      var Bn = norm(cross(T, Nn)); Nn = cross(Bn, T);
      for (var j = 0; j <= RAD; j++) {
        var v = j / RAD * Math.PI * 2, c = Math.cos(v), s = Math.sin(v);
        var n = [c * Nn[0] + s * Bn[0], c * Nn[1] + s * Bn[1], c * Nn[2] + s * Bn[2]];
        V[k++] = P[0] + TR * n[0]; V[k++] = P[1] + TR * n[1]; V[k++] = P[2] + TR * n[2];
        V[k++] = n[0]; V[k++] = n[1]; V[k++] = n[2];
      }
    }
    var I = new Uint16Array(SEG * RAD * 6); k = 0;
    for (i = 0; i < SEG; i++) for (j = 0; j < RAD; j++) {
      var a = i * (RAD + 1) + j, b = a + RAD + 1;
      I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; I[k++] = a + 1;
    }

    var vs = "precision highp float;attribute vec3 p;attribute vec3 n;uniform mat4 M;uniform mat4 Pr;varying vec3 vn;varying vec3 vp;" +
      "void main(){vec4 q=M*vec4(p,1.);vp=q.xyz;vn=mat3(M)*n;gl_Position=Pr*q;}";
    var fs = "precision highp float;varying vec3 vn;varying vec3 vp;uniform float T;" +
      "vec3 pal(float h){h=fract(h);vec3 a=vec3(.357,.173,.965),b=vec3(1.,.239,.545),c=vec3(.07,.71,1.);" +
      "return h<.333?mix(a,b,h*3.):h<.666?mix(b,c,(h-.333)*3.):mix(c,a,(h-.666)*3.);}" +
      "void main(){vec3 N=normalize(vn);vec3 V=normalize(-vp);float f=1.-max(dot(N,V),0.);" +
      "vec3 L=normalize(vec3(-.45,.7,.55));float d=max(dot(N,L),0.);float sp=pow(max(dot(reflect(-L,N),V),0.),48.);" +
      "vec3 col=pal(dot(N,vec3(.35,.55,.25))*.45+f*.55+T*.04);" +
      "col=col*(.5+.6*d)+vec3(1.)*sp*.85+vec3(1.,.94,1.)*pow(f,3.)*.45;gl_FragColor=vec4(col,1.);}";
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    var ap = gl.getAttribLocation(pr, "p"), an = gl.getAttribLocation(pr, "n");
    gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(an); gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12);
    var uM = gl.getUniformLocation(pr, "M"), uP = gl.getUniformLocation(pr, "Pr"), uT = gl.getUniformLocation(pr, "T");
    gl.enable(gl.DEPTH_TEST);

    function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
    function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
    function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
    function rz(a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }

    var px = 0, py = 0, sx = 0, sy = 0, W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    addEventListener("pointermove", function (e) { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
    function size() {
      var w = cv.clientWidth, h = cv.clientHeight;
      if (w !== W || h !== H) { W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); gl.viewport(0, 0, cv.width, cv.height); }
    }
    var vis = true, raf = 0, t0 = performance.now();
    function frame(now) {
      raf = 0;
      if (!vis || document.hidden) return;
      size();
      var t = (now - t0) / 1000;
      sx += (px - sx) * 0.05; sy += (py - sy) * 0.05;
      var f = 1 / Math.tan(15 * Math.PI / 180), asp = W / H, nr = 0.1, fr = 40;
      var Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0];
      var Tm = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, Math.sin(t * 0.6) * 0.08, -9.2, 1];
      var M = mul(Tm, mul(rx(0.35 + sy * 0.6 + Math.min(scrollY, 800) * 0.0012), mul(ry(t * 0.22 + sx * 0.9), rz(t * 0.12))));
      gl.uniformMatrix4fv(uP, false, new Float32Array(Pm));
      gl.uniformMatrix4fv(uM, false, M);
      gl.uniform1f(uT, t);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
      raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(frame); }
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(cv);
    document.addEventListener("visibilitychange", go);
    size();
    requestAnimationFrame(function () { cv.classList.add("on"); });
    go();
  }
})();
