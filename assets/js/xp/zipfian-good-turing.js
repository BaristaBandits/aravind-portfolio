/* Figures for projects/zipfian-good-turing.html */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function T(parent, x, y, str, cls, anchor, size) {
    var e = XP.text(parent, x, y, str, cls, anchor);
    e.setAttribute("font-size", size || 13);
    return e;
  }
  // shares of a class of n words: Zipf head of size k with exponent s, flat tail at the (k+1)-th level
  function zgtShares(n, s, k) {
    var w = [], tot = 0, i;
    for (i = 1; i <= n; i++) {
      var v = i <= k ? Math.pow(i, -s) : Math.pow(k + 1, -s);
      w.push(v);
      tot += v;
    }
    return w.map(function (v) { return v / tot; });
  }
  // small value tween for step-driven figures
  function tweener(apply) {
    var cur = null, raf = 0;
    return function (target) {
      cancelAnimationFrame(raf);
      if (!cur || XP.reduced) { cur = target.slice(); apply(cur); return; }
      var from = cur.slice(), t0 = performance.now();
      (function tick(now) {
        var p = XP.ease(Math.min(1, (now - t0) / 700));
        cur = from.map(function (v, i) { return v + (target[i] - v) * p; });
        apply(cur);
        if (p < 1) raf = requestAnimationFrame(tick);
      })(t0);
    };
  }

  /* ---------- Figure 1: equal split vs Zipf head + flat tail, same total ---------- */
  (function () {
    var fig = document.getElementById("zgt-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var N = 20, K = 6, L = 70, R = 500, TOP = 50, B = 285, PMAX = 0.3;
    var CX = 590, CW = 46;
    var uni = 1 / N, zgt = zgtShares(N, 1, K);
    // a cartoon of the sorted true probabilities: lopsided head, slowly falling tail
    var tru = [], tt = 0, i;
    for (i = 1; i <= N; i++) { var v = i <= 7 ? Math.pow(i, -1.05) : Math.pow(8, -1.05) * (1 - 0.02 * (i - 8)); tru.push(v); tt += v; }
    tru = tru.map(function (v) { return v / tt; });

    var slot = (R - L) / N, bw = slot * 0.66;
    var y = function (p) { return B - (p / PMAX) * (B - TOP); };
    var colH = B - TOP;

    XP.el("line", { x1: L - 6, y1: B, x2: R + 4, y2: B }, svg, "s-ink");
    var yl = T(svg, 26, (TOP + B) / 2, "share of the class total", "t-muted", "middle");
    yl.setAttribute("transform", "rotate(-90 26 " + (TOP + B) / 2 + ")");
    T(svg, (L + R) / 2, B + 22, "the 20 words seen once, sorted from largest share to smallest", "t-muted", "middle");

    var bars = [], dots = [];
    for (i = 0; i < N; i++) bars.push(XP.el("rect", { x: L + i * slot + (slot - bw) / 2, width: bw, rx: 2 }, svg, "f-muted"));
    var eq = XP.el("line", { x1: L - 6, x2: R + 4, y1: y(uni), y2: y(uni), "stroke-width": 1.5, "stroke-dasharray": "6 5" }, svg, "s-ink");
    var eqLab = T(svg, R + 2, y(uni) - 8, "Good-Turing: equal shares", "t-ink", "end");
    for (i = 0; i < N; i++) dots.push(XP.el("circle", { cx: L + (i + 0.5) * slot, cy: y(tru[i]), r: 4.2 }, svg, "f-brand"));
    var truLab = T(svg, L + 2.2 * slot, y(tru[1]) - 22, "true probabilities (sorted)", "t-brand", "start");

    // head / tail brackets
    var hb = XP.el("path", { d: "M" + (L + 2) + " " + (TOP - 4) + " v6 H" + (L + K * slot - 2) + " v-6", fill: "none", "stroke-width": 1.5 }, svg, "s-accent");
    var hl = T(svg, L + (K * slot) / 2, TOP - 12, "Zipf head", "t-accent", "middle");
    var tb = XP.el("path", { d: "M" + (L + K * slot + 2) + " " + (y(zgt[N - 1]) - 34) + " v6 H" + (R - 2) + " v-6", fill: "none", "stroke-width": 1.5 }, svg, "s-warm");
    var tl = T(svg, (L + K * slot + R) / 2, y(zgt[N - 1]) - 40, "flat tail", "t-warm", "middle");
    hl.setAttribute("font-weight", "600"); tl.setAttribute("font-weight", "600");

    // total column on the right
    var colBg = XP.el("rect", { x: CX, width: CW, rx: 3 }, svg, "f-accent-soft");
    var segs = [];
    for (i = 0; i < N; i++) segs.push(XP.el("rect", { x: CX, width: CW, "stroke-width": 0.8 }, svg, "f-muted"));
    segs.forEach(function (s) { s.style.stroke = "var(--xp-bg)"; });
    var colLab1 = T(svg, CX + CW / 2, TOP - 30, "class total", "t-ink", "middle");
    var colLab2 = T(svg, CX + CW / 2, TOP - 14, "(Good-Turing)", "t-muted", "middle");
    var colLab3 = T(svg, CX + CW / 2, B + 22, "unchanged", "t-accent", "middle");
    colLab3.setAttribute("font-weight", "600");
    XP.el("line", { x1: CX - 8, y1: B, x2: CX + CW + 8, y2: B }, svg, "s-ink");

    function setClass(e, c) { if (e.getAttribute("class") !== c) e.setAttribute("class", c); }

    XP.timeline(fig, {
      duration: 11,
      phases: [
        [0, "Twenty words were each seen exactly once. Together they form one class."],
        [1.7, "Good-Turing decides the class's total share, then splits it equally."],
        [4.5, "ZGT keeps the same total but reshapes it: a steep Zipf head, then a flat tail."],
        [7.7, "In lopsided data like language, the true sorted shares look much more like ZGT than like the equal split."]
      ],
      draw: function (t) {
        var fill = XP.seg(t, 0.2, 1.5), split = XP.seg(t, 1.9, 3.8), morph = XP.seg(t, 4.7, 7.0), truth = XP.seg(t, 7.9, 9.6);
        // column
        var h = colH * fill;
        colBg.setAttribute("y", B - h); colBg.setAttribute("height", h);
        colBg.setAttribute("opacity", 1 - split);
        var acc = B;
        for (var k = 0; k < N; k++) {
          var p = uni + (zgt[k] - uni) * morph;
          acc -= p * colH;
          segs[k].setAttribute("y", acc);
          segs[k].setAttribute("height", Math.max(0, p * colH));
          segs[k].setAttribute("opacity", split);
          var c = morph > 0.5 ? (k < K ? "f-accent" : "f-warm") : "f-muted";
          setClass(segs[k], c);
          // bars
          var top = y(p), bh = (B - top) * split;
          bars[k].setAttribute("y", B - bh);
          bars[k].setAttribute("height", Math.max(0, bh));
          setClass(bars[k], c);
          dots[k].setAttribute("opacity", XP.clamp(truth * N - k, 0, 1));
        }
        eq.setAttribute("opacity", split * (1 - 0.6 * morph));
        eqLab.setAttribute("opacity", split * (1 - morph));
        [colLab1, colLab2].forEach(function (e) { e.setAttribute("opacity", fill); });
        colLab3.setAttribute("opacity", XP.seg(t, 6.2, 7.0));
        [hb, hl, tb, tl].forEach(function (e) { e.setAttribute("opacity", XP.seg(t, 6.0, 6.8)); });
        truLab.setAttribute("opacity", XP.seg(t, 8.6, 9.6));
      }
    });
  })();

  /* ---------- Figure 2: the recipe, driven by the step-through ---------- */
  (function () {
    var svg = document.getElementById("zgt-steps-svg");
    var steps = document.getElementById("zgt-steps");
    if (!svg || !steps) return;
    var B = 240;

    function group() { var g = XP.el("g", {}, svg); g.style.transition = "opacity 0.45s ease"; return g; }

    /* view A: classes as piles of word squares (step 1) and their totals (step 2) */
    var gA = group(), gA2 = group();
    var classes = [
      { name: "never seen", n: 30, x: 115, tot: 70 },
      { name: "seen once", n: 20, x: 275, tot: 105 },
      { name: "seen twice", n: 10, x: 435, tot: 75 },
      { name: "seen 3 times", n: 6, x: 595, tot: 55 }
    ];
    var gAx = XP.el("line", { x1: 40, y1: B, x2: 670, y2: B }, svg, "s-ink");
    classes.forEach(function (c, ci) {
      var lab = T(svg, c.x, B + 20, c.name, "t-ink", "middle", 13.5);
      lab.setAttribute("font-weight", "600");
      var sz = 14, gap = 3, per = 5;
      for (var j = 0; j < c.n; j++) {
        var row = Math.floor(j / per), col = j % per;
        XP.el("rect", { x: c.x - (per * (sz + gap) - gap) / 2 + col * (sz + gap), y: B - 4 - (row + 1) * (sz + gap) + gap, width: sz, height: sz, rx: 2 }, gA, ci === 0 ? "f-accent-soft" : "f-muted");
      }
      var rows = Math.ceil(c.n / per);
      T(gA, c.x, B - 14 - rows * (sz + gap), c.n + " words", "t-muted", "middle");
      // class totals with equal pieces
      var w = 64, h = c.tot * 1.6;
      XP.el("rect", { x: c.x - w / 2, y: B - h, width: w, height: h, rx: 3 }, gA2, "f-accent");
      var pieces = Math.min(c.n, 30);
      for (j = 1; j < pieces; j++) {
        var yy = B - (h * j) / pieces;
        var ln = XP.el("line", { x1: c.x - w / 2, x2: c.x + w / 2, y1: yy, y2: yy, "stroke-width": 0.8 }, gA2);
        ln.style.stroke = "var(--xp-bg)";
      }
      T(gA2, c.x, B - h - 10, "class total", "t-accent", "middle");
    });
    T(gA, classes[0].x, 84, "known from the vocabulary size", "t-accent", "middle", 12);
    T(gA, classes[0].x, 100, "(vocabulary − words seen)", "t-muted", "middle", 12);
    T(gA2, 355, 30, "each total is cut into equal pieces, one per word", "t-muted", "middle");
    var viewA = [gA2, gA];
    var axisLabels = Array.prototype.slice.call(svg.querySelectorAll("text")).filter(function (e) { return e.parentNode === svg; });

    /* view C: zoom into the "seen once" class */
    var gC = group();
    var N = 20, K = 6, L = 70, R = 500, TOP = 50, PMAX = 0.25;
    var slot = (R - L) / N, bw = slot * 0.66;
    var y = function (p) { return B - (p / PMAX) * (B - TOP); };
    XP.el("line", { x1: L - 6, y1: B, x2: R + 4, y2: B }, gC, "s-ink");
    T(gC, (L + R) / 2, B + 20, "the 20 words seen once, sorted", "t-muted", "middle");
    T(gC, L - 6, 26, "zoom: the “seen once” class", "t-ink", "start", 13.5).setAttribute("font-weight", "600");
    var bars = [];
    for (var i = 0; i < N; i++) bars.push(XP.el("rect", { x: L + i * slot + (slot - bw) / 2, width: bw, rx: 2 }, gC, "f-muted"));
    var eq = XP.el("line", { x1: L - 6, x2: R + 4, y1: y(1 / N), y2: y(1 / N), "stroke-width": 1.5, "stroke-dasharray": "6 5" }, gC, "s-ink");

    var gCurves = group(); gC.appendChild(gCurves);
    [0.5, 1, 1.6].forEach(function (s) {
      var w = zgtShares(K, s, K), sc = 0.2247 / w[0];
      var d = "";
      for (var r = 0; r < K; r++) d += (r ? "L" : "M") + (L + (r + 0.5) * slot) + " " + y(w[r] * sc);
      var e = XP.el("path", { d: d, fill: "none", "stroke-width": s === 1 ? 3 : 1.5, "stroke-linecap": "round" }, gCurves, s === 1 ? "s-accent" : "s-rule");
      if (s !== 1) e.setAttribute("stroke-dasharray", "4 4");
    });
    T(gCurves, L + 2.3 * slot, y(0.2247 / 2) - 14, "estimated steepness s", "t-accent", "start");
    T(gCurves, L + 1.6 * slot, y(0.2247) - 8, "candidates", "t-muted", "start", 12);

    var gDiv = group(); gC.appendChild(gDiv);
    var xd = L + K * slot;
    XP.el("line", { x1: xd, x2: xd, y1: TOP - 6, y2: B, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, gDiv, "s-ink");
    T(gDiv, xd - 8, TOP + 8, "head", "t-accent", "end").setAttribute("font-weight", "600");
    T(gDiv, xd + 8, TOP + 8, "tail", "t-warm", "start").setAttribute("font-weight", "600");
    T(gDiv, xd + 8, TOP + 26, "head size: chosen from the data", "t-muted", "start", 12);

    // two total columns: Good-Turing vs ZGT
    var gCol = group(); gC.appendChild(gCol);
    var colH = 170, zg = zgtShares(N, 1, K);
    [[560, "Good-Turing", null], [630, "ZGT", zg]].forEach(function (c) {
      var acc = B;
      for (var j = 0; j < N; j++) {
        var p = c[2] ? c[2][j] : 1 / N;
        acc -= p * colH;
        var r = XP.el("rect", { x: c[0], y: acc, width: 44, height: p * colH }, gCol, c[2] ? (j < K ? "f-accent" : "f-warm") : "f-muted");
        r.style.stroke = "var(--xp-bg)"; r.setAttribute("stroke-width", 0.8);
      }
      T(gCol, c[0] + 22, B + 20, c[1], "t-ink", "middle", 12.5);
    });
    XP.el("line", { x1: 552, x2: 682, y1: B - colH, y2: B - colH, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, gCol, "s-ink");
    T(gCol, 617, B - colH - 10, "same total", "t-accent", "middle").setAttribute("font-weight", "600");

    var setBars = tweener(function (v) {
      for (var j = 0; j < N; j++) {
        var top = y(v[j]);
        bars[j].setAttribute("y", top);
        bars[j].setAttribute("height", Math.max(0, B - top));
      }
    });
    var uniform = [], j;
    for (j = 0; j < N; j++) uniform.push(1 / N);

    function show(i) {
      gA.setAttribute("opacity", i === 0 ? 1 : 0);
      gA2.setAttribute("opacity", i === 1 ? 1 : 0);
      axisLabels.forEach(function (e) { e.setAttribute("opacity", i <= 1 ? 1 : 0); });
      gAx.setAttribute("opacity", i <= 1 ? 1 : 0);
      gC.setAttribute("opacity", i >= 2 ? 1 : 0);
      gCurves.setAttribute("opacity", i === 2 ? 1 : 0);
      gDiv.setAttribute("opacity", i >= 3 ? 1 : 0);
      gCol.setAttribute("opacity", i >= 4 ? 1 : 0);
      eq.setAttribute("opacity", i >= 4 ? 0.5 : 1);
      for (var k = 0; k < N; k++) bars[k].setAttribute("class", i >= 3 ? (k < K ? "f-accent" : "f-warm") : "f-muted");
      setBars(i >= 4 ? zg : uniform);
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: exponent / head-size sliders ---------- */
  (function () {
    var svg = document.getElementById("zgt-toy-svg");
    var sIn = document.getElementById("zgt-s"), kIn = document.getElementById("zgt-k");
    var sOut = document.getElementById("zgt-s-val"), kOut = document.getElementById("zgt-k-val");
    if (!svg || !sIn || !kIn) return;
    var N = 20, L = 60, R = 540, TOP = 40, B = 230, PMAX = 0.65, CX = 610, CW = 44;
    var slot = (R - L) / N, bw = slot * 0.66;
    var y = function (p) { return B - (Math.min(p, PMAX) / PMAX) * (B - TOP); };
    XP.el("line", { x1: L - 6, y1: B, x2: R + 4, y2: B }, svg, "s-ink");
    [0, 0.2, 0.4, 0.6].forEach(function (p) {
      XP.el("line", { x1: L - 6, x2: R + 4, y1: y(p), y2: y(p), "stroke-dasharray": "2 4" }, svg, "s-rule");
      T(svg, L - 12, y(p) + 4, Math.round(p * 100) + "%", "t-muted", "end", 12);
    });
    var bars = [];
    for (var i = 0; i < N; i++) {
      bars.push(XP.el("rect", { x: L + i * slot + (slot - bw) / 2, width: bw, rx: 2 }, svg, "f-accent"));
      if (i === 0 || (i + 1) % 5 === 0) T(svg, L + (i + 0.5) * slot, B + 18, "#" + (i + 1), "t-muted", "middle", 12);
    }
    XP.el("line", { x1: L - 6, x2: R + 4, y1: y(0.05), y2: y(0.05), "stroke-width": 1.5, "stroke-dasharray": "6 5" }, svg, "s-ink");
    var topVal = T(svg, 0, 0, "", "t-ink", "middle", 12.5);
    var info = T(svg, R + 4, 22, "", "t-accent", "end", 13.5);
    info.setAttribute("font-weight", "600");
    var segs = [];
    for (i = 0; i < N; i++) { var s = XP.el("rect", { x: CX, width: CW, "stroke-width": 0.8 }, svg, "f-accent"); s.style.stroke = "var(--xp-bg)"; segs.push(s); }
    XP.el("line", { x1: CX - 8, x2: CX + CW + 8, y1: B, y2: B }, svg, "s-ink");
    T(svg, CX + CW / 2, TOP - 8, "total: 100%", "t-ink", "middle", 12.5).setAttribute("font-weight", "600");
    T(svg, CX + CW / 2, B + 18, "class total", "t-muted", "middle", 12);

    function render() {
      var s = parseFloat(sIn.value), k = parseInt(kIn.value, 10);
      var p = zgtShares(N, s, k), acc = B, colH = B - TOP;
      for (var j = 0; j < N; j++) {
        var c = j < k ? "f-accent" : "f-warm";
        bars[j].setAttribute("class", c);
        bars[j].setAttribute("y", y(p[j]));
        bars[j].setAttribute("height", Math.max(0, B - y(p[j])));
        acc -= p[j] * colH;
        segs[j].setAttribute("class", c);
        segs[j].setAttribute("y", acc);
        segs[j].setAttribute("height", p[j] * colH);
      }
      topVal.setAttribute("x", L + slot / 2);
      topVal.setAttribute("y", y(p[0]) - 6);
      topVal.textContent = (p[0] * 100).toFixed(1) + "%";
      sOut.textContent = s.toFixed(2);
      kOut.textContent = k;
      info.textContent = k >= N ? "no tail: all 20 words in the head" : "each tail word: " + (p[N - 1] * 100).toFixed(2) + "%";
    }
    sIn.addEventListener("input", render);
    kIn.addEventListener("input", render);
    render();
  })();
})();
