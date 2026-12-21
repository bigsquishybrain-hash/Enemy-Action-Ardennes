/* Enemy Action Rules Assistant (Compass Games: Ardennes, Kharkov). Plain JS, no build step.
   Data: data/rules.js (EA_RULES.<book> = one full rulebook per game version: a2p/aas/ags Ardennes, k2p/kgs/kss Kharkov when present;
   solo booklets/play aids ride along in their solo book as sections B<page>/P<page>; EA_ADD = addenda text; EA_SRC = file names),
   data/charts.js (EA_CHARTS), data/books.js (EA_BOOKS page scans). app.js is assembled from tools/src/p*.js by tools/assemble.py. */
(function(){
"use strict";
var VERSION = "1.0.0";
var D = document, ALL = window.EA_RULES || {}, ADD = window.EA_ADD || {}, SRCF = window.EA_SRC || {}, CH = window.EA_CHARTS || [], BK = window.EA_BOOKS || {};
function $(id){ return D.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
var store = {
  get: function(k, d){ try{ var v = localStorage.getItem("eara:" + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } },
  set: function(k, v){ try{ localStorage.setItem("eara:" + k, JSON.stringify(v)); }catch(e){} }
};
function d10(){ var a = new Uint32Array(1); try{ crypto.getRandomValues(a); }catch(e){ a[0] = Math.floor(Math.random() * 4294967296); } return a[0] % 10 + 1; }
function num(v, d){ var n = parseFloat(v); return isFinite(n) ? n : (d || 0); }
$("ver").textContent = "v" + VERSION;
var CHB = {}; CH.forEach(function(c){ CHB[c.id] = c; });

/* ---------- games, versions (modes), days ---------- */
var GAMES = {
  EAA: {name: "Ardennes", sub: "Battle of the Bulge, December 1944", modes: [["2P", "Two Player", "a2p"], ["AS", "Allied Solo", "aas"], ["GS", "German Solo", "ags"]],
    days: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29], dayName: function(d){ return "Dec " + d; }, dayWord: "Day", enemy: {AS: "German", GS: "Allied"}, live: {AS: "Allied", GS: "German"}},
  EAK: {name: "Kharkov", sub: "Manstein's backhand blow, February-March 1943", modes: [["2P", "Two Player", "k2p"], ["GS", "German Solo", "kgs"], ["SS", "Soviet Solo", "kss"]],
    days: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], dayName: function(d){ return "GT " + d + " (" + KCAL[d - 1].dates + ")"; }, dayWord: "Game-Turn", enemy: {GS: "Soviet", SS: "German"}, live: {GS: "German", SS: "Soviet"}}
};
var GAME = store.get("game", "EAA"); if(!GAMES[GAME]) GAME = "EAA";
var MODES = store.get("modes", {}), DAYS = store.get("days", {});
function G(){ return GAMES[GAME]; }
function MODE(){ var m = MODES[GAME]; return G().modes.some(function(x){ return x[0] === m; }) ? m : G().modes[0][0]; }
function modeRow(){ var m = MODE(); return G().modes.filter(function(x){ return x[0] === m; })[0]; }
function BOOK(){ return modeRow()[2]; }
function DAY(){ var d = DAYS[GAME]; return G().days.indexOf(d) >= 0 ? d : G().days[0]; }
function gameText(){ return "Enemy Action: " + G().name; }
function modeText(){ return modeRow()[1]; }
function loaded(){ return !!(ALL[BOOK()] && ALL[BOOK()].length); }
var R = [], BYN = {}, RIDX = null;
function setRules(){
  var b = BOOK();
  R = (ALL[b] || []).map(function(s){ return Object.assign({}, s, {b: s.bk || b, rb: b}); });
  BYN = {}; R.forEach(function(s, i){ s.i = i; BYN[s.n] = s; }); RIDX = null;
}
/* date tags as printed: "18", "18+", "17-18" (Ardennes = December dates; Kharkov = game-turn numbers) */
function dateOn(tag, day){ if(!tag) return true; var m = /^(\d+)(\+|-(\d+))?$/.exec(tag); if(!m) return true; var a = +m[1];
  if(!m[2]) return day === a; if(m[2] === "+") return day >= a; return day >= a && day <= +m[3]; }
function dtag(tag, day){ return tag ? "<span class='dt" + (dateOn(tag, day) ? "" : " off") + "' title='" + (dateOn(tag, day) ? "In effect today" : "Not in effect today") + "'>" + esc(tag) + "</span>" : ""; }
var MODEW = [];
function drawModebar(){
  $("mGame").innerHTML = Object.keys(GAMES).map(function(k){ return "<option value='" + k + "'" + (k === GAME ? " selected" : "") + ">" + esc(GAMES[k].name) + "</option>"; }).join("");
  $("mMode").innerHTML = G().modes.map(function(m){ return "<option value='" + m[0] + "'" + (m[0] === MODE() ? " selected" : "") + ">" + esc(m[1]) + (ALL[m[2]] ? "" : " (rules not loaded)") + "</option>"; }).join("");
  $("mDayLab").textContent = G().dayWord;
  $("mDay").innerHTML = G().days.map(function(d){ return "<option value='" + d + "'" + (d === DAY() ? " selected" : "") + ">" + esc(G().dayName(d)) + "</option>"; }).join("");
  $("mInfo").textContent = G().sub + (loaded() ? "" : " · " + modeText() + " rulebook not loaded yet");
}
function modeChanged(){ store.set("game", GAME); store.set("modes", MODES); store.set("days", DAYS); setRules(); drawModebar(); MODEW.forEach(function(f){ try{ f(); }catch(e){} }); }
$("mGame").onchange = function(){ GAME = this.value; $("drawer").hidden = true; modeChanged(); };
$("mMode").onchange = function(){ MODES[GAME] = this.value; $("drawer").hidden = true; modeChanged(); };
$("mDay").onchange = function(){ DAYS[GAME] = +this.value; modeChanged(); };

/* ---------- rule refs ---------- */
function resolveN(n){ var k = String(n).replace(/\.0$/, "").replace(/\.$/, ""); return BYN[k] ? k : null; }
function refA(n, label){ var k = resolveN(n) || n, ok = !!BYN[k]; return "<a class='ref" + (ok ? "" : " dead") + "' data-r='" + esc(k) + "' title='" + esc(ok ? BYN[k].t : "Not in the loaded rules" + (loaded() ? "" : " (" + modeText() + " rulebook not loaded yet)")) + "'>" + esc(label || n) + "</a>"; }
function chartA(id, label){ var c = CHB[id]; if(!c) return ""; return "<a class='cref' data-c='" + esc(id) + "'>&#9638; " + esc(label || c.t) + "</a>"; }
function refs(list){ return (list || []).map(function(n){ return refA(n); }).join(" "); }
function linkText(t){
  var h = esc(t);
  h = h.replace(/(\b(?:[Rr]ules?|[Ss]ee|[Ss]ections?|per|under|in|of|to|and|or)\s+|[(\[]\s?|,\s?|;\s?|&amp;\s?|—|–)(\d{1,2}\.\d{1,2})(?![\d:]|\.\d)/g, function(m, pre, n){ var k = resolveN(n); return k ? pre + refA(k, n) : m; });
  return h;
}
var BOOKN = {a2p: "Ardennes 2P Rules", aas: "Ardennes AS Rules", ags: "Ardennes GS Rules", asb: "Allied Solo Booklet", asp: "Allied Solo Play Aid", gsb: "German Solo Booklet", gsp: "German Solo Play Aid", k2p: "Kharkov 2P Rules", kgs: "Kharkov GS Rules", kss: "Kharkov SS Rules"};
var PAIDS = {asp: ["asp1", "asp2"], gsp: ["gsp1", "gsp2"]};
function pageKey(s){ return s.b + "-" + s.p; }
function pageLab(s){ return (BOOKN[s.b] || s.b) + ", p." + s.p; }
function pageLink(s){ if(BK[s.b]) return "<a class='cref' data-page='" + pageKey(s) + "'>" + esc(pageLab(s)) + "</a>"; if(PAIDS[s.b]) return chartA(PAIDS[s.b][s.p - 1], pageLab(s)); return ""; }
D.addEventListener("click", function(e){
  var a = e.target.closest("a.ref"); if(a && a.dataset.r){ e.preventDefault(); openRule(a.dataset.r); return; }
  var c = e.target.closest("a.cref,[data-c]"); if(c && c.dataset.c){ e.preventDefault(); openChart(c.dataset.c); return; }
  var pg = e.target.closest("[data-page]"); if(pg){ e.preventDefault(); openPage(pg.dataset.page); return; }
});

/* ---------- tabs ---------- */
var TABS = {}, built = {};
function show(tab){
  if(!$("p-" + tab)) tab = "rules";
  Array.prototype.forEach.call(D.querySelectorAll("#tabs button"), function(b){ b.setAttribute("aria-selected", b.dataset.tab === tab ? "true" : "false"); });
  Array.prototype.forEach.call(D.querySelectorAll(".panel"), function(p){ p.hidden = p.id !== "p-" + tab; });
  if(!built[tab] && TABS[tab]){ built[tab] = 1; TABS[tab]($("p-" + tab)); }
  store.set("tab", tab); window.scrollTo(0, 0);
}
$("tabs").addEventListener("click", function(e){ var b = e.target.closest("button"); if(b) show(b.dataset.tab); });

/* ---------- header die + dice log ---------- */
var LOG = [];
function logRoll(what, val){ LOG.unshift({t: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit", second: "2-digit"}), w: what, v: val}); LOG = LOG.slice(0, 80); var l = $("diceLog"); if(l) l.innerHTML = logHtml(); }
function logHtml(){ return LOG.length ? LOG.map(function(x){ return "<div><span class='muted'>" + x.t + "</span> &nbsp;" + esc(x.w) + ": <b>" + esc(x.v) + "</b></div>"; }).join("") : "<span class='muted'>No rolls yet.</span>"; }
function spin(el, v){ el.textContent = v; el.classList.remove("roll"); void el.offsetWidth; el.classList.add("roll"); }
$("hdrDie").addEventListener("click", function(){ var v = d10(); spin($("hdrDieVal"), v); logRoll("1d10", v); });

/* ---------- drawer: rule text ---------- */
var HIST = [];
/* numbering: 9 > 9.4 > 9.41 (each extra digit after the point is one level down); booklet pages B1.. / P1.. stand alone */
function parentOf(n){ var m = /^(\d+)(?:\.(\d+))?$/.exec(n); if(!m || m[2] == null) return null; return m[2].length > 1 ? m[1] + "." + m[2].slice(0, -1) : m[1]; }
function depth(n){ var m = /^\d+(?:\.(\d+))?/.exec(n); return m && m[1] ? m[1].length : 0; }
function isDesc(k, n){ var p = parentOf(k); while(p){ if(p === n) return true; p = parentOf(p); } return false; }
function kids(n){ var out = [], s = BYN[n]; if(!s || !/^\d/.test(n)) return out; for(var i = s.i + 1; i < R.length; i++){ var k = R[i]; if(k.b !== s.b || !isDesc(k.n, n)) break; out.push(k); } return out; }
function paraHtml(p){ var c = []; if(/^(Example|EXAMPLE|Illustration|Design Note|DESIGN NOTE|Designer'?s [Nn]ote|Player Note|PLAY NOTE|Play [Nn]ote|Note:|NOTE|Historical Note)/.test(p)) c.push("ex"); return "<p" + (c.length ? " class='" + c.join(" ") + "'" : "") + ">" + linkText(p) + "</p>"; }
function upHtml(s){ return s.up && s.up.length ? "<div class='banner' style='border-color:var(--warn)'><b>Addenda:</b>" + s.up.map(function(u){ return "<p class='small' style='margin:4px 0'>" + linkText(u) + "</p>"; }).join("") + "</div>" : ""; }
function sectionHtml(s, deep){
  var h = upHtml(s) + "<div class='rt'>" + s.x.map(paraHtml).join("");
  var ks = kids(s.n);
  if(ks.length){
    if(deep) ks.forEach(function(k){ h += "<div class='sub'><h4>" + refA(k.n) + " " + esc(k.t) + "</h4>" + upHtml(k) + k.x.map(paraHtml).join("") + "</div>"; });
    else h += "<h4>Sections</h4><ul>" + ks.filter(function(k){ return parentOf(k.n) === s.n; }).map(function(k){ return "<li>" + refA(k.n) + " " + esc(k.t) + "</li>"; }).join("") + "</ul>";
  }
  return h + "</div>";
}
function relR(r, n){ return r === n || n.indexOf(r + ".") === 0 || (r.indexOf(".") > 0 && n.indexOf(r) === 0); }
function chartOk(c){ return (c.s === "*" || c.s === GAME) && (!c.m || c.m === MODE()); }
function chartsFor(n){ if(!/^\d/.test(n)) return []; return CH.filter(function(c){ return chartOk(c) && c.r.some(function(r){ return relR(r, n); }); }); }
function openRule(n, noHist){
  var s = BYN[n]; if(!s) return;
  var cur = $("drawer").dataset.n; if(!noHist && cur && cur !== n && !$("drawer").hidden) HIST.push(cur);
  $("drawer").dataset.n = n; $("drTitle").textContent = n + " " + s.t + " · " + (BOOKN[s.b] || modeText());
  var parent = parentOf(s.n), deep = kids(n).length <= 16;
  if(parent && !BYN[parent]) parent = null;
  $("drBody").innerHTML = "<div class='row small' style='margin-bottom:6px'>" + (parent ? "Up: " + refA(parent, parent + " " + BYN[parent].t) : "") + " " +
    pageLink(s) + chartsFor(n).map(function(c){ return chartA(c.id); }).join("") + "</div>" + sectionHtml(s, deep);
  $("drBack").hidden = !HIST.length; $("drawer").hidden = false; $("drBody").scrollTop = 0;
}
$("drClose").addEventListener("click", function(){ $("drawer").hidden = true; HIST = []; });
$("drBack").addEventListener("click", function(){ var n = HIST.pop(); if(n) openRule(n, true); });
/* ---------- floating image viewer (charts and page scans): drag, resize, zoom; scrolls vertically ---------- */
var V = {s: 1, list: null, idx: 0, fit: true, built: null};
var PGMAX = {}, PGNAME = {}, PGSZ = {};
Object.keys(BK).forEach(function(k){ PGMAX[k] = BK[k].n; PGNAME[k] = BK[k].t + ", page "; PGSZ[k] = BK[k].sz; });
function pad3(n){ return n < 10 ? "00" + n : n < 100 ? "0" + n : "" + n; }
function pad2(n){ return n < 10 ? "0" + n : "" + n; }
function vImgs(){ return V.list ? Array.prototype.slice.call($("vPages").children) : [$("vImg")]; }
function vNat(){ if(V.list) return PGSZ[V.list]; var im = $("vImg"); return im.naturalWidth ? [im.naturalWidth, im.naturalHeight] : null; }
function vApply(){ var n = vNat(); if(!n) return; var w = Math.round(n[0] * V.s);
  vImgs().forEach(function(im){ im.style.width = w + "px"; if(V.list) im.style.height = Math.round(w * PGSZ[V.list][1] / PGSZ[V.list][0]) + "px"; else im.style.height = "auto"; }); }
/* fit to WIDTH, never the whole image: tall charts scroll vertically */
function vFitZ(){ var b = $("vBody"), n = vNat(); return Math.min(V.list ? 2 : 1.5, (b.clientWidth - (V.list ? 12 : 4)) / n[0]); }
function vFit(){ if(!vNat()) return; var b = $("vBody"), top = V.list ? curPageFrac() : null; V.s = vFitZ(); V.fit = true; vApply(); if(top) b.scrollTop = pageTop(top[0]) + top[1] * pageH(); }
function vZoom(f, cx, cy){ var b = $("vBody"); if(!vNat()) return; V.fit = false;
  var px = cx == null ? b.clientWidth / 2 : cx, py = cy == null ? b.clientHeight / 2 : cy;
  var ux = (b.scrollLeft + px) / V.s, uy = (b.scrollTop + py) / V.s, ns = Math.max(.1, Math.min(8, V.s * f));
  V.s = ns; vApply(); b.scrollLeft = ux * ns - px; b.scrollTop = uy * ns - py; }
function vPlace(){ var w = $("viewer"); if(w.dataset.placed) return; var ww = Math.min(900, innerWidth - 16), hh = Math.min(Math.round(innerHeight * .76), innerHeight - 16);
  w.style.width = ww + "px"; w.style.height = hh + "px"; w.style.left = Math.max(8, (innerWidth - ww) / 2) + "px"; w.style.top = Math.max(8, (innerHeight - hh) / 4) + "px"; w.dataset.placed = 1; }
function vMode(pages){ $("vImg").hidden = pages; $("vPages").hidden = !pages; $("vBody").classList.toggle("pages", pages); $("vPrev").hidden = $("vNext").hidden = !pages; }
function vOpen(src, title, foot){ vPlace(); V.fit = true; V.list = null; vMode(false); var im = $("vImg"); im.onload = function(){ vFit(); $("vBody").scrollTop = 0; $("vBody").scrollLeft = 0; }; im.src = src; $("vTitle").textContent = title; $("vFoot").innerHTML = foot || ""; $("viewer").hidden = false; if(im.complete && im.naturalWidth) vFit(); }
function openChart(id){ var c = CHB[id]; if(!c) return; vOpen("charts/" + id + ".webp", c.t, (c.r.length ? "Rules: " + refs(c.r) : "") + " <span class='muted small'>Scroll for more. Ctrl+wheel or pinch to zoom.</span>"); }
function pageH(){ return Math.round(PGSZ[V.list][0] * V.s * PGSZ[V.list][1] / PGSZ[V.list][0]) + 8; }
function pageTop(i){ var k = $("vPages").children[i - 1]; return k ? k.offsetTop : 0; }
function curPageFrac(){ var b = $("vBody"), h = pageH(), t = b.scrollTop + 1, i = Math.min(PGMAX[V.list], Math.floor(t / h) + 1); return [i, (t - pageTop(i)) / h]; }
function pageTitle(){ $("vTitle").textContent = PGNAME[V.list] + V.idx + " of " + PGMAX[V.list]; }
function openPage(key){ var m = /^([a-z0-9]+)-(\d+)$/.exec(key); if(!m || !PGMAX[m[1]]) return;
  vPlace(); var list = m[1], max = PGMAX[list], pg = Math.max(1, Math.min(max, +m[2]));
  if(V.built !== list){ var h = ""; for(var i = 1; i <= max; i++) h += "<img loading='lazy' decoding='async' alt='" + PGNAME[list] + i + "' data-pg='" + i + "' src='pages/" + list + "-" + pad3(i) + ".webp'>"; $("vPages").innerHTML = h; V.built = list; }
  V.list = list; V.idx = pg; vMode(true); $("vFoot").innerHTML = "<span class='muted'>Scroll on through the whole book. Ctrl+wheel or pinch to zoom.</span>"; $("viewer").hidden = false;
  V.s = vFitZ(); V.fit = true; vApply(); pageTitle(); $("vBody").scrollLeft = 0; $("vBody").scrollTop = pageTop(pg); }
function gotoPage(d){ if(!V.list) return; V.idx = Math.max(1, Math.min(PGMAX[V.list], curPageFrac()[0] + d)); $("vBody").scrollTop = pageTop(V.idx); pageTitle(); }
$("vPrev").onclick = function(){ gotoPage(-1); }; $("vNext").onclick = function(){ gotoPage(1); };
$("vBody").addEventListener("scroll", function(){ if(!V.list) return; var i = curPageFrac()[0]; if(i !== V.idx){ V.idx = i; pageTitle(); } }, {passive: true});
$("vClose").onclick = function(){ $("viewer").hidden = true; $("vImg").removeAttribute("src"); };
$("vFit").onclick = vFit; $("vIn").onclick = function(){ vZoom(1.4); }; $("vOut").onclick = function(){ vZoom(1 / 1.4); };
$("vFoot").addEventListener("click", function(e){ if(e.target.closest("a.ref")) $("viewer").hidden = true; });
(function(){
  var b = $("vBody"), pts = {}, pan = null, pinch = null;
  b.addEventListener("wheel", function(e){ if(!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var r = b.getBoundingClientRect(); vZoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, {passive: false});
  b.addEventListener("pointerdown", function(e){ pts[e.pointerId] = e; var p = Object.keys(pts).map(function(k){ return pts[k]; });
    if(p.length === 2){ pinch = Math.hypot(p[0].clientX - p[1].clientX, p[0].clientY - p[1].clientY); pan = null; return; }
    if(e.pointerType === "mouse"){ pan = {x: e.clientX, y: e.clientY, l: b.scrollLeft, t: b.scrollTop}; try{ b.setPointerCapture(e.pointerId); }catch(er){} b.style.cursor = "grabbing"; } });
  b.addEventListener("pointermove", function(e){ if(pts[e.pointerId]) pts[e.pointerId] = e; var p = Object.keys(pts).map(function(k){ return pts[k]; });
    if(pinch && p.length === 2){ var d = Math.hypot(p[0].clientX - p[1].clientX, p[0].clientY - p[1].clientY), r = b.getBoundingClientRect(); if(d > 0){ vZoom(d / pinch, (p[0].clientX + p[1].clientX) / 2 - r.left, (p[0].clientY + p[1].clientY) / 2 - r.top); pinch = d; } return; }
    if(pan){ b.scrollLeft = pan.l - (e.clientX - pan.x); b.scrollTop = pan.t - (e.clientY - pan.y); } });
  function up(e){ delete pts[e.pointerId]; if(Object.keys(pts).length < 2) pinch = null; pan = null; b.style.cursor = ""; }
  b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  b.addEventListener("dblclick", function(e){ var r = b.getBoundingClientRect(); vZoom(2, e.clientX - r.left, e.clientY - r.top); });
  window.addEventListener("resize", function(){ if(!$("viewer").hidden && V.fit) vFit(); });
  if(window.ResizeObserver) new ResizeObserver(function(){ if(!$("viewer").hidden && V.fit) vFit(); }).observe(b);
  var w = $("viewer"), hd = w.querySelector(".vh"), dr = null, rs = null;
  hd.addEventListener("pointerdown", function(e){ if(e.target.closest("button,a")) return; dr = {x: e.clientX, y: e.clientY, l: w.offsetLeft, t: w.offsetTop}; try{ hd.setPointerCapture(e.pointerId); }catch(er){} });
  hd.addEventListener("pointermove", function(e){ if(!dr) return; w.style.left = Math.min(innerWidth - 80, Math.max(80 - w.offsetWidth, dr.l + e.clientX - dr.x)) + "px"; w.style.top = Math.min(innerHeight - 40, Math.max(0, dr.t + e.clientY - dr.y)) + "px"; });
  hd.addEventListener("pointerup", function(){ dr = null; }); hd.addEventListener("pointercancel", function(){ dr = null; });
  var g = $("vGrip");
  g.addEventListener("pointerdown", function(e){ e.stopPropagation(); rs = {x: e.clientX, y: e.clientY, w: w.offsetWidth, h: w.offsetHeight}; try{ g.setPointerCapture(e.pointerId); }catch(er){} });
  g.addEventListener("pointermove", function(e){ if(!rs) return; w.style.width = Math.max(240, rs.w + e.clientX - rs.x) + "px"; w.style.height = Math.max(170, rs.h + e.clientY - rs.y) + "px"; });
  g.addEventListener("pointerup", function(){ rs = null; }); g.addEventListener("pointercancel", function(){ rs = null; });
  D.addEventListener("keydown", function(e){ if(e.key === "Escape"){ if(!$("viewer").hidden) $("vClose").click(); else if(!$("drawer").hidden) $("drClose").click(); } });
})();
function confirmBox(msg){ try{ return window.confirm(msg); }catch(e){ return true; } }
function pillOut(ok, txt){ return "<span class='pill' style='font-size:.85rem;" + (ok === true ? "background:var(--good);color:#fff;border-color:var(--good)" : ok === false ? "background:var(--bad);color:#fff;border-color:var(--bad)" : "background:var(--warn);color:#fff;border-color:var(--warn)") + "'>" + txt + "</span>"; }
/* =================== CALENDARS (typed from the calendar pages of each rulebook; Kharkov from the user's photo of the map calendar) =================== */
/* Ardennes 2P: g = German suppl. cards, a = Allied suppl. cards, h = Allied hand size (German hand is 7 every day) */
var CAL2P = [
  {d: 16, far: 3, g: 9, a: 4, h: 4, n: ["Special rules this day only: German Surprise Attacks (4.11), German Traffic Jams (4.12), Slow Allied Reaction (4.13)"]},
  {d: 17, far: 3, g: 7, a: 5, h: 5},
  {d: 18, far: 4, g: 7, a: 6, h: 5, n: ["Start: Delayed Reserves (11.3)", "Start: VP Loss for Allied-Occupied Westwall (14.1)"]},
  {d: 19, far: 4, g: 7, a: 7, h: 6, n: ["Start: German Supply Checks (10.12)"]},
  {d: 20, far: 4, g: 8, a: 7, h: 6, n: ["End German Movement Restrictions (7.6)", "Start: German Fuel Checks (10.4)", "Start: Replacements (13.0)"], vp: ["<11 VP: Allied Strategic", ">40 VP: German Strategic"]},
  {d: 21, far: 5, g: 8, a: 8, h: 6, n: ["Start: Allied Air Interdiction (5.1)"], vp: ["<11 VP: Allied Strategic", ">45 VP: German Strategic"]},
  {d: 22, far: 5, g: 8, a: 8, h: 7, vp: ["<15 VP: Allied Strategic", ">50 VP: German Strategic"]},
  {d: 23, far: 6, g: 8, a: 9, h: 7, vp: ["<20 VP: Allied Strategic", ">55 VP: German Strategic"]},
  {d: 24, far: 6, g: 8, a: 9, h: 7, vp: ["<25 VP: Allied Strategic", ">60 VP: German Strategic"]},
  {d: 25, far: 6, g: 8, a: 9, h: 7, vp: ["<27 VP: Allied Operational", ">55 VP: German Operational"]},
  {d: 26, far: 7, g: 8, a: 9, h: 7, n: ["End British Movement Restrictions (7.7)"], vp: ["<29 VP: Allied Operational", ">50 VP: German Operational"]},
  {d: 27, far: 7, g: 8, a: 9, h: 7, vp: ["<31 VP: Allied Operational", ">45 VP: German Operational"]},
  {d: 28, far: 7, g: 7, a: 9, h: 7, vp: ["<33 VP: Allied Tactical", ">40 VP: German Tactical"]},
  {d: 29, far: 8, g: 7, a: 9, h: 7, vp: ["<35 VP: Allied Tactical", "≥35 VP: German Tactical"]}
];
/* Ardennes Allied Solo: gd = German discards (Fading Initiative), a = Allied suppl., h = Allied hand */
var CALAS = [
  {d: 16, far: 3, a: 4, h: 4, n: ["Special rules this day only: German Surprise Attacks Completed (4.11), eleven cards start in German discard pile", "Slow Allied Reaction (4.12)"]},
  {d: 17, far: 3, a: 5, h: 5, n: ["Start: German Extended Move (9.2 Method 10)", "Start: Placing German Detachments (15.1)"]},
  {d: 18, far: 4, a: 6, h: 5, n: ["Start: Delayed Reserves (7.3)", "Start: German Detachment Relief (9.2 Method 9)", "Start: Replacing Detachments with German Infantry Reserves (15.4)", "Start: Generating German Detachments (15.5)", "Start: VP Loss for Allied-Occupied Westwall (17.1)"]},
  {d: 19, far: 4, gd: 1, a: 7, h: 6, n: ["Start: German Fading Initiative via Draw Pile Discards (4.2)", "Start: German Movement to Open Supply Line (9.2 Method 4)", "Start: German Supply Checks (13.1)"]},
  {d: 20, far: 4, gd: 2, a: 7, h: 6, n: ["Start: German IP Placement (9.7)", "Start: German Fuel Checks (13.5)", "Start: Replacements (16.0)"], vp: ["<11 VP: Strategic Win", ">40 VP: Strategic Loss"]},
  {d: 21, far: 5, gd: 3, a: 8, h: 6, n: ["Start: Replacing Detachments with ANY German Reserves (15.4)"], vp: ["<11 VP: Strategic Win", ">45 VP: Strategic Loss"]},
  {d: 22, far: 5, gd: 4, a: 8, h: 7, n: ["Start: German Advance Restrictions (12.83)"], vp: ["<15 VP: Strategic Win", ">50 VP: Strategic Loss"]},
  {d: 23, far: 6, gd: 5, a: 9, h: 7, n: ["Include Mechanized Infantry in German Infantry Movement (9.2 Methods 5-9)"], vp: ["<20 VP: Strategic Win", ">55 VP: Strategic Loss"]},
  {d: 24, far: 6, gd: 5, a: 9, h: 7, vp: ["<25 VP: Strategic Win", ">60 VP: Strategic Loss"]},
  {d: 25, far: 6, gd: 6, a: 9, h: 7, vp: ["<27 VP: Operational Win", ">55 VP: Operational Loss"]},
  {d: 26, far: 7, gd: 6, a: 9, h: 7, n: ["End British Movement Restrictions (10.7)"], vp: ["<29 VP: Operational Win", ">50 VP: Operational Loss"]},
  {d: 27, far: 7, gd: 7, a: 9, h: 7, vp: ["<31 VP: Operational Win", ">45 VP: Operational Loss"]},
  {d: 28, far: 7, gd: 7, a: 9, h: 7, vp: ["<33 VP: Tactical Win", ">40 VP: Tactical Loss"]},
  {d: 29, far: 8, gd: 8, a: 9, h: 7, vp: ["<35 VP: Tactical Win", "≥35 VP: Tactical Loss"]}
];
/* Ardennes German Solo: g = German suppl., acl = Allied Command Level, act = cards added to the Allied Action Deck (German hand is 6 every day) */
var CALGS = [
  {d: 16, far: 3, g: 9, acl: "10 on the 1st German turn, 5 rest of day", n: ["German initial hand +3 cards", "Special rules this day only: German Surprise Attacks (4.11), German Traffic Jams (4.12), Slow Allied Reaction (4.13)"]},
  {d: 17, far: 3, g: 7, acl: 4},
  {d: 18, far: 4, g: 7, acl: 4, n: ["Start: Delayed Reserves (7.3)", "Start: Allied Deployment Method B (9.2)", "Start: Allied Out-of-Contact Unit Deployment (9.3)", "Start: VP Loss for Allied-Occupied Westwall (18.1)"]},
  {d: 19, far: 4, g: 7, acl: 3, act: 2, n: ["Start: Allied Activation based on strength (10.0)", "Start: German Supply Checks (14.2)"]},
  {d: 20, far: 4, g: 8, acl: 3, act: 2, n: ["End German Movement Restrictions (11.7)", "Start: German Fuel Checks (14.5)", "Start: Replacements (17.0)"], vp: ["<11 VP: Strategic Loss", ">40 VP: Strategic Win"]},
  {d: 21, far: 5, g: 8, acl: 2, act: 2, n: ["Start: Allied Air Interdiction (8.0)"], vp: ["<11 VP: Strategic Loss", ">45 VP: Strategic Win"]},
  {d: 22, far: 5, g: 8, acl: 2, act: 2, n: ["Start: 2nd Allied card draw if 1st card draw is No Command (8.2)"], vp: ["<15 VP: Strategic Loss", ">50 VP: Strategic Win"]},
  {d: 23, far: 6, g: 8, acl: 2, act: 2, vp: ["<20 VP: Strategic Loss", ">55 VP: Strategic Win"]},
  {d: 24, far: 6, g: 8, acl: 1, vp: ["<25 VP: Strategic Loss", ">60 VP: Strategic Win"]},
  {d: 25, far: 6, g: 8, acl: 1, vp: ["<27 VP: Operational Loss", ">55 VP: Operational Win"]},
  {d: 26, far: 7, g: 8, acl: 1, n: ["End British Movement Restrictions (11.8)"], vp: ["<29 VP: Operational Loss", ">50 VP: Operational Win"]},
  {d: 27, far: 7, g: 8, acl: 1, vp: ["<31 VP: Operational Loss", ">45 VP: Operational Win"]},
  {d: 28, far: 7, g: 7, acl: 1, vp: ["<33 VP: Tactical Loss", ">40 VP: Tactical Win"]},
  {d: 29, far: 8, g: 7, acl: 1, vp: ["<35 VP: Tactical Loss", "≥35 VP: Tactical Win"]}
];
/* Kharkov game-turn calendar (map): FAR = Soviet Fixed Artillery Range, s = Soviet supplemental cards; Soviet hand size 5 every game-turn */
var KCAL = [
  {d: 1, dates: "Feb 1-3", far: 2, s: 6, n: ["Soviet Artillery Barrage", "No Soviet Strategic Movement"]},
  {d: 2, dates: "Feb 4-6", far: 3, s: 7, n: ["Soviet Artillery Barrage", "Start German Supply", "Start Soviet Strategic Movement"]},
  {d: 3, dates: "Feb 7-9", far: 4, s: 7, n: ["Start Replacements"]},
  {d: 4, dates: "Feb 10-12", far: 4, s: 7, n: ["Start Soviet Supply"], vp: ["<12 German Strat Victory", ">25 Soviet Strat Victory *"]},
  {d: 5, dates: "Feb 13-15", far: 5, s: 7, n: ["Start Soviet Support"], vp: ["<15 German Strat Victory", ">25 Soviet Strat Victory *"]},
  {d: 6, dates: "Feb 16-18", far: 5, s: 7, n: ["Set Up Ground Condition markers"], vp: ["<17 German Strat Victory", ">25 Soviet Strat Victory"]},
  {d: 7, dates: "Feb 19-21", far: 6, s: 7, n: ["Start Ground Markers", "Start German first Impulse", "Remove STAVKA if played"], vp: ["<17 German Strat Victory", ">25 Soviet Strat Victory"]},
  {d: 8, dates: "Feb 22-24", far: 6, s: 6, n: ["Start Support Line Checks"], vp: ["<16 German Strat Victory", ">24 Soviet Op Victory"]},
  {d: 9, dates: "Feb 25-27", far: 7, s: 7, vp: ["<16 German Op Victory", ">23 Soviet Op Victory"]},
  {d: 10, dates: "Feb 28-Mar 2", far: 7, s: 6, vp: ["<16 German Op Victory", ">22 Soviet Op Victory"]},
  {d: 11, dates: "Mar 3-5", far: 7, s: 7, vp: ["<16 German Op Victory", ">21 Soviet Op Victory"]},
  {d: 12, dates: "Mar 6-8", far: 8, s: 6, vp: ["<16 German Tac Victory", ">19 Soviet Op Victory"]},
  {d: 13, dates: "Mar 9-11", far: 8, s: 7, vp: ["<16 German Tac Victory", ">17 Soviet Tac Victory"]},
  {d: 14, dates: "Mar 12-14", far: 8, s: 6, vp: ["≤16 German Tac Victory", ">16 Draw"]}
];
var KCAL_NOTE = "* Soviets must own Poltava, Dnepropetrovsk or Zaporozhe. FAR here is the SOVIET Fixed Artillery Range. Soviet hand size: 5 every game-turn.";
function calList(){ if(GAME === "EAK") return KCAL; return MODE() === "AS" ? CALAS : MODE() === "GS" ? CALGS : CAL2P; }
function calDay(d){ return calList().filter(function(c){ return c.d === d; })[0]; }
function calFacts(c){
  var L = [];
  if(GAME === "EAK"){ L.push("Soviet FAR: <b>" + c.far + "</b>"); L.push("Soviet suppl. cards: <b>" + c.s + "</b>"); L.push("Soviet hand: <b>5</b>"); return L; }
  L.push((c.d === 16 ? "German Fixed Artillery Range" : "German FAR") + ": <b>" + c.far + "</b>");
  if(MODE() === "2P"){ L.push("German suppl. cards: <b>" + c.g + "</b>"); L.push("Allied suppl. cards: <b>" + c.a + "</b>"); L.push("German hand: <b>7</b> · Allied hand: <b>" + c.h + "</b>"); }
  if(MODE() === "AS"){ if(c.gd) L.push("German discards: <b>" + c.gd + "</b>"); L.push("Allied suppl. cards: <b>" + c.a + "</b>"); L.push("Allied hand: <b>" + c.h + "</b>"); }
  if(MODE() === "GS"){ L.push("German suppl. cards: <b>" + c.g + "</b>"); L.push("German hand: <b>6</b>" + (c.d === 16 ? " (+3 initial)" : "")); L.push("Allied Command Level: <b>" + c.acl + "</b>"); if(c.act) L.push("Add <b>" + c.act + "</b> cards to the Allied Action Deck"); }
  return L;
}
function calCell(c, cur){
  return "<div class='cal" + (cur ? " cur" : "") + "' data-day='" + c.d + "'><h4><span class='dt'>" + (GAME === "EAK" ? c.d : c.d) + "</span>" + esc(GAME === "EAK" ? c.dates : "December " + c.d) + "</h4>" +
    "<div class='small'>" + calFacts(c).join("<br>") + "</div>" + (c.n ? "<div class='small red' style='margin-top:4px'>" + c.n.map(linkText).join("<br>") + "</div>" : "") +
    (c.vp ? "<div class='small muted' style='margin-top:4px'>" + c.vp.map(esc).join("<br>") + "</div>" : "") + "</div>";
}
function calChart(){ return GAME === "EAK" ? "cal-k" : "cal-" + MODE().toLowerCase(); }
TABS.cal = function(el){
  function draw(){
    var d = DAY();
    el.innerHTML = "<div class='card'><h2>" + esc(gameText()) + " calendar <span class='small muted'>" + esc(GAME === "EAK" ? "from the map's game-turn calendar" : modeText() + " rules, calendar page") + "</span></h2><p class='small muted'>" +
      (GAME === "EAK" ? esc(KCAL_NOTE) : MODE() === "GS" ? "German hand size every day: 6." : MODE() === "AS" ? "Allied hand size varies." : "German hand size every day: 7. Allied hand size varies.") +
      " Tap a box to make it the current " + esc(G().dayWord.toLowerCase()) + ". Victory levels are checked at the end of the day.</p>" + chartA(calChart(), "Calendar page scan") + "</div>" +
      "<div class='calg'>" + calList().map(function(c){ return calCell(c, c.d === d); }).join("") + "</div>";
  }
  el.addEventListener("click", function(e){ var c = e.target.closest("[data-day]"); if(c && !e.target.closest("a")){ DAYS[GAME] = +c.dataset.day; modeChanged(); } });
  draw(); MODEW.push(draw);
};

/* =================== TURN: daily sequence of play (typed from each rulebook's back page) =================== */
/* step: [text, refs, dateTag] ; phases: [title, dateTag, steps] */
var SOP = {
  "2P": [
    ["I. Reserve Phase", "", [["Take units from the calendar space for the current day and place them in the respective Reserve Units boxes."], ["Deploy delayed (by 2 days) reserves, German first.", ["11.3"], "18+"], ["Release the German OKW Reserve units to the next calendar day space if conditions have been met.", ["11.4"]]]],
    ["II. Card Preparation Phase", "", [["Both players: place Reinforcement Cards entering this date face down in the Draw Pile box if Primary, or in the Available Supplemental Cards box if Supplemental."], ["Shuffle the Available Supplemental Cards; draw the number listed for this date and place them face down in the Draw Pile box."], ["Place the previous day's Supplemental Discards face down in the Available Supplemental Cards box."], ["Place the previous day's Primary Discards face down in the Draw Pile box."], ["Shuffle the Draw Pile and draw your initial hand (hand sizes on the calendar)."]]],
    ["III. Supply Phase", "17+", [["Build & Repair Bridges: Allied Engineers / German Bridge Engineers command events.", ["12.2"]], ["Determine supply status of all German units (19+) and all Allied units (17+); remove Low Supply, Out of Supply and Isolated markers from units in supply; remove Roadblocks without supply.", ["10.1"]], ["Adjust Supply Status: unsupplied units get Low Supply; already Low goes Out of Supply; already Out goes Isolated; already Isolated checks for surrender.", ["10.2", "10.24"]], ["Out of Fuel: German player checks hand for cards indicating formations out of fuel, discards if required and places Out of Fuel markers. Fuel Depots or the Fuel Priority event may prevent it.", ["10.4", "10.42"], "20+"], ["Allied Air Interdiction: the Allied player may play one Airpower command event: draw and discard two random cards from the German hand; the first German impulse of the day is skipped.", ["5.1"], "21+"]]],
    ["IV. Command Phase: 1. German impulse", "", [["Play one card to: activate all units in one formation on the card; once per day activate any one unit able to trace supply (it can't attack); activate a Kampfgruppe; deploy reserve units of the card's formation; assign replacements to units in supply (20+); or implement the card's command or special event.", ["6.1", "6.2", "6.3", "6.4", "11.1", "13"]], ["Activations: no unit activated in the immediately preceding impulse (6.5). Order: 1 Roadblock removal (German only, 7.9); 2 Movement (7.0); 3 Combat (9.0) plus reactions/tactics; 4 Build Improved Positions (12.31); 5 Remove Dispersed markers (9.9).", ["6.5", "7.9", "7", "9", "12.31", "9.9"]], ["During an activation the inactive player may play cards as reactions or combat tactics."], ["The German player may pass if his draw pile is empty and he has fewer cards in hand than the Allied player."], ["After the command, draw back up to 7 from the draw pile."], ["Check the hand for out-of-fuel formations; use Fuel Depots or Fuel Priority if available.", ["10.4"], "20+"]]],
    ["IV. Command Phase: 2. Allied impulse", "", [["Same commands as the German player, roles reversed. The Allied player may pass if his draw pile is empty and he has the same number or fewer cards in hand than the German player. After the command, draw back up to the hand size."]]],
    ["IV. Command Phase: 3. Repeat impulses", "", [["Repeat German and Allied impulses until both draw piles are empty and all cards are played. Day ends."]]],
    ["V. End of Day Phase", "", [["Check the scenario's victory conditions.", ["14"]], ["Return all combat chits to the cup."], ["Remove all Dispersed and Out of Fuel markers."], ["Advance the Day marker on the calendar."]]]
  ],
  "AS": [
    ["I. Reserve Phase", "17+", [["Take Allied units from the calendar space for the current day and place them in the Allied Reserve Units box."], ["Deploy delayed (by 2 days) Allied reserves.", ["7.3"], "18+"], ["Release the German OKW Reserve if conditions have been met.", ["9.8"]]]],
    ["II. Card Preparation Phase", "17+", [["Prepare the Allied draw pile and hand: Reinforcement Cards (Primary to Draw Pile, Supplemental to Available Supplemental), draw the calendar's supplemental cards, add the previous day's Supplemental and Primary Discards, shuffle and draw your hand."], ["Prepare German Command Cards: shuffle the deck, including the previous day's discards, to form the German draw pile."], ["Fading Initiative: after forming the German draw pile, discard the number of cards shown for the current day.", ["4.2"], "19+"]]],
    ["III. Supply Phase", "17+", [["Generate German Detachments: Detachment Generation Check for each Detachment marker, German-occupied town and unoccupied Westwall HV hex; place new Detachment markers.", ["15.5"], "18+"], ["Determine supply status of all German units (19+) and all Allied units (17+); remove markers from units in supply.", ["13", "13.1"]], ["Adjust Supply Status: Low Supply, then Out of Supply, then Isolated (then check for surrender).", ["13.2", "13.24"]], ["Allied Air Interdiction: you may play an Airpower event to discard the top two cards of the German deck and skip the first German impulse of the day.", ["5.1"]]]],
    ["IV. Command Phase: 1. German impulse", "", [["Skip the first German impulse.", [], "16"], ["Draw two cards from the German draw pile.", ["8"]], ["Check both cards for formations out of fuel, but not if a Fuel Depot marker is on the calendar.", ["13.5", "13.52"], "20+"], ["Select the card labeled Primary as the command card. If both or neither are Primary, select the higher Command Value (CV), then lower ID. Exception 17-18: Peiper/150th (8.14). The other card is 'supporting'.", ["8.1", "8.14"]], ["If the supporting card shows a command event, implement it now and discard it; otherwise it stays face up for possible later use."], ["Conduct the first applicable command on the selected card: special event or command event (8.11); assign replacements (20+, 8.12); activate formation (8.13, 9.0, 9.42). See GERMAN SYSTEM INTELLIGENCE player aids.", ["8.11", "8.12", "8.13", "9", "9.42"]], ["After the command, discard the command card. If a supporting card is in play, move it to the Command box and conduct another command; otherwise the German impulse is over."]]],
    ["IV. Command Phase: 2. Allied impulse", "", [["Play one card to: activate all units in one formation; once per day activate any one unit able to trace supply (can't attack); deploy reserves of the card's formation; assign replacements (20+); or implement the command/special event.", ["6.1", "6.2", "6.3", "7.1", "16.1"]], ["Activations: no unit activated in the preceding impulse (6.4). Order: 1 remove detachments adjacent to active units (15.3); 2 Movement (10.0); 3 Combat (12.0) plus tactics; 4 Build Improved Positions (14.31); 5 Remove Dispersed markers (12.9).", ["6.4", "15.3", "10", "12", "14.31", "12.9"]], ["After playing a card or passing, draw back up to the Allied hand size unless your draw pile is exhausted."]]],
    ["IV. Command Phase: 3. Repeat impulses", "", [["Repeat German and Allied impulses until the German draw pile is exhausted, triggering end of day. Finish the current impulse; if German, take one more Allied impulse. The day ends even if cards remain in your hand or draw pile."], ["If you draw the German Army Group B card for any purpose during either side's impulse, immediately release German reserves (8.2), then perform the function the card was drawn for.", ["8.2"]]]],
    ["V. End of Day Phase", "", [["Check the scenario's victory conditions.", ["17"]], ["Discard your hand and draw pile."], ["Return combat chits to the cup."], ["Remove all Dispersed and Out of Fuel markers."], ["Check Detachment markers for removal.", ["15.3"]], ["Advance the Day marker."]]]
  ],
  "GS": [
    ["I. Reserve Phase", "", [["Take units from the calendar space for the current day and place them in the respective Reserve Units boxes."], ["Deploy delayed (by 2 days) German reserves.", ["7.3"], "18+"], ["Release the German OKW Reserve if conditions have been met.", ["7.4"]]]],
    ["II. Card Preparation Phase", "", [["Prepare the German draw pile: Reinforcement Cards (Primary to Draw Pile, Supplemental to Available Supplemental), draw the calendar's supplemental cards, add the previous day's Supplemental and Primary Discards, shuffle."], ["Draw your initial hand: nine cards on the 16th (first impulse only), six cards from the 17th."], ["Prepare Allied Command Cards: add reinforcement cards for this date to the Allied deck; shuffle the deck including the previous day's discards."], ["Prepare the Allied Action Deck: reshuffle the deck including the previous day's discards but excluding removed cards."], ["Add 2 random action cards to the Action Deck.", [], "19-23"]]],
    ["III. Supply Phase", "17+", [["Allied Air Interdiction: draw an Allied Command Card. If an Airpower command event or Army or Army Group card, discard the card with the highest Command Value from your hand (your choice if tied) and skip the first German impulse of the day.", ["8"], "21+"], ["Bridge: you may play a Bridge Engineers command event to repair or build a bridge.", ["16.2"]], ["Determine supply status of all German units (19+) and all Allied units (17+); remove markers from units in supply.", ["14.2"]], ["Adjust Supply Status: Low Supply, then Out of Supply, then Isolated (then check for surrender).", ["14.3", "14.34"]], ["Remove Roadblock markers not in both German and Allied communication.", ["14.1"]], ["Out of Fuel: check your hand for cards indicating German formations out of fuel. Use Fuel Depots if available.", ["14.5", "14.52"], "20+"]]],
    ["IV. Command Phase: 1. German impulse", "", [["Play one card to: activate all units in one formation; once per day activate any one unit able to trace supply (can't attack); activate a Kampfgruppe; deploy reserves of the card's formation; assign replacements (20+); or implement the command/special event.", ["6.1", "6.2", "6.3", "6.4", "7.1", "17.1"]], ["Activations: no unit activated in the preceding impulse (6.5). Order: 1 roadblock removal (15.2) and roadblock reserve checks (15.3); 2 Movement (11.0), checking for roadblocks (15.1) and blown bridges (11.4) during movement; 3 Combat (13.0) plus tactics; 4 Build Improved Positions (16.3); 5 Remove Dispersed markers (13.9).", ["6.5", "15.2", "15.3", "11", "15.1", "11.4", "13", "16.3", "13.9"]], ["After the command (including combat tactic cards), total the Command Value (CV) of all cards played this impulse: if CV < the Allied Command Level for this date and cards remain in hand, you may play another card. Else, if CV ≥ the Allied Command Level, the impulse ends: draw back up to six cards."], ["Check your hand for cards indicating German formations out of fuel. Use Fuel Depots or the Fuel Priority event if available.", ["14.5", "14.52"], "20+"]]],
    ["IV. Command Phase: 2. Allied impulse", "", [["Draw the top Allied Command card and conduct the first applicable command listed: 1 Special Event if listed for the current date; 2 Deploy Reserves if any units of the card's formation are in the Reserve Units box (9.1); 3 Expedite Reserves if any are in the next day's calendar space (9.5), sent directly to the map if ≤ 2 cards in the German draw pile (9.51); 4 Assign Replacements (20+, 17.2); 5 Activate units to perform actions if the formation meets prerequisites (10.0); 6 Command Event.", ["8.1", "9.1", "9.5", "9.51", "17.2", "10"]], ["No Command: if the first card drawn is a No Command card, complete its command then draw another card.", ["8.2"], "22+"], ["After completing the command, conduct a German impulse."]]],
    ["IV. Command Phase: 3. Repeat impulses", "", [["Repeat German and Allied impulses until your hand and your draw pile are exhausted. End the phase with an Allied impulse, after which the day ends."]]],
    ["V. End of Day Phase", "", [["Check the scenario's victory conditions.", ["18"]], ["Return all combat chits to the cup."], ["Remove all Dispersed and Out of Fuel markers."], ["Advance the Day marker."]]]
  ]
};
TABS.turn = function(el){
  function draw(){
    var d = DAY(), c = calDay(d), h = "";
    h += "<div class='card'><h2>" + esc(G().dayName(d)) + " · " + esc(modeText()) + "</h2>" + (c ? "<div class='row small'>" + calFacts(c).map(function(x){ return "<span class='pill'>" + x + "</span>"; }).join(" ") + "</div>" +
      (c.n ? "<div class='banner' style='margin-top:8px'><b>Today:</b> " + c.n.map(linkText).join(" · ") + "</div>" : "") + (c.vp ? "<p class='small muted'>End-of-day victory check: " + c.vp.map(esc).join(" · ") + "</p>" : "") : "") +
      "<div class='row' style='margin-top:8px'><button class='btn sm' id='dPrev'>&larr; Previous " + esc(G().dayWord.toLowerCase()) + "</button><button class='btn sm primary' id='dNext'>Next " + esc(G().dayWord.toLowerCase()) + " &rarr;</button>" + chartA(calChart(), "Calendar") + (GAME === "EAA" ? chartA("sop-" + MODE().toLowerCase(), "Sequence card") : "") + "</div></div>";
    var S = GAME === "EAA" ? SOP[MODE()] : null;
    if(!S){
      var sp = BYN.SoP;
      h += sp ? "<div class='card'><h2>Sequence of play <span class='small muted'>" + esc(modeText()) + " rules, back page</span> " + chartA("sop-" + BOOK(), "Page scan") + "</h2><div class='rt'>" +
        sp.x.map(function(p){ var w = p.split(" "), k = 0; while(k < w.length && /^([A-Z][A-Z.:'&\-]*|[IV]+\.|\d+[+\-]\d*)$/.test(w[k]) && !/^[A-Z]$/.test(w[k])) k++;
          if(k < 2 && !/^[IV]+\.$/.test(w[0])) k = 0;
          function tg(x){ return linkText(x).replace(/(^|\s)(\d{1,2}(?:\+|-\d{1,2}))(?=\s|$|\))/g, function(m, a, tag){ return a + dtag(tag, d); }); }
          return "<p>" + (k ? "<b>" + tg(w.slice(0, k).join(" ")) + "</b> " : "") + tg(w.slice(k).join(" ")) + "</p>";
}).join("") + "</div><p class='small muted'>Red tags are game-turns this step applies to; grey ones aren't in effect on the turn picked at the top.</p></div>"
        : "<div class='card muted'>The " + esc(modeText()) + " rulebook isn't loaded.</div>";
    } else S.forEach(function(ph){
      var on = dateOn(ph[1], d);
      h += "<div class='card" + (on ? "" : " step off") + "'><h3 style='margin-top:0'>" + dtag(ph[1], d) + esc(ph[0]) + (on ? "" : " <span class='small muted'>(not yet)</span>") + "</h3><ol>" +
        ph[2].map(function(s){ var ok = dateOn(s[2], d); return "<li class='step" + (ok ? "" : " off") + "'>" + dtag(s[2], d) + linkText(s[0]) + (s[1] && s[1].length ? " <span class='small'>" + refs(s[1]) + "</span>" : "") + "</li>"; }).join("") + "</ol></div>";
    });
    el.innerHTML = h;
    $("dPrev").onclick = function(){ var L = G().days, i = L.indexOf(DAY()); if(i > 0){ DAYS[GAME] = L[i - 1]; modeChanged(); } };
    $("dNext").onclick = function(){ var L = G().days, i = L.indexOf(DAY()); if(i < L.length - 1){ DAYS[GAME] = L[i + 1]; modeChanged(); } };
  }
  draw(); MODEW.push(draw);
};

/* =================== COMBAT: chit draw, ratio, hit totals, solo Hold Check, TEC =================== */
var RATIOS = [[">", 8], [">", 3], ["<", 2], ["<", 1.5], [">", 1]];
TABS.combat = function(el){
  function sec(n){ var m = MODE(); var map = {"2P": {c: "9", d: "9.3", s: "9.4", h: "9.5", r: "9.7", a: "9.8"}, AS: {c: "12", d: "12.4", s: "12.41", h: "12.5", r: "12.7", a: "12.8", hold: "12.52"}, GS: {c: "13", d: "13.4", s: "13.4", h: "13.5", r: "13.7", a: "13.8", hold: "13.52"}}; return (map[m] || map["2P"])[n]; }
  function draw(){
    if(GAME === "EAK"){ var top = R.filter(function(s){ return /COMBAT/i.test(s.t) && /^\d+$/.test(s.n); })[0];
      el.innerHTML = "<div class='card'><h2>Combat · " + esc(modeText()) + "</h2><p>Kharkov runs the same chit-draw combat as Ardennes with its own twists (Soviet support, ground conditions, garrisons). The Ardennes calculators aren't wired to the Kharkov numbers yet, so go by the book: " + (top ? refA(top.n, top.n + " " + top.t) : "") + "</p>" +
        (top ? "<ul>" + kids(top.n).filter(function(k){ return parentOf(k.n) === top.n; }).map(function(k){ return "<li>" + refA(k.n) + " " + esc(k.t) + "</li>"; }).join("") + "</ul>" : "") + "</div><div class='card'><h2>Dice log</h2><div id='diceLog' class='small'>" + logHtml() + "</div></div>"; return; }
    var m = MODE(), solo = m !== "2P";
    var h = "<div class='card'><h2>Chit draw " + refA(sec("d")) + "</h2><div class='row'>" +
      "<label class='f'>Defending steps<input type='number' id='cSteps' min='0' value='2'></label>" +
      "<label class='f'>Attacking units, non-bracketed strength<input type='number' id='cUnits' min='0' value='3'></label>" +
      "<label class='f'>Attacker combat tactics<input type='number' id='cTac' min='0' value='0'></label>" +
      "<label class='f'>Attacking units with 3-4 steps<input type='number' id='cBig' min='0' value='0'></label></div><div class='row'>" +
      "<label class='chk'><input type='checkbox' id='cElite'> Attacker includes elite</label><label class='chk'><input type='checkbox' id='cOos'> Defender out of supply</label><label class='chk'><input type='checkbox' id='cIso'> Defender isolated</label><label class='chk'><input type='checkbox' id='cScreen'> Screen tactic (Allied defender)</label></div>" +
      "<div id='cDraw' style='margin-top:8px'></div><p class='small muted'>" + (m === "2P" ? "Allied attacks by units activated with an Army or Army Group card get one bonus wild combat tactic, so +1 chit " + refA("9.23") + "." : m === "AS" ? "German (system) attacks always draw the maximum. You may stop at any count from the minimum to the maximum when you attack." : "Allied (system) attacks draw one chit at a time up to the maximum or until the Allies break off " + refA("13.42") + ".") + "</p></div>";
    h += "<div class='card'><h2>Combat ratio " + refA(sec("s")) + "</h2><div class='row'>" +
      "<label class='f'>Attack strength (incl. bracketed)<input type='number' id='rA' min='0' value='6'></label><label class='f'>…of which across a river<input type='number' id='rRiv' min='0' value='0'></label>" +
      "<label class='f'>Defense strength<input type='number' id='rD' min='0' value='3'></label></div><div class='row'><label class='chk'><input type='checkbox' id='rCity'> Defender in a city (x2)</label><label class='chk'><input type='checkbox' id='rWW'> German defender in Westwall (x2)</label></div><div id='rOut' style='margin-top:8px'></div></div>";
    h += "<div class='card'><h2>Hit totals " + refA(sec("h")) + "</h2><div class='row'><label class='f'>Attacker hits on retained chits (net)<input type='number' id='hA' value='1'></label><label class='f'>Defender hits on retained chits (net)<input type='number' id='hD' value='2'></label></div><div class='row'>" +
      "<label class='chk'><input type='checkbox' id='hTown'> Defender in town / city / IP" + (GAME === "EAA" ? " (or German in Westwall)" : "") + "</label><label class='chk'><input type='checkbox' id='hDisp'> All defenders dispersed / OOS / out of fuel</label><label class='chk'><input type='checkbox' id='hIso'> All defenders isolated</label>" +
      (m === "AS" ? "<label class='chk'><input type='checkbox' id='hAC'> German attack with Assault Coordination</label>" : "") + "</div><div id='hOut' style='margin-top:8px'></div>" +
      "<p class='small muted'>G / U chits hit the German / US-Allied side whether attacking or defending; net them into the boxes above. Defender: 1 hit by a 1-hex retreat, or 2 by a 2-hex retreat plus dispersal; the rest are step losses " + refA(sec("r")) + ". Attacker: first hit is a step loss, up to two more by dispersing all attackers.</p></div>";
    if(solo){
      var who = m === "AS" ? "German" : "Allied";
      h += "<div class='card'><h2>" + who + " defender Hold Check " + refA(sec("hold")) + "</h2><p class='small muted'>Priorities per hit: A) already retreated 2 hexes: step loss. B) hits left ≥ defending steps: retreat. C) a step loss would leave no ZOC: retreat. D) Hold Check: roll ≤ Hold Chance = step loss, higher = retreat 1 hex.</p><div class='row'>" +
        "<label class='f'>Hold Value of hex<input type='number' id='kHV' value='3'></label><label class='f'>Steps in defending units<input type='number' id='kSt' min='1' value='2'></label></div><div class='row'>" +
        "<label class='chk'><input type='checkbox' id='kRiv'> Not yet retreated and all attackers across a river (+2, addenda)</label>" +
        (m === "AS" ? "<label class='chk'><input type='checkbox' id='kRes'> Can't trace reserve supply (−2)</label><label class='chk'><input type='checkbox' id='kX'> All retreats cost an extra step (+2)</label><label class='chk'><input type='checkbox' id='kR1'> Already retreated one hex (+3)</label>"
          : "<label class='chk'><input type='checkbox' id='kRes'> Surrounded or out of communication (−3)</label><label class='chk'><input type='checkbox' id='kX'> All retreats cost an extra step (+4)</label><label class='chk'><input type='checkbox' id='kR1'> Already retreated one hex (+2)</label>") +
        "</div><div class='row' style='margin-top:6px'><span id='kOut'></span><button class='btn primary' id='kRoll'>Roll d10</button><span id='kRes2'></span></div></div>";
    }
    h += "<div class='card'><h2>Terrain effects <span class='small muted'>(all three Ardennes games)</span> " + chartA("tec", "TEC card") + "</h2><table class='tec'><tr><th>Terrain</th><th>MP non-mech</th><th>MP mech</th><th>Combat</th><th>Other</th></tr>" +
      [["Clear", "1", "1", "–", ""], ["Broken", "1", "2", "–", ""], ["Woods", "1", "3", "–", ""], ["Forest", "2", "4", "–", ""], ["Road", "1", "1", "–", "Only if entered via road hexside"], ["Town", "other terrain", "other terrain", "–", "Defender hits −1; no Flank Attack"], ["City", "1", "1", "Defender strength x2", "Defender hits −1; no Flank Attack"], ["Westwall", "other terrain", "other terrain", "German defender strength x2", "Defender hits −1; no benefit to Allies"],
       ["Unbridged river hexside", "all MA", "all MA", "Attack strength halved (round down)", "One unit per hexside per activation; advance stops on crossing"], ["Bridge hexside", "road / other", "road / other", "Attack strength halved (round down)", "One unit per bridge into an enemy-controlled hex per activation"],
       ["Enemy ZOC", "stop; +1 to exit", "stop; +1 to exit", "–", "No ZOC to ZOC"], ["Roadblock", "–", "–", "–", "German unit stops entering a hex adjacent to it with a road connecting both"], ["Improved Position", "–", "–", "–", "Defender hits −1 (IP removed)"]].map(function(r){ return "<tr><td><b>" + r[0] + "</b></td><td>" + r[1] + "</td><td>" + r[2] + "</td><td>" + r[3] + "</td><td>" + r[4] + "</td></tr>"; }).join("") +
      "</table><p class='small'>Stacking: 3 units or 6 steps. Bracketed [ ] strength: no ZOC unless in town/city (or German in Westwall), two together do; can't attack alone; don't add to chit draws but count in ratios. Dispersed: no ZOC; can't move, attack, advance or build IP; attacker hits −1 if all defenders dispersed; no tactics; retreat only one hex. Strategic movement (live player only): mech x2, German infantry +2, Allied infantry x3.</p></div>";
    h += "<div class='card'><h2>Dice log</h2><div id='diceLog' class='small'>" + logHtml() + "</div></div>";
    el.innerHTML = h;
    var ins = el.querySelectorAll("input"); Array.prototype.forEach.call(ins, function(i){ i.addEventListener("input", calc); i.addEventListener("change", calc); });
    if($("kRoll")) $("kRoll").onclick = function(){ var v = d10(), hc = hold(); logRoll("Hold Check d10 (chance " + hc + ")", v); $("kRes2").innerHTML = pillOut(v <= hc, "Rolled " + v + ": " + (v <= hc ? "STEP LOSS" : "RETREAT 1 hex")); };
    calc();
  }
  function v(id){ var e = $(id); return e ? num(e.value) : 0; }
  function c(id){ var e = $(id); return !!(e && e.checked); }
  function hold(){ var m = MODE(); return v("kHV") + v("kSt") + (c("kRiv") ? 2 : 0) + (c("kRes") ? (m === "AS" ? -2 : -3) : 0) + (c("kX") ? (m === "AS" ? 2 : 4) : 0) + (c("kR1") ? (m === "AS" ? 3 : 2) : 0); }
  function calc(){
    if(!$("cSteps")) return;
    var mn = v("cSteps"), mx = v("cUnits") + v("cTac") + (c("cElite") ? 1 : 0) + v("cBig") + (c("cOos") ? 1 : 0) + (c("cIso") ? 2 : 0) - (c("cScreen") ? 2 : 0);
    $("cDraw").innerHTML = "Minimum <b>" + mn + "</b> · Maximum <b>" + Math.max(mn, mx) + "</b>" + (mx <= mn ? " <span class='small muted'>(max ≤ min, so draw exactly the minimum)</span>" : "") + (Math.max(mn, mx) >= 7 ? " <span class='pill'>Large Attack possible (7+ chits)</span>" : "");
    var A = v("rA"), riv = Math.min(v("rRiv"), A), a = (A - riv) + Math.floor(riv / 2), d = v("rD") * (c("rCity") || c("rWW") ? 2 : 1);
    var r = d > 0 ? a / d : Infinity;
    $("rOut").innerHTML = "Ratio <b>" + a + " : " + d + "</b>" + (d > 0 ? " = " + (Math.round(r * 100) / 100) + " : 1" : "") + "<div class='row' style='margin-top:6px'>" +
      RATIOS.map(function(x){ var ok = x[0] === ">" ? (x[1] === 1 ? a > d : a >= x[1] * d) : a < x[1] * d; return pillOut(ok, x[0] + " " + x[1] + ":1"); }).join(" ") + "</div><p class='small muted'>Chit ratios: “> 3:1” means at least three times; “> 1:1” means greater; “< 2:1” means less than twice. River halving applies to the strength attacking across the river.</p>";
    var hA = v("hA"), hD = v("hD"), notes = [];
    if(c("hTown")){ hD -= 1; notes.push("defender −1 (IP marker removed if that's what gave it)"); }
    if(c("hDisp")){ hA -= 1; notes.push("attacker −1"); }
    if(c("hAC")){ hA -= 1; notes.push("attacker −1 (Assault Coordination)"); }
    if(c("hIso")){ hA = 0; notes.push("all attacker hits ignored"); }
    $("hOut").innerHTML = "Attacker <b>A" + Math.max(0, hA) + "</b> · Defender <b>D" + Math.max(0, hD) + "</b>" + (notes.length ? " <span class='small muted'>(" + notes.join("; ") + ")</span>" : "");
    if($("kOut")) $("kOut").innerHTML = "Hold Chance <b>" + hold() + "</b>";
  }
  draw(); MODEW.push(draw);
};
/* =================== RULES =================== */
function rankRules(q, filt){
  var idx = RIDX || (RIDX = R.map(function(s){ return {s: s, t: (s.n + " " + s.t).toLowerCase(), x: s.x.join(" ").toLowerCase() + " " + (s.up || []).join(" ").toLowerCase()}; }));
  q = q.toLowerCase(); var words = q.split(/\s+/).filter(function(w){ return w.length > 1 || /\d/.test(w); }), hits = [];
  if(!words.length) return hits;
  idx.forEach(function(e){
    if(filt && !filt(e.s)) return;
    var sc = 0, miss = 0; words.forEach(function(w){ var inT = e.t.indexOf(w) >= 0, c = e.x.split(w).length - 1; if(inT) sc += 10; sc += Math.min(c, 8); if(c === 0 && !inT) miss++; });
    if(miss > Math.floor(words.length / 3)) return; sc -= miss * 6;
    if(e.t.indexOf(q) >= 0) sc += 25; if(e.s.n === q) sc += 100; if(sc > 0) hits.push({e: e, sc: sc});
  });
  hits.sort(function(a, b){ return b.sc - a.sc || a.e.s.i - b.e.s.i; });
  return hits;
}
function resHtml(hits, words){
  return hits.slice(0, 40).map(function(hh){
    var s = hh.e.s, txt = s.x.join(" "), lo = txt.toLowerCase(), i = lo.indexOf(words[0]), sn = i < 0 ? txt.slice(0, 160) : (i > 60 ? "…" : "") + txt.slice(Math.max(0, i - 60), i + 140);
    sn = esc(sn); words.forEach(function(w){ sn = sn.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
    return "<div class='res' data-n='" + esc(s.n) + "'><div class='t'>" + esc(s.n) + " " + esc(s.t) + (s.up ? " <span class='tag opt'>addenda</span>" : "") + " <span class='small muted'>" + esc(pageLab(s)) + "</span></div><div class='small'>" + sn + "…</div></div>";
  }).join("");
}
function treeHtml(tops, cls){
  return tops.map(function(t){
    return "<details class='ch'" + (cls && cls(t) ? " open" : "") + "><summary>" + esc(t.n + ". " + t.t) + "</summary><ul>" + [t].concat(kids(t.n)).map(function(k){ return "<li data-r='" + esc(k.n) + "' style='padding-left:" + (depth(k.n) * 14) + "px'><b>" + esc(k.n) + "</b> " + esc(k.t) + (k.up ? " <span class='tag opt'>addenda</span>" : "") + "</li>"; }).join("") + "</ul></details>";
  }).join("");
}
TABS.rules = function(el){
  el.innerHTML = "<div class='card'><input type='search' id='rq' placeholder='Search the rules, e.g. kampfgruppe, roadblock, fuel, combat chit, 9.3' autocomplete='off'>" +
    "<div class='row small' style='margin-top:6px'><span class='muted' id='rWhich'></span></div><div id='rres' style='margin-top:8px'></div></div>" +
    "<div class='card' id='rtree'></div><div class='card' id='rbk'></div>";
  function drawTree(){
    var tops = R.filter(function(s){ return /^\d+$/.test(s.n); }), bks = R.filter(function(s){ return /^[BP]\d+$/.test(s.n); });
    $("rtree").innerHTML = loaded() ? "<h2>" + esc(gameText() + " · " + modeText()) + " <span class='small muted'>" + esc(SRCF[BOOK()] || "") + "</span> " + (BK[BOOK()] ? "<a class='cref' data-page='" + BOOK() + "-3'>Page scans</a>" : "") + "</h2>" +
      "<p class='small muted'>Cases corrected or clarified by the official addenda are marked <span class='tag opt'>addenda</span>; the addenda text shows at the top of the case." + (BYN.SoP ? " The back-page " + refA("SoP", "Sequence of Play Summary") + " is in here too." : "") + "</p>" + treeHtml(tops)
      : "<h2>" + esc(gameText() + " · " + modeText()) + "</h2><p class='muted'>This rulebook isn't in the Enemy Action folder yet.</p>";
    $("rbk").hidden = !bks.length;
    $("rbk").innerHTML = bks.length ? "<h2>Solo booklet and play aid <span class='small muted'>one entry per page, searchable</span></h2><ul>" + bks.map(function(s){ return "<li data-r='" + esc(s.n) + "'><b>" + esc(BOOKN[s.b] + " p." + s.p) + "</b> " + esc(s.t) + "</li>"; }).join("") + "</ul>" : "";
    $("rWhich").textContent = "Searching: " + gameText() + " " + modeText() + " rules" + (bks.length ? " + solo booklet and play aid" : "") + ".";
  }
  ["rtree", "rbk"].forEach(function(id){ $(id).addEventListener("click", function(e){ var li = e.target.closest("li[data-r]"); if(li) openRule(li.dataset.r); }); });
  var tm = null;
  $("rq").addEventListener("input", function(){ clearTimeout(tm); tm = setTimeout(search, 120); });
  $("rres").addEventListener("click", function(e){ var r = e.target.closest(".res"); if(r) openRule(r.dataset.n); });
  function search(){
    var q = $("rq").value.trim().toLowerCase(), o = $("rres"); store.set("rq", q);
    if(q.length < 2){ o.innerHTML = ""; return; }
    var qn = q.replace(/\.$/, "").replace(/\.0$/, ""); if(/^\d{1,2}(\.\d{1,2})?$/.test(qn) && resolveN(qn)) openRule(resolveN(qn));
    var hits = rankRules(q), words = q.split(/\s+/).filter(Boolean);
    o.innerHTML = hits.length ? "<div class='small muted'>" + hits.length + " section" + (hits.length === 1 ? "" : "s") + "</div>" + resHtml(hits, words) : "<p class='muted'>Nothing found. Try fewer words.</p>";
  }
  drawTree(); MODEW.push(drawTree); MODEW.push(search);
  var last = store.get("rq", ""); if(last){ $("rq").value = last; search(); }
};

/* =================== SCENARIOS =================== */
function scenTop(){ return R.filter(function(s){ return /^\d+$/.test(s.n) && /SCENARIO/i.test(s.t); }).pop(); }
TABS.scen = function(el){
  var pick = store.get("scen", {});
  function draw(){
    var top = scenTop(), key = GAME + MODE();
    if(!top){ el.innerHTML = "<div class='card muted'>No scenarios section in the loaded " + esc(modeText()) + " rules.</div>"; return; }
    var L = kids(top.n).filter(function(k){ return parentOf(k.n) === top.n; }), cur = BYN[pick[key]] ? BYN[pick[key]] : null;
    var h = "<div class='card'><h2>" + esc(gameText() + " · " + modeText()) + ": scenarios " + refA(top.n) + "</h2><div class='row'>" + L.map(function(s){ return "<button class='btn sm" + (cur && cur.n === s.n ? " primary" : "") + "' data-s='" + esc(s.n) + "'>" + esc(s.n + " " + s.t) + "</button>"; }).join("") + "</div>" +
      (top.x.length ? "<div class='rt small' style='margin-top:8px'>" + top.x.map(paraHtml).join("") + "</div>" : "") + "</div>";
    h += cur ? "<div class='card'><h2>" + esc(cur.n + " " + cur.t) + " " + pageLink(cur) + "</h2>" + sectionHtml(cur, true) + "</div>" : "<div class='card muted'>Pick a scenario for its duration, set-up, special rules and victory conditions in one place.</div>";
    el.innerHTML = h;
  }
  el.addEventListener("click", function(e){ var x = e.target.closest("[data-s]"); if(x){ pick[GAME + MODE()] = x.dataset.s; store.set("scen", pick); draw(); } });
  draw(); MODEW.push(draw);
};

/* =================== ADDENDA =================== */
TABS.upd = function(el){
  function draw(){
    var A = ADD[GAME], n = R.filter(function(s){ return s.up; }).length;
    el.innerHTML = "<div class='card'><h2>" + esc(gameText()) + ": official addenda <span class='small muted'>" + esc(A ? A.f : "") + "</span></h2><p class='small muted'>The whole sheet. " +
      (n ? n + " case" + (n === 1 ? " in the " + esc(modeText()) + " rules carries" : "s in the " + esc(modeText()) + " rules carry") + " its line pinned at the top. " : (GAME === "EAK" ? "The Kharkov corrections cite pages, so they are shown here only. " : "")) + "Card, counter, map and player-aid fixes live only here.</p>" +
      chartA(GAME === "EAK" ? "add-eak" : "add-eaa", "Scan of the sheet") + "</div>" +
      (A ? "<div class='card rt'>" + A.x.map(function(p){ return /^[A-Z][A-Z \-]+$/.test(p) && p.length < 30 ? "<h3>" + esc(p) + "</h3>" : "<p>" + linkText(p) + "</p>"; }).join("") + "</div>" : "<div class='card muted'>No addenda sheet for this game in the folder.</div>");
  }
  draw(); MODEW.push(draw);
};

/* =================== CHARTS =================== */
TABS.charts = function(el){
  el.innerHTML = "<div class='card row'><input type='search' class='cq' placeholder='Filter charts, e.g. calendar, terrain, sequence, OOB' style='flex:1;min-width:200px'><span class='small muted'>Charts for <span id='chG'></span>. Tap one to open it in the floating viewer.</span></div><div class='cgw'></div>";
  function card(c){ return "<div class='ccard' data-c='" + c.id + "'><img loading='lazy' src='charts/" + c.id + ".webp' alt='" + esc(c.t) + "'><div>" + esc(c.t) + "<small>" + (c.r.length ? "[" + c.r.join("] [") + "]" : "") + "</small></div></div>"; }
  function draw(){ var q = el.querySelector(".cq").value.trim().toLowerCase(), f = CH.filter(function(c){ return chartOk(c) && (!q || (c.t + " " + c.id + " " + c.r.join(" ")).toLowerCase().indexOf(q) >= 0); });
    $("chG").textContent = gameText() + " " + modeText();
    var h = "";
    ["Sequence", "Combat", "Reference"].forEach(function(g){ var L = f.filter(function(c){ return c.g === g; }); if(L.length) h += "<h3>" + g + "</h3><div class='cgrid'>" + L.map(card).join("") + "</div>"; });
    var bk = Object.keys(BK).filter(function(k){ return GAME === "EAA" ? /^a|^asb|^gsb/.test(k) && k[0] !== "k" : k[0] === "k"; });
    h += "<h3>Whole books (page scans)</h3><div class='row'>" + bk.map(function(k){ return "<a class='btn sm' data-page='" + k + "-1'>" + esc(BK[k].t) + "</a>"; }).join("") + "</div>";
    el.querySelector(".cgw").innerHTML = h || "<p class='muted'>Nothing matches.</p>"; }
  el.querySelector(".cq").addEventListener("input", draw); draw(); MODEW.push(draw);
};

/* =================== ASK =================== */
var CHAT = [], SAMPLE = null, ABUSY = false;
function apiKey(){ try{ return ["eara", "lnbra", "pmra", "aara", "lbra", "twra", "rsra", "nwra", "trlra", "gcacwra", "gtsra", "ocsra", "bcsra", "aslra"].map(function(p){ return localStorage.getItem(p + ":apikey"); }).filter(Boolean)[0] || ""; }catch(e){ return ""; } }
function mdHtml(t){
  var lines = String(t).split(/\n/), out = [], inL = false;
  function fmt(s){ return s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>"); }
  lines.forEach(function(l){ var m = l.match(/^\s*[-*•]\s+(.*)$/);
    if(m){ if(!inL){ out.push("<ul>"); inL = true; } out.push("<li>" + fmt(m[1]) + "</li>"); return; }
    if(inL){ out.push("</ul>"); inL = false; } if(l.trim()) out.push("<p>" + fmt(l.replace(/^#+\s*/, "")) + "</p>"); });
  if(inL) out.push("</ul>"); return out.join("");
}
function findChart(q){ q = String(q).toLowerCase(); var L = CH.filter(chartOk); return L.filter(function(c){ return c.id === q || c.t.toLowerCase() === q; })[0] || L.filter(function(c){ return (c.t + " " + c.id).toLowerCase().indexOf(q) >= 0; })[0]; }
function citeChip(c){
  c = String(c).trim(); var m, k = resolveN(c);
  if(k) return refA(k, c);
  if((m = /^chart\s+(.+)$/i.exec(c))){ var ch = findChart(m[1]); if(ch) return chartA(ch.id, ch.t); }
  return null;
}
function answerHtml(text){
  var keep = [];
  var t = esc(String(text)).replace(/\[([^\]\n]{1,90})\]/g, function(m, inner){
    var parts = inner.replace(/&amp;/g, "&").split(/\s*[;,]\s*/), any = false;
    var out = parts.map(function(p){ var h = citeChip(p); if(h){ any = true; return h; } return esc(p); });
    if(!any) return m; keep.push(out.join(" ")); return "\u0001" + (keep.length - 1) + "\u0001";
  });
  return mdHtml(t).replace(/\u0001(\d+)\u0001/g, function(m, i){ return keep[+i]; });
}
function ruleObj(cite, n){
  cite = String(cite || "").trim().replace(/^\[|\]$/g, "");
  var k = resolveN(cite), r = k ? BYN[k] : null;
  if(!r) return {cite: cite, note: "No such section in the " + gameText() + " " + modeText() + " rules. Use search_rules."};
  var ks = kids(r.n), body = r.x.join("\n");
  if(ks.length && ks.length <= 14) body += "\n\n" + ks.map(function(k){ return k.n + " " + k.t + ": " + k.x.join("\n"); }).join("\n\n");
  var o = {cite: r.n, title: r.t, source: pageLab(r), text: body.slice(0, n), subsections: ks.length ? ks.slice(0, 40).map(function(k){ return k.n + " " + k.t; }) : undefined, charts: chartsFor(r.n).map(function(c){ return c.t; })};
  if(r.up) o.addenda = r.up;
  if(ks.some(function(k){ return k.up; })) o.subsection_addenda = ks.filter(function(k){ return k.up; }).map(function(k){ return k.n + ": " + k.up.join(" | "); });
  return o;
}
TABS.ask = function(el){
  el.innerHTML = "<div class='card'><h2>Ask the rules</h2><p class='small muted' id='askInfo'></p><div class='thread' id='askThread'></div>" +
    "<form id='askF'><textarea class='ask' id='askQ' placeholder='Ask a rules question… (Ctrl/Cmd+Enter to send)' aria-label='Your question'></textarea>" +
    "<div class='row' style='margin-top:8px'><button class='btn primary' id='askB'>Ask</button><button type='button' class='btn sm' id='askClr'>New conversation</button>" +
    "<label class='chk'><input type='checkbox' id='askGrump'> Grumpy grognard voice</label></div></form><div class='row' id='askEx' style='margin-top:10px'></div>" +
    "<p class='small muted' id='askNote'></p>" +
    "<details id='apiBox' style='margin-top:8px'><summary class='small' style='cursor:pointer'>Claude API key (needed outside the Claude app)</summary>" +
    "<div class='row' style='margin-top:8px'><label class='f' style='flex:1 1 260px'>Anthropic API key<input type='password' id='apiKey' autocomplete='off' placeholder='sk-ant-...'></label>" +
    "<label class='f'>Model<select id='apiModel'><option value='claude-sonnet-5-5'>Sonnet 5.5 (fast, cheap)</option><option value='claude-opus-5-5'>Opus 5.5 (smartest)</option><option value='claude-haiku-5-5'>Haiku 5.5 (cheapest)</option></select></label>" +
    "<button type='button' class='btn sm' id='apiSave' style='margin-top:14px'>Save</button></div>" +
    "<p class='small muted' id='apiMsg'>Kept only in this browser on this device and sent only to api.anthropic.com. Each question bills your Anthropic account a few cents. A key saved in any of the other rules assistants on this site is reused.</p></details></div>";
  function info(){
    $("askInfo").innerHTML = "Answers come from the " + esc(gameText() + " " + modeText()) + " rulebook" + (R.some(function(s){ return /^[BP]\d/.test(s.n); }) ? ", the solo booklet and play aid" : "") + " and the addenda, on " + esc(G().dayName(DAY())) + ".";
    var ex = GAME === "EAA" ? ["How many combat chits can I draw?", "When can a unit retreat two hexes?", "How do German fuel shortages work?", "What can a Kampfgruppe do?", "How do Allied roadblocks work?"] : ["How does Soviet support work?", "What do ground condition markers do?", "How many combat chits can I draw?", "Who goes first each game-turn?", "How do garrisons work?"];
    $("askEx").innerHTML = ex.map(function(q){ return "<button class='pillbtn' type='button' data-q='" + esc(q) + "'>" + esc(q) + "</button>"; }).join(" ");
  }
  info(); MODEW.push(info);
  function draw(){
    $("askThread").innerHTML = CHAT.map(function(m){
      if(m.role === "user") return "<div class='qq'>" + esc(m.content) + "</div>";
      return "<div class='aa rt" + (m.err ? " err" : "") + "'>" + (m.content ? answerHtml(m.content) : "<p class='muted'>Checking the rules…</p>") +
        (m.used && m.used.length ? "<p class='small muted'>Looked up: " + m.used.slice(0, 16).map(function(r){ return citeChip(r) || esc(r); }).join(" ") + "</p>" : "") + "</div>";
    }).join("");
  }
  function ask(){
    var q = $("askQ").value.trim(); if(!q || ABUSY) return;
    if(!loaded()){ $("askNote").textContent = "The " + modeText() + " rulebook isn't loaded, so there's nothing to answer from."; return; }
    if(!SAMPLE && !apiKey()){ $("askNote").textContent = "Add your Anthropic API key below to use Ask here. Everything else works without it."; $("apiBox").open = true; return; }
    var run = SAMPLE || directSample; ABUSY = true; $("askB").disabled = true; $("askQ").value = "";
    CHAT.push({role: "user", content: q}); var ans = {role: "assistant", content: "", used: []}; CHAT.push(ans); draw();
    var c = calDay(DAY()), solo = MODE() !== "2P";
    var brief = "You are the rules referee for Compass Games' " + gameText() + " (John Butterfield), the " + modeText() + " version" + (solo ? ": the player runs the " + G().live[MODE()] + " side and the paper AI runs the " + G().enemy[MODE()] + " side" : "") + ". Each version has its OWN rulebook with its own section numbers; only use the numbers your tools return. " +
      "Date-dependent rules are tagged like 18 (that day only), 18+ (from then on) or 17-18 (range); in Ardennes these are December dates, in Kharkov game-turn numbers. It is currently " + G().dayName(DAY()) + "." +
      (c ? " Calendar today: " + calFacts(c).join("; ").replace(/<[^>]+>/g, "") + (c.n ? "; " + c.n.join("; ") : "") + "." : "") +
      " The official addenda override the rulebook; addenda lines are attached to sections as 'addenda'. Cite sections in square brackets like [9.3]" + (solo && GAME === "EAA" ? "; solo booklet pages are cited [B3] and play aid pages [P1]" : "") + ". Dice: one d10.\n" +
      "Answer ONLY from what your tools return. Search first; search again with other words or section numbers if needed; use get_rule for full text and subsections.\n" +
      "Cite each section in square brackets with its exact number. If the rules don't settle it, say so; never invent a ruling.\n" +
      "Text was extracted from the PDFs and may have small glitches (illustrations, tables); numbers and wording are the book's. Point players at charts as [chart Terrain Effects], [chart Calendar].\n" +
      "Format: the ruling in one or two sentences, then short bullets with reasoning and citations. No preamble." +
      ($("askGrump").checked ? "\nVoice: a cantankerous, profane, snarky old grognard, but the ruling and citations stay exact." : "");
    var msgs = CHAT.slice(0, -1).filter(function(x){ return x.content; }).map(function(x, i, arr){ return {role: x.role, content: x.role === "user" && i === arr.length - 1 ? brief + "\n\nQuestion: " + x.content : x.content}; });
    function note(r){ if(r && ans.used.indexOf(r) < 0) ans.used.push(r); }
    var tools = [
      {name: "search_rules", description: "Search the loaded " + gameText() + " " + modeText() + " rules (with addenda" + (solo ? ", solo booklet and play aid" : "") + ") by words or section number. Returns up to 8 sections with text, addenda, subsections and charts.",
        inputSchema: {type: "object", properties: {query: {type: "string"}}, required: ["query"]},
        execute: function(x){ var r = rankRules(String(x.query || "")).slice(0, 8).map(function(h){ return ruleObj(h.e.s.n, 1500); }); r.forEach(function(y){ note(y.cite); }); return {rules: r}; }},
      {name: "get_rule", description: "Full text of one section by cite (e.g. 9.3, 12.52, B4), with its addenda and subsections.",
        inputSchema: {type: "object", properties: {cite: {type: "string"}}, required: ["cite"]},
        execute: function(x){ var r = ruleObj(x.cite, 7000); if(!/^No /.test(r.note || "")) note(r.cite); return r; }},
      {name: "get_calendar", description: "The " + modeText() + " calendar: per day FAR, card allotments, hand sizes, rules starting/ending and victory levels.",
        inputSchema: {type: "object", properties: {}},
        execute: function(){ return {note: GAME === "EAK" ? KCAL_NOTE : "", days: calList().map(function(c){ return {day: G().dayName(c.d), facts: calFacts(c).join("; ").replace(/<[^>]+>/g, ""), notes: c.n || [], victory: c.vp || []}; })}; }},
      {name: "get_addenda", description: "The whole official addenda sheet for this game (errata and clarifications for rules, cards, counters, map, player aids).",
        inputSchema: {type: "object", properties: {}},
        execute: function(){ var A = ADD[GAME]; return A ? {sheet: A.f, text: A.x.join("\n").slice(0, 12000)} : {note: "none"}; }},
      {name: "list_charts", description: "List the chart images (title, related sections) so you can point the player at the right one.",
        inputSchema: {type: "object", properties: {}},
        execute: function(){ return CH.filter(chartOk).map(function(c){ return {title: c.t, rules: c.r}; }); }}
    ];
    run(msgs, {tools: tools, cache: false, modelTier: "default", onText: function(x){ ans.content = x.text; draw(); }})
      .then(function(r){ ans.content = (r && r.text) || ans.content || "No answer came back."; })
      .catch(function(err){ ans.err = true; ans.content = err && err.code === "rate_limited" ? "Too many questions too fast. Give it a minute." : err && err.code === "not_granted" ? "Ask needs your OK to use Claude in this page." : err && err.code === "no_key" ? err.message : "That failed: " + ((err && err.message) || "unknown error"); })
      .then(function(){ ABUSY = false; $("askB").disabled = false; draw(); });
  }
  $("askF").addEventListener("submit", function(e){ e.preventDefault(); ask(); });
  $("askQ").addEventListener("keydown", function(e){ if(e.key === "Enter" && (e.metaKey || e.ctrlKey)) ask(); });
  $("askClr").onclick = function(){ CHAT = []; draw(); };
  $("askGrump").checked = store.get("grump", true); $("askGrump").onchange = function(){ store.set("grump", this.checked); };
  $("askEx").addEventListener("click", function(e){ var b = e.target.closest("[data-q]"); if(b){ $("askQ").value = b.getAttribute("data-q"); $("askQ").focus(); } });
  $("apiKey").value = apiKey();
  try{ $("apiModel").value = localStorage.getItem("eara:apimodel") || "claude-sonnet-5-5"; }catch(e){}
  $("apiSave").onclick = function(){ try{ localStorage.setItem("eara:apikey", $("apiKey").value.trim()); localStorage.setItem("eara:apimodel", $("apiModel").value); }catch(e){} $("apiMsg").textContent = $("apiKey").value.trim() ? "Saved on this device." : "Key removed."; $("askNote").textContent = ""; };
  $("askNote").textContent = SAMPLE ? "" : apiKey() ? "Using your saved API key." : "Outside the Claude app, Ask needs your Anthropic API key (below). Everything else works without it.";
  draw();
};
function directSample(msgs, opts){
  var key = apiKey(); if(!key) return Promise.reject({code: "no_key", message: "Add your Anthropic API key below first."});
  var model = ($("apiModel") && $("apiModel").value) || "claude-sonnet-5-5";
  var tools = opts.tools.map(function(t){ return {name: t.name, description: t.description, input_schema: t.inputSchema}; });
  var convo = msgs.map(function(m){ return {role: m.role, content: m.content}; }), text = "", rounds = 0;
  function call(){
    return fetch("https://api.anthropic.com/v1/messages", {method: "POST",
      headers: {"content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true"},
      body: JSON.stringify({model: model, max_tokens: 2000, tools: tools, messages: convo})})
    .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw {code: r.status === 429 ? "rate_limited" : "api", message: (j.error && j.error.message) || ("HTTP " + r.status)}; return j; }); })
    .then(function(j){
      var parts = j.content || [], uses = parts.filter(function(c){ return c.type === "tool_use"; });
      text = parts.filter(function(c){ return c.type === "text"; }).map(function(c){ return c.text; }).join("\n").trim() || text;
      if(j.stop_reason !== "tool_use" || !uses.length || ++rounds > 8) return {text: text};
      if(text && opts.onText) opts.onText({text: text});
      convo.push({role: "assistant", content: parts});
      convo.push({role: "user", content: uses.map(function(u){ var t = opts.tools.filter(function(x){ return x.name === u.name; })[0], out;
        try{ out = t ? t.execute(u.input || {}) : {error: "unknown tool"}; }catch(e){ out = {error: String(e && e.message || e)}; }
        return {type: "tool_result", tool_use_id: u.id, content: JSON.stringify(out)}; })});
      return call();
    });
  }
  return call();
}
(function hook(tries){
  if(window.claude && typeof window.claude.use === "function"){ window.claude.use("sample").then(function(s){ SAMPLE = s || null; if(s && $("askNote")) $("askNote").textContent = ""; }).catch(function(){}); }
  else if(tries < 40) setTimeout(function(){ hook(tries + 1); }, 250);
})(0);

/* =================== ABOUT =================== */
TABS.about = function(el){
  el.innerHTML = "<div class='card'><h2>About</h2><p>A table-side helper for Compass Games' <b>Enemy Action</b> series (John Butterfield). Pick the game (Ardennes or Kharkov), the version (Two Player or one of the solo games) and the current day at the top. Every version has its own rulebook and section numbers, so the Rules tab, Turn tab, calendar, scenarios and Ask follow the version you pick. Date-tagged steps (18+, 17-18, 2+) light up red when they're in effect and grey out when they aren't.</p>" +
    "<p><b>Sources (from the Enemy Action folder):</b> " + Object.keys(SRCF).map(function(k){ return esc(SRCF[k]); }).join("; ") + "; the Ardennes OOB v2.0; both official addenda sheets (Ardennes 1 Jan 2016, Kharkov 21 Aug 2022); photos of the Ardennes Terrain Effects and Card &amp; Unit Reference aids; a photo of the Kharkov map calendar. Calendars and daily sequences were typed from each rulebook's calendar and back page. If the app and the book disagree, the book wins.</p>" +
    "<h3>Install it</h3><ul><li><b>iPad / iPhone:</b> open in Safari, tap Share, then <i>Add to Home Screen</i>.</li><li><b>Android:</b> open in Chrome, menu, <i>Install app</i>.</li><li><b>Windows:</b> open in Edge or Chrome and click the install icon in the address bar.</li></ul>" +
    "<p>Once installed it works offline and picks up new versions by itself. <button class='btn sm' id='offline'>Download every page scan for offline now</button> <span id='offMsg' class='small muted'></span></p>" +
    "<h3>Theme</h3><div class='row'><button class='btn sm' data-theme='auto'>Match device</button><button class='btn sm' data-theme='light'>Light</button><button class='btn sm' data-theme='dark'>Dark</button></div>" +
    "<p class='small muted' style='margin-top:14px'>Rules and charts © Compass Games, LLC. This is an unofficial player tool. Version " + VERSION + ".</p></div>";
  el.addEventListener("click", function(e){
    var t = e.target.closest("[data-theme]"); if(t){ var v = t.dataset.theme; if(v === "auto") D.documentElement.removeAttribute("data-theme"); else D.documentElement.setAttribute("data-theme", v); store.set("theme", v); }
    if(e.target.id === "offline"){ var files = CH.map(function(c){ return "charts/" + c.id + ".webp"; });
      Object.keys(PGMAX).forEach(function(k){ for(var i = 1; i <= PGMAX[k]; i++) files.push("pages/" + k + "-" + pad3(i) + ".webp"); });
      var n = 0; $("offMsg").textContent = "Fetching " + files.length + " files…";
      Promise.all(files.map(function(f){ return fetch(f).then(function(){ n++; $("offMsg").textContent = n + " of " + files.length; }, function(){}); })).then(function(){ $("offMsg").textContent = "Done: " + n + " of " + files.length + " files saved for offline use."; }); }
  });
};

/* ---------- boot ---------- */
(function(){ var t = store.get("theme", "auto"); if(t === "light" || t === "dark") D.documentElement.setAttribute("data-theme", t); })();
setRules(); drawModebar();
show(store.get("tab", "turn"));
if("serviceWorker" in navigator && location.protocol !== "file:"){ window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").then(function(r){ try{ r.update(); }catch(e){} }).catch(function(){}); });
  var hadSW = !!navigator.serviceWorker.controller, reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", function(){ if(hadSW && !reloaded){ reloaded = true; location.reload(); } }); }
window.EAApp = {openRule: openRule, openChart: openChart, show: show};
})();
