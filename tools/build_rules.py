#!/usr/bin/env python3
"""Extract Enemy Action rules text into data/rules.js.
usage: build_rules.py SRC_DIR OUT_JS
Books: one full rulebook per game mode (Ardennes 2P / AS / GS; Kharkov when its PDFs are present).
Rulebooks are letter-ish, two columns, headings in Calibri-Bold: 18pt = n., 14pt = n.m, 12pt = n.mm.
Parsing stops at the INDEX page; the calendar and daily sequence pages after it are page scans / charts."""
import sys, re, json, os, glob
import pdfplumber
SRC, OUT = sys.argv[1], sys.argv[2]
BOOKS = [  # key, game, mode, glob, title
    ("a2p", "EAA", "2P", "EAA_2P*FINAL*.pdf", "Ardennes 2P Rules"),
    ("aas", "EAA", "AS", "EAA_AS-FINAL*.pdf", "Ardennes Allied Solo Rules"),
    ("ags", "EAA", "GS", "EAA_GS-FINAL*.pdf", "Ardennes German Solo Rules"),
    ("k2p", "EAK", "2P", "*EAKh-2P*.pdf", "Kharkov 2P Rules"),
    ("kgs", "EAK", "GS", "*EAKh-Ger*.pdf", "Kharkov German Solo Rules"),
    ("kss", "EAK", "SS", "*EAKh-Sov*.pdf", "Kharkov Soviet Solo Rules"),
]
LIG = {"ﬁ": "fi", "ﬂ": "fl", "ﬀ": "ff", "ﬃ": "ffi", "ﬄ": "ffl", "\u00ad": "", "\u2011": "-", "\uf0a7": "•", "\uf0b7": "•", "\uf06e": "•", "\uf0d8": "▶", "\uf0e0": "→"}
def clean(s):
    for a, b in LIG.items(): s = s.replace(a, b)
    s = re.sub(r"[\uf000-\uf0ff]", "•", s)
    return re.sub(r"\s+", " ", s).strip()
HEAD = re.compile(r"^(\d{1,2})\.(\d{0,3})\s*([A-Z(].+)$")
def page_lines(page, full=False):
    W, H = page.width, page.height
    mid = W / 2 + 2
    out = []
    for x0, x1 in (((0, mid), (mid, W)) if full else ((W * .085, mid), (mid, W * .95))):
        try: L = page.crop((x0, 0 if full else 62, x1, H if full else H - 58)).extract_text_lines(return_chars=True, x_tolerance=1.5, y_tolerance=2.5)
        except Exception: continue
        for ln in L:
            cs = [c for c in ln["chars"] if c["text"].strip() and c.get("upright", True)]
            if not cs: continue
            t = clean(ln["text"])
            if not t: continue
            f = cs[0]["fontname"].split("+")[-1]
            out.append({"t": t, "x": ln["x0"], "top": ln["top"], "bot": ln["bottom"], "f": f, "sz": round(cs[0]["size"], 1), "col": x0})
    return out
def heading(l, cur):
    if l["f"].startswith("Calibri-Bold"): big, small = 16, 11
    elif l["f"] == "MyriadPro-Bold": big, small = 11.5, 8.5
    else: return None
    m = HEAD.match(l["t"])
    if not m: return None
    a, b, title = m.group(1), m.group(2), m.group(3)
    if not b:
        if l["sz"] < big: return None
        n = a
    else:
        if l["sz"] < small: return None
        n = a + "." + b
        if cur and int(a) not in (int(cur.split(".")[0]), int(cur.split(".")[0]) + 1): return None
    if title.endswith(":"): title = title[:-1]
    return n, title
def paras(lines):
    out, buf, last = [], "", None
    for l in lines:
        t = l["t"]
        brk = buf == "" or t.startswith(("•", "▶", "EXAMPLE", "Example", "NOTE", "DESIGN NOTE", "PLAY NOTE", "EXCEPTION", "Exception:")) or re.match(r"^\d{1,2}\. ", t) \
            or (last is not None and (l["col"] != last["col"] or l["top"] - last["bot"] > 5 or l["top"] < last["top"]))
        if brk and buf: out.append(buf.strip()); buf = ""
        if buf.endswith("-") and not buf.endswith(" -"): buf = buf[:-1] + t
        else: buf += (" " if buf else "") + t
        last = l
    if buf.strip(): out.append(buf.strip())
    return [p for p in out if not re.fullmatch(r"[\d\s.]+", p)]
def book(pdf_path):
    pdf = pdfplumber.open(pdf_path)
    secs, cur, body = [], None, []
    def flush():
        if cur: secs.append(dict(cur, x=paras(body)))
    started = False
    for pi, page in enumerate(pdf.pages, 1):
        ls = page_lines(page)
        if started and (any(re.match(r"^(INDEX|CREDITS|DESIGNER.?S? NOTES|DESIGN NOTES|PLAYER.?S NOTES|KEY CHANGES|SEQUENCE OF PLAY SUMMARY|German Solo Game Set-Up)", l["t"], re.I) and (l["f"].startswith("Calibri-Bold") or (l["f"] == "MyriadPro-Bold" and l["sz"] >= 11.5)) for l in ls) or ": Special Rules (4.1)" in (page.extract_text() or "")): break
        for l in ls:
            h = heading(l, cur and cur["n"])
            if h and not started and h[0] != "1": h = None
            if h:
                if h[0] == "1" and started and cur and cur["n"] != "1": h = None
            if h:
                flush(); started = True
                cur = {"n": h[0], "t": h[1], "p": pi}; body = []
            elif started:
                body.append(l)
    flush()
    # merge duplicate numbers (heading split across a column break)
    seen, res = {}, []
    for s in secs:
        if s["n"] in seen: seen[s["n"]]["x"] += s["x"]; continue
        seen[s["n"]] = s; res.append(s)
    return res, len(pdf.pages)
R, SRCF = {}, {}
for key, game, mode, pat, title in BOOKS:
    L = sorted(glob.glob(os.path.join(SRC, pat)))
    if not L: continue
    secs, n = book(L[0])
    if game == "EAK":  # last page = Sequence of Play Summary (4.0), kept whole as section "SoP"
        pdf = pdfplumber.open(L[0]); pg = pdf.pages[-1]
        secs.append({"n": "SoP", "t": "Sequence of Play Summary (4.0)", "p": len(pdf.pages), "x": paras(page_lines(pg, True))})
    R[key] = secs; SRCF[key] = os.path.basename(L[0])
    print(key, len(secs), "sections,", sum(len(" ".join(s["x"])) for s in secs), "chars")
# addenda: one doc per game
def addenda(pat):
    L = sorted(glob.glob(os.path.join(SRC, pat)))
    if not L: return None
    pdf = pdfplumber.open(L[0]); lines = []
    for p in pdf.pages:
        for l in page_lines(p, True): lines.append(l)
    return {"f": os.path.basename(L[0]), "x": paras(lines)}
ADD = {}
for g, pat in (("EAA", "EAA Official Addenda*.pdf"), ("EAK", "EAKAddenda*.pdf")):
    a = addenda(pat)
    if a: ADD[g] = a; print("addenda", g, len(a["x"]))
open(OUT, "w").write("/* Generated by tools/build_rules.py. */\nwindow.EA_RULES = " + json.dumps(R, ensure_ascii=False, separators=(",", ":")) +
    ";\nwindow.EA_ADD = " + json.dumps(ADD, ensure_ascii=False, separators=(",", ":")) + ";\nwindow.EA_SRC = " + json.dumps(SRCF, ensure_ascii=False) + ";\n")
# solo booklets + play aids: one searchable section per page (n = "B<page>" / "P<page>"), attached to their solo mode
BKL = [("aas", "x_EAA_-_AS_Booklet_1.02/EAA - Allied Solo Booklet 1*.pdf", "B", "asb"), ("aas", "x_EAA_-_AS_Booklet_1.02/EAA - Allied Solo Booklet Playaid*.pdf", "P", "asp"),
       ("ags", "x_EAA_-_GS_Booklet_1.06/EAA - German Solo Booklet 1*.pdf", "B", "gsb"), ("ags", "x_EAA_-_GS_Booklet_1.06/EAA - German Solo Booklet Playaid*.pdf", "P", "gsp")]
for key, pat, pre, bk in BKL:
    L = sorted(glob.glob(os.path.join(SRC, pat)))
    if not L or key not in R: continue
    pdf = pdfplumber.open(L[0])
    for pi, page in enumerate(pdf.pages, 1):
        page = page.dedupe_chars(tolerance=1)
        ls = page_lines(page, True)
        ls = [l for l in ls if l["top"] > 36]
        tl = [l["t"] for l in ls if l["sz"] >= 14] or [l["t"] for l in ls[:1]]
        title = re.sub(r"\s+", " ", tl[0]) if tl else "Page %d" % pi
        R[key].append({"n": pre + str(pi), "t": title, "p": pi, "bk": bk, "x": paras(ls)})
    SRCF[key + "_" + bk] = os.path.basename(L[0])
    print("booklet", bk, len(pdf.pages), "pages")
# attach Ardennes addenda items to the cases they name (s.up); Kharkov addenda attach once its books exist
SCOPE = {"ALL GAMES": ("a2p", "aas", "ags"), "TWO PLAYER": ("a2p",), "GERMAN SOLO": ("ags",), "ALLIED SOLO": ("aas",),
         "TWO-PLAYER": ("k2p",), "BOTH SOLO GAMES": ("kgs", "kss"), "SOVIET SOLO": ("kss",)}
TAG = {"2P": "a2p", "GS": "ags", "AS": "aas"}
def attach(g, books):
    a = ADD.get(g)
    if not a: return 0
    by = {k: {s["n"]: s for s in R.get(k, [])} for k in set(sum(SCOPE.values(), ()))}
    scope, n = (), 0
    for p in a["x"]:
        if p in SCOPE: scope = SCOPE[p]; continue
        if p in ("ERRATA", "CLARIFICATIONS"): continue
        hits = []
        for tag, num in re.findall(r"\b(2P|GS|AS) (\d{1,2}\.\d{1,2})\b", p[:60]):
            hits.append((TAG[tag], num))
        if not hits:
            m = re.match(r"^(\d{1,2}\.\d{1,2})\b", p)
            if m: hits = [(k, m.group(1)) for k in scope]
        for k, num in hits:
            s = by.get(k, {}).get(num) or by.get(k, {}).get(num.rstrip("0").rstrip("."))
            if s and k in books: s.setdefault("up", []).append(p); n += 1
    return n
print("addenda attached:", attach("EAA", ("a2p", "aas", "ags")), attach("EAK", ("k2p", "kgs", "kss")))
open(OUT, "w").write("/* Generated by tools/build_rules.py. */\nwindow.EA_RULES = " + json.dumps(R, ensure_ascii=False, separators=(",", ":")) +
    ";\nwindow.EA_ADD = " + json.dumps(ADD, ensure_ascii=False, separators=(",", ":")) + ";\nwindow.EA_SRC = " + json.dumps(SRCF, ensure_ascii=False) + ";\n")
