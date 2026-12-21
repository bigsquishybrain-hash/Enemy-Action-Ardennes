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
