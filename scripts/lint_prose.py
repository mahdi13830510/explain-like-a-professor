#!/usr/bin/env python3
"""Lint a lesson's prose (and, for HTML lessons, its figures) for the failures the skill most often makes.

Usage:  python3 lint_prose.py [--structured] FILE [FILE ...]      (.html, .md, .tex, .typ, .ipynb, .txt)
        --structured  for summaries, exam sets and notes, where bold labels are part of the layout: skips the bold count

Reports:
  FAIL  references to the source material in the body text ("slide 20", "your notes", "the document", "line 42")
  warn  machine-writing tells (stock phrases, recap closers, em-dash density, bold density)
  warn  words that hide assumed knowledge ("clearly", "obviously", "it is easy to see")
  warn  messy numbers in worked text: decimals with 5+ significant digits that a student would have to carry (references/numbers.md)
  HTML lessons only:
  warn  figures without a data-insight (the one sentence the picture must make visible); no figure count is enforced:
        a figure exists because an insight can be seen, never to fill a section (references/figures.md)
  warn  captions that describe a legend ("the blue line ... the dashed curve") or run past ~40 words
  warn  text-heavy figures (sentences inside the figure, "try this" lists, stat tiles with explanations)
Exit code 1 if any FAIL. It cannot judge whether an explanation is good; it catches the obvious tells.
"""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path

SOURCE_REFS = [
    r"\bslides?\s*#?\d+", r"\bon (?:the|this|that|your) slides?\b", r"\b(?:the|your|these) slides\b", r"\bslide deck\b",
    r"\bpage\s+\d+\b", r"\bp\.\s*\d+\b", r"\bthe (?:lecture|lecturer|instructor|professor) (?:says|said|shows|showed|notes|mentions|states|defines|writes)\b",
    r"\b(?:your|the) (?:lecture )?notes (?:say|show|state|mention|define)\b", r"\baccording to (?:the|your) (?:slides?|notes|lecture|document|pdf|material|handout)\b",
    r"\b(?:the|this) (?:provided|attached|uploaded|given) (?:document|material|pdf|file|slides|notes|code)\b", r"\bthe document (?:says|shows|states|explains|mentions|defines)\b",
    r"\bthe pdf\b", r"\bas (?:shown|stated|defined|mentioned|noted|described) (?:in|on) (?:the |your )?(?:slides?|lecture|notes|document|handout)\b",
    r"\bline\s+\d+\b(?! of (?:the )?(?:derivation|proof))", r"\blines\s+\d+\s*[-–]\s*\d+\b",
]
TELLS = [
    r"\blet'?s (?:dive|delve|unpack|explore)\b", r"\bdelv(?:e|es|ing)\b", r"\bin this (?:lesson|section|chapter|article),? we(?:'ll| will)\b",
    r"\bgreat question\b", r"\bbuckle up\b", r"\bwithout further ado\b", r"\bin today'?s\b",
    r"\b(?:is|are) a (?:fascinating|fundamental|powerful|crucial) (?:concept|idea|tool)\b", r"\bplays? a (?:crucial|key|vital|pivotal) role\b",
    r"\bit'?s (?:important|worth|crucial) (?:to note|noting)\b", r"\bhere'?s the (?:thing|key|kicker|catch)\b", r"\bthe key insight (?:is|here)\b",
    r"\bthis is where .{1,40} comes? in\b", r"\bat (?:its|the) (?:core|heart)\b", r"\b(?:in summary|to summari[sz]e|key takeaways?|in conclusion|the bottom line)\b",
    r"\bmyriad\b", r"\bplethora\b", r"\blandscape of\b", r"\bnavigat(?:e|ing) the (?:complexities|landscape)\b", r"\bleverag(?:e|es|ing)\b", r"\bharness(?:es|ing)?\b",
    r"\bseamless(?:ly)?\b", r"\bgame[- ]changer\b", r"\bunlock(?:s|ing)? (?:the|a|new)\b", r"\bnot (?:just|only|merely) .{1,40}, but\b",
    r"\bsimply put\b", r"\bput differently\b", r"\bin other words\b", r"\bthink of it (?:as|like)\b", r"\byou'?ve got this\b", r"\bdon'?t worry\b",
    r"\b(?:essentially|basically|arguably)\b",
]
ASSUMED = [r"\bclearly\b", r"\bobviously\b", r"\btrivial(?:ly)?\b", r"\bit is (?:easy|straightforward) to (?:see|show|verify)\b", r"\bof course\b",
           r"\bwell[- ]known\b", r"\bit (?:can be|is easily) shown\b", r"\bafter (?:some|a little) (?:algebra|simplification|manipulation)\b"]
LEGEND = r"\b(?:blue|red|orange|amber|green|purple|teal|grey|gray|black|dashed|dotted|solid|thick|thin|shaded|faint)\b\s+(?:line|lines|curve|curves|dot|dots|arrow|arrows|region|area|band|points?|circle|ellipse|bars?|path)\b"

class Text(HTMLParser):
    """Collect body prose (outside scripts, figures, code) and figure details from an HTML lesson."""
    SKIP = {"script", "style", "code", "pre", "svg", "nav", "head"}
    def __init__(self):
        super().__init__(); self.prose = []; self.stack = []; self.figs = []; self.fig = None; self.h2 = 0; self.cap = None
        self.sections = [0]; self.bold = 0; self.skip_depth = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs); cls = (a.get("class") or "").split()
        if tag in ("meta", "link", "br", "img", "input", "hr"): return
        self.stack.append(tag)
        if tag in self.SKIP or "katex" in cls: self.skip_depth += 1
        if tag == "h2": self.h2 += 1; self.sections.append(0)
        if tag == "figure":
            self.fig = {"cls": cls, "id": a.get("id", "?"), "cap": "", "side_text": "", "try": False, "tiles": 0, "small": 0, "inter": "fig" in cls or "widget" in cls, "insight": (a.get("data-insight") or "").strip()}
            self.sections[-1] += 1
        if self.fig is not None:
            if tag == "figcaption": self.cap = []
            if tag == "ol" and "try" in cls: self.fig["try"] = True
            if "stat" in cls: self.fig["tiles"] += 1
            if tag == "small": self.fig["small"] += 1
        if tag in ("b", "strong") and self.fig is None and not self.skip_depth: self.bold += 1
    def handle_endtag(self, tag):
        while self.stack:
            t = self.stack.pop()
            if t in self.SKIP: self.skip_depth = max(0, self.skip_depth - 1)
            if t == "figcaption" and self.cap is not None: self.fig["cap"] = " ".join(self.cap); self.cap = None
            if t == "figure" and self.fig is not None: self.figs.append(self.fig); self.fig = None
            if t == tag: break
    def handle_data(self, d):
        if self.skip_depth: return
        if self.fig is not None:
            if self.cap is not None: self.cap.append(d)
            elif d.strip(): self.fig["side_text"] += " " + d
            return
        self.prose.append(d)

def strip_math(t):
    t = re.sub(r"\$\$.*?\$\$", " ", t, flags=re.S); t = re.sub(r"\$[^$\n]{1,200}\$", " ", t)
    return re.sub(r"\\\[.*?\\\]|\\\(.*?\\\)", " ", t, flags=re.S)

def load(path: Path):
    raw = path.read_text(encoding="utf-8", errors="replace"); figs = None; h2 = 0; sections = []; bold = None
    if path.suffix in (".html", ".htm"):
        p = Text(); p.feed(raw); text = " ".join(p.prose); figs = p.figs; h2 = p.h2; sections = p.sections; bold = p.bold
    elif path.suffix == ".ipynb":
        nb = json.loads(raw); text = "\n".join("".join(c.get("source", "")) for c in nb.get("cells", []) if c.get("cell_type") == "markdown")
    else:
        text = re.sub(r"```.*?```", " ", raw, flags=re.S)          # fenced code
        if path.suffix == ".tex": text = re.sub(r"%.*", "", text)
    if bold is None: bold = len(re.findall(r"\*\*[^*\n]+\*\*", text))
    return strip_math(text), figs, h2, sections, bold

MESSY = re.compile(r"(?<![\w.])(\d+\.\d+)(?![\w.])")

def messy_numbers(text):
    """Decimals with five or more significant digits: a sign the example's numbers weren't built to stay exact."""
    out = []
    for m in MESSY.finditer(text):
        sig = m.group(1).replace(".", "").lstrip("0")
        if re.search(r"(?:arxiv|doi|abs/|version|v)[:\s/]*$", text[max(0, m.start() - 12):m.start()], re.I): continue   # identifiers, not quantities
        if len(sig) >= 5:
            s = max(0, m.start() - 30); out.append(re.sub(r"\s+", " ", "…" + text[s:m.end() + 20] + "…"))
    return out

def worked_blocks(path: Path):
    """Derivation and worked-example blocks in Markdown: fences with no language or 'text' (code fences are skipped)."""
    if path.suffix not in (".md", ".txt"): return ""
    raw = path.read_text(encoding="utf-8", errors="replace")
    return " ".join(re.findall(r"```(?:text)?\n(.*?)```", raw, flags=re.S))

def hits(patterns, text):
    out = []
    for pat in patterns:
        for m in re.finditer(pat, text, flags=re.I):
            s = max(0, m.start() - 50); out.append(re.sub(r"\s+", " ", "…" + text[s:m.end() + 40] + "…"))
    return out

def lint(path: Path):
    text, figs, h2, sections, bold = load(path); ok = True
    words = max(1, len(re.findall(r"\w+", text)))
    src = hits(SOURCE_REFS, text)
    if src:
        ok = False; print(f"FAIL  {len(src)} reference(s) to the source material in the body text: teach the idea, not the document (references/source-material.md)")
        for h in src[:8]: print("        " + h)
    else: print("ok    no references to slides, pages, notes or documents in the body text")
    tl = hits(TELLS, text)
    if tl:
        print(f"warn  {len(tl)} machine-writing tell(s) (references/voice.md §4)")
        for h in tl[:10]: print("        " + h)
    else: print("ok    no stock machine-writing phrases")
    asm = hits(ASSUMED, text)
    if asm:
        print(f"warn  {len(asm)} word(s) that often hide an unexplained step: explain the step or drop the word")
        for h in asm[:6]: print("        " + h)
    mess = messy_numbers(text + " " + worked_blocks(path))
    if mess:
        print(f"warn  {len(mess)} long decimal(s) in the worked text: build the numbers backwards so every step stays exact, or keep the exact form and round once at the end; ignore for tables of a numerical experiment (references/numbers.md)")
        for h in mess[:6]: print("        " + h)
    dashes = text.count("—") + len(re.findall(r"\s--\s", text))
    if dashes * 400 > words * 1.0 and dashes > 3: print(f"warn  {dashes} em dashes in ~{words} words: prose reads as generated; use commas, colons, parentheses or new sentences")
    if not STRUCTURED and bold * 250 > words and bold > 6: print(f"warn  {bold} bold runs in ~{words} words: bold only the term being defined")
    if figs is None: return ok
    inter = [f for f in figs if f["inter"]]
    print(f"info  {len(figs)} figures ({len(inter)} interactive) across {h2} sections")
    blind = [f["id"] for f in figs if not f["insight"]]
    if blind: print(f"warn  {len(blind)} figure(s) without data-insight ({', '.join('#' + i for i in blind[:6])}): write the one sentence the picture must make visible, or delete the figure")
    short = [f["id"] for f in figs if f["insight"] and len(f["insight"].split()) < 6]
    if short: print(f"warn  data-insight too vague on {', '.join('#' + i for i in short[:6])}: state what the student should see, as a full sentence")
    if figs: print("next  run figure_review.py and Read every sheet: the lint cannot tell whether a figure builds intuition")
    for f in figs:
        cap = re.sub(r"\s+", " ", f["cap"]).strip(); nw = len(cap.split())
        leg = re.findall(LEGEND, cap, flags=re.I)
        if len(leg) >= 2 or re.search(r"\b(?:legend|colou?r key)\b", cap, re.I):
            print(f"warn  figure #{f['id']}: caption describes the legend ({', '.join(leg[:3])}); label objects on the drawing and say what to notice")
        if nw > 40: print(f"warn  figure #{f['id']}: caption is {nw} words; keep it to one or two sentences (at most ~40 words)")
        if re.match(r"(?:this )?figure\s*\d*\s*(?:shows|:)", cap, re.I): print(f"warn  figure #{f['id']}: caption starts with 'Figure shows'; start with the action or the observation")
        side = len(re.findall(r"\w+", f["side_text"]))
        if f["try"]: print(f"warn  figure #{f['id']}: 'try this' list inside the figure; put one invitation in the caption or the prose")
        if f["tiles"] and f["small"]: print(f"warn  figure #{f['id']}: stat tiles with explanatory text; show the value next to what it measures, explain it in prose")
        if side > 45: print(f"warn  figure #{f['id']}: {side} words of text inside the figure (outside the drawing and caption); move explanation to prose")
    return ok

STRUCTURED = False

if __name__ == "__main__":
    args = sys.argv[1:]
    if "--structured" in args: STRUCTURED = True; args.remove("--structured")
    if not args: print(__doc__); sys.exit(2)
    all_ok = True
    for a in args:
        print(f"── {a}"); all_ok &= lint(Path(a))
    sys.exit(0 if all_ok else 1)
