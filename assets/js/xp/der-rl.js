/* Figures for projects/der-rl.html (all schematic: no results from the paper) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function T(parent, x, y, str, cls, anchor, size) {
    var e = XP.text(parent, x, y, str, cls, anchor);
    e.setAttribute("font-size", size || 13);
    return e;
  }
  function arrowHead(parent, x, y, dir, cls) {
    // small triangle pointing in direction dir: "r", "l", "u", "d"
    var s = 6, p;
    if (dir === "r") p = [x, y, x - s * 1.6, y - s, x - s * 1.6, y + s];
    else if (dir === "l") p = [x, y, x + s * 1.6, y - s, x + s * 1.6, y + s];
    else if (dir === "u") p = [x, y, x - s, y + s * 1.6, x + s, y + s * 1.6];
    else p = [x, y, x - s, y - s * 1.6, x + s, y - s * 1.6];
    return XP.el("polygon", { points: p.join(" ") }, parent, cls);
  }

  /* ---------- Figure 1: neighbourhood, demand, a controller that learns without a forecast ---------- */
  (function () {
    var fig = document.getElementById("der-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");

    // demand and supply cartoons on tau in [0, 1]
    function demand(u) { return 0.55 + 0.22 * Math.sin(2 * Math.PI * 2.2 * u + 0.4) + 0.08 * Math.sin(2 * Math.PI * 5.3 * u); }
    function supply(u) { var e = Math.exp(-4.2 * u); return demand(u - 0.07 * e) + 0.15 * e * Math.sin(2 * Math.PI * 6.5 * u); }

    /* neighbourhood */
    var gHouses = XP.el("g", {}, svg);
    var houses = [
      { x: 40, y: 70, kind: "solar" }, { x: 140, y: 70, kind: "battery" }, { x: 240, y: 70, kind: "solar" },
      { x: 40, y: 160, kind: "solar" }, { x: 140, y: 160, kind: "solar" }, { x: 240, y: 160, kind: "battery" }
    ];
    var weights = [0.9, 0.6, 0.8, 1.0, 0.7, 0.5];
    var meters = [];
    // feeder bus
    var BUSX = 350;
    XP.el("line", { x1: BUSX, y1: 70, x2: BUSX, y2: 175, "stroke-width": 2 }, gHouses, "s-ink");
    houses.forEach(function (h, i) {
      var hx = h.x, hy = h.y;
      XP.el("line", { x1: hx + 66, y1: hy + 16, x2: BUSX, y2: hy + 16, "stroke-width": 1.2 }, gHouses, "s-rule");
      XP.el("rect", { x: hx, y: hy, width: 52, height: 32, rx: 2, "stroke-width": 1.2 }, gHouses, "f-panel s-ink");
      XP.el("polygon", { points: [hx - 5, hy, hx + 26, hy - 20, hx + 57, hy].join(" "), "stroke-width": 1.2 }, gHouses, "f-bg s-ink");
      XP.el("rect", { x: hx + 20, y: hy + 14, width: 12, height: 18 }, gHouses, "f-muted");
      if (h.kind === "solar") {
        XP.el("polygon", { points: [hx + 30, hy - 15, hx + 46, hy - 5, hx + 40, hy - 1, hx + 24, hy - 11].join(" ") }, gHouses, "f-accent");
      } else {
        XP.el("rect", { x: hx + 36, y: hy + 6, width: 12, height: 20, rx: 2, "stroke-width": 1.2 }, gHouses, "f-bg s-ink");
        XP.el("rect", { x: hx + 39, y: hy + 3, width: 6, height: 3 }, gHouses, "f-muted");
        XP.el("rect", { x: hx + 38, y: hy + 14, width: 8, height: 10 }, gHouses, "f-good");
      }
      // output meter
      XP.el("rect", { x: hx + 58, y: hy - 4, width: 7, height: 36, rx: 1.5 }, gHouses, "f-panel");
      meters.push(XP.el("rect", { x: hx + 58, width: 7, rx: 1.5 }, gHouses, h.kind === "solar" ? "f-accent" : "f-good"));
    });
    T(gHouses, 40, 22, "neighbourhood with DERs", "t-ink", "start", 13.5).setAttribute("font-weight", "600");
    var legS = XP.el("polygon", { points: "250,12 262,19 258,22 246,15" }, gHouses, "f-accent");
    T(gHouses, 268, 22, "solar", "t-muted", "start", 12);
    XP.el("rect", { x: 312, y: 11, width: 7, height: 12, rx: 1 }, gHouses, "f-good");
    T(gHouses, 324, 22, "battery", "t-muted", "start", 12);
    void legS;

    /* controller */
    var CX = 450, CW = 220;
    var ctrl = XP.el("rect", { x: CX, y: 50, width: CW, height: 70, rx: 10, "stroke-width": 1.5 }, svg, "f-accent-soft s-accent");
    T(svg, CX + CW / 2, 76, "learning controller", "t-accent", "middle", 14).setAttribute("font-weight", "600");
    var expLab = T(svg, CX + 16, 104, "experience", "t-muted", "start", 12);
    XP.el("rect", { x: CX + 90, y: 95, width: 112, height: 9, rx: 4.5 }, svg, "f-bg");
    var expBar = XP.el("rect", { x: CX + 90, y: 95, height: 9, rx: 4.5 }, svg, "f-accent");
    void expLab;

    // arrows between bus and controller
    var obs = XP.el("path", { d: "M" + BUSX + " 90 H" + (CX - 4), fill: "none", "stroke-width": 1.5 }, svg, "s-ink");
    arrowHead(svg, CX - 2, 90, "r", "f-muted");
    T(svg, (BUSX + CX) / 2, 82, "observes", "t-muted", "middle", 12);
    XP.el("path", { d: "M" + (CX - 4) + " 108 H" + (BUSX + 4), fill: "none", "stroke-width": 1.5 }, svg, "s-ink");
    arrowHead(svg, BUSX + 2, 108, "l", "f-muted");
    T(svg, (BUSX + CX) / 2, 124, "sets outputs", "t-muted", "middle", 12);
    var pulse1 = XP.el("circle", { r: 4, cy: 90 }, svg, "f-accent");
    var pulse2 = XP.el("circle", { r: 4, cy: 108 }, svg, "f-good");
    void obs; void ctrl;

    // crossed-out forecast
    var gFc = XP.el("g", {}, svg);
    XP.el("rect", { x: CX + 30, y: 148, width: CW - 60, height: 40, rx: 8, "stroke-width": 1.2, "stroke-dasharray": "5 4" }, gFc, "f-bg s-ink");
    T(gFc, CX + CW / 2, 173, "load forecast", "t-muted", "middle", 13);
    XP.el("line", { x1: CX + 40, y1: 182, x2: CX + CW - 40, y2: 154, "stroke-width": 2.5, "stroke-linecap": "round" }, gFc, "s-brand");
    T(gFc, CX + CW / 2, 204, "not used", "t-brand", "middle", 12).setAttribute("font-weight", "600");

    /* demand / supply chart */
    var L = 70, R = 670, TOPc = 240, B = 350;
    var x = function (u) { return L + u * (R - L); };
    var y = function (v) { return B - ((v - 0.15) / 0.85) * (B - TOPc); };
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    XP.el("line", { x1: L, y1: TOPc - 8, x2: L, y2: B }, svg, "s-ink");
    T(svg, R, B + 20, "time →", "t-muted", "end", 12);
    T(svg, L - 10, TOPc + 4, "power", "t-muted", "end", 12);
    var gap = XP.el("polygon", { "fill-opacity": 0.2 }, svg, "f-brand");
    var dLine = XP.el("polyline", { fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round" }, svg, "s-ink");
    var sLine = XP.el("polyline", { fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round" }, svg, "s-accent");
    var dLab = T(svg, R + 4, 0, "demand", "t-ink", "start", 12);
    var sLab = T(svg, R + 4, 0, "supply", "t-accent", "start", 12);
    var early = T(svg, x(0.13), TOPc - 4, "early: big gap", "t-brand", "middle", 12);
    var late = T(svg, x(0.84), TOPc - 4, "later: close match", "t-accent", "middle", 12);
    early.setAttribute("font-weight", "600"); late.setAttribute("font-weight", "600");

    var NPTS = 160;
    XP.timeline(fig, {
      duration: 11.5,
      phases: [
        [0, "A neighbourhood with rooftop solar panels and batteries: the DERs."],
        [1.8, "Demand goes up and down. The controller is not given a forecast."],
        [4.6, "At first, its choices lag behind demand and the gap is large."],
        [7.6, "It learns from what it observes, and its supply tracks demand much more closely."]
      ],
      draw: function (t) {
        var show = XP.seg(t, 0, 1.4);
        gHouses.setAttribute("opacity", show);
        gFc.setAttribute("opacity", XP.seg(t, 1.8, 2.6));
        var u = XP.clamp((t - 2.2) / 8.6, 0, 1);
        var n = Math.max(1, Math.round(u * NPTS)), dp = [], sp = [], k;
        for (k = 0; k <= n; k++) {
          var uk = (k / NPTS);
          dp.push(x(uk).toFixed(1) + "," + y(demand(uk)).toFixed(1));
          sp.push(x(uk).toFixed(1) + "," + y(supply(uk)).toFixed(1));
        }
        var vis = u > 0 ? 1 : 0;
        dLine.setAttribute("points", dp.join(" "));
        sLine.setAttribute("points", sp.join(" "));
        gap.setAttribute("points", dp.concat(sp.slice().reverse()).join(" "));
        [dLine, sLine, gap].forEach(function (e) { e.setAttribute("opacity", vis); });
        var ue = n / NPTS;
        dLab.setAttribute("x", x(ue) + 6); dLab.setAttribute("y", y(demand(ue)) + (demand(ue) >= supply(ue) ? -4 : 12));
        sLab.setAttribute("x", x(ue) + 6); sLab.setAttribute("y", y(supply(ue)) + (demand(ue) >= supply(ue) ? 12 : -4));
        dLab.setAttribute("opacity", vis * (1 - XP.seg(t, 10.3, 10.8)));
        sLab.setAttribute("opacity", vis * (1 - XP.seg(t, 10.3, 10.8)));
        early.setAttribute("opacity", XP.seg(t, 4.6, 5.3));
        late.setAttribute("opacity", XP.seg(t, 9.6, 10.3));
        expBar.setAttribute("width", Math.max(0, 112 * u));
        // DER output meters follow current supply
        var sv = vis ? supply(ue) : 0;
        meters.forEach(function (m, i) {
          var hgt = 36 * XP.clamp(sv * weights[i], 0, 1);
          m.setAttribute("y", houses[i].y - 4 + 36 - hgt);
          m.setAttribute("height", hgt);
        });
        // data pulses
        var ph = ((t * 0.9) % 1);
        pulse1.setAttribute("cx", BUSX + (CX - BUSX) * ph);
        pulse2.setAttribute("cx", CX - (CX - BUSX) * ph);
        pulse1.setAttribute("opacity", vis && t < 11.2 ? 1 : 0);
        pulse2.setAttribute("opacity", vis && t < 11.2 ? 1 : 0);
      }
    });
  })();

  /* ---------- Figure 2: the learning loop, driven by the step-through ---------- */
  (function () {
    var svg = document.getElementById("der-steps-svg");
    var steps = document.getElementById("der-steps");
    if (!svg || !steps) return;

    function box(x, y, w, h, label, sub) {
      var r = XP.el("rect", { x: x, y: y, width: w, height: h, rx: 10, "stroke-width": 1.5 }, svg, "f-panel s-rule");
      var t = T(svg, x + w / 2, y + h / 2 + (sub ? -2 : 5), label, "t-ink", "middle", 14);
      t.setAttribute("font-weight", "600");
      if (sub) T(svg, x + w / 2, y + h / 2 + 15, sub, "t-muted", "middle", 11.5);
      return r;
    }
    var grid = box(70, 24, 160, 52, "Grid + DERs", "solar, batteries, demand");
    var ctrl = box(70, 214, 160, 52, "Controller", "no forecast inside");
    var mem = XP.el("rect", { x: 92, y: 120, width: 116, height: 50, rx: 8, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, svg, "f-bg s-rule");
    var memT = T(svg, 150, 141, "past experience", "t-muted", "middle", 12.5);
    var memT2 = T(svg, 150, 158, "(batches of data)", "t-muted", "middle", 11.5);

    // right side: grid -> controller (features, cost)
    var pR = XP.el("path", { d: "M230 50 H262 V240 H236", fill: "none", "stroke-width": 2 }, svg, "s-rule");
    var hR = arrowHead(svg, 232, 240, "l", "f-muted");
    var lF = T(svg, 270, 116, "features", "t-muted", "start", 12.5);
    var lC = T(svg, 270, 176, "cost", "t-muted", "start", 12.5);
    // left side: controller -> grid (allocation)
    var pL = XP.el("path", { d: "M70 240 H38 V50 H64", fill: "none", "stroke-width": 2 }, svg, "s-rule");
    var hL = arrowHead(svg, 68, 50, "r", "f-muted");
    var lA = T(svg, 28, 145, "allocation", "t-muted", "middle", 12.5);
    lA.setAttribute("transform", "rotate(-90 28 145)");

    XP.el("line", { x1: 340, y1: 16, x2: 340, y2: 284 }, svg, "s-rule");

    function panel() { var g = XP.el("g", {}, svg); g.style.transition = "opacity 0.4s ease"; return g; }
    var PX = 370, PR = 680;

    // panel 0: features
    var g0 = panel();
    T(g0, PX, 40, "What the controller sees", "t-ink", "start", 14).setAttribute("font-weight", "600");
    [["feature 1", 0.7], ["feature 2", 0.35], ["feature 3", 0.55]].forEach(function (f, i) {
      var yy = 80 + i * 44;
      T(g0, PX, yy + 12, f[0], "t-muted", "start", 12.5);
      XP.el("rect", { x: PX + 80, y: yy, width: 200, height: 16, rx: 8 }, g0, "f-panel");
      XP.el("rect", { x: PX + 80, y: yy, width: 200 * f[1], height: 16, rx: 8 }, g0, "f-accent");
    });
    T(g0, PX, 236, "load forecast:", "t-muted", "start", 12.5);
    T(g0, PX + 92, 236, "none", "t-brand", "start", 12.5).setAttribute("font-weight", "600");
    T(g0, PX, 264, "measured numbers describing the grid right now", "t-muted", "start", 11.5);

    // panel 1: allocation
    var g1 = panel();
    T(g1, PX, 40, "Allocation: output of each DER", "t-ink", "start", 14).setAttribute("font-weight", "600");
    [["solar 1", 0.8, "f-accent"], ["solar 2", 0.55, "f-accent"], ["solar 3", 0.7, "f-accent"], ["solar 4", 0.4, "f-accent"], ["battery 1", 0.6, "f-good"], ["battery 2", 0.3, "f-good"]].forEach(function (d, i) {
      var yy = 62 + i * 34;
      T(g1, PX, yy + 13, d[0], "t-muted", "start", 12.5);
      XP.el("rect", { x: PX + 80, y: yy, width: 200, height: 18, rx: 4 }, g1, "f-panel");
      var b = XP.el("rect", { x: PX + 80, y: yy, width: 200 * d[1], height: 18, rx: 4 }, g1, d[2]);
      b.setAttribute("data-w", 200 * d[1]);
    });

    // panel 2: quadratic cost
    var g2 = panel();
    T(g2, PX, 40, "A bowl-shaped cost", "t-ink", "start", 14).setAttribute("font-weight", "600");
    var bx0 = 525, bL = 390, bR = 660, bB = 250, bT = 70, d = "";
    for (var k = 0; k <= 40; k++) {
      var u = -1 + k / 20, xx = bx0 + u * (bR - bL) / 2, yy = bB - (1 - u * u) * 0 - u * u * (bB - bT);
      d += (k ? "L" : "M") + xx.toFixed(1) + " " + yy.toFixed(1);
    }
    XP.el("line", { x1: bL, y1: bB, x2: bR, y2: bB }, g2, "s-ink");
    XP.el("path", { d: d, fill: "none", "stroke-width": 3 }, g2, "s-accent");
    XP.el("circle", { cx: bx0 + 0.2 * (bR - bL) / 2, cy: bB - 0.04 * (bB - bT), r: 6 }, g2, "f-good");
    XP.el("circle", { cx: bx0 - 0.8 * (bR - bL) / 2, cy: bB - 0.64 * (bB - bT), r: 6 }, g2, "f-brand");
    T(g2, bx0, bB - 60, "small error: small cost", "t-muted", "middle", 12);
    T(g2, bx0 - 0.8 * (bR - bL) / 2 + 12, bB - 0.64 * (bB - bT) + 4, "big error: big cost", "t-muted", "start", 12);
    T(g2, bx0, bB + 18, "how far off (and how hard it pushes)", "t-muted", "middle", 12);

    // panel 3: least-squares fit
    var g3 = panel();
    T(g3, PX, 40, "Least-squares fit of long-term cost", "t-ink", "start", 14).setAttribute("font-weight", "600");
    var fL = 390, fR = 660, fB = 250, fT = 70;
    XP.el("line", { x1: fL, y1: fB, x2: fR, y2: fB }, g3, "s-ink");
    XP.el("line", { x1: fL, y1: fT, x2: fL, y2: fB }, g3, "s-ink");
    for (k = 0; k < 18; k++) {
      var px = 0.05 + (k / 17) * 0.9, py = 0.15 + 0.7 * px + 0.09 * Math.sin(k * 2.7);
      XP.el("circle", { cx: fL + px * (fR - fL), cy: fB - py * (fB - fT), r: 4 }, g3, "f-muted");
    }
    var fit = XP.el("line", { x1: fL, y1: fB - 0.15 * (fB - fT), x2: fR, y2: fB - 0.85 * (fB - fT), "stroke-width": 3, "stroke-linecap": "round" }, g3, "s-accent");
    T(g3, (fL + fR) / 2, fB + 18, "weighted sum of features", "t-muted", "middle", 12);
    var yl = T(g3, fL - 10, (fT + fB) / 2, "long-term cost", "t-muted", "middle", 12);
    yl.setAttribute("transform", "rotate(-90 " + (fL - 10) + " " + (fT + fB) / 2 + ")");
    var fitLen = Math.hypot(fR - fL, 0.7 * (fB - fT));

    // panel 4: closed form + stability
    var g4 = panel();
    T(g4, PX, 40, "The best decision is a formula", "t-ink", "start", 14).setAttribute("font-weight", "600");
    XP.el("rect", { x: PX, y: 58, width: 290, height: 54, rx: 10 }, g4, "f-accent-soft");
    var fm = T(g4, PX + 145, 91, "best action = formula(features)", "t-accent", "middle", 15);
    fm.setAttribute("font-weight", "600");
    T(g4, PX, 134, "computed directly: no search over actions", "t-muted", "start", 12.5);
    T(g4, PX, 170, "Explored: stability", "t-ink", "start", 13).setAttribute("font-weight", "600");
    var sd = "", sL = PX, sR = 660, sMid = 225;
    for (k = 0; k <= 120; k++) {
      var tt = k / 120;
      sd += (k ? "L" : "M") + (sL + tt * (sR - sL)).toFixed(1) + " " + (sMid - 34 * Math.exp(-4 * tt) * Math.cos(2 * Math.PI * 4 * tt)).toFixed(1);
    }
    XP.el("line", { x1: sL, y1: sMid, x2: sR, y2: sMid, "stroke-dasharray": "3 4" }, g4, "s-rule");
    XP.el("path", { d: sd, fill: "none", "stroke-width": 2.2 }, g4, "s-good");
    T(g4, PX, 282, "a stable system settles after a disturbance", "t-muted", "start", 12);

    var panels = [g0, g1, g2, g3, g4];
    // what is highlighted in the loop at each step
    var hi = [
      [pR, lF], [pL, lA, ctrl], [pR, lC, grid], [mem, memT, ctrl], [ctrl]
    ];
    var all = [grid, ctrl, mem, memT, memT2, pR, pL, lF, lC, lA, hR, hL];
    function setHi(e, on) {
      var tag = e.tagName.toLowerCase(), c = e.getAttribute("class") || "";
      if (tag === "text") e.setAttribute("class", on ? "t-accent" : (e === memT ? "t-muted" : "t-muted"));
      else if (tag === "path") { e.setAttribute("class", on ? "s-accent" : "s-rule"); e.setAttribute("stroke-width", on ? 3 : 2); }
      else if (tag === "rect") e.setAttribute("class", c.replace(/s-(rule|accent)/, on ? "s-accent" : "s-rule"));
      if (tag === "text") e.setAttribute("font-weight", on ? "600" : "400");
    }
    function show(i) {
      all.forEach(function (e) { if (e.tagName.toLowerCase() !== "polygon") setHi(e, false); });
      hi[i].forEach(function (e) { setHi(e, true); });
      hR.setAttribute("class", hi[i].indexOf(pR) >= 0 ? "f-accent" : "f-muted");
      hL.setAttribute("class", hi[i].indexOf(pL) >= 0 ? "f-accent" : "f-muted");
      panels.forEach(function (g, j) { g.setAttribute("opacity", j === i ? 1 : 0); });
      if (i === 3) {
        fit.style.transition = "none";
        fit.style.strokeDasharray = fitLen;
        fit.style.strokeDashoffset = fitLen;
        fit.getBoundingClientRect();
        fit.style.transition = XP.reduced ? "none" : "stroke-dashoffset 1s ease 0.2s";
        fit.style.strokeDashoffset = 0;
      }
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();
})();
