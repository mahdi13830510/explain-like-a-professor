/* This lesson's interactive figures. One L.onReady block per figure, plus an L.test that proves the
   interaction really works (run by scripts/check_html.py with ?selftest).
   Every figure exists for one insight, written in its data-insight attribute (references/figures.md).
   Drag the object itself; label one or two objects on the drawing and use F.legend for three or more series;
   put live values next to what they measure; animate between discrete states with F.tween.
   Name the moments worth seeing with L.figure(id, { states }) (and F.presets for buttons that jump there):
   the self-test checks they draw different pictures, and scripts/figure_review.py screenshots each one.
   Read colours with L.css("--blue") and redraw in L.onTheme so the figure follows dark mode. */
L.onReady(() => {
  const { $, n, clamp, fire, seg, label, val, handle, tween, lerp } = F;
  const fig = $("w-example"); if (!fig) return;
  const P = L.plot(fig.querySelector("svg"), { xmin: -2, xmax: 2, ymin: -3, ymax: 5, w: 560, h: 520, pad: 28, equal: true });
  const layer = P.layer(), top = P.unclipped();
  const FN = { sq: { f: (x) => x * x, d: (x) => 2 * x, name: "a·x²" },
               cube: { f: (x) => x * x * x / 2, d: (x) => 1.5 * x * x, name: "a·x³/2" } };
  // `blend` morphs smoothly from the previous function to the chosen one when the toggle changes
  let a = 1, from = "sq", to = "sq", blend = 1, x0 = 1, cancel = () => {};
  const f = (x) => a * lerp(FN[from].f(x), FN[to].f(x), blend);
  const d = (x) => a * lerp(FN[from].d(x), FN[to].d(x), blend);
  const h = handle(P, L.css("--blue"), (x) => { x0 = clamp(x, -1.8, 1.8); draw(); return [x0, f(x0)]; }, "point on the curve");

  function draw() {
    const ink = L.css("--ink"), blue = L.css("--blue"), amber = L.css("--amber"), faint = L.css("--faint");
    const y0 = f(x0), m = d(x0);
    layer.clear(); top.clear();
    P.fn(f, { stroke: ink, "stroke-width": 2.25 }, layer);
    P.fn((x) => y0 + m * (x - x0), { stroke: amber, "stroke-width": 2, "stroke-dasharray": "7 5" }, layer);
    P.line(x0, 0, x0, y0, { stroke: faint, "stroke-width": 1, "stroke-dasharray": "2 3" }, layer);
    P.dot(x0, y0, 6, { fill: blue, stroke: L.css("--surface"), "stroke-width": 2 }, layer);
    // direct labels instead of a legend; the live slope sits beside the tangent it describes
    label(P, -1.85, 4.55, "f(x) = " + FN[to].name, ink, top);
    // keep the value off both lines: below the point, on the side away from the tangent's rise
    const side = m >= 0 ? 1 : -1;
    val(P, clamp(x0 + 0.18 * side, -1.9, 1.9), clamp(y0 - 0.55, -2.7, 4.6), "slope " + n(m, 2), amber, top, side > 0 ? "start" : "end");
    h.place(x0, y0, blue);
    fig._v = { y0, m };
  }
  L.slider($("w-a"), (v) => { a = v; draw(); }, (v) => v.toFixed(2));
  to = from = seg("w-mode", (v) => {
    cancel(); from = to; to = v; blend = 0;
    cancel = tween(450, (t) => { blend = t; draw(); }, () => { from = to; blend = 1; });
  });
  draw();
  L.onTheme.push(draw);

  // the moments worth seeing: buttons for the student, states for the review screenshots
  const setX = (v) => { x0 = v; draw(); };
  const cases = { "at the bottom": () => { $("w-mode")._pick("sq"); setX(0); },
                  "climbing": () => { $("w-mode")._pick("sq"); setX(1.4); },
                  "flat but not a turn": () => { $("w-mode")._pick("cube"); setX(0); } };
  F.presets("w-cases", cases);
  L.figure("w-example", { states: cases });

  L.test("example figure: slider and toggle change the curve and the slope", () => {
    fire($("w-a"), 1); $("w-mode")._pick("sq"); const s1 = fig._v;
    fire($("w-a"), 2); const s2 = fig._v;
    L.assert(Math.abs(s1.y0 - 1) < 1e-9 && Math.abs(s1.m - 2) < 1e-9, "x² at x=1, a=1 should give f=1, f′=2");
    L.assert(Math.abs(s2.y0 - 2) < 1e-9 && Math.abs(s2.m - 4) < 1e-9, "doubling a should double f and f′");
    $("w-mode")._pick("cube"); const s3 = fig._v; fire($("w-a"), 1); $("w-mode")._pick("sq");
    return Math.abs(s3.y0 - 1) < 1e-9;
  });
});
