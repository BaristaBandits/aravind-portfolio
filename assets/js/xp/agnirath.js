/* Figures for projects/agnirath.html */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function txt(parent, x, y, s, cls, anchor, size, weight) {
    var e = XP.text(parent, x, y, s, cls, anchor);
    e.setAttribute("font-size", size || 13);
    if (weight) e.setAttribute("font-weight", weight);
    return e;
  }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function arrow(parent, x1, y1, x2, y2, cls, w) {
    XP.el("line", { x1: x1, y1: y1, x2: x2, y2: y2, "stroke-width": w || 2.5, "stroke-linecap": "round" }, parent, "s-" + cls);
    var a = Math.atan2(y2 - y1, x2 - x1), L = 9, W = 5;
    var p = [x2 + Math.cos(a) * 2, y2 + Math.sin(a) * 2,
      x2 - Math.cos(a) * L + Math.sin(a) * W, y2 - Math.sin(a) * L - Math.cos(a) * W,
      x2 - Math.cos(a) * L - Math.sin(a) * W, y2 - Math.sin(a) * L + Math.cos(a) * W];
    XP.el("polygon", { points: p.map(function (v) { return v.toFixed(1); }).join(" ") }, parent, "f-" + cls);
  }
  function car(parent, s) {
    var g = XP.el("g", {}, parent);
    XP.el("path", { d: "M-22,-4 Q-20,-11 -2,-12 Q18,-12 24,-5 L24,-3 L-22,-3 Z", transform: "scale(" + s + ")" }, g, "f-accent");
    XP.el("ellipse", { cx: 3 * s, cy: -13 * s, rx: 5.5 * s, ry: 3.5 * s }, g, "f-muted");
    XP.el("circle", { cx: -13 * s, cy: -2 * s, r: 2.8 * s }, g, "f-muted");
    XP.el("circle", { cx: 14 * s, cy: -2 * s, r: 2.8 * s }, g, "f-muted");
    return g;
  }

  /* ---------- Cartoon race model (shared by Figure 1 and step 4) ----------
     Control-stop positions and the speed level on each stage are read off the
     report's optimised velocity profile (Fig. 5); everything else is a cartoon. */
  var ROUTE = 3000;
  var STOPS = [330, 590, 985, 1215, 1490, 1760, 2165, 2415, 2700];
  var STAGE_V = [68, 52, 70, 52, 62, 63, 70, 53, 78, 64];
  var DT = 0.02, STOP_H = 0.5, C0 = 0.35 * 65 * 65;

  function simulate(kc, ks, rec) {
    var h = 0, pos = 0, S = 100, stage = 0, stopLeft = 0, minS = 100, out = [];
    while (h < 400) {
      var hod = (8 + h) % 24;
      var sun = hod > 6 && hod < 18 ? Math.sin(Math.PI * (hod - 6) / 12) : 0;
      var drive = hod >= 8 && hod < 17;
      var v = 0, status = "night";
      if (pos >= ROUTE) status = "finish";
      else if (stopLeft > 0) { status = "stop"; stopLeft -= DT; }
      else if (drive) {
        v = STAGE_V[stage]; status = "drive";
        pos += v * DT;
        if (stage < STOPS.length && pos >= STOPS[stage]) { pos = STOPS[stage]; stage++; stopLeft = STOP_H; }
        if (pos >= ROUTE) pos = ROUTE;
      } else if (sun > 0) status = "charge";
      var use = v > 0 ? kc * (v * v + C0) / (65 * 65 + C0) : 0;
      S = Math.min(100, S + (ks * sun - use) * DT);
      if (status !== "finish") minS = Math.min(minS, S);
      if (rec) out.push({ h: h, pos: pos, v: v, sun: sun, S: S, status: status, hod: hod });
      if (status === "finish") break;
      h += DT;
    }
    return { minS: minS, rec: out, H: h };
  }
  var MODEL = (function () {
    // calibrate so that solar ≈ 75% of use (report: ~30 kWh harvested vs ~40 kWh used)
    // and the lowest battery level is about 25%
    var base = simulate(1, 0, true), Ct = 0, St = 0;
    base.rec.forEach(function (r) { if (r.v > 0) Ct += (r.v * r.v + C0) / (65 * 65 + C0) * DT; St += r.sun * DT; });
    var lo = 0.1, hi = 20;
    for (var k = 0; k < 40; k++) {
      var mid = (lo + hi) / 2, m = simulate(mid, 0.75 * mid * Ct / St, false).minS;
      if (m > 25) lo = mid; else hi = mid;
    }
    return simulate(lo, 0.75 * lo * Ct / St, true);
  })();
  function atHour(h) {
    var r = MODEL.rec, i = Math.max(0, Math.min(r.length - 1, Math.round(h / DT)));
    return r[i];
  }

  /* ---------- Figure 1: the race in fast-forward ---------- */
  (function () {
    var fig = document.getElementById("ag-fig-race");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var X0 = 50, X1 = 650, GY = 172, T0 = 1.2, T1 = 11.0, DUR = 12;
    var xOf = function (km) { return X0 + (km / ROUTE) * (X1 - X0); };

    XP.el("rect", { x: 0, y: 0, width: 700, height: GY, rx: 10 }, svg, "f-accent-soft");
    var night = XP.el("rect", { x: 0, y: 0, width: 700, height: GY, rx: 10 }, svg, "f-muted");
    var sun = XP.el("circle", { r: 15 }, svg, "f-warm");
    var clock = txt(svg, 20, 30, "", "t-ink", "start", 15, 600);
    var dist = txt(svg, 680, 30, "", "t-ink", "end", 15, 600);
    var stat = txt(svg, 680, 50, "", "t-muted", "end", 13);

    XP.el("line", { x1: X0, y1: GY, x2: X1, y2: GY, "stroke-width": 6, "stroke-linecap": "round" }, svg, "s-rule");
    var done = XP.el("line", { x1: X0, y1: GY, x2: X0, y2: GY, "stroke-width": 6, "stroke-linecap": "round" }, svg, "s-accent");
    STOPS.forEach(function (km) {
      var x = xOf(km);
      XP.el("line", { x1: x, y1: GY - 3, x2: x, y2: GY - 22, "stroke-width": 1.5 }, svg, "s-ink");
      XP.el("polygon", { points: x + "," + (GY - 22) + " " + (x + 10) + "," + (GY - 18) + " " + x + "," + (GY - 14) }, svg, "f-brand");
    });
    txt(svg, X0, GY + 22, "Start · 0 km", "t-muted", "start", 12);
    txt(svg, X1, GY + 22, "Adelaide · ~3,000 km", "t-muted", "end", 12);
    txt(svg, 350, GY + 22, "flags = 9 control stops", "t-muted", "middle", 12);
    var carG = car(svg, 1);

    // gauges
    var GT = 206, GH = 112;
    [[20, 220], [250, 220], [480, 200]].forEach(function (c) {
      XP.el("rect", { x: c[0], y: GT, width: c[1], height: GH, rx: 10, "stroke-width": 1 }, svg, "f-panel s-rule");
    });
    txt(svg, 34, GT + 24, "Battery", "t-muted", "start", 13, 600);
    var batVal = txt(svg, 226, GT + 26, "", "t-ink", "end", 20, 600);
    var BW = 192, BX = 34, BY = GT + 42;
    XP.el("rect", { x: BX, y: BY, width: BW, height: 26, rx: 5, "stroke-width": 1 }, svg, "f-bg s-rule");
    var batFill = XP.el("rect", { x: BX, y: BY, height: 26, rx: 5 }, svg, "f-good");
    var sx = BX + BW * 0.2;
    XP.el("line", { x1: sx, y1: BY - 6, x2: sx, y2: BY + 32, "stroke-width": 2, "stroke-dasharray": "4 3" }, svg, "s-brand");
    txt(svg, sx - 4, BY + 50, "20% safety line", "t-brand", "start", 12);

    txt(svg, 264, GT + 24, "Speed (from the plan)", "t-muted", "start", 13, 600);
    var spdVal = txt(svg, 264, GT + 66, "", "t-accent", "start", 30, 600);
    XP.el("rect", { x: 264, y: GT + 82, width: 192, height: 8, rx: 4 }, svg, "f-bg");
    var spdFill = XP.el("rect", { x: 264, y: GT + 82, height: 8, rx: 4 }, svg, "f-accent");
    txt(svg, 456, GT + 106, "bar: 0 to 125 km/h limit", "t-muted", "end", 11);

    txt(svg, 494, GT + 24, "Sunlight on the panels", "t-muted", "start", 13, 600);
    var sunVal = txt(svg, 494, GT + 66, "", "t-warm", "start", 22, 600);
    XP.el("rect", { x: 494, y: GT + 82, width: 172, height: 8, rx: 4 }, svg, "f-bg");
    var sunFill = XP.el("rect", { x: 494, y: GT + 82, height: 8, rx: 4 }, svg, "f-warm");

    var H = MODEL.H;
    var tOf = function (h) { return T0 + (h / H) * (T1 - T0); };
    var STATUS = { drive: "driving", stop: "control stop", night: "stopped for the night", charge: "parked, charging from the sun", finish: "finished" };

    XP.timeline(fig, {
      duration: DUR,
      phases: [
        [0, "Start: a full battery and about 3,000 km to go."],
        [T0, "Daytime: the car drives at the planned speed, halting briefly at control stops, while sunlight flows in."],
        [tOf(22), "Night: the car parks. Low sun before dusk and after dawn tops the battery up."],
        [tOf(H * 0.5), "Each day the battery drains while driving and gains some back while parked in the sun. It never crosses the 20% line."],
        [T1, "Finish in Adelaide, with the battery still above the safety line."]
      ],
      draw: function (t) {
        var h = XP.clamp((t - T0) / (T1 - T0), 0, 1) * H;
        var r = atHour(h);
        var x = xOf(r.pos);
        carG.setAttribute("transform", "translate(" + x.toFixed(1) + "," + (GY - 2) + ")");
        done.setAttribute("x2", x.toFixed(1));
        var hod = r.hod, dark = r.sun > 0 ? Math.max(0, 0.25 - r.sun) * 2 : 0.6;
        night.setAttribute("opacity", dark.toFixed(2));
        var vis = hod > 5.5 && hod < 18.5;
        sun.setAttribute("cx", (40 + ((hod - 6) / 12) * 620).toFixed(1));
        sun.setAttribute("cy", (GY - 8 - Math.max(0, r.sun) * 105).toFixed(1));
        sun.setAttribute("opacity", vis ? 1 : 0);
        var mins = Math.floor((hod % 1) * 60 / 10) * 10;
        clock.textContent = "time of day " + pad(Math.floor(hod)) + ":" + pad(mins);
        dist.textContent = fmt(r.pos) + " km of ~3,000";
        stat.textContent = t < T0 ? "on the start line" : STATUS[r.status];
        batVal.textContent = Math.round(r.S) + "%";
        batFill.setAttribute("width", (BW * r.S / 100).toFixed(1));
        spdVal.textContent = r.v > 0 ? r.v + " km/h" : "0 km/h";
        spdFill.setAttribute("width", (192 * r.v / 125).toFixed(1));
        sunVal.textContent = r.sun <= 0 ? "none" : r.sun < 0.35 ? "low" : r.sun < 0.75 ? "medium" : "strong";
        sunFill.setAttribute("width", (172 * Math.max(0, r.sun)).toFixed(1));
      }
    });
  })();

  /* ---------- Figure 2: method step-through ---------- */
  (function () {
    var svg = document.getElementById("ag-svg-steps");
    var steps = document.getElementById("ag-steps");
    if (!svg || !steps) return;
    var names = ["1 · Car energy", "2 · Sun & route", "3 · Optimise speed", "4 · Simulate race"];
    var boxes = names.map(function (n, i) {
      var x = 14 + i * 172;
      var r = XP.el("rect", { x: x, y: 8, width: 152, height: 36, rx: 18, "stroke-width": 1.5 }, svg);
      var t = txt(svg, x + 76, 31, n, "", "middle", 13, 600);
      if (i < 3) arrow(svg, x + 155, 26, x + 168, 26, "ink", 1.5);
      return [r, t];
    });
    var groups = [0, 1, 2, 3].map(function () { return XP.el("g", {}, svg); });
    var anim = [];

    // step 1: forces on the car
    (function (g) {
      XP.el("line", { x1: 120, y1: 210, x2: 640, y2: 210, "stroke-width": 2 }, g, "s-ink");
      var c = car(g, 3.2);
      c.setAttribute("transform", "translate(400,214)");
      arrow(g, 330, 160, 190, 160, "brand", 3);
      txt(g, 190, 150, "air drag: grows with speed²", "t-brand", "start", 13, 600);
      arrow(g, 330, 196, 255, 196, "warm", 3);
      txt(g, 190, 232, "rolling resistance (tyres): about the same at any speed", "t-warm", "start", 12);
      arrow(g, 470, 140, 470, 112, "ink", 2);
      txt(g, 480, 118, "hills and speeding up add more", "t-muted", "start", 12);
      txt(g, 350, 266, "power needed = total force × speed, plus motor losses (which depend on motor temperature)", "t-accent", "middle", 13, 600);
    })(groups[0]);

    // step 2: sun curve and route profile
    (function (g) {
      var L = 40, R = 320, T = 80, B = 230;
      XP.el("line", { x1: L, y1: B, x2: R, y2: B }, g, "s-ink");
      var d = "M" + L + "," + B, k;
      for (k = 0; k <= 60; k++) {
        var hh = k / 60 * 24, s = hh > 6 && hh < 18 ? Math.exp(-Math.pow((hh - 12) / 2.8, 2) / 2) : 0;
        d += " L" + (L + (k / 60) * (R - L)).toFixed(1) + "," + (B - s * (B - T)).toFixed(1);
      }
      XP.el("path", { d: d + " L" + R + "," + B + " Z", "fill-opacity": 0.35 }, g, "f-warm");
      XP.el("path", { d: d, fill: "none", "stroke-width": 2.5 }, g, "s-warm");
      ["0:00", "6:00", "12:00", "18:00", "24:00"].forEach(function (s, i) { txt(g, L + i * (R - L) / 4, B + 18, s, "t-muted", "middle", 11); });
      txt(g, (L + R) / 2, 72, "sunlight over one day (smooth fit)", "t-warm", "middle", 13, 600);

      var L2 = 380, R2 = 670;
      var pd = "M" + L2 + "," + B;
      for (k = 0; k <= 60; k++) {
        var e = 175 + 18 * Math.sin(k / 6) + 10 * Math.sin(k / 2.3) - k * 0.4;
        pd += " L" + (L2 + (k / 60) * (R2 - L2)).toFixed(1) + "," + e.toFixed(1);
      }
      XP.el("path", { d: pd + " L" + R2 + "," + B + " Z" }, g, "f-panel");
      XP.el("path", { d: pd.replace("M" + L2 + "," + B + " L", "M"), fill: "none", "stroke-width": 2 }, g, "s-ink");
      XP.el("line", { x1: L2, y1: B, x2: R2, y2: B }, g, "s-ink");
      txt(g, (L2 + R2) / 2, 72, "road slope and wind on each stretch", "t-ink", "middle", 13, 600);
      arrow(g, 610, 110, 560, 110, "accent", 2);
      arrow(g, 640, 128, 590, 128, "accent", 2);
      txt(g, 545, 114, "wind", "t-accent", "end", 12);
      txt(g, (L2 + R2) / 2, B + 18, "distance along the route", "t-muted", "middle", 11);
    })(groups[1]);

    // step 3: from first guess to an optimised speed plan
    var planPath;
    (function (g) {
      var L = 50, R = 500, T = 70, B = 240, VMAX = 130;
      var x = function (km) { return L + (km / ROUTE) * (R - L); };
      var y = function (v) { return B - (v / VMAX) * (B - T); };
      XP.el("line", { x1: L, y1: B, x2: R, y2: B }, g, "s-ink");
      XP.el("line", { x1: L, y1: T, x2: L, y2: B }, g, "s-ink");
      XP.el("line", { x1: L, y1: y(125), x2: R, y2: y(125), "stroke-dasharray": "6 4", "stroke-width": 1.5 }, g, "s-brand");
      txt(g, R, y(125) - 6, "speed limit", "t-brand", "end", 12);
      txt(g, (L + R) / 2, B + 20, "distance along the route →", "t-muted", "middle", 12);
      txt(g, L - 8, y(0) + 4, "0", "t-muted", "end", 11);
      txt(g, L - 8, y(100) + 4, "100", "t-muted", "end", 11);
      txt(g, L + 4, T - 6, "speed (km/h)", "t-muted", "start", 12);
      XP.el("line", { x1: L, y1: y(60), x2: R, y2: y(60), "stroke-dasharray": "5 4", "stroke-width": 2 }, g, "s-ink");
      txt(g, R, B + 40, "grey line: first guess (one flat speed) · blue: improved plan", "t-muted", "end", 11.5);
      var bounds = [0].concat(STOPS, [ROUTE]), pts = [];
      for (var i = 0; i < bounds.length - 1; i++) {
        pts.push([bounds[i], 0]);
        pts.push([bounds[i] + 25, STAGE_V[i]]);
        pts.push([bounds[i + 1] - 25, STAGE_V[i]]);
        pts.push([bounds[i + 1], 0]);
      }
      planPath = XP.el("path", { fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round" }, g, "s-accent");
      planPath.xpDraw = function (p) {
        planPath.setAttribute("d", pts.map(function (q, j) {
          var v = 60 + (q[1] - 60) * p;
          if (q[1] === 0) v = 60 * (1 - p);
          return (j ? "L" : "M") + x(q[0]).toFixed(1) + "," + y(v).toFixed(1);
        }).join(" "));
      };
      planPath.xpDraw(1);
      txt(g, 530, 90, "Goal: shortest total time", "t-accent", "start", 14, 600);
      ["battery stays above 20%", "under the speed limit", "motor power within limits", "zero speed at control stops"].forEach(function (s, i) {
        txt(g, 530, 122 + i * 26, "✓ " + s, "t-ink", "start", 12.5);
      });
      txt(g, 530, 236, "COBYLA keeps nudging the speeds", "t-muted", "start", 12);
      txt(g, 530, 252, "while every check still passes", "t-muted", "start", 12);
    })(groups[2]);

    // step 4: battery level after each stretch
    var simBars = [];
    (function (g) {
      var L = 60, R = 660, T = 70, B = 240, N = 40;
      XP.el("line", { x1: L, y1: B, x2: R, y2: B }, g, "s-ink");
      var y = function (s) { return B - (s / 100) * (B - T); };
      var w = (R - L) / N;
      for (var i = 0; i < N; i++) {
        var km = (i + 0.5) / N * ROUTE, S = 100;
        for (var j = 0; j < MODEL.rec.length; j++) if (MODEL.rec[j].pos >= km) { S = MODEL.rec[j].S; break; }
        simBars.push([XP.el("rect", { x: L + i * w + 1.5, width: w - 3, rx: 2 }, g, "f-good"), y(S), B]);
      }
      XP.el("line", { x1: L, y1: y(20), x2: R, y2: y(20), "stroke-dasharray": "6 4", "stroke-width": 2 }, g, "s-brand");
      txt(g, R, T - 8, "red dashed line: 20% safety line", "t-brand", "end", 12);
      txt(g, L - 8, y(100) + 4, "100%", "t-muted", "end", 11);
      txt(g, L - 8, y(0) + 4, "0%", "t-muted", "end", 11);
      txt(g, L, T - 8, "battery level after each stretch", "t-ink", "start", 13, 600);
      txt(g, (L + R) / 2, B + 22, "stretches of the route, start → Adelaide", "t-muted", "middle", 12);
    })(groups[3]);
    function drawBars(p) {
      simBars.forEach(function (b, i) {
        var q = XP.clamp(p * simBars.length - i, 0, 1), h = (b[2] - b[1]) * q;
        b[0].setAttribute("y", (b[2] - h).toFixed(1));
        b[0].setAttribute("height", h.toFixed(1));
      });
    }
    drawBars(1);

    var raf = 0;
    function run(fn, ms) {
      cancelAnimationFrame(raf);
      if (XP.reduced) { fn(1); return; }
      var t0 = performance.now();
      (function tick(now) {
        var p = XP.clamp((now - t0) / ms, 0, 1);
        fn(XP.ease(p));
        if (p < 1) raf = requestAnimationFrame(tick);
      })(t0);
    }
    function show(i) {
      boxes.forEach(function (b, j) {
        var on = j === i;
        b[0].setAttribute("class", on ? "f-accent-soft s-accent" : "f-panel s-rule");
        b[1].setAttribute("class", on ? "t-accent" : "t-muted");
      });
      groups.forEach(function (g, j) {
        if (j === i) { if (!g.parentNode) svg.appendChild(g); } else if (g.parentNode) svg.removeChild(g);
      });
      if (i === 2) run(planPath.xpDraw, 1400);
      if (i === 3) run(drawBars, 1600);
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: cruise-speed slider -> air-drag energy ---------- */
  (function () {
    var svg = document.getElementById("ag-svg-speed");
    var input = document.getElementById("ag-speed");
    var out = document.getElementById("ag-speed-val");
    if (!svg || !input) return;
    var RHO = 1.2, CDA = 0.12, L = 70, R = 440, T = 30, B = 240, VMIN = 30, VMAX = 120, EMAX = 2.4;
    function drag(kmh) { var v = kmh / 3.6; return 0.5 * RHO * CDA * v * v; }          // N
    function ekwh(kmh) { return drag(kmh) * 1e5 / 3.6e6; }                               // kWh per 100 km
    var x = function (v) { return L + ((v - VMIN) / (VMAX - VMIN)) * (R - L); };
    var y = function (e) { return B - (e / EMAX) * (B - T); };

    [0, 0.5, 1, 1.5, 2].forEach(function (e) {
      XP.el("line", { x1: L, y1: y(e), x2: R, y2: y(e), "stroke-dasharray": "2 4" }, svg, "s-rule");
      txt(svg, L - 8, y(e) + 4, e.toFixed(1), "t-muted", "end", 11);
    });
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    [30, 60, 90, 120].forEach(function (v) { txt(svg, x(v), B + 18, String(v), "t-muted", "middle", 11); });
    txt(svg, (L + R) / 2, B + 40, "cruise speed (km/h)", "t-muted", "middle", 12);
    txt(svg, L, T - 12, "air-drag energy per 100 km (kWh)", "t-muted", "start", 12);
    var d = "";
    for (var v = VMIN; v <= VMAX; v += 2) d += (d ? " L" : "M") + x(v).toFixed(1) + "," + y(ekwh(v)).toFixed(1);
    XP.el("path", { d: d, fill: "none", "stroke-width": 3 }, svg, "s-accent");
    var guide = XP.el("line", { y1: B, "stroke-dasharray": "4 3", "stroke-width": 1.5 }, svg, "s-ink");
    var dot = XP.el("circle", { r: 7 }, svg, "f-accent");

    var rows = ["Time to cover 100 km", "Air pushing back", "Power just to beat the air", "Energy per 100 km (air only)", "Compared with 60 km/h"];
    var vals = rows.map(function (s, i) {
      txt(svg, 470, 44 + i * 46, s, "t-muted", "start", 12);
      return txt(svg, 470, 66 + i * 46, "", i === 4 ? "t-brand" : "t-ink", "start", 18, 600);
    });

    function render() {
      var s = parseFloat(input.value), e = ekwh(s), f = drag(s), p = f * s / 3.6 / 1000;
      var mins = Math.round(100 / s * 60);
      out.textContent = s + " km/h";
      guide.setAttribute("x1", x(s)); guide.setAttribute("x2", x(s)); guide.setAttribute("y2", y(e));
      dot.setAttribute("cx", x(s).toFixed(1)); dot.setAttribute("cy", y(e).toFixed(1));
      vals[0].textContent = Math.floor(mins / 60) + " h " + pad(mins % 60) + " min";
      vals[1].textContent = f.toFixed(0) + " N";
      vals[2].textContent = p.toFixed(2) + " kW";
      vals[3].textContent = e.toFixed(2) + " kWh";
      vals[4].textContent = "×" + (e / ekwh(60)).toFixed(2) + " energy, ×" + (60 / s).toFixed(2) + " time";
    }
    input.addEventListener("input", render);
    render();
  })();
})();
