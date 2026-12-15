#!/usr/bin/env python3
"""Screenshot every figure of an HTML lesson on its own, in every state it registers, for a visual review.

Usage:  python3 figure_review.py path/to/lesson/index.html [--out DIR] [--only ID[,ID...]] [--dark] [--height PX]

For each <figure> in <main> it loads the page with ?only=<id>&state=<name> (lesson.js then shows that figure
alone and applies the state registered with L.figure(id, { states })), saves one cropped screenshot per state
and puts the states side by side in one sheet per figure: DIR/<id>.png (states that draw the same picture are
merged into one panel). It also writes DIR/review.md (kept complete across --only runs), listing
each figure's insight (data-insight) and the questions to answer while looking at its sheet.

Read every sheet. A figure that fails the review is rebuilt or deleted; deleting a weak figure is a fine outcome.
Needs a Chromium/Chrome binary; Pillow (optional) crops the shots and builds the sheets.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_html import find_browser  # noqa: E402

try:
    from PIL import Image, ImageChops, ImageDraw, ImageFont
except ImportError:  # still works, without cropping or sheets
    Image = None

QUESTIONS = """Answer these for each sheet, honestly, before delivering:

1. **Cover the caption.** From the picture alone, could a student state the insight above? If not, the figure
   decorates. Make the insight the most visible thing in it, or delete it.
2. **The states.** Does going from one state to the next change exactly the thing the insight is about, and
   visibly (not one number in a corner)? Identical-looking states mean the control teaches nothing.
3. **Mechanism or result?** Does it show the thing *doing* the work (the residuals, the projection, the
   probability mass moving), or only an output curve? A result plot needs the mechanism figure before it.
4. **Can every mark be named?** Each curve, colour, dash and shaded region is labelled on the drawing or in a
   legend. Nothing overlaps, nothing is clipped, text is readable at this size.
5. **Controls.** Each control shows its symbol, its meaning and its current value; its range is the range where
   something interesting happens; the opening state already shows the idea.
6. **Would they miss it?** If this figure were deleted, would the lesson lose an insight? If not, delete it.
7. **Is the insight true?** Does the picture actually behave the way the insight says? If the drawing shows
   something else (the path swings wider, not narrower), the picture is the evidence: fix the claim in the
   insight and the prose, or the code, never just the wording of the caption.
"""


def shoot(browser, url, out, w=1000, h=1400, extra=()):
    prof = tempfile.mkdtemp(prefix="elap-fig-")
    try:
        subprocess.run([browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}",
                        f"--window-size={w},{h}", "--virtual-time-budget=6000", *extra, f"--screenshot={out}", url],
                       capture_output=True, text=True, timeout=90)
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    return out.exists()


def dump(browser, url):
    prof = tempfile.mkdtemp(prefix="elap-fig-")
    try:
        return subprocess.run([browser, "--headless=new", "--disable-gpu", f"--user-data-dir={prof}", "--window-size=1000,1000",
                               "--virtual-time-budget=6000", "--dump-dom", url], capture_output=True, text=True, timeout=90).stdout
    finally:
        shutil.rmtree(prof, ignore_errors=True)


def crop(path):
    """Trim the page background around the figure; returns False if the figure runs off the bottom of the window."""
    if not Image: return True
    im = Image.open(path).convert("RGB")
    bg = Image.new("RGB", im.size, im.getpixel((2, 2)))
    box = ImageChops.difference(im, bg).getbbox()
    if box:
        l, t, r, b = box
        im.crop((max(0, l - 14), max(0, t - 14), min(im.width, r + 14), min(im.height, b + 14))).save(path)
        return b < im.height - 2
    return True


def digest(path):
    return hashlib.sha1(Image.open(path).convert("RGB").tobytes()).hexdigest() if Image else str(path)


def sheet(shots, out):
    """Put the states of one figure side by side (two per row), each with its state name above it."""
    if not Image:
        return
    ims = [(name, Image.open(p).convert("RGB")) for name, p in shots]
    font = None
    try:  # a font that has Greek letters, subscripts and the minus sign, so state names like "η = 1/18" render
        hit = subprocess.run(["fc-match", "-f", "%{file}", "sans:bold:charset=3b7 2080 2212"], capture_output=True, text=True, timeout=10).stdout.strip()
        if hit: font = ImageFont.truetype(hit, 22)
    except (OSError, subprocess.SubprocessError):
        pass
    for name in () if font else ("DejaVuSans-Bold.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                 "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "Arial Bold.ttf", "arialbd.ttf"):
        try: font = ImageFont.truetype(name, 22); break
        except OSError: pass
    if font is None:
        try: font = ImageFont.load_default(size=22)
        except TypeError: font = ImageFont.load_default()
    cols = 1 if len(ims) == 1 else 2
    cw = max(im.width for _, im in ims)
    cells = []
    for name, im in ims:
        cell = Image.new("RGB", (cw, im.height + 40), (255, 255, 255))
        ImageDraw.Draw(cell).text((12, 8), f"state: {name}", fill=(180, 60, 20), font=font)
        cell.paste(im, (0, 40))
        cells.append(cell)
    rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
    W = cols * cw + (cols - 1) * 16
    H = sum(max(c.height for c in r) for r in rows) + (len(rows) - 1) * 16
    canvas = Image.new("RGB", (W, H), (200, 200, 200))
    y = 0
    for r in rows:
        x = 0
        for c in r:
            canvas.paste(c, (x, y)); x += cw + 16
        y += max(c.height for c in r) + 16
    canvas.save(out)


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    page = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else page.parent / "_figures"
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    dark = "--dark" in sys.argv
    height = int(sys.argv[sys.argv.index("--height") + 1]) if "--height" in sys.argv else 1400
    browser = find_browser()
    if not browser: print("FAIL  no Chromium/Chrome found"); sys.exit(1)
    m = re.search(r'id="__figs"[^>]*>(.*?)</pre>', dump(browser, page.as_uri()), re.S)
    if not m: print("FAIL  the page did not list its figures (is this lesson's lesson.js the current template's?)"); sys.exit(1)
    import html as _h
    all_figs = json.loads(_h.unescape(m.group(1)))
    figs = [f for f in all_figs if f["id"] in only] if only else all_figs
    out.mkdir(parents=True, exist_ok=True)
    extra = ["--force-dark-mode", "--blink-settings=preferredColorScheme=0"] if dark else []
    jobs = []
    for f in figs:
        for st in ["initial"] + [s for s in f["states"] if s != "initial"]:
            safe = re.sub(r"[^a-zA-Z0-9]+", "-", st).strip("-") or "state"
            url = page.as_uri() + f"?only={quote(f['id'])}" + (f"&state={quote(st)}" if st != "initial" else "")
            jobs.append((f["id"], st, url, out / f"_{f['id']}__{safe}.png"))
    with ThreadPoolExecutor(4) as ex:
        ok = list(ex.map(lambda j: shoot(browser, j[2], j[3], h=height, extra=extra), jobs))
    for j, good in zip(jobs, ok):
        if not good: print(f"warn  screenshot failed: #{j[0]} state {j[1]}")
        elif not crop(j[3]): print(f"warn  #{j[0]} state {j[1]} runs past the bottom of the {height}px window: rerun with --height {height + 800}")
    meta = out / "_meta"; meta.mkdir(exist_ok=True)
    missing = 0
    for f in figs:
        shots, seen = [], {}
        for j, good in zip(jobs, ok):   # merge states that draw the same picture ("initial = tuned")
            if not good or j[0] != f["id"]: continue
            d = digest(j[3])
            if d in seen: shots[seen[d]] = (shots[seen[d]][0] + " = " + j[1], shots[seen[d]][1])
            else: seen[d] = len(shots); shots.append((j[1], j[3]))
        target = out / f"{f['id']}.png"
        if Image and shots: sheet(shots, target)
        imgs = str(target) if Image else ", ".join(str(p) for _, p in shots)
        ins = f["insight"] or "**(no data-insight: write the one sentence this figure must make visible, or delete the figure)**"
        missing += not f["insight"]
        block = f"## #{f['id']} ({f['kind']})\n\n- insight: {ins}\n- states: {', '.join(n for n, _ in shots)}\n- sheet: {imgs}\n- verdict: keep / fix (what) / delete\n"
        (meta / f"{f['id']}.md").write_text(block, encoding="utf-8")
        print(f"info  #{f['id']}: {len(shots)} distinct state(s) → {imgs}")
    lines = [f"# Figure review: {page.parent.name}/{page.name}\n", QUESTIONS]
    for f in all_figs:   # every figure still in the page, including ones reviewed in an earlier --only run
        mf = meta / f"{f['id']}.md"
        lines.append(mf.read_text(encoding="utf-8") if mf.exists() else f"## #{f['id']}\n\n- not reviewed yet\n")
    (out / "review.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"\ninfo  {len(figs)} figure(s); review sheet list: {out / 'review.md'}")
    if missing: print(f"warn  {missing} figure(s) without data-insight")
    inter = [f for f in figs if f["kind"] == "interactive" and not f["states"]]
    if inter: print(f"warn  {len(inter)} interactive figure(s) without L.figure states: only their opening state is shown ({', '.join('#' + f['id'] for f in inter)})")
    print("next  Read every sheet and answer the questions in review.md; rebuild or delete the figures that fail.")


if __name__ == "__main__":
    main()
