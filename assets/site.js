(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;
  if (!reduce) root.classList.add("motion");

  var bar = document.querySelector(".bar");
  var stops = ["top", "understand", "build", "ship", "contact"].map(function (id) { return document.getElementById(id); });
  var navLinks = document.querySelectorAll(".nav a");
  var chap = document.getElementById("chap"), chapN = chap.querySelector(".chap-n"), chapBar = chap.querySelector("i");
  var active = 0, onScroll = [];

  /* Which part of the page is in the middle of the screen, and how far through it we are. */
  function where() {
    var mid = innerHeight * 0.45, idx = 0;
    for (var i = 0; i < stops.length; i++) if (stops[i].getBoundingClientRect().top <= mid) idx = i;
    var r = stops[idx].getBoundingClientRect();
    return { i: idx, p: Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1) };
  }
  function scrolled() {
    bar.classList.toggle("solid", scrollY > 10);
    var w = where();
    if (w.i !== active) {
      active = w.i;
      navLinks.forEach(function (a, k) { a.classList.toggle("on", k === active - 1); });
    }
    var inChapter = active >= 1 && active <= 3;
    chap.classList.toggle("show", inChapter);
    if (inChapter) { chapN.textContent = "0" + active; chapBar.style.transform = "scaleX(" + w.p.toFixed(3) + ")"; }
    onScroll.forEach(function (f) { f(); });
  }
  var sq = false;
  addEventListener("scroll", function () { if (!sq) { sq = true; requestAnimationFrame(function () { sq = false; scrolled(); }); } }, { passive: true });
  scrolled();

  /* Scroll reveals, staggered inside each group. */
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    [".ch-n", ".ch-head > div", ".u-grid > .panel", ".work-copy", ".work-shot", ".sub-h", ".also > li", ".tools > div", ".prod > .job", ".prs > li", ".contact .wrap > *"].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty("--d", Math.min(i, 6) * 0.07 + "s");
        el.classList.add("rv"); io.observe(el);
      });
    });

    /* Count the numbers up when they come into view. */
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, n = +el.dataset.count, t0 = 0;
        (function f(t) {
          if (!t0) t0 = t;
          var k = Math.min((t - t0) / 1300, 1);
          el.textContent = Math.round(n * (1 - Math.pow(1 - k, 4)));
          if (k < 1) requestAnimationFrame(f);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) { co.observe(el); });
  }

  /* Hover: screenshots tilt toward the pointer with a glow, buttons lean in. */
  if (fine && !reduce) {
    document.querySelectorAll(".work-shot").forEach(function (s) {
      s.addEventListener("pointermove", function (e) {
        var r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        s.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
        s.style.setProperty("--rx", (-(y - 0.5) * 8).toFixed(2) + "deg");
        s.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        s.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
      s.addEventListener("pointerleave", function () { s.style.setProperty("--rx", "0deg"); s.style.setProperty("--ry", "0deg"); });
    });
    document.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* The particle field. Every point has a place in four shapes, one per part
     of the page: a loose cloud (top), a sphere (understand), a cube lattice
     (build) and a ring (ship). Scrolling moves the points between them. */
  function field() {
    var cv = document.getElementById("field");
    var gl = cv.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) return;
    var small = innerWidth < 760, N = small ? 4200 : 9000;
    var A = [new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3)], R = new Float32Array(N);
    var GA = Math.PI * (3 - Math.sqrt(5)), G = 8;
    function rnd() { return Math.random() * 2 - 1; }
    for (var i = 0; i < N; i++) {
      var o = i * 3, r = Math.random();
      R[i] = r;
      /* cloud */
      var arm = i % 3, d = 0.25 + Math.pow(Math.random(), 0.8) * 2.1, u = arm * 2.094 + d * 1.9 + rnd() * 0.45;
      var gy = rnd() * 0.12 * (2.4 - d), gz = Math.sin(u) * d;
      A[0][o] = Math.cos(u) * d; A[0][o+1] = gy * 0.5 + gz * 0.86; A[0][o+2] = gz * 0.5 - gy * 0.86;
      /* sphere (Fibonacci) */
      var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = GA * i, s = 1.55 + rnd() * 0.025;
      A[1][o] = Math.cos(th) * rad * s; A[1][o+1] = y * s; A[1][o+2] = Math.sin(th) * rad * s;
      /* cube lattice: points on grid lines of the cube faces */
      var f = (Math.random() * 6) | 0, a = Math.round(rnd() * G) / G, b = rnd(), q = 1.15;
      if (Math.random() < 0.5) { var t = a; a = b; b = t; }
      var p3 = f < 2 ? [f ? 1 : -1, a, b] : f < 4 ? [a, f === 3 ? 1 : -1, b] : [a, b, f === 5 ? 1 : -1];
      A[2][o] = p3[0] * q; A[2][o+1] = p3[1] * q; A[2][o+2] = p3[2] * q;
      /* ring */
      var ang = Math.random() * 6.2832, tub = Math.random() * 6.2832, rr = 0.16 + Math.random() * 0.16;
      var tx0 = (1.7 + rr * Math.cos(tub)) * Math.cos(ang), ty0 = rr * Math.sin(tub), tz0 = (1.7 + rr * Math.cos(tub)) * Math.sin(ang);
      A[3][o] = tx0; A[3][o+1] = ty0 * 0.9 + tz0 * 0.42; A[3][o+2] = tz0 * 0.9 - ty0 * 0.42;
    }

    var vs = "precision highp float;attribute vec3 a0;attribute vec3 a1;attribute vec3 a2;attribute vec3 a3;attribute float r;" +
      "uniform mat4 M;uniform mat4 P;uniform float S;uniform float T;uniform float D;uniform float Z;varying float vr;varying float vy;" +
      "float k(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}" +
      "void main(){float s0=k((S-r*.35)*1.6),s1=k((S-1.-r*.35)*1.6),s2=k((S-2.-r*.35)*1.6);" +
      "vec3 p=mix(mix(mix(a0,a1,s0),a2,s1),a3,s2);" +
      "p+=.035*vec3(sin(T*.7+r*40.),cos(T*.6+r*31.),sin(T*.5+r*23.));" +
      "vec4 w=M*vec4(p,1.);gl_Position=P*w;gl_PointSize=Z*D*(1.+r*1.2)/-w.z;vr=r;vy=p.y;}";
    var fs = "precision highp float;varying float vr;varying float vy;uniform float L;" +
      "void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c);if(d>.25)discard;float a=smoothstep(.25,.0,d);" +
      "vec3 col=mix(vec3(.784,1.,.302),vec3(.361,.882,1.),clamp(vy*.35+.5+(vr-.5)*.6,0.,1.));gl_FragColor=vec4(col*a*L,a*L);}";
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    function attr(name, data, size) {
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      var l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
    }
    attr("a0", A[0], 3); attr("a1", A[1], 3); attr("a2", A[2], 3); attr("a3", A[3], 3); attr("r", R, 1);
    var U = {}; ["M", "P", "S", "T", "D", "Z", "L"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

    function mul(a, b) {
      var o = new Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      return o;
    }
    function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }
    function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }
    function tr(x, y, z) { return [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]; }
    var P, dpr;
    function size() {
      dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      var f = 1 / Math.tan(0.42), asp = innerWidth / innerHeight, n = 0.1, fa = 60, k = 1 / (n - fa);
      P = [f/asp,0,0,0, 0,f,0,0, 0,0,(fa+n)*k,-1, 0,0,2*fa*n*k,0];
    }
    size();

    var S = 0, time = 0, yaw = 0, tx = 0, ty = 0, cx = 0, cy = 0, ox = 0, lum = 1, last = 0;
    function goal() { return Math.min(active, 3); }
    function place() { return innerWidth >= 900 ? (active === 0 ? 3.1 : 3.5) : 0; }
    function light() { return active === 0 ? 1 : (innerWidth >= 900 ? 0.7 : 0.45); }
    ox = place(); S = goal(); lum = light();
    function draw() {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      var M = mul(tr(ox, innerWidth >= 900 ? 0 : 1.6, innerWidth >= 900 ? -9.5 : -11), mul(rx(0.3 + cy), ry(yaw + cx)));
      gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.P, false, P);
      gl.uniform1f(U.S, S); gl.uniform1f(U.T, time); gl.uniform1f(U.D, dpr);
      gl.uniform1f(U.Z, small ? 13 : 15); gl.uniform1f(U.L, lum * (small ? 0.5 : 0.42));
      gl.drawArrays(gl.POINTS, 0, N);
    }
    addEventListener("resize", function () { small = innerWidth < 760; size(); draw(); });
    var raf = 0;
    function frame(now) {
      raf = 0;
      if (document.hidden) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now;
      var e = Math.min(dt * 1.6, 1);
      S += (goal() - S) * e; ox += (place() - ox) * e; lum += (light() - lum) * e;
      time += dt; yaw += dt * 0.12;
      cx += (tx - cx) * Math.min(dt * 2.5, 1); cy += (ty - cy) * Math.min(dt * 2.5, 1);
      draw();
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    addEventListener("pointermove", function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 0.9; ty = (e.clientY / innerHeight - 0.5) * 0.5;
    }, { passive: true });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && !reduce) start(); });
    if (reduce) onScroll.push(function () { S = goal(); ox = place(); lum = light(); draw(); });

    draw();
    cv.classList.add("on");
    if (!reduce) start();
  }

  /* The CSS background shows first. The particles take over on the first
     interaction, or after a few quiet seconds, so they never slow loading. */
  var started = false, evs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
  function go() {
    if (started) return; started = true;
    evs.forEach(function (e) { removeEventListener(e, go); });
    var run = function () { try { field(); } catch (e) {} };
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 400 }); else setTimeout(run, 50);
  }
  function arm() {
    evs.forEach(function (e) { addEventListener(e, go, { passive: true }); });
    setTimeout(go, 5000);
  }
  if (document.readyState === "complete") arm(); else addEventListener("load", arm);
})();
