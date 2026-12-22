(function () {
  "use strict";
  var root = document.documentElement;
  var darkMq = matchMedia("(prefers-color-scheme: dark)");
  var reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
  var onTheme = [];

  /* Theme toggle: follows the system until the visitor picks one. */
  function isDark() {
    var t = root.dataset.theme;
    return t ? t === "dark" : darkMq.matches;
  }
  function themeChanged() { onTheme.forEach(function (f) { f(); }); }
  var tb = document.getElementById("theme");
  function label() { tb.setAttribute("aria-label", isDark() ? "Switch to light theme" : "Switch to dark theme"); }
  label();
  tb.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    label(); themeChanged();
  });
  darkMq.addEventListener("change", function () { label(); themeChanged(); });

  /* Header border once the page scrolls. */
  var top = document.querySelector(".top");
  function sc() { top.classList.toggle("scrolled", scrollY > 8); }
  addEventListener("scroll", sc, { passive: true }); sc();

  /* Hero: a small faceted solid in raw WebGL that tilts toward the pointer. */
  function hero() {
    var box = document.querySelector(".hero-art");
    var cv = document.getElementById("gl");
    if (!box || !cv) return;
    var gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return;

    var t = (1 + Math.sqrt(5)) / 2;
    function nz(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    var V = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nz);
    var F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    var tris = [];
    F.forEach(function (f) {
      tris.push([V[f[0]], V[f[1]], V[f[2]]]);
    });
    var pos = [], nor = [];
    tris.forEach(function (tr) {
      var u = [tr[1][0]-tr[0][0], tr[1][1]-tr[0][1], tr[1][2]-tr[0][2]];
      var w = [tr[2][0]-tr[0][0], tr[2][1]-tr[0][1], tr[2][2]-tr[0][2]];
      var n = nz([u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]]);
      tr.forEach(function (p) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); });
    });
    var edges = [], seen = {};
    F.forEach(function (f) {
      for (var i = 0; i < 3; i++) {
        var a = f[i], b = f[(i + 1) % 3], k = a < b ? a + "-" + b : b + "-" + a;
        if (seen[k]) continue; seen[k] = 1;
        var s = 1.5;
        edges.push(V[a][0]*s, V[a][1]*s, V[a][2]*s, V[b][0]*s, V[b][1]*s, V[b][2]*s);
      }
    });

    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    function prog(vs, fs) {
      var p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    var solid = prog(
      "attribute vec3 p;attribute vec3 n;uniform mat4 M;uniform mat4 P;varying vec3 vn;void main(){vn=(M*vec4(n,0.)).xyz;gl_Position=P*M*vec4(p,1.);}",
      "precision mediump float;varying vec3 vn;uniform vec3 A;uniform vec3 B;void main(){vec3 n=normalize(vn);float d=max(dot(n,normalize(vec3(-.4,.7,.6))),0.);float r=pow(1.-abs(n.z),2.2);vec3 c=mix(B,A,.18+.62*d)+A*r*.45;gl_FragColor=vec4(c,1.);}"
    );
    var line = prog(
      "attribute vec3 p;uniform mat4 M;uniform mat4 P;void main(){gl_Position=P*M*vec4(p,1.);}",
      "precision mediump float;uniform vec4 C;void main(){gl_FragColor=C;}"
    );
    if (!solid || !line) return;

    function buf(arr) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; }
    var bp = buf(pos), bn = buf(nor), be = buf(edges);
    var loc = {
      sp: gl.getAttribLocation(solid, "p"), sn: gl.getAttribLocation(solid, "n"),
      sM: gl.getUniformLocation(solid, "M"), sP: gl.getUniformLocation(solid, "P"),
      sA: gl.getUniformLocation(solid, "A"), sB: gl.getUniformLocation(solid, "B"),
      lp: gl.getAttribLocation(line, "p"), lM: gl.getUniformLocation(line, "M"),
      lP: gl.getUniformLocation(line, "P"), lC: gl.getUniformLocation(line, "C")
    };

    function hex(h) { h = h.trim().replace("#", ""); return [parseInt(h.slice(0,2),16)/255, parseInt(h.slice(2,4),16)/255, parseInt(h.slice(4,6),16)/255]; }
    var A, B, LA;
    function colors() {
      var cs = getComputedStyle(root);
      A = hex(cs.getPropertyValue("--ac"));
      B = isDark() ? [0.09, 0.105, 0.125] : [0.93, 0.94, 0.935];
      LA = isDark() ? 0.35 : 0.45;
    }
    colors();

    function persp(f, asp, n, fa) {
      var t = 1 / Math.tan(f / 2), nf = 1 / (n - fa);
      return [t/asp,0,0,0, 0,t,0,0, 0,0,(fa+n)*nf,-1, 0,0,2*fa*n*nf,0];
    }
    function mul(a, b) {
      var o = new Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      }
      return o;
    }
    function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }
    function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }
    var P = [];
    function size() {
      var d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      gl.viewport(0, 0, cv.width, cv.height);
      var proj = persp(0.62, w / Math.max(h, 1), 0.1, 50);
      P = mul(proj, [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-6.2,1]);
    }
    size();

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var yaw = 0.6, tx = 0, ty = 0, cx = 0, cy = 0, last = 0;
    function draw() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var M = mul(rotX(0.35 + cy), rotY(yaw + cx));
      gl.useProgram(solid);
      gl.uniformMatrix4fv(loc.sM, false, M); gl.uniformMatrix4fv(loc.sP, false, P);
      gl.uniform3fv(loc.sA, A); gl.uniform3fv(loc.sB, B);
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.enableVertexAttribArray(loc.sp); gl.vertexAttribPointer(loc.sp, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.enableVertexAttribArray(loc.sn); gl.vertexAttribPointer(loc.sn, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, pos.length / 3);
      gl.disableVertexAttribArray(loc.sn);
      var M2 = mul(rotX(0.35 + cy * 0.6), rotY(-yaw * 0.6 + cx * 0.6));
      gl.useProgram(line);
      gl.uniformMatrix4fv(loc.lM, false, M2); gl.uniformMatrix4fv(loc.lP, false, P);
      gl.uniform4f(loc.lC, A[0] * LA, A[1] * LA, A[2] * LA, LA);
      gl.bindBuffer(gl.ARRAY_BUFFER, be); gl.enableVertexAttribArray(loc.lp); gl.vertexAttribPointer(loc.lp, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, edges.length / 3);
    }

    var visible = true, raf = 0;
    function frame(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0; last = now;
      yaw += dt * 0.18;
      cx += (tx - cx) * Math.min(dt * 4, 1);
      cy += (ty - cy) * Math.min(dt * 4, 1);
      draw();
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduceMq.matches) { last = 0; raf = requestAnimationFrame(frame); } }

    addEventListener("pointermove", function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 0.9;
      ty = (e.clientY / innerHeight - 0.5) * 0.6;
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(box);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
    if ("ResizeObserver" in window) new ResizeObserver(function () { size(); draw(); }).observe(cv);
    onTheme.push(function () { colors(); draw(); });
    reduceMq.addEventListener("change", function () { if (reduceMq.matches) draw(); else start(); });

    draw();
    box.classList.add("live");
    start();
  }

  /* The static drawing shows first. The 3D starts on the visitor's first
     interaction (or after a few quiet seconds), so it never delays loading. */
  var started = false, evs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
  function go() {
    if (started) return; started = true;
    evs.forEach(function (e) { removeEventListener(e, go); });
    var run = function () { try { hero(); } catch (e) {} };
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 500 }); else setTimeout(run, 50);
  }
  function arm() {
    evs.forEach(function (e) { addEventListener(e, go, { passive: true }); });
    setTimeout(go, 6000);
  }
  if (document.readyState === "complete") arm(); else addEventListener("load", arm);
})();
