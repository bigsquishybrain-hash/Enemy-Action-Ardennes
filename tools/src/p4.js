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
