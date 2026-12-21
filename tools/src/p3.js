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
