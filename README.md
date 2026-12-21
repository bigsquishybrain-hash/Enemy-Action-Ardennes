# Enemy Action Rules Assistant

Rules desk for Compass Games' **Enemy Action: Ardennes** and **Enemy Action: Kharkov**: game switch, Two Player / solo version picker,
day picker, daily sequence of play, calendar, combat chit helper, scenarios, addenda, charts in a floating viewer, Ask. Works offline (PWA).

Served by GitHub Pages from `main` (repo root). Build tools live in `tools/`:

- `build_rules.py SRC data/rules.js` – rulebooks (pdfplumber), solo booklets/play aids, addenda
- `build_images.py SRC .` + `charts.json` – chart images and page scans
- `src/p1-p4.js` → `assemble.py` → `app.js` (+ `make_sw.py` regenerates `sw.js`)

Unofficial player aid. Rules © Compass Games, LLC.
