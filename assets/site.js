(function () {
  "use strict";
  var doc = document, root = doc.documentElement, W = window;
  var calm = root.classList.contains("calm");
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var H = W.__hero || (W.__hero = { m: 0, p: 0 });
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }

  /* ---- kinetic letters ---- */
  $$("[data-split]").forEach(function (el, w) {
    var t = el.textContent; el.setAttribute("aria-label", t); el.textContent = "";
    for (var i = 0; i < t.length; i++) {
      var s = doc.createElement("span"); s.className = "ch"; s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", i); s.textContent = t[i]; el.appendChild(s);
    }
    el.style.setProperty("--d", (180 + w * 120) + "ms");
    el.classList.add("split-in");
  });

  /* ---- section headings: words rise in with scroll ---- */
  function splitHeads() { $$(".head .h2").forEach(function (h) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/), f = doc.createDocumentFragment();
          parts.forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { f.appendChild(doc.createTextNode(t)); return; }
            var w = doc.createElement("span"); w.className = "w"; w.style.setProperty("--w", n++); w.textContent = t; f.appendChild(w);
          });
          node.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName === "EM") { c.classList.add("w"); c.style.setProperty("--w", n++); }
        else if (c.nodeType === 1) walk(c);
      });
    })(h);
  }); }

  /* ---- hero: stages, autoplay, rail ---- */
  var hero = $("#hero"), stage = $(".stage"), motto = $$(".motto li"), railS = $("#rail-s");
  var names = ["Understand", "Design", "Build", "Test", "Deploy"], hues = ["#06b6d4", "#8b5cf6", "#4f46e5", "#10b981", "#ff6b35"], LAST = names.length - 1;
  var curStage = -1, auto = !calm;
  function setStage(i) {
    if (i === curStage) return;
    var first = curStage < 0; curStage = i;
    motto.forEach(function (li, k) {
      var on = k === i;
      li.classList.toggle("on", on);
      li.classList.remove("wave");
      if (on && !first) requestAnimationFrame(function () { requestAnimationFrame(function () { li.classList.add("wave"); }); });
    });
    if (railS) railS.textContent = names[i];
    stage.style.setProperty("--hc", hues[i]);
    stage.style.setProperty("--hp", (i / LAST).toFixed(3));
  }
  // each stage word links to its card in "How I work"; hover or focus previews its shape
  var fine = W.matchMedia && W.matchMedia("(hover:hover) and (pointer:fine)").matches;
  function hold(k) {
    H.m = k; setStage(k); if (W.__heroRender) W.__heroRender();
    if (!calm) { auto = false; clearTimeout(resume); }
  }
  function release(k) { if (!calm) { clearTimeout(resume); resume = setTimeout(function () { startAuto(k); }, 2500); } }
  motto.forEach(function (li, k) {
    var a = li.querySelector("a"), card = doc.querySelector(a.getAttribute("href"));
    if (fine) {
      a.addEventListener("mouseenter", function () { hold(k); });
      a.addEventListener("mouseleave", function () { release(k); });
    }
    a.addEventListener("focus", function () { hold(k); });
    a.addEventListener("blur", function () { release(k); });
    a.addEventListener("click", function (e) {
      if (!card) return;
      e.preventDefault();
      hold(k); release(k);
      card.classList.remove("flash");
      // sections further down only lay out as they near the screen, so the
      // target can move while scrolling: keep correcting until the card is in place
      var tries = 0, lastTop = null;
      (function go() {
        card.scrollIntoView({ behavior: calm || tries > 1 ? "auto" : "smooth", block: "start" });
        var t0 = performance.now();
        (function settle() {
          var top = card.getBoundingClientRect().top;
          var dt = performance.now() - t0;
          if (dt > 160 && lastTop !== null && Math.abs(top - lastTop) < 0.5 || dt > 1600) {
            var want = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
            if (Math.abs(top - want - 16) > 6 && ++tries < 5) { lastTop = null; return go(); }
            card.focus({ preventScroll: true });
            card.classList.add("flash");
            setTimeout(function () { card.classList.remove("flash"); }, 1600);
            return;
          }
          lastTop = top; requestAnimationFrame(settle);
        })();
      })();
    });
  });
  var resume = 0;
  setStage(0);

  /* ---- nav: solid bar, progress, scroll-spy, indicator ---- */
  var top = $("#top"), prog = $(".progress"), links = $(".links"), ind = $(".links-ind");
  var ids = ["experience", "work", "open-source", "skills", "about", "contact"];
  var secs = ids.map(function (id) { return doc.getElementById(id); });
  var navA = $$("[data-nav]"), active = null;
  function setActive(id) {
    if (id === active) return; active = id;
    navA.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-nav") === id); if (a.getAttribute("data-nav") === id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    var a = links && links.querySelector('[data-nav="' + id + '"]');
    if (a && ind) { ind.style.width = a.offsetWidth + "px"; ind.style.transform = "translateX(" + a.offsetLeft + "px)"; links.classList.add("has"); }
    else if (links) links.classList.remove("has");
  }

  /* ---- scroll-linked elements ---- */
  // scroll-linked effects are set up once the page is idle, so first paint stays light
  var rise = [], tl = null, tlItems = [], bars = [], draws = [], near = new Set();
  function setupScroll() {
    if (calm) return;
    splitHeads();
    rise = $$("[data-rise]").map(function (el) { return { el: el, c: -1, t: 1 }; });
    tl = $("[data-tl]"); tlItems = $$(".tl-item"); bars = $$(".bars, .speed"); draws = $$(".draw");
    // only elements close to the viewport are measured; reading others would force layout of skipped sections
    if ("IntersectionObserver" in W) {
      var nio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); });
        kick();
      }, { rootMargin: "30% 0px 30% 0px" });
      rise.forEach(function (o) { nio.observe(o.el); });
      [tl].concat(tlItems, bars, draws).forEach(function (el) { if (el) nio.observe(el); });
    } else near = { has: function () { return true; } };
    kick();
  }
  function idle(fn) { if (W.requestIdleCallback) requestIdleCallback(fn, { timeout: 2500 }); else setTimeout(fn, 300); }
  if (doc.readyState === "complete") idle(setupScroll); else addEventListener("load", function () { idle(setupScroll); });
  var archs = $$(".arch svg");
  var raf = 0, last = 0;

  function measure() {
    var vh = innerHeight, y = W.scrollY, max = root.scrollHeight - vh;
    top.classList.toggle("solid", y > 8);
    prog.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);

    // hero progress
    var hr = hero.getBoundingClientRect();
    H.p = 0; H.visible = hr.bottom > 0;

    // spy
    var line = vh * 0.4, hit = null;
    for (var i = 0; i < secs.length; i++) if (secs[i] && secs[i].getBoundingClientRect().top < line) hit = ids[i];
    setActive(hit);

    if (calm) return;
    // timeline
    if (tl && near.has(tl)) {
      var tr = tl.getBoundingClientRect();
      tl.style.setProperty("--tp", clamp((vh * 0.6 - tr.top) / tr.height, 0, 1).toFixed(4));
      tlItems.forEach(function (it) { if (near.has(it)) it.classList.toggle("on", it.getBoundingClientRect().top < vh * 0.6); });
    }
    bars.forEach(function (b) {
      if (!near.has(b)) return;
      var r = b.getBoundingClientRect();
      var k = clamp((vh * 0.95 - r.top) / (vh * 0.4), 0, 1);
      b.style.setProperty("--bp", (1 - Math.pow(1 - k, 3)).toFixed(4));
    });
    draws.forEach(function (d) {
      if (!near.has(d)) return;
      var r = d.getBoundingClientRect();
      d.style.setProperty("--dp", smooth((vh * 0.98 - r.top) / (vh * 0.3)).toFixed(4));
    });
    rise.forEach(function (o) {
      if (!near.has(o.el)) return;
      var r = o.el.getBoundingClientRect();
      o.t = r.top > vh ? 0 : clamp((vh - r.top) / (vh * 0.36), 0, 1);
    });
  }

  function frame(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    measure();
    var moving = false;
    if (!calm) {
      var k = 1 - Math.exp(-dt * 7.5);
      rise.forEach(function (o) {
        if (o.c < 0) { o.c = o.t; o.el.style.setProperty("--p", o.c.toFixed(3)); return; }
        var d = o.t - o.c;
        if (Math.abs(d) > 0.002) { o.c += d * k; moving = true; o.el.style.setProperty("--p", o.c.toFixed(3)); }
        else if (o.c !== o.t) { o.c = o.t; o.el.style.setProperty("--p", o.c.toFixed(3)); }
      });
    }
    if (moving) kick(); else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick, { passive: true });
  kick();

  // the hero loops through the stages on its own; it never holds the page scroll
  var autoFrom = 0, autoAt = 0;
  function startAuto(from) { autoFrom = from || 0; autoAt = 0; auto = true; requestAnimationFrame(autoplay); }
  function autoplay(now) {
      if (!auto) return;
      if (!H.visible) { requestAnimationFrame(autoplay); return; }
      if (!autoAt && H.liveAt) autoAt = Math.max(now, H.liveAt + 1800) - autoFrom * 3000;
      if (autoAt && now > autoAt) {
        var t = (now - autoAt) / 1000, per = 3;
        var seg = Math.floor(t / per) % (LAST + 1), f = (t % per) / per;
        var e = smooth((f - 0.6) / 0.4);
        H.m = seg < LAST ? seg + e : LAST - LAST * e;
        setStage(seg < LAST ? (e > 0.5 ? seg + 1 : seg) : (e > 0.5 ? 0 : LAST));
      }
      requestAnimationFrame(autoplay);
  }
  if (!calm) startAuto(0);

  /* ---- keep the email address on one line ---- */
  var mail = $(".mail");
  function fitMail() {
    if (!mail) return;
    mail.style.fontSize = "";
    var room = mail.parentElement.clientWidth, need = mail.scrollWidth;
    if (need > room) mail.style.fontSize = (parseFloat(getComputedStyle(mail).fontSize) * room / need * 0.98).toFixed(2) + "px";
  }
  fitMail();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitMail);
  if (mail && "ResizeObserver" in W) new ResizeObserver(function () { requestAnimationFrame(fitMail); }).observe(mail.parentElement);
  else addEventListener("resize", fitMail, { passive: true });

  /* ---- counters ---- */
  if (!calm && "IntersectionObserver" in W) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = +el.getAttribute("data-count"), t0 = 0;
        if (end < 3) return;
        var fmt = function (n) { return n.toLocaleString("en-US"); };
        (function step(t) {
          if (!t0) t0 = t;
          var q = Math.min(1, (t - t0) / 1400);
          el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - q, 4))));
          if (q < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach(function (el) { co.observe(el); });

    // pause diagram animations when off screen
    var ao = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.target.pauseAnimations) { if (e.isIntersecting) e.target.unpauseAnimations(); else e.target.pauseAnimations(); } });
    });
    archs.forEach(function (s) { ao.observe(s); });
  } else {
    archs.forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
  }

  /* ---- project filters with FLIP ---- */
  var grid = $("#grid"), chips = $$(".fchip");
  chips.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f");
      chips.forEach(function (c) { var on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on ? "true" : "false"); });
      var items = $$(".pc", grid), first = new Map();
      items.forEach(function (it) { if (!it.hidden) first.set(it, it.getBoundingClientRect()); });
      items.forEach(function (it) { it.hidden = !(f === "all" || (" " + it.getAttribute("data-cat") + " ").indexOf(" " + f + " ") > -1); });
      if (calm || !grid.animate) return;
      items.forEach(function (it, i) {
        if (it.hidden) return;
        var l = it.getBoundingClientRect(), fr = first.get(it);
        if (fr) {
          var dx = fr.left - l.left, dy = fr.top - l.top;
          if (dx || dy) it.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.34,1.4,.64,1)" });
        } else {
          it.animate([{ transform: "translateY(18px) scale(.94)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, delay: i * 35, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
        }
      });
    });
  });

  /* ---- copy email ---- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy"), out = b.querySelector(".copy-b");
      var done = function () { b.classList.add("done"); out.textContent = "Copied"; setTimeout(function () { b.classList.remove("done"); out.textContent = ""; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () {}); else done();
    });
  });

  /* ---- tactile: tilt and magnetic buttons (mouse only) ---- */
  if (fine && !calm) {
    $$(".tilt").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(1100px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
    $$(".magnet").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + (x * 0.22).toFixed(1) + "px," + (y * 0.3).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }
})();
