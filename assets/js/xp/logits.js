/* Figures for _projects/language-model-logits.html */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  /* ---------- Figure 1: sort the scores, switch to log rank, fit a line ---------- */
  (function () {
    var fig = document.getElementById("fig-sort");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var N = 40, L = 70, R = 680, T = 30, B = 270;
    var words = ["mat", "floor", "sofa", "bed", "rug", "couch", "chair", "table"];
    // sorted scores z(r) = 9 - 1.6 ln r + small wobble
    var z = [];
    for (var r = 1; r <= N; r++) z.push(9 - 1.6 * Math.log(r) + 0.18 * Math.sin(r * 2.3));
    // a fixed shuffled order for the "unsorted" view
    var order = [];
    for (var i = 0; i < N; i++) order.push(i);
    var seed = 7;
    for (i = N - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; var j = Math.floor((seed / 233280) * (i + 1)); var tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    var slotOf = []; // slot of rank-i word in unsorted view
    order.forEach(function (rank, slot) { slotOf[rank] = slot; });

    var yOf = function (v) { return B - ((v - 2) / 8) * (B - T); };
    var xLin = function (slot) { return L + (slot + 0.5) * ((R - L) / N); };
    var xLog = function (rank) { return L + 8 + (Math.log(rank + 1) / Math.log(N)) * (R - L - 16); };
    var bw = ((R - L) / N) * 0.68;

    XP.el("line", { x1: L, y1: B, x2: R, y2: B, "stroke-width": 1 }, svg, "s-ink");
    XP.el("line", { x1: L, y1: T - 6, x2: L, y2: B, "stroke-width": 1 }, svg, "s-ink");
    XP.text(svg, 22, (T + B) / 2, "score", "t-muted", "middle").setAttribute("transform", "rotate(-90 22 " + (T + B) / 2 + ")");
    var xlab1 = XP.text(svg, (L + R) / 2, B + 44, "candidate next words (in no particular order)", "t-muted", "middle");
    var xlab2 = XP.text(svg, (L + R) / 2, B + 44, "rank, on a log scale  (1 · 2 · 4 · 8 · 16 · 32)", "t-muted", "middle");
    var ticks = [1, 2, 4, 8, 16, 32].map(function (k) {
      return XP.text(svg, xLog(k - 1), B + 18, String(k), "t-muted", "middle");
    });

    var bars = [], dots = [], labels = [];
    for (i = 0; i < N; i++) {
      bars.push(XP.el("rect", { width: bw, rx: 1.5 }, svg, i < 3 ? "f-accent" : "f-muted"));
      dots.push(XP.el("circle", { r: 4 }, svg, "f-accent"));
      if (i < words.length) {
        var t = XP.text(svg, 0, 0, words[i], i < 3 ? "t-accent" : "t-muted", "end");
        t.setAttribute("font-size", "11");
        labels.push(t);
      }
    }
    var fit = XP.el("line", { "stroke-width": 2.5, "stroke-linecap": "round" }, svg, "s-brand");
    var fitLab = XP.text(svg, R - 6, T + 40, "straight line: score ≈ μ − slope × log(rank)", "t-brand", "end");
    var title = XP.text(svg, L + 6, T - 10, "The cat sat on the …", "t-ink");
    title.setAttribute("font-style", "italic");

    XP.timeline(fig, {
      duration: 9.5,
      phases: [
        [0, "The model scores every candidate word for the blank."],
        [1.6, "Sort the scores from best to worst."],
        [4.0, "Now stretch the top of the list: plot rank on a log scale."],
        [6.4, "The sorted scores line up on a straight line."]
      ],
      draw: function (t) {
        var grow = XP.seg(t, 0.1, 1.4), sort = XP.seg(t, 1.8, 3.6), toLog = XP.seg(t, 4.2, 6.0), line = XP.seg(t, 6.6, 8.2);
        for (var k = 0; k < N; k++) {
          var x0 = xLin(slotOf[k]), x1 = xLin(k), x2 = xLog(k);
          var x = toLog > 0 ? x1 + (x2 - x1) * toLog : x0 + (x1 - x0) * sort;
          var top = yOf(z[k]);
          var h = (B - top) * grow * (1 - toLog);
          bars[k].setAttribute("x", x - bw / 2);
          bars[k].setAttribute("y", B - h);
          bars[k].setAttribute("height", Math.max(0, h));
          dots[k].setAttribute("cx", x);
          dots[k].setAttribute("cy", top);
          dots[k].setAttribute("opacity", toLog);
          if (k < labels.length) {
            labels[k].setAttribute("transform", "translate(" + (x + 3) + "," + (B + 8) + ") rotate(-55)");
            labels[k].setAttribute("opacity", grow * (1 - toLog));
          }
        }
        var y1 = yOf(9), y2 = yOf(9 - 1.6 * Math.log(N));
        var xa = xLog(0), xb = xa + (xLog(N - 1) - xa) * line;
        fit.setAttribute("x1", xa); fit.setAttribute("y1", y1);
        fit.setAttribute("x2", xb); fit.setAttribute("y2", y1 + (y2 - y1) * line);
        fit.setAttribute("opacity", line > 0 ? 1 : 0);
        fitLab.setAttribute("opacity", XP.seg(t, 7.6, 8.6));
        xlab1.setAttribute("opacity", 1 - toLog);
        xlab2.setAttribute("opacity", toLog);
        ticks.forEach(function (e) { e.setAttribute("opacity", toLog); });
      }
    });
  })();

  /* ---------- Figure 2: random vs trained slope (driven by the step-through) ---------- */
  (function () {
    var svg = document.getElementById("svg-slope");
    var steps = document.getElementById("steps-slope");
    if (!svg || !steps) return;
    var L = 70, R = 670, T = 30, B = 250, LMAX = Math.log(2000), ZMIN = -13;
    var x = function (lr) { return L + (lr / LMAX) * (R - L); };
    var y = function (v) { return T + (v / ZMIN) * (B - T); };

    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    XP.el("line", { x1: L, y1: T, x2: L, y2: B }, svg, "s-ink");
    XP.text(svg, (L + R) / 2, B + 34, "rank (log scale), top 2,000 words", "t-muted", "middle");
    XP.text(svg, 24, (T + B) / 2, "sorted score", "t-muted", "middle").setAttribute("transform", "rotate(-90 24 " + (T + B) / 2 + ")");
    [1, 10, 100, 1000].forEach(function (k) { XP.text(svg, x(Math.log(k)), B + 16, String(k), "t-muted", "middle"); });

    function line(alpha, cls, dash) {
      var e = XP.el("line", { x1: x(0), y1: y(0), x2: x(LMAX), y2: y(-alpha * LMAX), "stroke-width": 3, "stroke-linecap": "round" }, svg, cls);
      if (dash) e.setAttribute("stroke-dasharray", "8 6");
      return e;
    }
    // baseline scatter (sorted noise around a shallow line)
    var g0 = XP.el("g", {}, svg);
    for (var k = 0; k < 60; k++) {
      var lr = (k / 59) * LMAX;
      XP.el("circle", { cx: x(lr), cy: y(-0.2 * lr + 0.35 * Math.sin(k * 1.7) * Math.exp(-lr / 3)), r: 2.6 }, g0, "f-muted");
    }
    var base = line(0.2, "s-ink", true);
    var baseLab = XP.text(svg, R - 4, y(-0.2 * LMAX) + 24, "random numbers: slope ≈ 0.2", "t-muted", "end");
    var trained = line(1.6, "s-accent");
    var trainedLab = XP.text(svg, x(4.3) + 10, y(-1.6 * 4.3) - 6, "trained model: slope ≈ 1.6", "t-accent");
    var fam = [1.4, 1.55, 1.7].map(function (a, i) {
      var e = line(a, "s-accent");
      e.setAttribute("stroke-width", 1.6);
      e.setAttribute("opacity", 0);
      return e;
    });
    var famLab = XP.text(svg, x(LMAX) - 4, y(-1.4 * LMAX) - 12, "steeper → better predictions", "t-brand", "end");

    var parts = [g0, base, baseLab, trained, trainedLab, famLab].concat(fam);
    parts.forEach(function (p) { p.style.transition = "opacity 0.5s ease"; });
    var len = Math.hypot(x(LMAX) - x(0), y(-1.6 * LMAX) - y(0));
    trained.style.strokeDasharray = len;

    function show(i) {
      g0.setAttribute("opacity", 1); base.setAttribute("opacity", 1); baseLab.setAttribute("opacity", 1);
      trainedLab.setAttribute("opacity", i >= 1 ? 1 : 0);
      famLab.setAttribute("opacity", i >= 2 ? 1 : 0);
      fam.forEach(function (e) { e.setAttribute("opacity", i >= 2 ? 0.45 : 0); });
      if (i >= 1) {
        trained.setAttribute("opacity", 1);
        trained.style.transition = "none";
        trained.style.strokeDashoffset = len;
        trained.getBoundingClientRect();
        trained.style.transition = XP.reduced ? "none" : "stroke-dashoffset 1.1s ease";
        trained.style.strokeDashoffset = 0;
      } else {
        trained.setAttribute("opacity", 0);
      }
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: slope slider -> top-10 probabilities ---------- */
  (function () {
    var svg = document.getElementById("svg-bars");
    var input = document.getElementById("alpha");
    var out = document.getElementById("alpha-val");
    if (!svg || !input) return;
    var L = 60, R = 680, T = 34, B = 220, K = 2000, PMAX = 0.7;
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    [0, 0.2, 0.4, 0.6].forEach(function (p) {
      var yy = B - (p / PMAX) * (B - T);
      XP.el("line", { x1: L, y1: yy, x2: R, y2: yy, "stroke-dasharray": "2 4" }, svg, "s-rule");
      XP.text(svg, L - 8, yy + 4, Math.round(p * 100) + "%", "t-muted", "end");
    });
    var slot = (R - L) / 10, bars = [], vals = [], names = [];
    for (var i = 0; i < 10; i++) {
      bars.push(XP.el("rect", { x: L + i * slot + slot * 0.18, width: slot * 0.64, rx: 3 }, svg, i === 0 ? "f-accent" : "f-muted"));
      vals.push(XP.text(svg, L + i * slot + slot / 2, 0, "", "t-ink", "middle"));
      names.push(XP.text(svg, L + i * slot + slot / 2, B + 18, "#" + (i + 1), "t-muted", "middle"));
    }
    var share = XP.text(svg, R, 16, "", "t-accent", "end");
    share.setAttribute("font-weight", "600");

    function render() {
      var a = parseFloat(input.value), Z = 0, k;
      for (k = 1; k <= K; k++) Z += Math.pow(k, -a);
      var top10 = 0;
      for (k = 0; k < 10; k++) {
        var p = Math.pow(k + 1, -a) / Z;
        top10 += p;
        var h = (Math.min(p, PMAX) / PMAX) * (B - T);
        bars[k].setAttribute("y", B - h);
        bars[k].setAttribute("height", h);
        vals[k].setAttribute("y", B - h - 6);
        vals[k].textContent = (p * 100 < 1 ? (p * 100).toFixed(2) : (p * 100).toFixed(1)) + "%";
      }
      out.textContent = a.toFixed(2);
      share.textContent = "top 10 words get " + (top10 * 100).toFixed(0) + "% of the probability";
    }
    input.addEventListener("input", render);
    render();
  })();
})();
