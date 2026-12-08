/* Interactive figures for "The Derivative" (v3 runtime). One L.onReady block per figure, each with an L.test.
   Colour roles for the whole lesson: ink = the function, blue = the point you drag / the input a,
   amber = secants and averages, green = tangents and what survives the limit, red = what vanishes (excess, corner, error),
   purple = the derivative's own graph. */
const S = (t) => 4.9 * t * t;                 // metres fallen after t seconds
const C = (v) => L.css(v);
/** press an arrow key on a handle n times (self-tests drive the real keyboard path) */
const press = (el, key, times = 1) => { for (let i = 0; i < times; i++) el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })); };
const sup = (k) => String(k).replace(/-/g, "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
/** 3.2×10⁻⁵ */
const sci = (v) => { const [m, e] = v.toExponential(1).split("e"); return m + "×10" + sup(+e); };

/* ---------- 1. The falling stone, with its distance graph ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, player } = F;
  const fig = $("w-fall"); if (!fig) return;
  const T = 3.2, X0 = -0.7;
  const P = L.plot(fig.querySelector("svg"), { xmin: -1.55, xmax: 3.75, ymin: -53, ymax: 6, w: 720, h: 420, pad: 22, grid: false, axes: false, ticks: "none" });
  const back = P.layer(), top = P.unclipped();
  let t = 3;
  const h = handle(P, C("--blue"), (x, y) => { t = clamp(Math.sqrt(clamp(-y, 0, 60) / 4.9), 0, T); draw(); return [X0, -S(t)]; }, "the falling stone");
  function draw() {
    const ink = C("--ink"), faint = C("--faint"), muted = C("--muted"), blue = C("--blue"), amber = C("--amber"), rule = C("--rule-strong");
    back.clear(); top.clear();
    // ruler, distance downward
    const rx = X0 - 0.3;
    P.line(rx, 0, rx, -50, { stroke: rule, "stroke-width": 1.5 }, back);
    for (let d = 0; d <= 50; d += 10) {
      P.line(rx - 0.07, -d, rx, -d, { stroke: rule, "stroke-width": 1.5 }, back);
      P.text(rx - 0.11, -d - 1.2, d + (d ? "" : " m"), { "text-anchor": "end" }, back);
    }
    // time axis for the graph along the top
    P.line(0, 0, 3.45, 0, { stroke: rule, "stroke-width": 1.5 }, back);
    for (let k = 1; k <= 3; k++) { P.line(k, 0, k, 0.9, { stroke: rule, "stroke-width": 1.5 }, back); P.text(k, 1.9, k + " s", { "text-anchor": "middle" }, back); }
    label(P, 3.45, 1.9, "time", muted, top, "end");
    // whole seconds already passed: ghost stones, depth guides, and the distance covered during that second
    let prev = 0;
    for (let k = 1; k <= 3; k++) {
      if (t + 1e-9 < k) break;
      const d = S(k);
      P.line(X0 + 0.18, -d, k, -d, { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, back);
      P.dot(X0, -d, 7, { fill: "none", stroke: blue, "stroke-opacity": 0.4, "stroke-width": 1.5 }, back);
      val(P, X0 + 0.2, -(prev + d) / 2 - 1.3, "+" + n(d - prev, 1) + " m", amber, top);
      prev = d;
    }
    // the curve, traced only up to now
    const pts = []; for (let i = 0; i <= 80; i++) { const u = t * i / 80; pts.push([u, -S(u)]); }
    F.poly(P, pts, { stroke: ink, "stroke-width": 2.25 }, back);
    P.line(X0 + 0.2, -S(t), t, -S(t), { stroke: blue, "stroke-width": 1, "stroke-dasharray": "3 3", "stroke-opacity": 0.7 }, back);
    P.dot(t, -S(t), 4.5, { fill: ink }, back);
    P.dot(X0, -S(t), 9, { fill: blue }, back);
    const early = t < 1.2;
    val(P, t + (early ? 0.1 : -0.12), -S(t) - 3.4, n(t, 2) + " s, " + n(S(t), 1) + " m", ink, top, early ? "start" : "end");
    h.place(X0, -S(t), blue);
    fig._v = { t, s: S(t) };
  }
  player({ play: "fall-play" }, () => {
    if (t >= T - 1e-9) { t = 0; draw(); return true; }
    t = Math.min(T, t + 1 / 30); draw(); return t < T;
  }, () => { t = 0; draw(); }, 30);
  draw(); L.onTheme.push(draw);
  L.test("falling stone: dragging the stone changes time and distance consistently", () => {
    const t0 = fig._v.t; press(h, "ArrowUp", 5); const v = fig._v;
    L.assert(v.t < t0 - 0.1, "moving the stone up should rewind time");
    L.assert(Math.abs(v.s - 4.9 * v.t * v.t) < 1e-9, "distance must be 4.9 t²");
    press(h, "ArrowDown", 40); return Math.abs(fig._v.t - T) < 1e-9;
  });
});

/* ---------- 2. Secant: drag two points ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle } = F;
  const fig = $("w-secant"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: 0, xmax: 3.4, ymin: 0, ymax: 56, w: 720, h: 420, pad: 36 });
  const g = P.layer(), top = P.unclipped();
  let a = 1, b = 2.5;
  const mk = (which) => handle(P, C("--blue"), (x) => {
    x = clamp(x, 0.05, 3.25);
    if (which === "a" && Math.abs(x - b) > 0.04) a = x;
    if (which === "b" && Math.abs(x - a) > 0.04) b = x;
    draw(); const u = which === "a" ? a : b; return [u, S(u)];
  }, which === "a" ? "first moment" : "second moment");
  const ha = mk("a"), hb = mk("b");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), faint = C("--faint"), blue = C("--blue"), amber = C("--amber");
    g.clear(); top.clear();
    const lo = Math.min(a, b), hi = Math.max(a, b), m = (S(hi) - S(lo)) / (hi - lo), sec = (x) => S(lo) + m * (x - lo);
    P.fn(S, { stroke: ink, "stroke-width": 2.25 }, g);
    P.fn(sec, { stroke: amber, "stroke-width": 2.5 }, g);
    P.line(lo, S(lo), hi, S(lo), { stroke: faint, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    P.line(hi, S(lo), hi, S(hi), { stroke: faint, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    P.dot(a, S(a), 6, { fill: blue }, g); P.dot(b, S(b), 6, { fill: blue }, g);
    val(P, (lo + hi) / 2, S(lo) - 3.4, "Δt = " + n(hi - lo, 2) + " s", muted, top, "middle");
    val(P, hi + 0.06, (S(lo) + S(hi)) / 2 - 1, "Δs = " + n(S(hi) - S(lo), 1) + " m", muted, top);
    const mx = (lo + hi) / 2 - 0.1;
    val(P, mx, Math.min(sec(mx) + 4.5, 53), "slope " + n(m, 1) + " m/s", amber, top, "end");
    label(P, 3.36, 2.2, "time t (s)", muted, top, "end");
    label(P, 0.06, 52.5, "distance fallen (m)", muted, top);
    ha.place(a, S(a), blue); hb.place(b, S(b), blue);
    fig._v = { a, b, m };
  }
  draw(); L.onTheme.push(draw);
  L.test("secant: dragging a point keeps slope = 4.9·(a + b)", () => {
    const m0 = fig._v.m; press(hb, "ArrowRight", 3); const v = fig._v;
    L.assert(v.m > m0, "moving the later point later should steepen the secant");
    press(hb, "ArrowLeft", 3);
    return Math.abs(v.m - 4.9 * (v.a + v.b)) < 1e-9;
  });
});

/* ---------- 3. Shrinking h: secant → tangent ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, seg } = F;
  const fig = $("w-limit"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: 0, xmax: 3.4, ymin: 0, ymax: 56, w: 720, h: 420, pad: 36 });
  const g = P.layer(), top = P.unclipped();
  const sl = $("lim-h");
  let mag = 1, side = 1;
  const hd = handle(P, C("--amber"), (x) => {
    let d = x - 2; if (Math.abs(d) < 0.001) d = 0.001 * (side || 1);
    side = d > 0 ? 1 : -1; mag = clamp(Math.abs(d), 0.001, 1);
    sl.value = Math.log10(mag); document.querySelector('output[for="lim-h"]').textContent = n(mag, mag < 0.01 ? 3 : 2) + " s";
    $("lim-side")._pick(side > 0 ? "after" : "before", true);
    draw(); return [2 + side * mag, S(2 + side * mag)];
  }, "second point of the secant");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), blue = C("--blue"), amber = C("--amber"), green = C("--green");
    g.clear(); top.clear();
    const h = side * mag, m = (S(2 + h) - S(2)) / h, tan = (x) => 19.6 + 19.6 * (x - 2);
    P.fn(S, { stroke: ink, "stroke-width": 2.25 }, g);
    P.fn(tan, { stroke: green, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
    P.fn((x) => S(2) + m * (x - 2), { stroke: amber, "stroke-width": 2.5 }, g);
    P.dot(2 + h, S(2 + h), 6, { fill: amber }, g);
    P.dot(2, S(2), 6, { fill: blue }, g);
    label(P, 2.3, tan(2.3) - 5.5, "tangent", green, top);
    val(P, 2.3, tan(2.3) - 9.9, "slope " + n(m, mag < 0.01 ? 4 : 2) + " m/s", amber, top);
    label(P, 2 - 0.08, S(2) + 2.6, "t = 2", blue, top, "end");
    label(P, 3.36, 2.2, "time t (s)", muted, top, "end");
    label(P, 0.06, 52.5, "distance fallen (m)", muted, top);
    hd.place(2 + h, S(2 + h), amber);
    fig._v = { h, m };
  }
  L.slider(sl, (v) => { mag = Math.pow(10, v); draw(); }, (v) => { const m = Math.pow(10, v); return n(m, m < 0.01 ? 3 : 2) + " s"; });
  seg("lim-side", (v) => { side = v === "after" ? 1 : -1; draw(); });
  L.onTheme.push(draw);
  L.test("limit: secant slope → 19.6 from both sides", () => {
    F.fire(sl, -3); const after = fig._v.m;
    $("lim-side")._pick("before"); const before = fig._v.m;
    $("lim-side")._pick("after"); F.fire(sl, 0);
    L.assert(Math.abs(after - 19.6049) < 1e-6, "h = +0.001 gives 19.6049, got " + after);
    L.assert(Math.abs(before - 19.5951) < 1e-6, "h = −0.001 gives 19.5951, got " + before);
    return Math.abs(fig._v.m - 24.5) < 1e-9;
  });
});

/* ---------- 4. Average speed as a function of h: a line with a hole ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle } = F;
  const fig = $("w-quot"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -1.25, xmax: 1.25, ymin: 12.5, ymax: 26.5, w: 720, h: 360, pad: 36, ticks: "edge" });
  const g = P.layer(), top = P.unclipped();
  const G = (h) => 19.6 + 4.9 * h;
  let h = 0.5;
  const hd = handle(P, C("--amber"), (x) => {
    let u = clamp(x, -1.15, 1.15); if (Math.abs(u) < 0.01) u = 0.01 * (h >= 0 ? 1 : -1);
    h = u; draw(); return [h, G(h)];
  }, "interval length h");
  function draw() {
    const muted = C("--muted"), amber = C("--amber"), green = C("--green"), red = C("--red"), surface = C("--surface");
    g.clear(); top.clear();
    P.line(-1.25, 19.6, 1.25, 19.6, { stroke: green, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
    P.fn(G, { stroke: amber, "stroke-width": 2.5 }, g);
    P.line(h, 19.6, h, G(h), { stroke: red, "stroke-width": 3 }, g);
    P.dot(0, 19.6, 6, { fill: surface, stroke: amber, "stroke-width": 2.5 }, g);
    P.dot(h, G(h), 6, { fill: amber }, g);
    const r = h > 0;
    val(P, h + (r ? 0.05 : -0.05), (19.6 + G(h)) / 2 - 0.3, "4.9h = " + n(4.9 * h, 2), red, top, r ? "start" : "end");
    val(P, h + (r ? -0.06 : 0.06), G(h) + 0.6, n(G(h), 2) + " m/s", amber, top, r ? "end" : "start");
    label(P, -1.2, 20.0, "19.6", green, top);
    label(P, 0.05, 18.6, "no value at h = 0", muted, top);
    label(P, 1.22, 13.1, "interval length h (s)", muted, top, "end");
    label(P, -1.2, 25.6, "average speed (m/s)", muted, top);
    hd.place(h, G(h), amber);
    fig._v = { h, g: G(h) };
  }
  draw(); L.onTheme.push(draw);
  L.test("average-speed line: value is exactly 19.6 + 4.9h and h never reaches 0", () => {
    press(hd, "ArrowLeft", 9); const v1 = fig._v;
    L.assert(Math.abs(v1.g - (19.6 + 4.9 * v1.h)) < 1e-9 && v1.h < 0.5, "line value");
    press(hd, "ArrowLeft", 2); const v2 = fig._v;
    press(hd, "ArrowRight", 11);
    return v2.h !== 0;
  });
});

/* ---------- 5. The epsilon-delta game ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, tween, lerp } = F;
  const fig = $("w-eps"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -1.05, xmax: 1.05, ymin: 14.2, ymax: 25.2, w: 720, h: 400, pad: 36, ticks: "edge" });
  const g = P.layer(), top = P.unclipped();
  const G = (h) => 19.6 + 4.9 * h, YD = 14.75, XE = -0.92;
  let eps = 2, del = 0.7, cancel = () => {};
  const he = handle(P, C("--blue"), (x, y) => { cancel(); eps = clamp(y - 19.6, 0.15, 4.1); draw(); return [XE, 19.6 + eps]; }, "tolerance epsilon");
  const hdl = handle(P, C("--ink"), (x) => { cancel(); del = clamp(x, 0.02, 0.98); draw(); return [del, YD]; }, "reply delta");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), faint = C("--faint"), blue = C("--blue"), amber = C("--amber"), green = C("--green"), red = C("--red"), surface = C("--surface");
    g.clear(); top.clear();
    // ε band
    L.el("rect", { x: P.X(-1.05), y: P.Y(19.6 + eps), width: P.X(1.05) - P.X(-1.05), height: P.Y(19.6 - eps) - P.Y(19.6 + eps), fill: blue, "fill-opacity": 0.1 }, g);
    for (const s of [1, -1]) P.line(-1.05, 19.6 + s * eps, 1.05, 19.6 + s * eps, { stroke: blue, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, g);
    // δ window
    L.el("rect", { x: P.X(-del), y: P.Y(25.2), width: P.X(del) - P.X(-del), height: P.Y(14.2) - P.Y(25.2), fill: ink, "fill-opacity": 0.05 }, g);
    for (const s of [1, -1]) P.line(s * del, 14.2, s * del, 25.2, { stroke: muted, "stroke-width": 1.25, "stroke-dasharray": "3 4" }, g);
    // the line: faint outside the window, green/red inside
    P.fn(G, { stroke: amber, "stroke-width": 1.5, "stroke-opacity": 0.45 }, g);
    const lim = eps / 4.9, inner = Math.min(del, lim);
    P.line(-inner, G(-inner), inner, G(inner), { stroke: green, "stroke-width": 4, "stroke-linecap": "round" }, g);
    const ok = del <= lim + 1e-12;
    if (!ok) for (const s of [1, -1]) P.line(s * lim, G(s * lim), s * del, G(s * del), { stroke: red, "stroke-width": 4, "stroke-linecap": "round" }, g);
    P.dot(0, 19.6, 5.5, { fill: surface, stroke: ink, "stroke-width": 2 }, g);
    val(P, XE + 0.07, 19.6 + eps + 0.35, "ε = " + n(eps, 2), blue, top);
    val(P, del + 0.075, YD - 0.12, "δ = " + n(del, 3), ink, top);
    label(P, 0, 24.45, ok ? "every h in the window lands in the band" : "some h in the window escape the band", ok ? green : red, top, "middle");
    label(P, 1.02, 19.9, "19.6", muted, top, "end");
    he.place(XE, 19.6 + eps, blue); hdl.place(del, YD, ink);
    fig._v = { eps, del, ok };
  }
  $("eps-answer").addEventListener("click", () => {
    cancel(); const d0 = del, d1 = eps / 4.9;
    cancel = tween(500, (t) => { del = lerp(d0, d1, t); draw(); }, () => { del = d1; draw(); });
  });
  draw(); L.onTheme.push(draw);
  L.test("epsilon-delta: δ = ε/4.9 wins, a wider δ loses", () => {
    L.assert(!fig._v.ok, "the starting δ should be too wide");
    $("eps-answer").click(); const v = fig._v;
    L.assert(v.ok && Math.abs(v.del - v.eps / 4.9) < 1e-9, "reply should be ε/4.9");
    press(he, "ArrowDown", 3); L.assert(!fig._v.ok, "shrinking ε without changing δ should lose");
    $("eps-answer").click(); return fig._v.ok;
  });
});

/* ---------- 6. The derivative as the tangent's slope, with a one-second triangle ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle } = F;
  const fig = $("w-tangent"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: 0, xmax: 3.4, ymin: 0, ymax: 56, w: 720, h: 420, pad: 36 });
  const g = P.layer(), top = P.unclipped();
  let t0 = 2;
  const hd = handle(P, C("--blue"), (x) => { t0 = clamp(x, 0.2, 2.3); draw(); return [t0, S(t0)]; }, "moment t");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), faint = C("--faint"), blue = C("--blue"), green = C("--green");
    g.clear(); top.clear();
    const v = 9.8 * t0, y0 = S(t0);
    P.fn(S, { stroke: ink, "stroke-width": 2.25 }, g);
    P.fn((x) => y0 + v * (x - t0), { stroke: green, "stroke-width": 2.25 }, g);
    P.line(t0, y0, t0 + 1, y0, { stroke: faint, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    P.line(t0 + 1, y0, t0 + 1, y0 + v, { stroke: green, "stroke-width": 3 }, g);
    P.dot(t0, y0, 6, { fill: blue }, g);
    val(P, t0 + 0.5, y0 - 3.2, "1 s", muted, top, "middle");
    val(P, t0 + 1.06, y0 + v / 2 - 1, n(v, 1) + " m", green, top);
    val(P, t0 - 0.1, y0 + 2.6, "s′(" + n(t0, 2) + ") = " + n(v, 1) + " m/s", blue, top, "end");
    label(P, 3.36, 2.2, "time t (s)", muted, top, "end");
    label(P, 0.06, 52.5, "distance fallen (m)", muted, top);
    hd.place(t0, y0, blue);
    fig._v = { t0, v };
  }
  draw(); L.onTheme.push(draw);
  L.test("tangent: the triangle's rise equals 9.8·t", () => {
    press(hd, "ArrowLeft", 4); const v = fig._v; press(hd, "ArrowRight", 4);
    return v.t0 < 2 && Math.abs(v.v - 9.8 * v.t0) < 1e-9;
  });
});

/* ---------- 7. Zoom: local linearity, two linked views ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, seg, tween, lerp } = F;
  const fig = $("w-zoom"); if (!fig) return;
  const [svgL, svgR] = fig.querySelectorAll("svg");
  const FN = { sq: [(x) => x * x, (x) => 2 * x], sin: [Math.sin, Math.cos], abs: [Math.abs, (x) => Math.sign(x)] };
  const PL = L.plot(svgL, { xmin: -2.5, xmax: 2.5, ymin: -1.6, ymax: 4.4, w: 360, h: 320, pad: 22 });
  const gl = PL.layer(), tl = PL.unclipped();
  let from = "sq", to = "sq", blend = 1, a = 1, zoom = 10, cancel = () => {};
  const f = (x) => lerp(FN[from][0](x), FN[to][0](x), blend), df = (x) => lerp(FN[from][1](x), FN[to][1](x), blend);
  const hd = handle(PL, C("--blue"), (x) => { a = clamp(x, -2, 2); draw(); return [a, f(a)]; }, "point to magnify");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), blue = C("--blue"), green = C("--green"), red = C("--red");
    const y0 = f(a), w = 1.2 / zoom, k = (320 - 44) / (360 - 44);
    gl.clear(); tl.clear();
    PL.fn(f, { stroke: ink, "stroke-width": 2.25 }, gl);
    const bw = Math.max(PL.X(a + w) - PL.X(a - w), 8), bh = bw * k;
    L.el("rect", { x: PL.X(a) - bw / 2, y: PL.Y(y0) - bh / 2, width: bw, height: bh, fill: "none", stroke: blue, "stroke-width": 1.5 }, gl);
    PL.dot(a, y0, 5, { fill: blue }, gl);
    hd.place(a, y0, blue);
    // right: rebuilt for the new window
    svgR.innerHTML = "";
    const PR = L.plot(svgR, { xmin: a - w, xmax: a + w, ymin: y0 - w * k, ymax: y0 + w * k, w: 360, h: 320, pad: 22, grid: false, axes: false, ticks: "none" });
    L.el("rect", { x: 22, y: 22, width: 316, height: 276, fill: "none", stroke: blue, "stroke-width": 1.5, rx: 2 }, svgR);
    const corner = to === "abs" && blend === 1 && Math.abs(a) < w * 0.9;
    const m = df(a);
    if (!corner) PR.line(a - w, y0 - m * w, a + w, y0 + m * w, { stroke: green, "stroke-width": 2, "stroke-dasharray": "7 5" });
    PR.fn(f, { stroke: ink, "stroke-width": 3 }, PR.root, 600);
    PR.dot(a, y0, 5, { fill: blue });
    const tr = PR.unclipped();
    label(PR, a - w * 0.93, y0 + w * k * 0.82, "×" + (zoom < 10 ? n(zoom, 1) : Math.round(zoom)), muted, tr);
    if (corner) label(PR, a, y0 - w * k * 0.35, "corner: no single slope", red, tr, "middle");
    else val(PR, a + w * 0.08, y0 - w * k * 0.3, "slope " + n(m, 3), green, tr);
    fig._v = { a, m, corner };
  }
  L.slider($("zoom-z"), (v) => { zoom = Math.pow(10, v); draw(); }, (v) => "×" + (Math.pow(10, v) < 10 ? n(Math.pow(10, v), 1) : Math.round(Math.pow(10, v))));
  to = from = seg("zoom-f", (v) => {
    cancel(); from = to; to = v; blend = 0; const a0 = a, a1 = v === "abs" ? 0 : a;
    cancel = tween(500, (t) => { blend = t; a = lerp(a0, a1, t); draw(); }, () => { from = to; blend = 1; a = a1; draw(); });
  });
  draw(); L.onTheme.push(draw);
  L.test("zoom: |x| at 0 shows a corner, x² has slope 2a", () => {
    $("zoom-f")._pick("abs"); const c = fig._v.corner;
    $("zoom-f")._pick("sq"); press(hd, "ArrowRight", 5); const v = fig._v;
    return c && !v.corner && Math.abs(v.m - 2 * v.a) < 1e-9 && v.a > 0;
  });
});

/* ---------- 8. Linear approximation: the error shrinks faster than h ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle } = F;
  const fig = $("w-linapprox"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -0.3, xmax: 2.7, ymin: -0.7, ymax: 5.4, w: 720, h: 400, pad: 30 });
  const g = P.layer(), top = P.unclipped();
  const f = (x) => x * x;
  let a = 1, h = 0.8;
  const ha = handle(P, C("--blue"), (x) => { a = clamp(x, 0.3, 1.5); h = clamp(h, -a + 0.05, 2.25 - a); draw(); return [a, f(a)]; }, "point a");
  const hh = handle(P, C("--amber"), (x) => { let u = clamp(x - a, -a + 0.05, 2.25 - a); if (Math.abs(u) < 0.02) u = 0.02 * (h >= 0 ? 1 : -1); h = u; draw(); return [a + h, f(a + h)]; }, "point a + h");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), faint = C("--faint"), blue = C("--blue"), amber = C("--amber"), green = C("--green"), red = C("--red");
    g.clear(); top.clear();
    const m = 2 * a, x1 = a + h, tanY = f(a) + m * h, err = f(x1) - tanY;
    P.fn(f, { stroke: ink, "stroke-width": 2.25 }, g);
    P.fn((x) => f(a) + m * (x - a), { stroke: green, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
    P.line(a, f(a), x1, f(a), { stroke: faint, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    P.line(x1, f(a), x1, tanY, { stroke: green, "stroke-width": 3 }, g);
    P.line(x1, tanY, x1, f(x1), { stroke: red, "stroke-width": 3.5 }, g);
    P.dot(a, f(a), 6, { fill: blue }, g); P.dot(x1, f(x1), 6, { fill: amber }, g);
    const r = h > 0, dx = r ? 0.06 : -0.06, an = r ? "start" : "end";
    val(P, x1 + dx, (f(a) + tanY) / 2 - 0.08, "f′(a)·h", green, top, an);
    if (Math.abs(err) > 0.03) val(P, x1 + dx, (tanY + f(x1)) / 2 - 0.08, "error", red, top, an);
    val(P, (a + x1) / 2, f(a) - 0.3, "h", muted, top, "middle");
    label(P, a, f(a) + (r ? 0.3 : -0.45), "a", blue, top, r ? "end" : "start");
    label(P, 2.6, 5.0, "f(x) = x²", ink, top, "end");
    ha.place(a, f(a), blue); hh.place(x1, f(x1), amber);
    F.set("la-h", n(h, 3)); F.set("la-e", n(err, 4)); F.set("la-r", n(err / h, 4));
    fig._v = { a, h, err };
  }
  draw(); L.onTheme.push(draw);
  L.test("linear approximation: error is exactly h² for x²", () => {
    press(hh, "ArrowLeft", 6); const v = fig._v; press(hh, "ArrowRight", 6);
    return v.h < 0.8 && Math.abs(v.err - v.h * v.h) < 1e-9;
  });
});

/* ---------- 9. The growing square ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, tween, lerp } = F;
  const fig = $("w-square"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -0.5, xmax: 10.2, ymin: -0.95, ymax: 5.8, w: 720, h: 440, pad: 18, equal: true, grid: false, axes: false, ticks: "none" });
  const g = P.layer(), top = P.unclipped();
  let x = 3, h = 0.6, cancel = () => {};
  const hx = handle(P, C("--blue"), (u) => { cancel(); x = clamp(u, 1, 4.9 - h); draw(); return [x, 0]; }, "side x");
  const hh = handle(P, C("--red"), (u, v) => { cancel(); h = clamp((u + v) / 2 - x, 0.03, Math.min(1.3, 4.9 - x)); draw(); return [x + h, x + h]; }, "growth h");
  const rect = (x0, y0, w, hh_, fill, op) => F.poly(P, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + hh_], [x0, y0 + hh_]], { close: true, fill, "fill-opacity": op, stroke: C("--surface"), "stroke-width": 1.5 }, g);
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), faint = C("--faint"), green = C("--green"), red = C("--red");
    g.clear(); top.clear();
    rect(0, 0, x, x, faint, 0.22);
    rect(x, 0, h, x, green, 0.55); rect(0, x, x, h, green, 0.55);
    rect(x, x, h, h, red, 0.85);
    label(P, x / 2, x / 2 - 0.1, "x²", ink, top, "middle");
    label(P, x + h + 0.12, x / 2 - 0.1, "x·h", green, top);
    label(P, x / 2, x + h + 0.14, "x·h", green, top, "middle");
    label(P, x + h + 0.28, x + h - 0.12, "h²", red, top);
    val(P, x / 2, -0.55, "x = " + n(x, 2), muted, top, "middle");
    // the bar: added area ÷ h = 2x + h, stacked
    const bx = 7.4, bw = 0.9, sc = 0.5;
    rect(bx, 0, bw, 2 * x * sc, green, 0.55); rect(bx, 2 * x * sc, bw, h * sc, red, 0.85);
    val(P, bx + bw + 0.12, x * sc - 0.1, "2x = " + n(2 * x, 2), green, top);
    val(P, bx + bw + 0.12, 2 * x * sc + Math.max(h * sc / 2, 0.25) - 0.05, "h = " + n(h, 2), red, top);
    label(P, bx + bw / 2, -0.55, "added area ÷ h", muted, top, "middle");
    val(P, bx + bw / 2, (2 * x + h) * sc + 0.62, n(2 * x + h, 2), ink, top, "middle");
    hx.place(x, 0, C("--blue")); hh.place(x + h, x + h, red);
    fig._v = { x, h, ratio: ((x + h) ** 2 - x * x) / h };
  }
  const go = (target) => { cancel(); const h0 = h; cancel = tween(700, (t) => { h = lerp(h0, target, t); draw(); }, () => { h = target; draw(); }); };
  $("sq-shrink").addEventListener("click", () => go(0.04));
  $("sq-reset").addEventListener("click", () => go(0.6));
  draw(); L.onTheme.push(draw);
  L.test("square: added area ÷ h = 2x + h, and Shrink drives h to 0.04", () => {
    $("sq-shrink").click(); const v = fig._v; $("sq-reset").click();
    press(hx, "ArrowLeft", 3); const w = fig._v;
    return Math.abs(v.h - 0.04) < 1e-12 && Math.abs(v.ratio - (2 * v.x + v.h)) < 1e-9 && w.x < 2.5;
  });
});

/* ---------- 10. Tracing the derivative ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, seg, tween } = F;
  const fig = $("w-tracer"); if (!fig) return;
  const [svgA, svgB] = fig.querySelectorAll("svg");
  const FN = { sq: { f: (x) => x * x, d: (x) => 2 * x, y: [-0.8, 7], dy: [-5.6, 5.6], nf: "x²", nd: "2x", dd: () => 2 },
               cube: { f: (x) => x ** 3, d: (x) => 3 * x * x, y: [-17, 17], dy: [-2.5, 19.5], nf: "x³", nd: "3x²", dd: (x) => 6 * x },
               sin: { f: Math.sin, d: Math.cos, y: [-1.5, 1.5], dy: [-1.5, 1.5], nf: "sin x", nd: "cos x", dd: (x) => -Math.sin(x) } };
  let key = "sq", x = 1.2, A, B, ga, ta, gb, tb, hd, cancel = () => {};
  function setup() {
    svgA.innerHTML = ""; svgB.innerHTML = "";
    const D = FN[key];
    A = L.plot(svgA, { xmin: -2.6, xmax: 2.6, ymin: D.y[0], ymax: D.y[1], w: 720, h: 250, pad: 24 });
    B = L.plot(svgB, { xmin: -2.6, xmax: 2.6, ymin: D.dy[0], ymax: D.dy[1], w: 720, h: 210, pad: 24 });
    ga = A.layer(); ta = A.unclipped(); gb = B.layer(); tb = B.unclipped();
    hd = handle(A, C("--blue"), (u) => { cancel(); x = clamp(u, -2.5, 2.5); draw(); return [x, FN[key].f(x)]; }, "point on the curve");
  }
  function draw() {
    const D = FN[key], ink = C("--ink"), faint = C("--faint"), blue = C("--blue"), green = C("--green"), purple = C("--purple");
    ga.clear(); ta.clear(); gb.clear(); tb.clear();
    const y = D.f(x), m = D.d(x), span = (D.y[1] - D.y[0]) / 6 / Math.max(1, Math.abs(m) / 3);
    A.fn(D.f, { stroke: ink, "stroke-width": 2.25 }, ga);
    A.line(x - span * 2, y - m * span * 2, x + span * 2, y + m * span * 2, { stroke: green, "stroke-width": 2.5 }, ga);
    A.line(x, D.y[0], x, D.y[1], { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, ga);
    A.dot(x, y, 6, { fill: blue }, ga);
    label(A, -1.0, D.y[1] - (D.y[1] - D.y[0]) * 0.1, "f(x) = " + D.nf, ink, ta, "end");
    // put the value on the side of the tangent away from the curve, moving along the direction in which the line leaves it
    const below = D.dd(x) >= 0, dir = (below ? 1 : -1) * (m >= 0 ? 1 : -1) * (Math.abs(m) < 1e-9 ? (x < 0 ? 1 : -1) : 1);
    let lx = x + 0.16 * dir; if (lx > 2.0) { lx = x - 0.16; } if (lx < -2.0) { lx = x + 0.16; }
    const ly = y + m * (lx - x) + (D.y[1] - D.y[0]) * (below ? -0.13 : 0.08);
    val(A, lx, ly, "slope " + n(m, 2), green, ta, lx > x ? "start" : "end");
    const pts = []; for (let i = 0; i <= 200; i++) { const u = -2.6 + (x + 2.6) * i / 200; pts.push([u, D.d(u)]); }
    F.poly(B, pts, { stroke: purple, "stroke-width": 2.5 }, gb);
    B.line(x, 0, x, m, { stroke: green, "stroke-width": 2, "stroke-dasharray": "4 3" }, gb);
    B.line(x, D.dy[0], x, D.dy[1], { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 4" }, gb);
    B.dot(x, m, 5.5, { fill: purple }, gb);
    label(B, -1.0, D.dy[1] - (D.dy[1] - D.dy[0]) * 0.12, "f′(x) = " + D.nd, purple, tb, "end");
    hd.place(x, y, blue);
    fig._v = { x, m };
  }
  key = seg("tr-f", (v) => { cancel(); key = v; setup(); draw(); });
  $("tr-play").addEventListener("click", () => { cancel(); cancel = tween(4000, (t) => { x = -2.5 + 5 * t; draw(); }); });
  setup(); draw(); L.onTheme.push(draw);
  L.test("tracer: plotted height equals the tangent's slope", () => {
    $("tr-f")._pick("cube"); press(hd, "ArrowRight", 3); const v = fig._v;
    $("tr-f")._pick("sq");
    return Math.abs(v.m - 3 * v.x * v.x) < 1e-9 && v.x > 1.2;
  });
});

/* ---------- 11. The growing cube, pulled apart ---------- */
L.onReady(() => {
  const { $, n, label, seg, tween, lerp, hex, mix } = F;
  const fig = $("w-cube"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -1.3, xmax: 7.0, ymin: -0.85, ymax: 5.4, w: 720, h: 460, pad: 16, equal: true, grid: false, axes: false, ticks: "none" });
  const g = P.layer(), top = P.unclipped();
  const X = 2, KX = 0.45, KY = 0.32;
  let h = 0.7, gap = 0.75, cancel = () => {};
  const pr = (x, y, z) => [x + KX * z, y + KY * z];
  function box(x0, y0, z0, dx, dy, dz, col) {
    const x1 = x0 + dx, y1 = y0 + dy, z1 = z0 + dz, s = hex(C("--surface")), c = hex(col);
    const face = (pts, t) => F.poly(P, pts.map((p) => pr(...p)), { close: true, fill: mix(c, s, t), stroke: C("--surface"), "stroke-width": 1, "stroke-linejoin": "round" }, g);
    face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], 0.25);   // front
    face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], 0.5);    // top
    face([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], 0.05);   // right
  }
  function draw() {
    const faint = C("--faint"), green = C("--green"), red = C("--red");
    g.clear(); top.clear();
    const cells = [];
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) cells.push([i, j, k]);
    const lo = (i) => (i ? X + gap : 0), sz = (i) => (i ? h : X);
    cells.sort((p, q) => (p[0] + p[1] - p[2]) - (q[0] + q[1] - q[2]) || (q[2] - p[2]));
    for (const [i, j, k] of cells) {
      const c = i + j + k, col = c === 0 ? faint : c === 1 ? green : red;
      box(lo(i), lo(j), lo(k), sz(i), sz(j), sz(k), col);
    }
    let p = pr(X / 2, X / 2, 0); label(P, p[0], p[1] - 0.1, "x³", C("--ink"), top, "middle");
    if (gap > 0.3) {
      p = pr(X + gap + h / 2, 0, 0); label(P, p[0], p[1] - 0.45, "slab x²h", green, top, "middle");
      p = pr(X / 2, X + gap + h, X + gap + h); label(P, p[0], p[1] + 0.22, "rod xh²", red, top, "middle");
      p = pr(X + gap + h, X + gap + h / 2, X + gap + h / 2); label(P, p[0] + 0.3, p[1] - 0.1, "corner h³", red, top);
    }
    const ratio = 3 * X * X + 3 * X * h + h * h;
    F.set("cube-r", n(ratio, 2)); F.set("cube-3", n(3 * X * X, 2));
    fig._v = { h, gap, ratio };
  }
  L.slider($("cube-h"), (v) => { h = v; draw(); }, (v) => v.toFixed(2));
  seg("cube-mode", (v) => { cancel(); const g0 = gap, g1 = v === "apart" ? 0.75 : 0; cancel = tween(600, (t) => { gap = lerp(g0, g1, t); draw(); }, () => { gap = g1; draw(); }); });
  draw(); L.onTheme.push(draw);
  L.test("cube: added volume ÷ h = 3x² + 3xh + h², and the pieces reassemble", () => {
    F.fire($("cube-h"), 0.1); const v = fig._v;
    $("cube-mode")._pick("together"); const w = fig._v;
    $("cube-mode")._pick("apart"); F.fire($("cube-h"), 0.7);
    return Math.abs(v.ratio - (12 + 0.6 + 0.01)) < 1e-9 && w.gap === 0;
  });
});

/* ---------- 12. Where the derivative breaks: left and right secants ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle, seg, tween } = F;
  const fig = $("w-breaks"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -2.1, xmax: 2.1, ymin: -1.6, ymax: 2.4, w: 720, h: 400, pad: 30 });
  const g = P.layer(), top = P.unclipped();
  const FN = { abs: (x) => Math.abs(x), jump: (x) => (x < 0 ? 0 : 1), cbrt: Math.cbrt };
  let key = "abs", h = 1.2, fade = 1, cancel = () => {};
  const hd = handle(P, C("--amber"), (x) => { h = clamp(x, 0.02, 1.9); draw(); return [h, FN[key](h)]; }, "right-hand point");
  function draw() {
    const ink = C("--ink"), blue = C("--blue"), amber = C("--amber"), surface = C("--surface");
    g.clear(); top.clear();
    g.setAttribute("opacity", fade);
    const f = FN[key], f0 = f(0), mr = (f(h) - f0) / h, ml = (f(-h) - f0) / -h;
    if (key === "jump") {
      P.line(-2.1, 0, 0, 0, { stroke: ink, "stroke-width": 2.25 }, g); P.line(0, 1, 2.1, 1, { stroke: ink, "stroke-width": 2.25 }, g);
      P.dot(0, 0, 5, { fill: surface, stroke: ink, "stroke-width": 2 }, g);
    } else P.fn(f, { stroke: ink, "stroke-width": 2.25 }, g, 800);
    const ext = 0.35;
    P.line(-ext * h, f0 - mr * ext * h, h * (1 + ext), f0 + mr * h * (1 + ext), { stroke: amber, "stroke-width": 2.25 }, g);
    P.line(ext * h, f0 + ml * ext * h, -h * (1 + ext), f0 - ml * h * (1 + ext), { stroke: amber, "stroke-width": 2.25, "stroke-dasharray": "6 4" }, g);
    P.dot(-h, f(-h), 6, { fill: amber }, g); P.dot(h, f(h), 6, { fill: amber }, g);
    P.dot(0, f0, 6, { fill: blue }, g);
    const fmt = (m) => (Math.abs(m) >= 100 ? Math.round(m).toString().replace("-", "−") : n(m, 2));
    val(P, h + 0.08, clamp(f(h) - 0.35, -1.4, 2.1), "slope " + fmt(mr), amber, top);
    val(P, -h - 0.08, clamp(f(-h) + (key === "abs" ? -0.35 : 0.3), -1.4, 2.1), "slope " + fmt(ml), amber, top, "end");
    hd.place(h, f(h), amber);
    fig._v = { mr, ml };
  }
  key = seg("br-f", (v) => { cancel(); key = v; fade = 0; cancel = tween(350, (t) => { fade = t; draw(); }, () => { fade = 1; draw(); }); });
  draw(); L.onTheme.push(draw);
  L.test("breaks: corner slopes are ±1, cube root slopes blow up", () => {
    press(hd, "ArrowLeft", 10); const a = fig._v;
    $("br-f")._pick("cbrt"); press(hd, "ArrowLeft", 3); const c = fig._v;
    $("br-f")._pick("jump"); const j = fig._v; $("br-f")._pick("abs");
    return a.mr === 1 && a.ml === -1 && c.mr > 1.5 && Math.abs(c.mr - c.ml) < 1e-9 && j.mr === 0 && j.ml > 1;
  });
});

/* ---------- 13. Cancellation: shared digits are lost in the subtraction ---------- */
L.onReady(() => {
  const { $, n } = F;
  const fig = $("w-digits"); if (!fig) return;
  const svg = fig.querySelector("svg"); svg.setAttribute("viewBox", "0 0 720 250");
  const truth = Math.cos(1);
  /** number of leading significant digits two decimal strings share */
  const agree = (p, q) => { let c = 0, started = false; for (let i = 0; i < Math.min(p.length, q.length); i++) {
      if (p[i] !== q[i]) break; if (/\d/.test(p[i])) { if (p[i] !== "0") started = true; if (started) c++; } } return c; };
  let k = -11;
  function row(y, name, str, keep, colKeep, colRest) {
    L.el("text", { x: 256, y, class: "svg-lab", fill: C("--muted"), "text-anchor": "end" }, svg).textContent = name;
    const t = L.el("text", { x: 274, y, class: "svg-val", style: "font-size:20px" }, svg);
    let seen = 0, started = false, cut = str.length;
    for (let i = 0; i < str.length; i++) { if (/\d/.test(str[i])) { if (str[i] !== "0") started = true; if (started) seen++; } if (seen > keep) { cut = i; break; } }
    const a = L.el("tspan", { fill: colKeep }, t); a.textContent = str.slice(0, cut);
    const b = L.el("tspan", { fill: colRest }, t); b.textContent = str.slice(cut);
  }
  function draw() {
    svg.innerHTML = "";
    const h = Math.pow(10, k), s1 = Math.sin(1 + h), s0 = Math.sin(1), q = (s1 - s0) / h;
    const A = s1.toFixed(17), B = s0.toFixed(17), Q = q.toFixed(17), T = truth.toFixed(17);
    const shared = agree(A, B), good = agree(Q, T);
    const ink = C("--ink"), faint = C("--faint"), green = C("--green"), red = C("--red"), muted = C("--muted");
    row(48, "sin(1 + h)", A, shared, faint, ink);
    row(86, "sin(1)", B, shared, faint, ink);
    L.el("text", { x: 274, y: 116, class: "svg-lab", fill: muted }, svg).textContent = shared + " shared digits cancel";
    row(176, "difference ÷ h", Q, good, green, red);
    row(214, "cos 1", T, 17, ink, ink);
    L.el("text", { x: 274, y: 146, class: "svg-lab", fill: green }, svg).textContent = good + " correct digit" + (good === 1 ? "" : "s");
    fig._v = { shared, good };
  }
  L.slider($("dig-k"), (v) => { k = v; draw(); }, (v) => "10" + sup(v));
  L.onTheme.push(draw);
  L.test("digits: correct digits peak near h = 1e−8 and collapse at 1e−15", () => {
    const at = (v) => { F.fire($("dig-k"), v); return fig._v; };
    const g4 = at(-4).good, g8 = at(-8).good, g15 = at(-15); at(-11);
    return g8 >= 6 && g8 > g4 && g15.good <= 2 && g15.shared >= 14;
  });
});

/* ---------- 14. Error of the difference quotient against h, log scales ---------- */
L.onReady(() => {
  const { $, n, clamp, label, val, handle } = F;
  const fig = $("w-float"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -16.5, xmax: -0.5, ymin: -12, ymax: 0.8, w: 720, h: 420, pad: 40, ticks: "edge" });
  const g = P.layer(), top = P.unclipped();
  const truth = Math.cos(1), err = (k) => Math.abs((Math.sin(1 + 10 ** k) - Math.sin(1)) / 10 ** k - truth);
  const le = (k) => Math.log10(Math.max(err(k), 1e-17));
  const pts = []; for (let k = -16; k <= -1 + 1e-9; k += 0.05) pts.push([k, le(k)]);
  let k = -4;
  const hd = handle(P, C("--blue"), (x) => { k = clamp(x, -16, -1); draw(); return [k, le(k)]; }, "step size h");
  function draw() {
    const ink = C("--ink"), muted = C("--muted"), faint = C("--faint"), blue = C("--blue"), red = C("--red");
    g.clear(); top.clear();
    const eps = 2.220446049250313e-16, s1 = Math.sin(1);
    P.fn((x) => x + Math.log10(s1 / 2), { stroke: faint, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
    P.fn((x) => Math.log10(eps * s1) - x, { stroke: faint, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
    F.poly(P, pts, { stroke: red, "stroke-width": 2 }, g);
    label(P, -3.2, -3.2 + Math.log10(s1 / 2) + 0.9, "truncation ≈ h·|f″|/2", muted, top, "end");
    label(P, -12.9, Math.log10(eps * s1) + 12.9 + 0.9, "rounding ≈ ε·|f|/h", muted, top);
    const y = le(k);
    P.dot(k, y, 6, { fill: blue }, g);
    const left = k > -4.5;
    val(P, k + (left ? -0.3 : 0.3), clamp(y + 0.75, -11.4, 0.2), "h = " + sci(10 ** k) + ", error " + sci(err(k)), blue, top, left ? "end" : "start");
    label(P, -0.6, -11.6, "h", muted, top, "end");
    label(P, -11.6, 0.25, "error of the difference quotient", muted, top);
    hd.place(k, y, blue);
    fig._v = { k, e: err(k) };
  }
  // tick labels on this plot are exponents: rewrite them as powers of ten
  fig.querySelectorAll(".svg-tick").forEach((t) => { const v = parseFloat(t.textContent); if (isFinite(v)) t.textContent = "10" + sup(v); });
  draw(); L.onTheme.push(draw);
  L.test("float: error is smallest near 1e−8 and equals cos 1 at 1e−16", () => {
    const best = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    press(hd, "ArrowLeft", 5); const v = fig._v; press(hd, "ArrowRight", 5);
    L.assert(best[0] > -10 && best[0] < -6, "minimum at " + best[0]);
    L.assert(Math.abs(err(-16) - truth) < 1e-15, "at h = 1e-16 the quotient should be exactly 0");
    return v.k < -4 && Math.abs(v.e - err(v.k)) < 1e-18;
  });
});
