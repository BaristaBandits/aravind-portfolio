/* Plain-language research explainers: shared behaviour.
 *
 * Markup conventions (see any _projects/*.html page using layout: explainer):
 *   .xp-section, .xp-fig      fade in on scroll
 *   .xp-stat .n[data-count]   counts up when visible (data-decimals, data-prefix, data-suffix)
 *   .xp-steps > .xp-step[data-title]   step-through panels; nav + prev/next are generated.
 *                             Fires "xp:step" on the .xp-steps element with detail.index.
 *   .xp-tabs > .xp-tab[data-title]     tabs; fires "xp:tab" with detail.index.
 *   .xp-bib pre               gets a "Copy" button.
 *
 * Page scripts use window.XP:
 *   XP.el(tag, attrs, parent, cls)   create an SVG element
 *   XP.text(parent, x, y, str, cls, anchor)
 *   XP.timeline(figEl, { duration, phases: [[t, caption], ...], draw(t) })
 *       Runs draw(t) for t in [0, duration] seconds when the figure scrolls into view,
 *       updates .xp-phase captions and wires the .xp-replay button.
 *   XP.ease(p), XP.clamp(x, a, b), XP.seg(t, t0, t1)  (0..1 progress of t within [t0, t1])
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(p) { p = clamp(p, 0, 1); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function seg(t, t0, t1) { return ease((t - t0) / (t1 - t0)); }

  function el(tag, attrs, parent, cls) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (cls) e.setAttribute("class", cls);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, cls, anchor) {
    var e = el("text", { x: x, y: y }, parent, cls);
    if (anchor) e.setAttribute("text-anchor", anchor);
    e.textContent = str;
    return e;
  }

  function onVisible(node, cb, threshold) {
    if (!("IntersectionObserver" in window)) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.disconnect(); cb(); }
      });
    }, { threshold: threshold || 0.3 });
    io.observe(node);
  }

  function timeline(fig, opts) {
    var phaseEl = fig.querySelector(".xp-phase");
    var btn = fig.querySelector(".xp-replay");
    var T = opts.duration, phases = opts.phases || [], raf = 0, start = 0, lastPhase = -1;

    function setPhase(t) {
      if (!phaseEl || !phases.length) return;
      var idx = 0;
      for (var i = 0; i < phases.length; i++) if (t >= phases[i][0]) idx = i;
      if (idx !== lastPhase) {
        lastPhase = idx;
        phaseEl.style.opacity = 0;
        setTimeout(function () { phaseEl.textContent = phases[idx][1]; phaseEl.style.opacity = 1; }, 150);
      }
    }
    function frame(now) {
      var t = Math.min(T, (now - start) / 1000);
      opts.draw(t);
      setPhase(t);
      if (t < T) raf = requestAnimationFrame(frame);
    }
    function play() {
      cancelAnimationFrame(raf);
      lastPhase = -1;
      if (reduced) { opts.draw(T); setPhase(T); return; }
      start = performance.now();
      raf = requestAnimationFrame(frame);
    }
    opts.draw(0);
    if (phaseEl && phases.length) phaseEl.textContent = phases[0][1];
    if (btn) btn.addEventListener("click", play);
    onVisible(fig, play, 0.35);
    return { play: play };
  }

  function initSteps(box) {
    var steps = Array.prototype.slice.call(box.querySelectorAll(":scope > .xp-step"));
    if (!steps.length) return;
    var nav = document.createElement("div");
    nav.className = "xp-steps-nav";
    var ctrl = document.createElement("div");
    ctrl.className = "xp-steps-ctrl";
    var prev = document.createElement("button"), next = document.createElement("button");
    prev.textContent = "← Previous";
    next.textContent = "Next →";
    ctrl.appendChild(prev);
    ctrl.appendChild(next);
    var buttons = steps.map(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.innerHTML = '<span class="num">' + (i + 1) + "</span>" + (s.getAttribute("data-title") || "Step " + (i + 1));
      b.addEventListener("click", function () { go(i); });
      nav.appendChild(b);
      return b;
    });
    box.insertBefore(nav, box.firstChild);
    box.appendChild(ctrl);
    var cur = -1;
    function go(i) {
      i = clamp(i, 0, steps.length - 1);
      if (i === cur) return;
      cur = i;
      steps.forEach(function (s, j) { s.classList.toggle("active", j === i); });
      buttons.forEach(function (b, j) { b.classList.toggle("active", j === i); });
      prev.disabled = i === 0;
      next.disabled = i === steps.length - 1;
      box.dispatchEvent(new CustomEvent("xp:step", { detail: { index: i } }));
    }
    prev.addEventListener("click", function () { go(cur - 1); });
    next.addEventListener("click", function () { go(cur + 1); });
    box.xpGo = go;
    go(0);
  }

  function initTabs(box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll(":scope > .xp-tab"));
    if (!tabs.length) return;
    var nav = document.createElement("div");
    nav.className = "xp-tabs-nav";
    var buttons = tabs.map(function (t, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = t.getAttribute("data-title") || "Tab " + (i + 1);
      b.addEventListener("click", function () { go(i); });
      nav.appendChild(b);
      return b;
    });
    box.insertBefore(nav, box.firstChild);
    function go(i) {
      tabs.forEach(function (t, j) { t.classList.toggle("active", j === i); });
      buttons.forEach(function (b, j) { b.classList.toggle("active", j === i); });
      box.dispatchEvent(new CustomEvent("xp:tab", { detail: { index: i } }));
    }
    go(0);
  }

  function initCounter(n) {
    var target = parseFloat(n.getAttribute("data-count"));
    var dec = parseInt(n.getAttribute("data-decimals") || "0", 10);
    var pre = n.getAttribute("data-prefix") || "", suf = n.getAttribute("data-suffix") || "";
    function show(v) { n.textContent = pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US")) + suf; }
    if (reduced) { show(target); return; }
    show(0);
    onVisible(n, function () {
      var t0 = performance.now();
      (function tick(now) {
        var p = clamp((now - t0) / 1200, 0, 1);
        show(target * ease(p));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, 0.6);
  }

  function initBib(box) {
    var pre = box.querySelector("pre");
    if (!pre) return;
    var b = document.createElement("button");
    b.className = "xp-copy";
    b.type = "button";
    b.textContent = "Copy";
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done);
    });
    box.appendChild(b);
  }

  function init() {
    var root = document.querySelector(".xp");
    if (!root) return;
    root.querySelectorAll(".xp-steps").forEach(initSteps);
    root.querySelectorAll(".xp-tabs").forEach(initTabs);
    root.querySelectorAll(".xp-stat .n[data-count]").forEach(initCounter);
    root.querySelectorAll(".xp-bib").forEach(initBib);
    // only one audio clip plays at a time
    root.addEventListener("play", function (e) {
      root.querySelectorAll("audio").forEach(function (a) { if (a !== e.target) a.pause(); });
    }, true);
    root.querySelectorAll(".xp-term").forEach(function (t) { if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "0"); });
    if (!reduced) {
      root.querySelectorAll(".xp-section, .xp-fig").forEach(function (s) {
        s.classList.add("xp-reveal");
        onVisible(s, function () { s.classList.add("in"); }, 0.08);
      });
    }
  }

  window.XP = { el: el, text: text, timeline: timeline, ease: ease, clamp: clamp, seg: seg, onVisible: onVisible, reduced: reduced };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
