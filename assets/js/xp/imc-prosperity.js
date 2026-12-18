/* Figures for projects/imc-prosperity.html (generic teaching illustrations) */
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
  function money(v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v); }

  /* ---------- Figure 1: toy order book with a market maker ---------- */
  (function () {
    var fig = document.getElementById("pr-fig-book");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var CX = 350, PW = 30, TOP = 50, RH = 19, U = 22;
    var yOf = function (p) { return TOP + (105 - p) * RH; };     // row centre
    var bidX = CX - PW, askX = CX + PW;

    txt(svg, bidX - 6, 28, "offers to BUY (bids)", "t-accent", "end", 13, 600);
    txt(svg, askX + 6, 28, "offers to SELL (asks)", "t-warm", "start", 13, 600);
    txt(svg, CX, 28, "price", "t-muted", "middle", 12);
    for (var p = 95; p <= 105; p++) {
      XP.el("line", { x1: 60, y1: yOf(p) + RH / 2, x2: 640, y2: yOf(p) + RH / 2 }, svg, "s-rule");
      txt(svg, CX, yOf(p) + 4.5, String(p), "t-ink", "middle", 12.5, p === 100 ? 600 : null);
    }
    XP.el("line", { x1: 60, y1: yOf(105) - RH / 2, x2: 640, y2: yOf(105) - RH / 2 }, svg, "s-rule");

    var others = { 98: 4, 97: 6, 96: 5, 95: 7, 102: 4, 103: 5, 104: 6, 105: 4 };
    Object.keys(others).forEach(function (k) {
      var pr = +k, n = others[k], w = n * U, bid = pr < 100;
      XP.el("rect", { x: bid ? bidX - w : askX, y: yOf(pr) - RH / 2 + 3, width: w, height: RH - 6, rx: 3, "fill-opacity": 0.45 }, svg, bid ? "f-accent" : "f-warm");
    });
    // the market maker's own quotes
    var myBid = XP.el("rect", { y: yOf(99) - RH / 2 + 2, height: RH - 4, rx: 3, "stroke-width": 2 }, svg, "f-accent s-ink");
    var myAsk = XP.el("rect", { x: askX, y: yOf(101) - RH / 2 + 2, height: RH - 4, rx: 3, "stroke-width": 2 }, svg, "f-warm s-ink");
    var myBidLab = txt(svg, bidX - U - 8, yOf(99) + 4.5, "market maker: buy 1 at 99", "t-accent", "end", 12, 600);
    var myAskLab = txt(svg, askX + U + 8, yOf(101) + 4.5, "market maker: sell 1 at 101", "t-warm", "start", 12, 600);

    // spread bracket
    var BX = 600;
    var br = XP.el("path", { fill: "none", "stroke-width": 2 }, svg, "s-brand");
    var brLab = txt(svg, BX + 6, 0, "", "t-brand", "start", 12, 600);

    // traders
    var seller = XP.el("g", {}, svg), buyer = XP.el("g", {}, svg);
    XP.el("circle", { r: 8 }, seller, "f-muted");
    txt(seller, 0, -13, "seller", "t-muted", "middle", 11.5, 600);
    XP.el("circle", { r: 8 }, buyer, "f-muted");
    txt(buyer, 0, -13, "buyer", "t-muted", "middle", 11.5, 600);

    // tally
    var LY = 290;
    var cards = [["Units held", 20], ["Cash", 250], ["Earned so far", 480]].map(function (c) {
      XP.el("rect", { x: c[1], y: LY, width: 200, height: 60, rx: 10, "stroke-width": 1 }, svg, "f-panel s-rule");
      txt(svg, c[1] + 14, LY + 22, c[0], "t-muted", "start", 12, 600);
      return txt(svg, c[1] + 14, LY + 48, "0", "t-ink", "start", 20, 600);
    });
    txt(svg, 690, LY - 8, "market maker's tally", "t-muted", "end", 11.5);

    function bracket(lo, hi, label, op) {
      var y1 = yOf(hi), y2 = yOf(lo);
      br.setAttribute("d", "M" + (BX - 6) + "," + y1 + " L" + BX + "," + y1 + " L" + BX + "," + y2 + " L" + (BX - 6) + "," + y2);
      brLab.setAttribute("y", (y1 + y2) / 2 + 4);
      brLab.textContent = label;
      br.setAttribute("opacity", op); brLab.setAttribute("opacity", op);
    }

    XP.timeline(fig, {
      duration: 12,
      phases: [
        [0, "An order book lists offers to buy (bids) and to sell (asks). Here the best bid is 98 and the best ask is 102."],
        [2.2, "A market maker posts both sides: buy at 99, sell at 101. The spread narrows from 4 to 2."],
        [4.6, "A trader who wants to sell right now takes the best bid: the market maker buys one unit at 99."],
        [7.2, "Another trader wants to buy right now and takes the best ask: the market maker sells one unit at 101."],
        [9.6, "Bought at 99, sold at 101: the market maker keeps the 2-point spread, as long as the price did not move in between."]
      ],
      draw: function (t) {
        var post = XP.seg(t, 2.4, 3.6), sIn = XP.seg(t, 4.8, 6.2), sOut = XP.seg(t, 6.3, 7.0);
        var bIn = XP.seg(t, 7.4, 8.8), bOut = XP.seg(t, 8.9, 9.6);
        var bidW = U * post * (1 - sOut), askW = U * post * (1 - bOut);
        myBid.setAttribute("x", (bidX - bidW).toFixed(1)); myBid.setAttribute("width", bidW.toFixed(1));
        myAsk.setAttribute("width", askW.toFixed(1));
        myBid.setAttribute("opacity", bidW > 0.5 ? 1 : 0); myAsk.setAttribute("opacity", askW > 0.5 ? 1 : 0);
        myBidLab.setAttribute("opacity", post * (1 - XP.seg(t, 4.6, 5.0))); myAskLab.setAttribute("opacity", post * (1 - XP.seg(t, 7.2, 7.6)));

        if (t < 3.0) bracket(98, 102, "spread = 4", 1 - XP.seg(t, 2.4, 3.0));
        else bracket(99, 101, "spread = 2", XP.seg(t, 3.0, 3.6) * (1 - XP.seg(t, 4.6, 5.0)));

        var sx = 70 + (bidX - U - 14 - 70) * sIn;
        seller.setAttribute("transform", "translate(" + sx.toFixed(1) + "," + yOf(99) + ")");
        seller.setAttribute("opacity", t > 4.7 && t < 7.0 ? 1 : 0);
        var bx = 630 - (630 - askX - U - 14) * bIn;
        buyer.setAttribute("transform", "translate(" + bx.toFixed(1) + "," + yOf(101) + ")");
        buyer.setAttribute("opacity", t > 7.3 && t < 9.6 ? 1 : 0);

        var held = (t >= 6.3 ? 1 : 0) - (t >= 8.9 ? 1 : 0), cash = (t >= 6.3 ? -99 : 0) + (t >= 8.9 ? 101 : 0);
        cards[0].textContent = String(held);
        cards[1].textContent = money(cash);
        cards[2].textContent = t >= 8.9 ? "+2" : "0";
      }
    });
  })();

  /* ---------- Figure 2: be the market maker ---------- */
  (function () {
    var svg = document.getElementById("pr-svg-toy");
    var input = document.getElementById("pr-spread");
    if (!svg || !input) return;
    var out = document.getElementById("pr-spread-val");
    var L = 70, R = 330, T = 20, B = 240, PMIN = 88, PMAX = 112;
    var y = function (p) { return B - ((p - PMIN) / (PMAX - PMIN)) * (B - T); };
    var S = { fair: 100, held: 0, cash: 0, msg: "Send a trader, or move the price." };

    XP.el("line", { x1: L, y1: T, x2: L, y2: B }, svg, "s-ink");
    for (var p = 90; p <= 110; p += 4) {
      XP.el("line", { x1: L, y1: y(p), x2: R, y2: y(p), "stroke-dasharray": "2 4" }, svg, "s-rule");
      txt(svg, L - 8, y(p) + 4, String(p), "t-muted", "end", 11);
    }
    txt(svg, L, T - 6, "price", "t-muted", "end", 11);
    var fairLine = XP.el("line", { x1: L, x2: R, "stroke-width": 2, "stroke-dasharray": "6 4" }, svg, "s-ink");
    var fairLab = txt(svg, R + 6, 0, "", "t-ink", "start", 12, 600);
    var ask = XP.el("rect", { x: L + 30, width: 100, height: 8, rx: 3 }, svg, "f-warm");
    var bid = XP.el("rect", { x: L + 30, width: 100, height: 8, rx: 3 }, svg, "f-accent");
    var askLab = txt(svg, L + 140, 0, "", "t-warm", "start", 12, 600);
    var bidLab = txt(svg, L + 140, 0, "", "t-accent", "start", 12, 600);

    var rows = ["Units held", "Cash", "Units worth (at fair price)", "Profit (cash + units)"];
    var vals = rows.map(function (s, i) {
      txt(svg, 450, 34 + i * 46, s, "t-muted", "start", 12);
      return txt(svg, 450, 56 + i * 46, "", i === 3 ? "t-accent" : "t-ink", "start", 18, 600);
    });
    var msg = txt(svg, 450, 236, "", "t-muted", "start", 11.5);

    function half() { return parseInt(input.value, 10) / 2; }
    function render() {
      var h = half(), f = S.fair;
      out.textContent = String(input.value);
      fairLine.setAttribute("y1", y(f)); fairLine.setAttribute("y2", y(f));
      fairLab.setAttribute("y", y(f) + 4); fairLab.textContent = "fair price " + f;
      ask.setAttribute("y", y(f + h) - 4); bid.setAttribute("y", y(f - h) - 4);
      askLab.setAttribute("y", y(f + h) - 1); askLab.textContent = "your ask " + (f + h);
      bidLab.setAttribute("y", y(f - h) + 10); bidLab.textContent = "your bid " + (f - h);
      vals[0].textContent = String(S.held);
      vals[1].textContent = money(S.cash);
      vals[2].textContent = money(S.held * f);
      vals[3].textContent = money(S.cash + S.held * f);
      msg.textContent = S.msg;
    }
    function on(id, fn) { var b = document.getElementById(id); if (b) b.addEventListener("click", function () { fn(); render(); }); }
    on("pr-sell", function () { var px = S.fair - half(); S.held += 1; S.cash -= px; S.msg = "You bought 1 unit at " + px + "."; });
    on("pr-buy", function () { var px = S.fair + half(); S.held -= 1; S.cash += px; S.msg = "You sold 1 unit at " + px + "."; });
    on("pr-up", function () { if (S.fair + 3 <= 106) S.fair += 3; S.msg = "Fair price is now " + S.fair + ". Check your profit."; });
    on("pr-down", function () { if (S.fair - 3 >= 94) S.fair -= 3; S.msg = "Fair price is now " + S.fair + ". Check your profit."; });
    on("pr-reset", function () { S.fair = 100; S.held = 0; S.cash = 0; S.msg = "Send a trader, or move the price."; });
    input.addEventListener("input", render);
    render();
  })();
})();
