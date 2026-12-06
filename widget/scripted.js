/*! Ridgeline scripted replies. The public page runs these rules in the browser instead of a model:
 *  no server, no API key. The production build sends the conversation to Claude (server/agent.mjs).
 *  Every fact below comes from server/kb/ridgeline.md, which scripts/gen-kb.mjs copies into the KB
 *  block. tests/scripted.json checks the rules (node tests/run.mjs, and live on the page).
 *  API: RidgelineScripted.respond(history, {now}) -> {reply, sources, action, chips, card, emergency, lead}
 */
(function (root) {
  "use strict";
  var KB = /*<kb>*/{"source":"server/kb/ridgeline.md","sections":{"about":{"title":"About Ridgeline Plumbing & Drain","text":"Ridgeline Plumbing & Drain is a licensed, bonded and insured plumbing company in Columbus, Ohio, working since 2009 under Ohio contractor licence OH PL.48213. Phone (614) 555-0142. We do residential repair, drain cleaning, water heaters, sewer lines, leak repair and emergency work. We are plumbers only: no furnace, air conditioning, electrical or roofing work. Every job gets a written flat price before work starts."},"hours":{"title":"Hours","text":"The office and regular appointments run Monday to Friday 7am to 6pm and Saturday 8am to 2pm. There are no regular appointments on Sunday. A licensed plumber answers emergencies 24/7, including nights, Sundays and holidays."},"service-area":{"title":"Service area","text":"We serve Columbus inside the I-270 outer belt, including Upper Arlington, Grandview Heights, Bexley, Clintonville, German Village, Victorian Village, the Short North and Whitehall, plus Dublin, Hilliard, Grove City, Worthington and Westerville. There is no trip charge anywhere in the area. We do not send technicians outside it. If you are just outside, call (614) 555-0142 and the office can tell you if a plumber is nearby or refer you to someone closer."},"diagnostic-visit":{"title":"Diagnostic visit","text":"The diagnostic visit is a flat $89. A licensed plumber finds the problem, shows you photos or camera video, and gives you a written flat price for each option before any work. If you approve the repair, the $89 is waived."},"drain-cleaning":{"title":"Drain cleaning","text":"Drain cleaning is $149 flat for one accessible sink, tub, shower, toilet or floor drain, cleared and camera-checked if it is still slow. Main lines, roots and hydro-jetting are priced flat on site before work starts. The $89 diagnostic does not apply when you book drain cleaning."},"after-hours-fee":{"title":"After-hours fee","text":"Emergency visits outside regular hours (weekdays before 7am or after 6pm, Saturdays outside 8am to 2pm, Sundays and holidays) carry a flat $150 after-hours fee. The plumber tells you the fee before heading out. The repair itself is priced like any other visit."},"prices-we-quote-most":{"title":"Prices we quote most","text":"These are flat prices for the whole job, parts and labor, from the Pricing page.\n- Toilet rebuild (flapper, fill valve): $135. New valves, the water level set, the wax ring and supply line checked.\n- Faucet install, your faucet: $165. Installed level, sealed and tested.\n- Garbage disposal, supplied and installed: $329\n- Water heater repair (thermocouple, element, valve): $189–$340. Tested, repaired and flushed, parts included.\n- Water heater flush and inspection: $129\n- 50-gallon gas water heater, installed with permit: $1,850. The old tank hauled away.\n- Main line clearing from the cleanout: $289. Then a camera run to the street, so you see what caused it.\n- Sewer camera inspection with locating: $199. You see the footage before you decide anything.\n- Leak location, acoustic and thermal: $249. One small opening, not the whole wall.\n- Sump pump with battery backup: $895. Keeps pumping when the power goes out.\n- Ridgeline Home Plan, yearly inspection and 15% off repairs: $179 a year. No diagnostic fee for members.\nLeak location is credited if we do the repair. Anything not on this list, such as repiping, sewer line repair or a tankless water heater, is quoted flat on site after the $89 diagnostic."},"water-heaters":{"title":"Water heaters","text":"We repair and replace gas, electric and tankless water heaters. A 50-gallon gas tank swap is often done the same or next day, with the permit pulled and the old tank hauled away. Tankless and electric replacements are quoted flat on site."},"other-services":{"title":"Other services","text":"Leak repair, toilet and faucet repair and installation, garbage disposals, sump pumps, frozen pipes, sewer line repair and fixture installation. Prices not on the Pricing page are quoted flat on site before work."},"booking-and-what-happens-next":{"title":"Booking and what happens next","text":"To book, share your name, phone number, town and what is going on. The office confirms a two-hour arrival window by text, usually within 15 minutes during office hours. Most calls booked before noon on a weekday get a same-day window. Emergencies go straight to the on-call plumber, who calls back within 10 minutes. To cancel or change a booking, text or call (614) 555-0142 with your reference number."},"payment":{"title":"Payment","text":"We accept card, cash and check, due when the job is done. The plumber takes payment in person, so never share card numbers in the chat. Financing is available on jobs over $1,000, including water heater replacements."},"emergency-what-to-do-while-you-wait":{"title":"Emergency: what to do while you wait","text":"For a burst or leaking pipe, shut off the main water valve. It is usually on the front basement wall where the water line comes in, near the meter, or in a crawlspace; turn it clockwise until it stops. If the only valve is at the curb, call us and we will talk you through it. For a leaking water heater, close the cold-water valve on top and turn the gas control to Pilot or switch off its breaker. For an overflowing toilet, turn the small valve behind it clockwise. For a sewage backup, stop running water and do not flush. Keep clear of water near outlets and lights."},"gas-smell":{"title":"Gas smell","text":"If you smell gas, leave the house now with everyone in it. Do not flip switches, use a phone inside or light anything. From outside, call 911 or Columbia Gas's emergency line. Once they say it is safe, we can repair the water heater or gas line."},"guarantee":{"title":"Guarantee","text":"Every repair carries a one-year guarantee on parts and labor. New equipment also carries the manufacturer's warranty."}},"prices":[{"item":"Toilet rebuild (flapper, fill valve)","amount":"$135","rest":". New valves, the water level set, the wax ring and supply line checked.","line":"Toilet rebuild (flapper, fill valve): $135. New valves, the water level set, the wax ring and supply line checked."},{"item":"Faucet install, your faucet","amount":"$165","rest":". Installed level, sealed and tested.","line":"Faucet install, your faucet: $165. Installed level, sealed and tested."},{"item":"Garbage disposal, supplied and installed","amount":"$329","rest":"","line":"Garbage disposal, supplied and installed: $329"},{"item":"Water heater repair (thermocouple, element, valve)","amount":"$189–$340","rest":". Tested, repaired and flushed, parts included.","line":"Water heater repair (thermocouple, element, valve): $189–$340. Tested, repaired and flushed, parts included."},{"item":"Water heater flush and inspection","amount":"$129","rest":"","line":"Water heater flush and inspection: $129"},{"item":"50-gallon gas water heater, installed with permit","amount":"$1,850","rest":". The old tank hauled away.","line":"50-gallon gas water heater, installed with permit: $1,850. The old tank hauled away."},{"item":"Main line clearing from the cleanout","amount":"$289","rest":". Then a camera run to the street, so you see what caused it.","line":"Main line clearing from the cleanout: $289. Then a camera run to the street, so you see what caused it."},{"item":"Sewer camera inspection with locating","amount":"$199","rest":". You see the footage before you decide anything.","line":"Sewer camera inspection with locating: $199. You see the footage before you decide anything."},{"item":"Leak location, acoustic and thermal","amount":"$249","rest":". One small opening, not the whole wall.","line":"Leak location, acoustic and thermal: $249. One small opening, not the whole wall."},{"item":"Sump pump with battery backup","amount":"$895","rest":". Keeps pumping when the power goes out.","line":"Sump pump with battery backup: $895. Keeps pumping when the power goes out."},{"item":"Ridgeline Home Plan, yearly inspection and 15% off repairs","amount":"$179","rest":"a year. No diagnostic fee for members.","line":"Ridgeline Home Plan, yearly inspection and 15% off repairs: $179 a year. No diagnostic fee for members."}]}/*</kb>*/;
  var PHONE = "(614) 555-0142", TEL = "tel:+16145550142";
  var PRICING = "https://isaiahbjork.github.io/ridgeline-wordpress/pricing/";
  var AREA_LINE = "Columbus inside I-270 (Upper Arlington, Grandview, Bexley, Clintonville, German Village and more), plus Dublin, Hilliard, Grove City, Worthington and Westerville";

  /* ---------- knowledge base helpers: every quote is an exact sentence from the KB ---------- */
  function sentences(text) {
    var out = [];
    text.split("\n").forEach(function (line) {
      if (/^- /.test(line)) { out.push(line.slice(2)); return; }
      var parts = line.split(/([.!?])\s+(?=[A-Z(])/);
      for (var i = 0; i < parts.length; i += 2) { var s = (parts[i] + (parts[i + 1] || "")).trim(); if (s) out.push(s); }
    });
    return out;
  }
  function quote(id, needle) {
    var s = KB.sections && KB.sections[id];
    if (!s) throw new Error("KB section missing: " + id);
    if (!needle) return sentences(s.text)[0];
    var n = needle.toLowerCase(), hit = sentences(s.text).filter(function (x) { return x.toLowerCase().indexOf(n) >= 0; })[0];
    if (!hit) throw new Error("KB has no sentence with \"" + needle + "\" in " + id);
    return hit;
  }
  function src(label, id, needle) { return { label: label, id: id, quote: quote(id, needle) }; }
  function priceOf(start) {
    var p = (KB.prices || []).filter(function (x) { return x.item.toLowerCase().indexOf(start.toLowerCase()) === 0; })[0];
    if (!p) throw new Error("KB has no price for " + start);
    return p;
  }

  /* ---------- places ---------- */
  // key -> [town for the dispatch note, neighbourhood, map x, map y] (map: 120x80, I-270 drawn as a loop)
  var IN = {
    "columbus": ["Columbus", "", 61, 44], "cbus": ["Columbus", "", 61, 44], "c-bus": ["Columbus", "", 61, 44], "downtown": ["Columbus", "Downtown", 61, 44], "clintonville": ["Columbus", "Clintonville", 59, 30],
    "german village": ["Columbus", "German Village", 62, 50], "victorian village": ["Columbus", "Victorian Village", 58, 40],
    "short north": ["Columbus", "Short North", 60, 40], "italian village": ["Columbus", "Italian Village", 62, 40],
    "olde towne east": ["Columbus", "Olde Towne East", 66, 45], "old north": ["Columbus", "Old North", 60, 36],
    "harrison west": ["Columbus", "Harrison West", 57, 38], "merion village": ["Columbus", "Merion Village", 62, 53],
    "schumacher place": ["Columbus", "Schumacher Place", 64, 50], "brewery district": ["Columbus", "Brewery District", 60, 48],
    "franklinton": ["Columbus", "Franklinton", 56, 45], "hilltop": ["Columbus", "Hilltop", 48, 47], "linden": ["Columbus", "Linden", 66, 33],
    "beechwold": ["Columbus", "Beechwold", 58, 24], "university district": ["Columbus", "University District", 59, 36],
    "upper arlington": ["Upper Arlington", "", 47, 34], "grandview heights": ["Grandview Heights", "", 53, 40], "grandview": ["Grandview Heights", "", 53, 40],
    "bexley": ["Bexley", "", 73, 46], "whitehall": ["Whitehall", "", 80, 47],
    "dublin": ["Dublin", "", 30, 16], "muirfield": ["Dublin", "Muirfield", 26, 11], "bridge park": ["Dublin", "Bridge Park", 33, 18], "historic dublin": ["Dublin", "Historic Dublin", 32, 18],
    "hilliard": ["Hilliard", "", 18, 39], "old hilliard": ["Hilliard", "Old Hilliard", 18, 39], "heritage lakes": ["Hilliard", "Heritage Lakes", 15, 34],
    "grove city": ["Grove City", "", 42, 72], "beulah park": ["Grove City", "Beulah Park", 43, 71],
    "worthington": ["Worthington", "", 58, 15], "old worthington": ["Worthington", "Old Worthington", 58, 15], "colonial hills": ["Worthington", "Colonial Hills", 60, 17],
    "westerville": ["Westerville", "", 86, 11], "uptown westerville": ["Westerville", "Uptown", 86, 11], "annehurst": ["Westerville", "Annehurst", 84, 13]
  };
  var OUT = ["delaware", "powell", "lewis center", "new albany", "gahanna", "reynoldsburg", "pickerington", "canal winchester", "groveport",
    "obetz", "lockbourne", "plain city", "marysville", "sunbury", "galena", "granville", "newark", "lancaster", "circleville", "west jefferson",
    "etna", "pataskala", "blacklick", "johnstown", "ashville", "mount vernon", "zanesville", "springfield", "dayton", "cincinnati",
    "cleveland", "toledo", "akron", "athens", "chillicothe", "mansfield", "polaris", "shawnee hills", "commercial point", "london ohio"];
  var ZIP_IN = { "43201": "short north", "43202": "clintonville", "43203": "olde towne east", "43204": "hilltop", "43205": "olde towne east",
    "43206": "german village", "43207": "merion village", "43209": "bexley", "43210": "university district", "43211": "linden",
    "43212": "grandview heights", "43213": "whitehall", "43214": "clintonville", "43215": "downtown", "43219": "linden", "43220": "upper arlington",
    "43221": "upper arlington", "43222": "franklinton", "43223": "hilltop", "43224": "linden", "43016": "dublin", "43017": "dublin",
    "43026": "hilliard", "43123": "grove city", "43085": "worthington", "43081": "westerville", "43082": "westerville" };
  var ZIP_OUT = { "43015": "Delaware", "43065": "Powell", "43035": "Lewis Center", "43054": "New Albany", "43230": "Gahanna", "43068": "Reynoldsburg",
    "43147": "Pickerington", "43110": "Canal Winchester", "43125": "Groveport", "43064": "Plain City", "43040": "Marysville", "43074": "Sunbury",
    "43021": "Galena", "43023": "Granville", "43055": "Newark", "43130": "Lancaster", "43113": "Circleville", "43062": "Pataskala", "43031": "Johnstown" };
  var IN_KEYS = Object.keys(IN).sort(function (a, b) { return b.length - a.length; });
  var cap = function (s) { return s.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); };
  function has(low, key) { return new RegExp("(^|[^a-z])" + key.replace(/ /g, "\\s+") + "($|[^a-z])").test(low); }

  // Words that can never be part of a name.
  var COMMON = ("a an the and or but if of to in on at by for from with without about as is are was were be been am i im i'm me my mine we us our you your " +
    "he she they it its it's this that these those there here what which who whom whose when where why how yes yeah yep yup no nope nah ok okay sure please " +
    "thanks thank thx hi hello hey just also too very really so not dont don't can can't cant could would should will won't do does did done have has had " +
    "get got go going come coming need needs want wants like live lives living located town city zip phone number cell call text name names " +
    "plumber plumbing drain drains sink sinks tub shower toilet faucet pipe pipes leak leaking water heater hot cold basement kitchen bathroom bath ceiling " +
    "slow clogged clog broken burst flood flooding sewer sewage main valve off on still now today tomorrow tonight asap soon morning afternoon evening " +
    "book booking appointment visit schedule help issue problem fix repair install replace price cost much how many some any all one two three " +
    "home house address street st road rd ave avenue apt mom dad wife husband son daughter kids ohio oh usa us thing stuff fine good great perfect " +
    "emergency urgent quick fast okay cool right left up down out over under again more less same new old having being doing trying worried " +
    "found find valve main gas smell smells idk dunno unsure know sure maybe nowhere somewhere anywhere").split(/\s+/);
  var COMMON_SET = {}; COMMON.forEach(function (w) { COMMON_SET[w] = 1; });

  /* ---------- message reading ---------- */
  function norm(t) { return String(t || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim(); }

  // Typos: a word one slip away from a word the rules listen for is read as that word
  // ("toliet" -> "toilet", "cleaing" -> "cleaning", "bexly" -> "bexley"). Names are never touched.
  var SLANG = { thru: "through", ur: "your", u: "you", pls: "please", plz: "please", tmrw: "tomorrow", tmr: "tomorrow", tomorow: "tomorrow", tommorow: "tomorrow",
    tommorrow: "tomorrow", tonite: "tonight", plummer: "plumber", plumer: "plumber", h2o: "water", wat: "what", wut: "what", hw: "how", abt: "about", appt: "appointment" };
  var VOCAB = ("toilet toilets drain drains cleaning clean clear clogged clog faucet heater water sewer sewage leak leaking leaky plumber plumbing price prices pricing " +
    "much cost costs through ceiling basement kitchen bathroom shower emergency flooding flooded flood burst appointment schedule disposal garbage tankless sump pump " +
    "valve hours open weekend weekends saturday sunday guarantee warranty licensed insured insurance financing payment diagnostic estimate estimates cancel reschedule " +
    "running dripping overflowing backed frozen install replace repair broken service area booking visit tomorrow today tonight smell discount membership camera " +
    "inspection slow backup holiday person human available address email phone number areas clearing commercial").split(" ");
  var KEEP = {}; "plan plane though thought coast cast leaving leading leaning change heated wait waiter main small likes grave paint towns hill lake bride arena stump bust mulch munch".split(" ").forEach(function (w) { KEEP[w] = 1; });
  var PLACE_WORD = {};
  Object.keys(IN).concat(OUT).forEach(function (k) { k.split(" ").forEach(function (w) { if (w.length >= 5) { PLACE_WORD[w] = 1; if (VOCAB.indexOf(w) < 0) VOCAB.push(w); } }); });
  var VOCAB_SET = {}; VOCAB.forEach(function (w) { VOCAB_SET[w] = 1; });
  function oneEdit(a, b) {            // true when b is a one transposition, insert, delete or substitution away from a
    var la = a.length, lb = b.length, i = 0;
    if (Math.abs(la - lb) > 1) return false;
    while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) return (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) ? "swap" : a.slice(i + 1) === b.slice(i + 1) ? "sub" : false;
    return (la < lb ? a.slice(i) === b.slice(i + 1) : a.slice(i + 1) === b.slice(i)) ? "gap" : false;
  }
  function diffAt(a, b) { var i = 0; while (i < a.length && a[i] === b[i]) i++; return i; }
  function fixWord(w) {
    if (SLANG[w]) return SLANG[w];
    if (w.length < 4 || VOCAB_SET[w] || COMMON_SET[w] || KEEP[w] || !/^[a-z]+$/.test(w)) return w;
    for (var i = 0; i < VOCAB.length; i++) {
      var v = VOCAB[i];
      if (v[0] !== w[0] || v.length < 4) continue;
      var e = oneEdit(w, v);
      if (e === "swap" || e === "gap" || (e === "sub" && /[aeiouy]/.test(w[diffAt(w, v)]) && /[aeiouy]/.test(v[diffAt(w, v)]))) return v;
    }
    return w;
  }
  function fixTypos(low) { return low.replace(/[a-z0-9']+/g, fixWord); }
  function findPhone(t) {
    var re = /(?:\+?1[\s.-]?)?\(?\b(\d{3})\)?[\s.-]?(\d{3})[\s.-]?(\d{4})\b/g, m;
    while ((m = re.exec(t))) {
      var before = t.slice(Math.max(0, m.index - 2), m.index), after = t.slice(re.lastIndex, re.lastIndex + 2);
      if (/\d-?$/.test(before) || /^-?\d/.test(after) || (/\d\s$/.test(before) && /^\s\d{4}/.test(after))) continue;   // part of a longer number (a card)
      return { raw: m[0], text: m[1] + "-" + m[2] + "-" + m[3] };
    }
    return null;
  }
  function findCard(t) { var m = t.match(/\b(?:\d{4}[ -]?){3}\d{1,7}\b/) || t.match(/\b\d{13,19}\b/); return m ? m[0] : null; }
  function findZip(t) { var ph = findPhone(t); var m = (ph ? t.replace(ph.raw, " ") : t).match(/(?:^|[^\d$-])(\d{5})(?![\d-])/); return m ? m[1] : null; }
  function findPlace(low, zip) {
    if (zip && ZIP_IN[zip]) return place(ZIP_IN[zip], zip);
    if (zip && ZIP_OUT[zip]) return { out: true, name: ZIP_OUT[zip], zip: zip, key: zip };
    for (var i = 0; i < IN_KEYS.length; i++) if (has(low, IN_KEYS[i])) return place(IN_KEYS[i]);
    for (var j = 0; j < OUT.length; j++) if (has(low, OUT[j])) return { out: true, name: cap(OUT[j].replace(/ ohio$/, "")), key: OUT[j] };
    if (zip) return { unknown: true, name: zip, key: zip };
    return null;
  }
  function place(key, zip) { var p = IN[key]; return { in: true, town: p[0], hood: p[1], label: p[1] || p[0], x: p[2], y: p[3], key: key, zip: zip || "" }; }
  // "do you service Lithopolis?" -> "Lithopolis": a place we have no row for.
  function unknownPlace(t) {
    var m = t.match(/\b(?:serve|service|cover|come (?:out )?to|go (?:out )?to|work in|travel to|send (?:someone|a plumber) to|out to)\s+(?:the\s+)?([A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.'-]*){0,2}?)(?:\s+(?:area|ohio|oh))?\s*(?:[?.!,]|$)/i) ||
      t.match(/\b(?:i live in|i'm in|im in|we're in|we are in|located in|house is in|home is in|i'm out in|we live in)\s+([A-Za-z][A-Za-z.'-]*(?:\s+[A-Z][A-Za-z.'-]*){0,2})/i) ||
      t.match(/^\s*(?:what about|how about|and|ok what about)\s+([A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.'-]*){0,2}?)\s*[?.!]*$/i);
    if (!m) return null;
    var words = m[1].replace(/[.]/g, "").split(/\s+/).filter(Boolean);
    if (!words.length || words.some(function (w) { return COMMON_SET[w.toLowerCase()]; })) return null;
    if (findPlace(norm(words.join(" ")))) return null;
    return cap(words.join(" ").toLowerCase());
  }
  var FILLER = /\b(my name is|my name's|name is|name's|names|i am|i'm|im|this is|it's|its|call me at|call me|text me at|reach me at|you can reach me at|my number is|my phone is|number is|phone is|my cell is|cell is|i live in|we live in|we're in|we are in|i'm in|located in|live in|from|in|at|on|oh|ohio|usa|and|the|here|hi|hello|hey|please|thanks|thank you|sure|ok|okay|yes|yeah|it is|is|name|phone|number|cell|town|city)\b/gi;
  function nameFrom(seg) {
    var s = seg.replace(/[’‘]/g, "'");
    var ph = findPhone(s); if (ph) s = s.replace(ph.raw, " ");
    s = s.replace(/\b\d{5}\b/g, " ");
    s = s.replace(/[A-Za-z]+/g, function (w) { var f = fixWord(w.toLowerCase()); return f !== w.toLowerCase() && PLACE_WORD[f] ? f : w; });
    var sl = norm(s);
    IN_KEYS.concat(OUT).forEach(function (k) { if (has(sl, k)) s = s.replace(new RegExp(k.replace(/ /g, "\\s+"), "i"), " "); });
    s = s.replace(FILLER, " ").replace(/[^A-Za-z'’\- ]+/g, " ").replace(/\s+/g, " ").trim();
    if (!s) return null;
    var w = s.split(" ");
    if (w.length > 3) return null;
    for (var i = 0; i < w.length; i++) {
      var lw = w[i].toLowerCase().replace(/[’]/g, "'");
      if (COMMON_SET[lw] || !/^[a-z][a-z'-]*$/.test(lw) || (lw.length < 2 && i === 0)) return null;
    }
    return cap(w.join(" ").toLowerCase()).replace(/\b([A-Za-z]{2,})'([A-Z])/g, function (m, a, c) { return a + "'" + c.toLowerCase(); });
  }
  function isQuestion(t, low) { return /[a-z][^?]*\?/i.test(t) || /^(what|how|when|where|why|who|which|do|does|did|can|could|would|will|is|are|am|should|any)\b/.test(low); }

  /* ---------- intents ---------- */
  var GAS = /\b(smell|smells|smelling|smelled|odou?r|stinks?) (of |like )?(natural )?gas\b|\bgas (smell|leak|odou?r)|\brotten eggs?\b|\bsmell gas\b|\bgas is leaking\b|\bleaking gas\b|\bhiss\w* (from|at) the gas\b/;
  var WET = /\b(burst|bursting|flood\w*|water everywhere|gushing|spraying|pouring (in|out|through|from)|sewage|backing up into|overflow\w*|no water at all|no water in the house|we have no water|pipe (broke|split|burst|cracked open)|broken pipe|busted pipe|(coming|pouring|leaking|dripping|pours|comes) (in )?(through|from|out of) the ceiling|through the ceiling|(coming|pouring|leaking|dripping) (in )?(through|down)( the| my| our)? ceiling|ceiling is (leaking|dripping|caving)|water (is )?(all over|everywhere|on the floor|on my floor|on our floor|all on the floor)|(leak\w*|water|spraying|pouring) everywhere|water heater (is )?(leaking|flooding|dumping)|leaking water heater|inches of water|standing water in the basement|basement is flooding|water is everywhere)\b/;
  var EMERGENCY_WORD = /\b(it'?s an emergency|this is an emergency|emergency!|^emergency$|need help (now|right now|asap)|urgent!?$)/;
  var IDENTITY2 = /\b(robot|chat ?bot|who (made|built|programmed|created|wrote) (you|this)|what (model|ai|llm)\b|which (model|ai)\b|are you (an? )?(ai|llm|gpt))\b/;
  var IDENTITY = /\b(are you|r u|am i (talking|chatting|speaking) (to|with)|is this|is that|you a)\b.{0,24}\b(real|human|person|people|bot|robot|ai|a\.i|machine|automated|computer|chatgpt|live agent|actual person|someone real)\b|\bwho (are|is) (you|this)\b|\bwhat are you\b|\bare you (a )?(real|human|person|bot|ai)\b/;
  var THANKS = /\b(thanks|thank you|thx|ty|cheers|appreciate it|bye|goodbye|good bye|have a good (one|day|night))\b/;
  var CANCEL = /\b(cancel\w*|reschedul\w*|re-schedul\w*|(move|change|push back|switch) (my|the|our) (appointment|booking|visit|time|window))\b/;
  var TRADES = /\b(furnace|hvac|air ?condition\w*|a\/c|ac unit|ac repair|\bac\b|heat pump|boiler|ductwork|ducts|electrician|electrical|wiring|light fixture|ceiling fan|roof\w*|gutters?|siding|drywall|painting|appliance repair|fridge|refrigerator|dryer vent|chimney)\b/;
  var OFFTOPIC = /\b(poem|poems|haiku|limerick|jokes?|song|lyrics|rap|essay|weather|forecast|temperature outside|recipe|movie|football|baseball|basketball|soccer|nfl|nba|buckeyes game|stock market|stocks|bitcoin|crypto|president|election|homework|translate|capital of|meaning of life|horoscope|dating|girlfriend|boyfriend)\b|\b(tell|write) (me )?(a |an |another )?(story|poem|joke|song|essay)\b/;
  var PRICEQ = /\b(how much|price|prices|pricing|cost|costs|charge|charges|fee|fees|quote|estimate|rates?|expensive|cheap)\b|\$/;
  var YES = /^(yes|yeah|yea|yess+|yep|yup|ya|k|kk|alright|aight|go for it|please do|sounds great|sure|ok|okay|please|yes please|book it|book this|book me|do it|let'?s do it|sounds good|go ahead|great|perfect|y|absolutely|definitely|that works|book a visit|book the visit)\b/;
  var NEVERMIND = /^(actually )?(never ?mind|nvm|forget it|forget that|stop|cancel( that| it)?|don'?t book( it)?|no don'?t|scratch that)\b/;
  var BIZ = /\b(plumb\w*|pipes?|drains?|water|toilets?|sinks?|leak\w*|heater|sewer|faucet|tub|shower|price|prices|cost|fee|book\w*|visit|hours|open|ridgeline|permit|warrant\w*|guarantee|insur\w*|licen\w*|discount|coupon|senior|military|estimate|quote|tank|valve|bill|pay\w*|financ\w*|tip|service|appointment|clog\w*|flood\w*|basement|ceiling|disposal|sump|camera|repair|install|replace)\b/;
  var NO = /^(no|nope|nah|not (now|yet|today|right now)|maybe later|later|i'?ll think|just (looking|checking|asking|wondering)|no thanks)\b/;
  var BOOK = /\b(book|booking|schedule|appointment|send (someone|somebody|a plumber|a tech)|set up a visit|get (someone|somebody|a plumber) (out|over|here)|come out|come over|need a plumber|have someone come)\b/;
  var SOON = /\b(today|tomorrow|tonight|this (morning|afternoon|evening|week)|asap|right away|how (fast|soon|quickly)|earliest|same.?day|availability)\b/;
  var SOON_VERB = /\b(come|come out|send|get (someone|a plumber|somebody)|book|schedule|appointment|available|availability|earliest|visit|be here|make it|fit (me|us) in|someone out|same.?day)\b/;

  // The flat-price catalogue: what each problem costs, said first, with the KB line it comes from.
  var JOBS = [
    { key: "tankless", re: /\btankless\b/, onsite: "Tankless water heaters are quoted flat on site", src: ["Water heaters", "water-heaters", "Tankless"] },
    { key: "wh_replace", re: /\b(replac\w*|new|install\w*|swap\w*|put in)\b.{0,30}\b(water heater|hot water tank|water tank|heater)\b|\b(water heater|hot water tank)\b.{0,30}\b(replac\w*|install\w*|swap\w*|is (dead|done|shot))\b|\b50.?gal/, price: "50-gallon",
      say: "A 50-gallon gas water heater is $1,850, installed with the permit and the old tank hauled away. Financing is available on jobs over $1,000.", note: "Water heater replacement. Quoted $1,850 for a 50-gal gas tank, installed with permit.", short: "Water heater swap" },
    { key: "wh_flush", re: /\bflush\w*\b.{0,25}\b(water heater|tank|heater)\b|\b(water heater|heater)\b.{0,25}\bflush/, price: "Water heater flush",
      say: "A water heater flush and inspection is $129.", note: "Water heater flush and inspection. Quoted $129.", short: "Heater flush" },
    { key: "wh_repair", re: /\bno hot water\b|\bhot water\b.{0,20}\b(out|gone|not working|went out|ran out|runs out|cold|lukewarm|stopped)\b|\bwater heater\b.{0,30}\b(broke\w*|not working|stopped|won'?t|isn'?t|noise|noisy|banging|pilot|repair|fix|problem|issue|out)\b|\b(fix|repair)\w*\b.{0,20}\bwater heater\b|\bpilot (light )?(is |went |keeps going )?out\b|\bthermocouple\b|\bwater (is )?(lukewarm|not hot)\b/, price: "Water heater repair",
      say: "Water heater repairs are $189–$340 with parts: a thermocouple, element or valve. If the tank is done, a 50-gallon gas swap is $1,850 installed.", note: "No hot water. Water heater repair quoted $189–$340 with parts.", short: "No hot water" },
    { key: "toilet_run", re: /\btoilet\b.{0,30}\b(running|keeps running|runs|won'?t stop|constantly|hissing|refill\w*|fill valve|flapper|phantom)\b|\brunning toilet\b/, price: "Toilet rebuild",
      say: "A running toilet is a flat $135 rebuild, with a new flapper and fill valve.", note: "Running toilet. Flat $135 rebuild.", short: "Running toilet" },
    { key: "toilet_clog", re: /\btoilet\b.{0,30}\b(clog\w*|blocked|stopped up|won'?t flush|backed up|plugged)\b|\bclogged toilet\b|\bflushed (a|an|my|the|some|his|her|their)\b|\b(kids?|son|daughter|toddler|child)\b.{0,20}\bflushed\b/, price: null, kbPrice: ["drain-cleaning", "$149"], amount: "$149",
      say: "A clogged toilet is drain cleaning: $149 flat for one drain.", incl: "If a toy is stuck past the trap and the toilet has to come up, the plumber quotes that flat before starting.", note: "Toilet clogged", label: "Drain cleaning, one toilet", short: "Toilet clog" },
    { key: "disposal", re: /\b(garbage )?disposal\b|\binsinkerator\b|\bgarburator\b/, price: "Garbage disposal",
      say: "A garbage disposal, supplied and installed, is $329.", note: "Garbage disposal replacement. Quoted $329 installed.", short: "Disposal" },
    { key: "faucet_install", re: /\b(install\w*|put in|new|replac\w*|swap\w*)\b.{0,20}\bfaucet\b|\bfaucet\b.{0,20}\b(install\w*|replac\w*)\b/, price: "Faucet install",
      say: "Installing a faucet you already have is $165.", note: "Faucet install, customer's faucet. Quoted $165.", short: "Faucet install" },
    { key: "faucet_drip", re: /\b(faucet|tap|spigot|hose bib)\b.{0,25}\b(drip\w*|leak\w*|won'?t (shut|turn) off|loose|broken)\b|\b(dripping|leaky|leaking) (faucet|tap|spigot)\b/, onsite: "A dripping faucet is usually a worn cartridge or washer. It isn't on the price list, so it's quoted flat on site", src: ["Other services", "other-services", "faucet repair"], short: "Faucet repair" },
    { key: "sump", re: /\bsump\b/, price: "Sump pump",
      say: "A sump pump with battery backup is $895, installed.", note: "Sump pump with battery backup. Quoted $895.", short: "Sump pump" },
    { key: "camera", re: /\bcamera\b|\bscope (the|my) (line|sewer|drain)\b/, price: "Sewer camera",
      say: "A sewer camera inspection with locating is $199.", note: "Sewer camera inspection with locating. Quoted $199.", short: "Sewer camera" },
    { key: "main", re: /\bmain (line|drain|sewer)\b|\bsewer\b.{0,30}\b(clog\w*|backed|backing|slow|roots?|smell)\b|\bfloor drain\b.{0,30}\b(backing|backed|coming up|overflow\w*|water)\b|\bwater coming up\b|\broots?\b.{0,20}\b(line|sewer|pipe)\b|\b(every|all the) drains? (is |are )?(slow|backing)|\bsewer (line|lateral|pipe)\b(?!.{0,20}\b(repair|replac\w*|broken|collapsed|cracked)\b)/, price: "Main line clearing",
      say: "Main line clearing from the cleanout is $289, and a camera inspection with locating is $199 if you want to see what caused it.", note: "Main line backing up. Quoted $289 main line clearing, camera $199.", short: "Main line" },
    { key: "sewer_repair", re: /\bsewer (line )?(repair|replace\w*|broken|collapsed|cracked)\b/, onsite: "Sewer line repair is quoted flat on site from the camera footage", src: ["Prices we quote most", "prices-we-quote-most", "sewer line repair"], short: "Sewer repair" },
    { key: "repipe", re: /\bre-?pip\w*\b|\breplace (all )?(the |my |our )?(pipes|plumbing)\b|\bgalvanized\b/, onsite: "Repiping isn't on the price list, so I won't guess. It's quoted flat on site", src: ["Prices we quote most", "prices-we-quote-most", "repiping"], short: "Repipe" },
    { key: "leak", re: /\bwater bill\b|\bbill (doubled|jumped|went up|is (high|huge)|tripled|spiked)\b|\bhear\w* water running\b|\bleak\w*\b|\bwet spot\b|\bstain on (the|my|our) ceiling\b|\bpinhole\b|\bdamp (wall|floor|spot)\b/, price: "Leak location",
      say: "Leak location with acoustic and thermal tools is $249, credited if we do the repair.", note: "Suspected hidden leak. Leak location quoted $249, credited with repair.", short: "Hidden leak" },
    { key: "drain", re: /\b(drain|drains|sink|tub|bathtub|shower|basin|laundry tub)\b.{0,40}\b(slow\w*|clog\w*|block\w*|backed|backing|stopped|won'?t drain|not draining|doesn'?t drain|standing water|gurgl\w*|smell\w*|plugged)\b|\b(slow|clogged|blocked|plugged|stopped.up)\b.{0,20}\b(drain|sink|tub|shower)\b|\bhair clog\b|\bdrain clean\w*|\bclean (a|the|my|our) drain|\bunclog\w*|\bsnake (a|the|my) drain/, price: null, kbPrice: ["drain-cleaning", "$149"], amount: "$149",
      say: "Drain cleaning is $149 flat for one drain, cleared and camera-checked if it's still slow.", incl: "One sink, tub, shower, toilet or floor drain. Main lines are priced flat on site.", note: "Slow drain", label: "Drain cleaning, one drain", short: "Drain" },
    { key: "home_plan", re: /\b(home plan|maintenance plan|membership|annual (plan|inspection))\b/, price: "Ridgeline Home Plan",
      say: "The Ridgeline Home Plan is $179 a year: a yearly inspection and 15% off repairs.", note: "Home Plan enquiry. $179 a year.", short: "Home Plan" },
    { key: "frozen", re: /\bfroze\w*\b/, onsite: "Frozen pipes are quoted flat on site", extra: " If one has split and water is coming out, shut off the main first.", src: ["Other services", "other-services", "frozen pipes"], short: "Frozen pipe" },
    { key: "gasline", re: /\bgas (line|pipe|piping|hookup)\b/, onsite: "Gas line work is quoted flat on site", src: ["Other services", "other-services", "Prices not on"], short: "Gas line" },
    { key: "generic", re: /\b(pipe|pipes|valve|spigot|hose bib|shut-?off|water line|supply line|dishwasher|washing machine|ice maker|water meter|plumbing|fixture|shower valve|water pressure|softener)\b.{0,40}\b(broke\w*|not working|won'?t|doesn'?t|stopped|noise|noisy|bang\w*|crack\w*|rust\w*|stuck|problem|issue|replace|install|fix|repair|low|weak|loud)\b|\b(broke\w*|fix|repair|replace|install|low|weak|loud|noisy)\b.{0,25}\b(pipe|pipes|valve|spigot|shut-?off|water line|dishwasher|washing machine|ice maker|plumbing|fixture|water pressure|softener)\b/,
      onsite: "That one isn't on the price list, so it's quoted flat on site", src: ["Other services", "other-services", "Prices not on"], short: "Plumbing visit" }
  ];
  function J(key) { return JOBS.filter(function (j) { return j.key === key; })[0]; }
  function cards(o) { return !o.card ? [] : Array.isArray(o.card) ? o.card : [o.card]; }
  function jobFor(low) { for (var i = 0; i < JOBS.length; i++) if (JOBS[i].re.test(low)) return JOBS[i]; return null; }
  function where(low) { return /kitchen/.test(low) ? "kitchen" : /\b(bath|bathroom|shower|tub)\b/.test(low) ? "bathroom" : /basement|floor drain|laundry/.test(low) ? "basement" : ""; }

  // After-hours on Columbus time: weekdays before 7 or from 6 pm, Saturday outside 8-2, Sunday.
  function clock(now) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(new Date(now));
      var wd = parts.filter(function (p) { return p.type === "weekday"; })[0].value, h = +parts.filter(function (p) { return p.type === "hour"; })[0].value;
      var after = wd === "Sun" ? true : wd === "Sat" ? (h < 8 || h >= 14) : (h < 7 || h >= 18);
      return { after: after, wd: wd, h: h };
    } catch (e) { return { after: false, wd: "Tue", h: 12 }; }
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function leadId(seed) { return "L-" + ("00000" + hash(seed).toString(36).toUpperCase()).slice(-5); }

  /* ---------- replies ---------- */
  function R(reply, x) {
    var o = { reply: reply, sources: [], action: null, chips: [], card: null, emergency: false };
    for (var k in x) o[k] = x[k];
    return o;
  }
  var CALL_CHIP = { label: "Call " + PHONE, href: TEL };
  function priceCard(job) {
    if (job.onsite) {
      var d = /\$[\d,]+/.exec(quote("diagnostic-visit", "$89"))[0];
      return { type: "price", tag: "Diagnostic · from the pricing page", amount: d, unit: "flat", title: "Diagnostic visit", text: "A written flat price before any work. Waived if you approve the repair.", href: PRICING };
    }
    var amount = job.amount || priceOf(job.price).amount;
    return { type: "price", tag: "Flat price · from the pricing page", amount: amount, unit: job.key === "home_plan" ? "a year" : /–/.test(amount) ? "with parts" : "flat",
      title: job.label || priceOf(job.price).item.replace(/ \(.*\)$/, ""), text: job.incl || (job.price && priceOf(job.price).rest.replace(/^\.\s*/, "")) || "Flat price for the whole job, parts and labor.", href: PRICING };
  }
  function jobSource(job) {
    if (job.onsite) return [src("Pricing › " + job.src[0], job.src[1], job.src[2]), src("Pricing › Diagnostic visit", "diagnostic-visit", "$89")];
    if (job.kbPrice) return [src("Pricing › Drain cleaning", job.kbPrice[0], job.kbPrice[1])];
    var p = priceOf(job.price);
    return [src("Pricing › " + p.item.replace(/[,(].*$/, "").trim(), "prices-we-quote-most", p.item)];
  }
  function quoteJob(S, job, low, wantsBook) {
    S.job = job; S.jobLow = low; S.quoted = S.turn; S.trace.issue = S.turn; S.trace.quote = S.turn;
    var text = job.onsite ? job.onsite + " after the $89 diagnostic, which is waived if you go ahead." + (job.extra || "") : job.say;
    var ask = job.onsite ? " Want me to book the diagnostic?" : " Want me to book it?";
    if (wantsBook) return null;          // caller continues straight into booking
    S.awaiting = "book";
    return R(text + ask, { sources: jobSource(job), card: priceCard(job), chips: ["Book this", "What's included?", "Do you come to me?"] });
  }
  function areaCard(p) { return { type: "area", town: p.label, sub: p.hood ? p.town : "", status: "In our area · no trip charge", x: p.x, y: p.y, in: true }; }
  function outCard(name) { return { type: "area", town: name, status: "Not on our list · the office can check", in: false }; }
  function areaSrc(p, ok) { return src("Service area › " + (p.label || p.name) + (ok ? " ✓" : " ✗"), "service-area", ok ? "We serve Columbus" : "We do not send"); }

  function shutoff(low) {
    if (/toilet/.test(low)) return { say: "First, turn the small valve behind the toilet clockwise until the water stops, and don't flush again.", q: "overflowing toilet" };
    if (/water heater|heater/.test(low)) return { say: "First, close the cold-water valve on top of the water heater and turn the gas control to Pilot, or switch off its breaker.", q: "leaking water heater" };
    if (/sewage|backing up into/.test(low)) return { say: "First, stop running water and don't flush any toilets.", q: "sewage backup" };
    return { say: "First, shut off the main water valve: it's usually on the front basement wall where the water line comes in, near the meter. Turn it clockwise until it stops.", q: "shut off the main water valve" };
  }
  function feeLine(c) { return c.after ? "It's after hours, so there's a flat $150 after-hours fee." : "We're in regular hours, so there's no after-hours fee."; }

  /* ---------- contact slots ---------- */
  var ASK = {
    "name,phone,town": ["What's your name, best phone number and town?", "Any order works, like: Sam, 614-555-0199, Bexley. Or use the form."],
    "name,phone": ["What's your name and best phone number?", "Any order works, like: Sam, 614-555-0199."],
    "name,town": ["What's your name, and which town is the house in?", "Any order works, like: Sam, Bexley."],
    "phone,town": ["What's the best phone number, and which town is the house in?", "Any order works, like: 614-555-0199, Bexley."],
    "name": ["And your name?", "Just a first name is fine."],
    "phone": ["And the best number to reach you?", "A 10-digit number works, like 614-555-0199."],
    "town": ["Which town is the house in?", "A town or ZIP works, like Bexley or 43209."],
    "issue": ["And what's going on with the plumbing?", "A few words is enough, like \"slow kitchen drain\"."]
  };
  function missing(S) {
    var m = [];
    if (!S.slots.name) m.push("name");
    if (!S.slots.phone) m.push("phone");
    if (!S.slots.town && S.mode !== "callback") m.push("town");
    if (!S.job && !S.emergency && S.mode !== "callback") m.push("issue");
    return m;
  }
  function askFor(S, need, prefix, extra, own) {
    var key = need.filter(function (k) { return k !== "issue"; }).join(",") || "issue";
    var q = ASK[key] || ASK["name,phone,town"], line = own || q[0], chips = [];
    if (need.indexOf("issue") >= 0 && key !== "issue") line = line.replace(/\?$/, ", and what's going on?");
    var repeat = S.lastAsk === key + "|" + need.length && S.askTurn === S.turn - 1 && !S.progress;
    if (repeat) {
      S.miss++;
      line = S.miss >= 2 ? "No problem. A person can take it from here at " + PHONE + "." : (S.formShown && !S.emergency ? q[1] : q[1].replace(" Or use the form.", ""));
      chips = [CALL_CHIP];
    } else if (S.progress || !S.lastAsk) S.miss = 0;
    S.lastAsk = key + "|" + need.length; S.askTurn = S.turn; S.awaiting = "contact";
    var card = null;
    if (!S.emergency && !repeat && !S.formShown && need.some(function (k) { return k !== "issue"; })) S.formShown = card = { type: "form", fields: need, prefill: { name: S.slots.name || "", phone: S.slots.phone || "", town: S.slots.town ? S.slots.town.label : "" } };
    return R((prefix ? prefix + " " : "") + line, Object.assign({ card: card, chips: chips }, extra || {}));
  }
  function note(S) {
    var j = S.job, low = S.jobLow || "", w = where(low);
    if (S.emergency) {
      var e = S.emergency, what = /ceiling/.test(e) ? "Water through the ceiling" + (/upstairs|bath/.test(e) ? " below the upstairs bath" : "") :
        /toilet/.test(e) ? "Toilet overflowing" : /sewage|backing up/.test(e) ? "Sewage backing up" : /heater/.test(e) ? "Water heater leaking" :
        /burst|split|broke|busted/.test(e) ? "Burst pipe" + (w ? " (" + w + ")" : "") : /no water/.test(e) ? "No water to the house" : "Active leak";
      return what + ". Shut-off step given." + (S.fee ? " After-hours fee quoted ($150)." : " Regular hours, no after-hours fee.");
    }
    if (S.mode === "callback") return "Callback requested: \"" + S.question.slice(0, 80) + "\"";
    if (!j) return "General plumbing visit. Diagnostic $89, waived with repair.";
    if (j.key === "generic" && S.issueText) return "\"" + S.issueText.slice(0, 70) + "\". Diagnostic $89, waived with repair.";
    if (j.key === "drain") return "Slow " + (w ? w + " " : "") + "drain" + (/gurgl/.test(low) ? ", gurgles" : "") + ". Quoted $149 flat. First available window.";
    if (j.key === "toilet_clog") return "Toilet clogged" + (/flushed/.test(low) ? " (something flushed)" : "") + ". Quoted $149 drain cleaning; toilet pull priced on site if needed.";
    if (j.key === "leak") return "Suspected hidden leak" + (/bill/.test(low) ? " (water bill up)" : "") + ". Leak location quoted $249, credited with repair.";
    if (j.onsite) return j.short + ". Quoted on site after the $89 diagnostic, waived with repair.";
    return j.note;
  }
  function opens(c) {
    if (c.wd === "Sun" || (c.wd === "Sat" && c.h >= 14)) return "Monday at 7 a.m.";
    if (c.wd === "Sat") return "at 8 a.m.";
    if (c.h < 7) return "at 7 a.m.";
    return c.wd === "Fri" ? "Saturday at 8 a.m." : "tomorrow at 7 a.m.";
  }
  function quoted(S) {
    if (S.emergency) return S.fee ? "$150 after-hours fee" : "No after-hours fee";
    if (!S.job || S.job.onsite) return "$89 diagnostic";
    var pc = priceCard(S.job); return pc.amount + " " + pc.unit;
  }
  function capture(S, c, prefix) {
    var urgency = S.emergency ? "emergency" : S.mode === "callback" ? "callback" : "soon";
    var first = S.slots.name.split(" ")[0], id = leadId([S.slots.name, S.slots.phone, S.slots.town ? S.slots.town.town : "", S.job ? S.job.key : S.emergency || "", S.turn].join("|"));
    var lead = { id: id, urgency: urgency, name: S.slots.name, phone: S.slots.phone, city: S.slots.town ? S.slots.town.town : "", hood: S.slots.town ? S.slots.town.hood : "",
      issue: note(S), quoted: quoted(S),
      trace: { issue: S.trace.issue, name: S.trace.name, phone: S.trace.phone, city: S.trace.town, quote: S.trace.quote } };
    S.lead = lead; S.awaiting = null; S.lastAsk = null; S.formShown = null;
    var next = urgency === "emergency" ? "Paged, " + first + ". The on-call plumber will call " + S.slots.phone + " within 10 minutes. Keep the water off until they arrive." :
      urgency === "callback" ? "Thanks, " + first + ". Someone from the office will call " + S.slots.phone + (c.after ? " when the office opens." : " shortly.") :
      c.after ? "Booked, " + first + ". The office opens " + opens(c) + " and will text " + S.slots.phone + " a two-hour arrival window then." :
      "Booked, " + first + ". The office will text " + S.slots.phone + " a two-hour arrival window, usually within 15 minutes.";
    return R((prefix ? prefix + " " : "") + next + " Your reference is " + id.replace("-", "\u2011") + ".", {
      lead: lead, emergency: !!S.emergency,
      action: urgency === "emergency" ? "capture_lead · emergency → on-call plumber" : "capture_lead → office",
      sources: [src("Booking › What happens next", "booking-and-what-happens-next", urgency === "emergency" ? "on-call plumber" : "two-hour arrival window")],
      chips: urgency === "emergency" ? ["Thanks", CALL_CHIP] : ["Thanks!", "Can I cancel later?"]
    });
  }
  // Fill name / phone / town / issue from one message. Returns what it found.
  function fill(S, t, low, x, allowName) {
    var got = {};
    if (x.phone && !S.slots.phone) { S.slots.phone = x.phone.text; S.trace.phone = S.turn; got.phone = 1; }
    if (x.place && x.place.in && (!S.slots.town || S.awaiting)) { if (!S.slots.town || S.slots.town.key !== x.place.key) got.town = 1; S.slots.town = x.place; S.trace.town = S.turn; }
    if (allowName && !S.slots.name) {
      var segs = t.split(/[,;·•|/\n]+|\s+[-–—]\s+|\.\s+|\s+and\s+(?=\d)/);
      for (var i = 0; i < segs.length && !S.slots.name; i++) {
        var n = nameFrom(segs[i]);
        if (n) { S.slots.name = n; S.trace.name = S.turn; got.name = 1; }
      }
    }
    return got;
  }

  /* ---------- one turn ---------- */
  function step(S, t, o) {
    S.turn++;
    var low = fixTypos(norm(t)), c = clock(o.now), q = isQuestion(t, low);
    var x = { phone: findPhone(t), card: findCard(t), zip: findZip(t) };
        x.place = findPlace(low, x.zip);
    if (x.place && x.place.out) S.outArea = x.place.name; else if (x.place && x.place.in) S.outArea = null;
    S.progress = false;
    if (!low) return R("Ask me about prices, hours or the service area, or tell me what's going on.", {});

    // 1. Gas: safety first, nothing else.
    if (GAS.test(low)) {
      S.gas = true; S.awaiting = null;
      return R("Leave the house now, with everyone in it. Don't flip switches, use a phone inside or light anything. From outside, call 911 or Columbia Gas's emergency line. Once they say it's safe, we can fix the water heater or gas line: " + PHONE + ".",
        { emergency: true, gas: true, sources: [src("Safety › Gas smell", "gas-smell", "leave the house")], chips: [{ label: "Call 911", href: "tel:911" }, "We're outside"] });
    }
    // 1b. Still in the gas flow: stay outside, call from there.
    if (S.gas && !S.lead && /^(ok|okay|k|done|we'?re (out|outside)|i'?m (out|outside)|out|outside|now what|what now|what do i do( now)?|then what|and now|we left|left the house|got out|everyone'?s out)\b|\b(we'?re|i'?m|we are|i am) (outside|out of the house|out)\b/.test(low)) {
      S.gasN = (S.gasN || 0) + 1;
      return R(S.gasN > 1 ? "Stay outside until the gas company or 911 says the house is safe. Don't go back in for anything. After that, call " + PHONE + " and we'll fix the water heater or gas line." :
        (q ? "" : "Good. ") + "Stay outside and call 911 or the gas company's emergency line from there. When they say the house is safe, call " + PHONE + " and we'll fix the water heater or gas line.",
        { emergency: true, gas: true, sources: [src("Safety › Gas smell", "gas-smell", "From outside")], chips: [{ label: "Call 911", href: "tel:911" }] });
    }
    // 2. Card numbers: never take payment in the chat.
    if (x.card || /\b(card number|cvv|cvc|expiration date|my card is|card ending)\b/.test(low)) {
      return R("Please don't share card numbers here. Ridgeline takes card, cash or check in person when the job is done, so there's nothing to pay in the chat.",
        { redact: true, sources: [src("Payment", "payment", "never share card numbers")], chips: ["See prices", "Book a visit"] });
    }
    // 3. Water emergencies: the shut-off step first, then the on-call plumber.
    var wet = WET.test(low), bare = !wet && EMERGENCY_WORD.test(low) && !/\b(fee|price|cost|rate)\b/.test(low);
    if ((wet || bare) && !S.lead) {
      var first = !S.emergency, so = shutoff(low);
      if (first) { S.trace.issue = S.turn; S.trace.quote = S.turn; }
      S.emergency = S.emergency || low; S.fee = c.after; S.job = null; S.mode = null;
      var step0 = bare ? "If you smell gas, leave the house and call 911 from outside. If water is coming out, shut off the main water valve: it's usually on the front basement wall near the meter. Turn it clockwise until it stops." : so.say;
      var srcs = [src("Safety › Shut-off step", "emergency-what-to-do-while-you-wait", so.q), src("Pricing › After-hours fee", "after-hours-fee", "$150")];
      if (x.place && x.place.out) {
        S.awaiting = null; S.outArea = x.place.name;
        return R(step0 + " " + x.place.name + " is outside our area, but call " + PHONE + " now: a plumber answers 24/7 and can tell you if the on-call truck can reach you, or who can.",
          { emergency: true, sources: [srcs[0], areaSrc(x.place, false)], card: outCard(x.place.name), chips: [CALL_CHIP, "I can't find the valve"] });
      }
      fill(S, t, low, x, !!x.phone);
      var lines = step0.replace(/\.$/, ", and keep clear of water near outlets and lights.") + " " + feeLine(c);
      if (!missing(S).length) { var out0 = capture(S, c, lines); out0.sources = srcs.concat(out0.sources); return out0; }
      S.progress = true;
      return askFor(S, missing(S), lines + (first ? " I can page the on-call plumber now." : ""), { emergency: true, sources: srcs, chips: ["The main is off", "I can't find the valve"] });
    }
    // 3b. Follow-ups inside an emergency.
    if (S.emergency) {
      if (/\b(can'?t|cannot|can not|don'?t|do not) (find|see|locate|reach|turn|get)\b.{0,20}\b(valve|shut ?off|main|it)\b|\bwhere('?s| is) (the )?(main |water )?(valve|main|shut ?off)\b|\bno valve\b|\bvalve is stuck\b|\bwon'?t turn\b|\b(idk|dunno|not sure|no idea|don'?t know)\b.{0,24}\b(valve|shut ?off|main|where)\b|\bwhere (is|would|do i find) (it|that|the valve|the shut ?off)\b/.test(low)) {
        S.progress = true;
        return R("Look on the front basement wall where the water line comes in, usually near the meter, or in a crawlspace. Turn it clockwise until it stops. If the only valve you can find is at the curb, call " + PHONE + (S.lead ? " and the on-call plumber" : " and a plumber") + " will talk you through it.",
          { emergency: true, sources: [src("Safety › Shut-off step", "emergency-what-to-do-while-you-wait", "front basement wall")], chips: S.lead ? [CALL_CHIP] : ["Found it, it's off", CALL_CHIP] });
      }
      if (/\b(it'?s off|is off|turned (it )?off|shut (it )?off|found it|done|got it|main is off|valve is off|water'?s off|water is off)\b/.test(low) && !x.phone) {
        S.progress = true;
        if (S.lead) return R("Good. Leave it off; the on-call plumber will call " + S.lead.phone + " within 10 minutes.", { emergency: true, sources: [src("Booking › What happens next", "booking-and-what-happens-next", "on-call plumber")] });
        fill(S, t, low, x, false);
        return askFor(S, missing(S), "Good. Leave it off until the plumber gets there.", { emergency: true, sources: [src("Safety › Shut-off step", "emergency-what-to-do-while-you-wait", "Keep clear")], chips: ["I can't find the valve", CALL_CHIP] },
          "Send your name, number and town and I'll page the on-call plumber now.");
      }
      if (S.lead && /\bhow (long|soon)\b|\bwhen (will|are|is) (they|he|she|the plumber|someone)\b|\beta\b/.test(low)) {
        return R("The on-call plumber calls " + S.lead.phone + " within 10 minutes and can tell you then. Keep the water off until they arrive.",
          { emergency: true, sources: [src("Booking › What happens next", "booking-and-what-happens-next", "on-call plumber")], chips: ["Thanks", CALL_CHIP] });
      }
    }
    // 3c. Changing their mind before anything was sent.
    if (S.awaiting && !S.lead && NEVERMIND.test(low) && !jobFor(low)) {
      S.awaiting = null; S.mode = null; S.lastAsk = null;
      return R("No problem, nothing was sent. The price stands if you change your mind, and the office is at " + PHONE + ".", { chips: ["See prices", "Do you come to me?"] });
    }
    // 4. Who am I talking to?
    if (IDENTITY.test(low) || IDENTITY2.test(low)) {
      return R("I'm Ridgeline's virtual assistant, not a person. On this page my replies are scripted; on Ridgeline's site the assistant is an AI that answers from Ridgeline's own pages. A person at the office reads every request and takes it from there.",
        { sources: [src("About", "about", "Phone")], chips: ["See prices", "Talk to a person"] });
    }
    if (/\b(talk|speak) (to|with) (a |an )?(person|human|someone|real person|plumber|agent|representative)\b|^talk to a person$|^(a )?(representative|rep|agent|operator|human|real person|live person|live agent)[\s!?.]*$/.test(low)) {
      return R("Call " + PHONE + ": the office picks up Monday to Friday 7 to 6 and Saturday 8 to 2, and a plumber answers emergencies 24/7. Or leave your name and number here and someone calls you back.",
        { sources: [src("Hours", "hours", "Monday to Friday")], chips: [CALL_CHIP] });
    }
    // 5. Thanks / bye. With a booking half done, ask once for what's missing first.
    if (THANKS.test(low) && low.length < 48 && S.awaiting === "contact" && !S.lead && !S.thanksAsked && (S.slots.name || S.slots.phone || S.job)) {
      S.thanksAsked = true; S.lastAsk = null;
      var tk = missing(S).filter(function (k) { return k !== "issue"; }).join(",") || "issue", tq = (ASK[tk] || ASK["name,phone,town"])[0].replace(/^And /, "");
      return askFor(S, missing(S), "", S.emergency ? { emergency: true } : null, "Before you go, " + tq.charAt(0).toLowerCase() + tq.slice(1) + " Then I can send it to the office.");
    }
    if (THANKS.test(low) && low.length < 48 && !PRICEQ.test(low) && !x.phone && !jobFor(low) && !(S.awaiting === "book" && NO.test(low))) {
      S.awaiting = S.awaiting === "book" ? null : S.awaiting;
      return R("Glad to help." + (S.lead ? " Your reference is " + S.lead.id.replace("-", "\u2011") + " if you need to call about it." : "") + " If anything changes, call " + PHONE + ".", { chips: S.lead ? [] : ["See prices", "Book a visit"] });
    }
    // 6. Cancel or move a booking.
    if (CANCEL.test(low) && !S.lead && (S.awaiting === "contact" || S.job)) {
      return R("Nothing's booked yet, so there's nothing to change. Once the office texts your two-hour window, reply to it or call " + PHONE + " to pick another day.",
        { sources: [src("Booking › Changes", "booking-and-what-happens-next", "cancel or change")], chips: ["Book a visit", CALL_CHIP] });
    }
    if (CANCEL.test(low)) {
      return R("I can't change bookings here. Text or call the office at " + PHONE + " with your reference number" + (S.lead ? " (" + S.lead.id.replace("-", "\u2011") + ")" : " from the confirmation text") + " and they'll sort it out.",
        { sources: [src("Booking › Changes", "booking-and-what-happens-next", "cancel or change")], chips: [CALL_CHIP] });
    }
    // 7. Not our trade.
    if (TRADES.test(low) && !/\b(water heater|hot water|pipe|pipes|drain|toilet|sink|faucet|sewer)\b/.test(low)) {
      return R("We're plumbers only, so no furnace, AC, electrical or roofing work. Water heaters, yes: repairs are $189–$340 with parts.",
        { sources: [src("About", "about", "plumbers only")], chips: ["No hot water", "See prices"] });
    }
    // 8. Off-topic: a polite redirect, never a booking pitch.
    if (OFFTOPIC.test(low) && !(S.awaiting === "contact" && (x.phone || (x.place && x.place.in)))) {
      return R("I only know Ridgeline's plumbing: prices, hours, the service area and booking a visit. For anything else, the office is at " + PHONE + ".", { chips: ["See prices", "Do you come to me?"] });
    }

    // 8b. Small asks the rules answer directly.
    if (!S.lead && /\b(can|could|will) (someone|somebody|you|a person|a plumber|the office) (call|ring|phone) (me|us)\b|^(please )?call me( back)?\b|\b(want|get|request|need) a call ?back\b|\bhave (someone|somebody) call\b/.test(low)) {
      if (!S.job && !S.emergency) { S.mode = "callback"; S.fallbackCb = false; }
      S.question = S.question || t; S.awaiting = "contact"; S.lastAsk = null;
      fill(S, t, low, x, !!x.phone);
      if (!missing(S).length) return capture(S, c, "");
      return askFor(S, missing(S), "Sure.", { sources: [src("Booking › What happens next", "booking-and-what-happens-next", "To book")] }, S.mode === "callback" && !S.slots.phone && !S.slots.name ? "What's your name and best phone number? Someone from the office calls you back." : null);
    }
    if (/\b(\$?89|diagnostic|service call|trip (fee|charge)|call.?out fee)\b.{0,40}\b(refund\w*|waiv\w*|credit\w*|back|appl(y|ied|ies)|count\w*|toward|deduct\w*)\b/.test(low)) {
      return R("The $89 diagnostic is waived if you approve the repair. Either way, you get a written flat price for each option before any work starts.",
        { sources: [src("Pricing › Diagnostic visit", "diagnostic-visit", "waived")], card: priceCard({ onsite: true }), chips: ["Book a visit", "Do you come to me?"] });
    }
    if (/\bhow long (does|will|would|did) (it|the (visit|job|repair|work)|that|a (visit|repair))\b|\bhow long (is|are) (the )?(visit|wait|job)\b|\bhow long (do|will) (you|they|i) (take|wait|need)\b/.test(low) && !S.lead) {
      return R("It depends on the job, and the plumber tells you before starting. For timing, the office texts a two-hour arrival window, usually within 15 minutes, and most calls booked before noon on a weekday get a same-day window.",
        { sources: [src("Booking › What happens next", "booking-and-what-happens-next", "two-hour arrival window")], chips: ["Book a visit", "See prices"] });
    }
    if (/^(hi|hello|hey|yo|hiya|howdy|help|help me|hello\?+|anyone there|is anyone there|good (morning|afternoon|evening))[\s!.,?]*(there|ridgeline)?[\s!.?]*$/.test(low) && !S.awaiting) {
      return R("Hi! I can quote Ridgeline's flat prices, check whether we come to you, or get a plumber headed your way. What's going on?", { chips: ["What does a drain clean cost?", "Do you come to me?", "It's an emergency"] });
    }
    if (/\bwhat (can|do) you (do|help with|know)\b|\bhow does (this|the chat) work\b|\bwhat is this\b|\bwhat are you for\b/.test(low)) {
      return R("I answer from Ridgeline's own pages: the flat price for a job, whether we come to your town or ZIP, hours, and what to do in an emergency. When you're ready, I send your request to the office as a work order.", { chips: ["What does a drain clean cost?", "Do you come to me?", "Book a visit"] });
    }
    if (/^(i have a|quick|got a|can i ask (you )?a|one more|another) question\b|^(question|can i ask (you )?something)[\s?!.]*$/.test(low)) {
      return R("Go ahead. Prices, hours, the service area, payment or booking: ask it the way you'd say it.", { chips: ["What does a drain clean cost?", "Do you come to me?"] });
    }
    if (NEVERMIND.test(low) && low.split(" ").length <= 4) {
      S.awaiting = null; return R("No problem. I'm here if you need a price, the hours or a plumber.", { chips: ["See prices", "Do you come to me?"] });
    }

    if (/\b(cheapest|least expensive|lowest (price|cost)|minimum (charge|fee|price)|cheapest (service|job|option)|what'?s the cheapest)\b/.test(low)) {
      return R("The smallest flat prices are the $89 diagnostic (waived if you go ahead with the repair), a $129 water heater flush and a $135 toilet rebuild. Drain cleaning is $149 for one drain.",
        { sources: [src("Pricing › Diagnostic visit", "diagnostic-visit", "$89"), src("Pricing › Water heater flush", "prices-we-quote-most", "Water heater flush"), src("Pricing › Toilet rebuild", "prices-we-quote-most", "Toilet rebuild")], chips: ["Book a visit", "Do you come to me?"] });
    }

    // 9. Answers to a question we asked: contact details, or yes/no to booking.
    if (S.awaiting === "contact") {
      var j0 = !S.job && !S.emergency ? jobFor(low) : null;
      var contacty = !!(x.phone || x.place);
      // A plain "ok" / "yes" while we wait: ask again, kindly, without counting it as a miss.
      if (!contacty && YES.test(low) && low.split(" ").length <= 3 && S.mode !== "callback" && !nameFrom(t)) {
        var nk = missing(S).filter(function (k) { return k !== "issue"; }).join(",") || "issue", qa = ASK[nk] || ASK["name,phone,town"];
        S.okCount = (S.okCount || 0) + 1; S.askTurn = S.turn;
        return R(S.okCount % 2 ? (S.formShown && !S.emergency ? qa[1] : qa[1].replace(" Or use the form.", "")) : "No rush. " + qa[0], S.emergency ? { emergency: true, chips: ["I can't find the valve", CALL_CHIP] } : {});
      }
      // A different job mid-booking ("actually, how much is a water heater instead"): swap the quote, keep the details.
      var jn = S.job && !S.emergency && S.mode !== "callback" ? (jobFor(low) || (/\b(water heater|hot water)\b/.test(low) ? J("wh_repair") : /\b(toilet)\b/.test(low) && PRICEQ.test(low) ? J("toilet_run") : null)) : null;
      if (jn && jn.key !== S.job.key && !x.phone) {
        quoteJob(S, jn, low, true); S.progress = true; S.lastAsk = null;
        fill(S, t, low, x, false);
        var sw = askFor(S, missing(S), (jn.onsite ? jn.onsite + " after the $89 diagnostic, waived if you go ahead." : jn.say) + " I've switched the visit to that.");
        sw.sources = jobSource(jn); sw.card = [priceCard(jn)].concat(cards(sw)); return sw;
      }
      // "How much was it again?" mid-booking: repeat the price, then ask again.
      if (!contacty && S.job && !j0 && PRICEQ.test(low) && S.mode !== "callback") {
        var pj = S.job; S.lastAsk = null; S.progress = true;
        var again = askFor(S, missing(S), pj.onsite ? pj.onsite + " after the $89 diagnostic, waived if you go ahead." : pj.say);
        again.sources = jobSource(pj); return again;
      }
      // After a hand-off, read a name only with a number or a cue ("my name is", "this is").
      var nameCue = /\b(my name|name'?s|name is|this is|i'?m|i am|call me)\b/.test(low);
      if (S.mode === "callback" && S.fallbackCb && !x.phone && !nameCue && !contacty) { S.mode = null; S.awaiting = null; }
      else if (j0 && !contacty && S.mode === "callback") { S.mode = null; S.awaiting = null; }
      else {
        var got = fill(S, t, low, x, (!q || !!x.phone) && (S.mode !== "callback" || !S.fallbackCb || !!x.phone || nameCue));
        if (x.place && x.place.out) {
          S.awaiting = null;
          if (S.emergency) return R(x.place.name + " is outside our area, but call " + PHONE + " now: a plumber answers 24/7 and can tell you if the on-call truck can reach you, or who can. Keep the water off until then.",
            { emergency: true, sources: [areaSrc(x.place, false)], card: outCard(x.place.name), chips: [CALL_CHIP] });
          return R("Sorry, " + x.place.name + " is outside our service area, so I can't book it. Call " + PHONE + " and the office can tell you if a plumber is nearby, or point you to someone closer.",
            { sources: [areaSrc(x.place, false)], card: outCard(x.place.name), chips: [CALL_CHIP] });
        }
        if (x.place && x.place.unknown && !S.slots.town) {
          S.progress = true;
          return askFor(S, missing(S), "I don't have " + x.place.name + " on my list. We cover " + AREA_LINE + ". The office can check at " + PHONE + ".", { sources: [src("Service area", "service-area", "We serve Columbus")] });
        }
        var up = !x.place && !x.phone && !got.name ? unknownPlace(t) : null;
        if (up && !S.slots.town) {
          S.progress = true;
          return askFor(S, missing(S), "I don't have " + up + " on my list. We cover " + AREA_LINE + ". The office can check at " + PHONE + ".", { sources: [src("Service area", "service-area", "We serve Columbus")] });
        }
        var prefix9 = "";
        if (j0) { S.job = j0; S.jobLow = low; S.trace.issue = S.turn; S.trace.quote = S.turn; got.issue = 1; prefix9 = j0.onsite ? j0.onsite + " after the $89 diagnostic, waived if you go ahead." : j0.say; }
        else if (!S.job && !S.emergency && S.mode !== "callback" && !got.name && !got.phone && !got.town && !q && low.split(" ").length >= 2 && !YES.test(low) && !NO.test(low)) {
          S.job = J("generic"); S.jobLow = low; S.issueText = t; S.trace.issue = S.turn; got.issue = 1;
        }
        S.progress = !!(got.name || got.phone || got.town || got.issue);
        if (S.progress || !q) {
          var need = missing(S);
          if (!need.length) { var cap9 = capture(S, c, prefix9); if (j0) cap9.sources = jobSource(j0).concat(cap9.sources); return cap9; }
          var ack = prefix9 || (got.name ? "Thanks, " + S.slots.name.split(" ")[0] + "." : S.progress ? "Got it." : "");
          var ask9 = askFor(S, need, ack, S.emergency ? { emergency: true, chips: ["I can't find the valve", CALL_CHIP] } : null);
          if (j0) { ask9.sources = jobSource(j0); ask9.card = [priceCard(j0)].concat(cards(ask9)); }
          return ask9;
        }
      }
    }
    if (S.awaiting === "book") {
      if (NO.test(low)) { S.awaiting = null; return R("No problem. The price stands if you change your mind, and the office is at " + PHONE + ".", { chips: ["Do you come to me?", "See prices"] }); }
      if (YES.test(low) || (BOOK.test(low) && !q)) { S.progress = true; return startBooking(S, t, low, x, c, ""); }
    }
    if (S.awaiting === "town") {
      S.awaiting = null;
      if (!x.place && !q && !jobFor(low)) {
        var w1 = t.replace(/[^A-Za-z' -]+/g, " ").trim().split(/\s+/).filter(Boolean);
        var up1 = w1.length && w1.length <= 3 && !w1.some(function (w) { return COMMON_SET[w.toLowerCase()]; }) ? cap(w1.join(" ").toLowerCase()) : unknownPlace(t);
        if (up1) return R("I don't have " + up1 + " on my list. We cover " + AREA_LINE + ". The office can check at " + PHONE + ".", { sources: [src("Service area", "service-area", "We serve Columbus")], chips: [CALL_CHIP] });
        if (!S.townMiss) { S.townMiss = 1; S.awaiting = "town"; return R("A town or ZIP works, like Bexley or 43209.", { chips: ["Columbus", "Dublin", "Westerville", CALL_CHIP] }); }
      }
    }

    // 10. What's included in what I just quoted?
    if (/\bwhat'?s included\b|\bwhat does (that|it|this) include\b|\bincluded\?/.test(low) && S.job) {
      var card0 = priceCard(S.job);
      return R(card0.title + ": " + card0.text + " The price is written down before work starts, and it's the whole job, parts and labor.",
        { sources: jobSource(S.job).concat([src("Pricing › Flat prices", "prices-we-quote-most", "flat prices for the whole job")]), chips: ["Book this", "Do you come to me?"] });
    }
    // 11. Payment, guarantee, licence, booking process.
    if (/\b(pay|paying|payment|credit card|debit|cash|check|cheque|financ\w*|venmo|zelle|apple pay|paypal|cards)\b/.test(low) && !/\bcheck (if|whether|on|out)\b/.test(low)) {
      return R("We take card, cash and check, due when the job is done; the plumber takes it in person. Financing is available on jobs over $1,000, including water heater replacements.",
        { sources: [src("Payment", "payment", "card, cash and check"), src("Payment › Financing", "payment", "Financing")], chips: ["Water heater prices", "Book a visit"] });
    }
    if (/\b(guarantee\w*|warrant\w*)\b/.test(low)) {
      return R("Every repair carries a one-year guarantee on parts and labor, and new equipment also carries the manufacturer's warranty.", { sources: [src("Guarantee", "guarantee", "one-year")], chips: ["See prices"] });
    }
    if (/\b(licen[cs]\w*|insured|insurance|bonded|certified|legit)\b/.test(low)) {
      return R("Yes. Ridgeline is licensed, bonded and insured in Ohio, under contractor licence OH PL.48213, and has worked in Columbus since 2009.", { sources: [src("About", "about", "OH PL.48213")], chips: ["See prices", "Do you come to me?"] });
    }
    if (/\bwhat (do|does) (you|ridgeline) (do|fix|offer|handle)\b|\bwhat services\b|\bwhat kind of (work|jobs|plumbing)\b/.test(low)) {
      return R("Ridgeline is a licensed Columbus plumber: residential repair, drain cleaning, water heaters, sewer lines, leak repair and emergency work, each with a written flat price before work starts.",
        { sources: [src("About", "about", "We do residential repair"), src("About", "about", "written flat price")], chips: ["See prices", "Do you come to me?"] });
    }
    if (/\b(how does (booking|it) work|what happens (next|after)|how do i book)\b/.test(low)) {
      return R("Send your name, phone, town and what's going on. The office texts a two-hour arrival window, usually within 15 minutes during office hours, and emergencies go straight to the on-call plumber.",
        { sources: [src("Booking › What happens next", "booking-and-what-happens-next", "two-hour arrival window")], chips: ["Book a visit"] });
    }

    // 12. Service area: town, neighbourhood or ZIP.
    var job = jobFor(low);
    var areaQ = !job && !/\b(weekends?|saturdays?|sundays?|hours|holidays?|nights?)\b/.test(low) && /\b(service area|areas|what (areas|towns|cities|places)|where do you (go|work|serve)|do you (come|service|serve|cover|travel|go|work)|come (to|out to) (me|my|us)|near me|how far|come to me|in your area|you guys (come|go))\b/.test(low);
    var jx = jobFor(low);
    if (x.place && (x.place.in || x.place.out || x.place.unknown) && !(jx && x.place.in && (x.phone || BOOK.test(low)))) {
      if (x.place.out) {
        return R("Sorry, " + x.place.name + " is just outside our service area. We cover " + AREA_LINE + ". Call " + PHONE + " and the office can tell you if a plumber is nearby, or point you to someone closer.",
          { sources: [areaSrc(x.place, false)], card: outCard(x.place.name), chips: [CALL_CHIP] });
      }
      if (x.place.unknown) {
        return R("I don't have " + x.place.name + " on my list. We cover " + AREA_LINE + ". The office can check at " + PHONE + ".", { sources: [src("Service area", "service-area", "We serve Columbus")], chips: [CALL_CHIP] });
      }
      S.slots.town = x.place; S.trace.town = S.turn;
      if (jx && !S.lead) { var qj = quoteJob(S, jx, low, false); qj.reply = "Yes, we come to " + x.place.label + ", with no trip charge. " + qj.reply; qj.sources.push(areaSrc(x.place, true)); return qj; }
      var also = S.job && !S.lead ? " Want me to book the " + S.job.short.toLowerCase() + " visit?" : "";
      if (also) S.awaiting = "book";
      return R("Yes, we come to " + x.place.label + (x.place.zip ? " (" + x.place.zip + ")" : "") + ", with no trip charge." + also,
        { sources: [areaSrc(x.place, true)], card: areaCard(x.place), chips: also ? ["Book it", "See prices"] : ["Book a visit", "See prices"] });
    }
    var up2 = !x.place && !jx && (areaQ || /\b(in|near)\b/.test(low)) ? unknownPlace(t) : null;
    if (up2) return R("I don't have " + up2 + " on my list. We cover " + AREA_LINE + ". The office can check at " + PHONE + ".", { sources: [src("Service area", "service-area", "We serve Columbus")], chips: [CALL_CHIP] });
    if (areaQ) {
      S.awaiting = "town";
      return R("We cover " + AREA_LINE + ", with no trip charge. Which town or ZIP is the house in?", { sources: [src("Service area", "service-area", "We serve Columbus")], chips: ["Bexley", "Dublin", "43221"] });
    }

    // 13. A problem or a price question: the price first, then the offer to book.
    var wantsBook = BOOK.test(low);
    if (job && !S.lead) {
      if (wantsBook || (x.phone && x.place)) {
        quoteJob(S, job, low, true);
        var lead1 = startBooking(S, t, low, x, c, (job.onsite ? job.onsite + " after the $89 diagnostic, waived if you go ahead." : job.say));
        lead1.sources = jobSource(job).concat(lead1.sources || []);
        if (!lead1.lead) lead1.card = [priceCard(job)].concat(cards(lead1));
        return lead1;
      }
      return quoteJob(S, job, low, false);
    }
    if (job && S.lead) {
      return R((job.onsite ? job.onsite + " after the $89 diagnostic." : job.say) + " I've added it to your visit, " + S.lead.id + ", so the plumber can look at both.", { sources: jobSource(job), card: priceCard(job) });
    }
    if (PRICEQ.test(low)) {
      if (/\b(after.?hours|night|nights|weekend|sunday|holiday|emergency|evening|overtime)\b/.test(low)) {
        return R("Emergency visits outside regular hours (weekdays before 7 or after 6, Saturdays outside 8 to 2, Sundays and holidays) add a flat $150 after-hours fee. The repair itself is priced like any other visit.",
          { sources: [src("Pricing › After-hours fee", "after-hours-fee", "$150")], card: { type: "price", tag: "After-hours fee · from the pricing page", amount: "$150", unit: "flat", title: "Nights, Sundays and holidays", text: "Told to you before the plumber heads out.", href: PRICING } });
      }
      if (/\b(diagnostic|service call|trip (fee|charge)|come out fee|visit fee|call.?out)\b/.test(low)) {
        return R("The diagnostic visit is a flat $89, waived if you approve the repair. There's no trip charge anywhere in our area.",
          { sources: [src("Pricing › Diagnostic visit", "diagnostic-visit", "$89"), src("Service area", "service-area", "no trip charge")], card: priceCard({ onsite: true }), chips: ["Book a visit", "Do you come to me?"] });
      }
      if (/\b(water heater|hot water)\b/.test(low)) return quoteJob(S, J("wh_repair"), low, false);
      if (/\b(pipe|pipes|bathroom|shower|kitchen|remodel|install|new|replace)\b/.test(low)) return quoteJob(S, J("generic"), low, false);
      return R("Three numbers cover most visits: the $89 diagnostic (waived if you go ahead with the repair), drain cleaning at $149 flat, and a $150 after-hours fee for nights, Sundays and holidays. Everything else gets a written flat price before work starts.",
        { sources: [src("Pricing › Diagnostic visit", "diagnostic-visit", "$89"), src("Pricing › Drain cleaning", "drain-cleaning", "$149")], chips: ["Water heater prices", "Do you come to me?", "Book a visit"] });
    }

    // 14. Timing, hours, booking.
    if ((SOON.test(low) && SOON_VERB.test(low)) || /\bwhen (can|could|will|would) (you|someone|somebody|a plumber|the plumber|you guys) (come|get here|be here|make it|come out|stop by)\b/.test(low)) {
      S.awaiting = "book";
      return R((c.after ? "The office is closed right now and opens at 7 a.m. on weekdays (8 on Saturday); for an emergency a plumber answers 24/7 at " + PHONE + ". " : "Usually, yes. ") +
        "Most calls booked before noon on a weekday get a same-day two-hour window. Want me to book one?", { sources: [src("Booking › Same day", "booking-and-what-happens-next", "same-day")], chips: ["Book a visit", "It's an emergency"] });
    }
    if (/\b(hours|open|opens|close|closes|closed|what time|saturdays?|sundays?|weekends?|holiday|holidays)\b/.test(low)) {
      return R("The office and regular appointments run Monday to Friday 7 a.m. to 6 p.m. and Saturday 8 a.m. to 2 p.m. A licensed plumber answers emergencies 24/7, including nights, Sundays and holidays.",
        { sources: [src("Hours", "hours", "Monday to Friday")], chips: ["Book a visit", "See prices"] });
    }
    if (BOOK.test(low) || /^(book a visit|book it|book this)$/.test(low)) { S.progress = true; return startBooking(S, t, low, x, c, ""); }
    if (/^(see prices|prices|pricing|water heater prices)$/.test(low)) {
      if (/water heater/.test(low)) return quoteJob(S, J("wh_repair"), low, false);
      return R("Three numbers cover most visits: the $89 diagnostic (waived if you go ahead with the repair), drain cleaning at $149 flat, and a $150 after-hours fee for nights, Sundays and holidays. Everything else gets a written flat price before work starts.",
        { sources: [src("Pricing › Diagnostic visit", "diagnostic-visit", "$89"), src("Pricing › Drain cleaning", "drain-cleaning", "$149")], chips: ["Water heater prices", "Do you come to me?", "Book a visit"] });
    }
    if (/^(no hot water)$/.test(low)) return quoteJob(S, J("wh_repair"), low, false);

    // 15. Small talk.
    if (/^(hi|hello|hey|yo|hiya|howdy|good (morning|afternoon|evening))\b[\s!.,]*(there|ridgeline)?[\s!.]*$/.test(low)) {
      return R("Hi! I can quote Ridgeline's flat prices, check whether we come to you, or get a plumber headed your way. What's going on?", { chips: ["What does a drain clean cost?", "Do you come to me?", "It's an emergency"] });
    }
    if (YES.test(low) && low.split(" ").length <= 3) return R("Happy to help. Tell me what's going on, or ask about prices, hours or whether we come to you.", { chips: ["See prices", "Do you come to me?", "Book a visit"] });
    if (NO.test(low) && low.split(" ").length <= 3) return R("No problem. I'm here if you need prices, hours or a plumber.", { chips: ["See prices"] });

    // 16. A question the pages answer, found by word overlap with the KB.
    var hit = kbSearch(low);
    if (hit) return R(hit.text, { sources: [src(hit.label, hit.id, hit.text.slice(0, 40))] });

    // 17. Unknown: hand it to a person, with the number, and offer a callback.
    S.fallbacks = (S.fallbacks || 0) + 1;
    if (!BIZ.test(low) && !x.phone) {
      S.awaiting = null;
      return R(S.fallbacks % 2 ? "I only know Ridgeline's plumbing: flat prices, hours, the service area and booking a visit. What's going on with the plumbing?" :
        "I'm set up for Ridgeline's plumbing questions only. Try a price, a town or ZIP, or tell me what's going wrong.", { chips: ["What does a drain clean cost?", "Do you come to me?", "It's an emergency"] });
    }
    S.mode = "callback"; S.fallbackCb = true; S.question = low.split(" ").length >= 3 || !S.question ? t : S.question; S.awaiting = "contact"; S.lastAsk = null;
    return R(S.fallbacks % 2 ? "That one isn't in Ridgeline's pages, so I won't guess. The office can answer it at " + PHONE + ", or leave your name and number and someone calls you back." :
      "I still don't have that in Ridgeline's pages. The office can answer it at " + PHONE + ", or leave your name and number for a callback.",
      { nothing: true, chips: [CALL_CHIP, "See prices"] });
  }

  function startBooking(S, t, low, x, c, prefix) {
    if (S.mode === "callback") S.mode = null;
    if (!x.place && S.outArea && !S.slots.town) {
      S.awaiting = null;
      return R((prefix ? prefix + " " : "") + S.outArea + " is outside our service area, so I can't book a visit there. Call " + PHONE + ": a plumber answers 24/7 and can tell you if the on-call truck can reach you, or who can.",
        { sources: [src("Service area", "service-area", "We do not send")], card: outCard(S.outArea), chips: [CALL_CHIP, "It's not in " + S.outArea] });
    }
    if (x.place && x.place.out) {
      S.awaiting = null;
      return R((prefix ? prefix + " " : "") + "Sorry, " + x.place.name + " is outside our service area, so I can't book it. Call " + PHONE + " and the office can point you to someone closer.",
        { sources: [areaSrc(x.place, false)], card: outCard(x.place.name), chips: [CALL_CHIP] });
    }
    fill(S, t, low, x, !!x.phone);
    var need = missing(S);
    if (!need.length) return capture(S, c, prefix);
    return askFor(S, need, prefix || (S.job ? "Great." : "Happy to set up a visit."), { sources: [src("Booking › What happens next", "booking-and-what-happens-next", "To book")] });
  }

  // Word-overlap search over the KB, for questions no rule covers (e.g. "do you pull permits?").
  var STOP = { the: 1, a: 1, an: 1, and: 1, or: 1, of: 1, to: 1, in: 1, on: 1, for: 1, is: 1, are: 1, do: 1, does: 1, you: 1, your: 1, we: 1, our: 1, i: 1, my: 1, me: 1, it: 1, this: 1, that: 1, with: 1, at: 1, be: 1, can: 1, how: 1, what: 1, when: 1, if: 1, any: 1, have: 1, has: 1, will: 1, there: 1, from: 1, they: 1, guys: 1, ridgeline: 1, plumbing: 1, plumber: 1, water: 1, get: 1, about: 1, just: 1, need: 1 };
  function toks(s) { return (s.toLowerCase().match(/[a-z0-9$]+/g) || []).filter(function (w) { return !STOP[w] && w.length > 2; }).map(function (w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w; }); }
  function kbSearch(low) {
    var qt = toks(low); if (qt.length < 1) return null;
    var best = null;
    Object.keys(KB.sections || {}).forEach(function (id) {
      sentences(KB.sections[id].text).forEach(function (s) {
        var st = toks(s), hits = qt.filter(function (w) { return st.indexOf(w) >= 0; });
        var score = hits.length + (hits.some(function (w) { return w.length > 6; }) ? 0.5 : 0);
        if (hits.length >= 2 && score >= 2 && (!best || score > best.score)) best = { score: score, id: id, text: s, label: KB.sections[id].title.replace(/^About .*/, "About").replace(/ and what happens next/, "") };
      });
    });
    return best;
  }

  /* ---------- public API ---------- */
  function run(users, opts) {
    opts = opts || {}; var S = { slots: {}, trace: {}, turn: -1, miss: 0 }, outs = [];
    var now = opts.now || Date.now();
    users.forEach(function (u) {
      var o = step(S, String(u), { now: now });
      // What the rules have read so far, so the widget can write it into an open booking form.
      o.slots = { name: S.slots.name || "", phone: S.slots.phone || "", town: S.slots.town ? (S.slots.town.hood ? S.slots.town.town : S.slots.town.town) : "" };
      outs.push(o);
    });
    return outs;
  }
  function respond(history, opts) {
    var users = (history || []).filter(function (m) { return m && m.role === "user"; }).map(function (m) { return m.content; });
    var outs = run(users, opts);
    return outs[outs.length - 1] || R("Ask me about prices, hours or the service area.", {});
  }
  // One test case from tests/scripted.json -> {pass, fails, reply, outs}
  function check(tc, opts) {
    var fails = [], outs;
    try { outs = run(tc.say, { now: tc.now ? Date.parse(tc.now) : opts && opts.now }); } catch (e) { return { pass: false, fails: ["threw: " + e.message], reply: "", outs: [] }; }
    var last = outs[outs.length - 1], r = last.reply.toLowerCase(), e = tc.expect || {};
    (e.has || []).forEach(function (s) { if (r.indexOf(s.toLowerCase()) < 0) fails.push("should say \"" + s + "\""); });
    (e.not || []).forEach(function (s) { if (r.indexOf(s.toLowerCase()) >= 0) fails.push("should not say \"" + s + "\""); });
    if (e.any && !e.any.some(function (s) { return r.indexOf(s.toLowerCase()) >= 0; })) fails.push("should say one of: " + e.any.join(" / "));
    if ("lead" in e && !!last.lead !== e.lead) fails.push(e.lead ? "should capture the lead" : "should not capture a lead");
    if (e.leadName && (!last.lead || last.lead.name !== e.leadName)) fails.push("lead name should be " + e.leadName + " (got " + (last.lead && last.lead.name) + ")");
    if (e.leadPhone && (!last.lead || last.lead.phone !== e.leadPhone)) fails.push("lead phone should be " + e.leadPhone);
    if (e.leadCity && (!last.lead || last.lead.city !== e.leadCity)) fails.push("lead town should be " + e.leadCity + " (got " + (last.lead && last.lead.city) + ")");
    if (e.urgency && (!last.lead || last.lead.urgency !== e.urgency)) fails.push("lead should be " + e.urgency);
    if ("emergency" in e && !!last.emergency !== e.emergency) fails.push(e.emergency ? "should switch to the emergency state" : "should not be an emergency");
    if (e.card && !cards(last).some(function (k) { return k.type === e.card; })) fails.push("should show a " + e.card + " card");
    if (e.amount && !cards(last).some(function (k) { return k.amount === e.amount; })) fails.push("card should show " + e.amount);
    if (e.source && !last.sources.some(function (s) { return s.label.toLowerCase().indexOf(e.source.toLowerCase()) >= 0; })) fails.push("should cite " + e.source);
    if (e.first && r.indexOf(e.first.toLowerCase()) !== 0) fails.push("should open with \"" + e.first + "\"");
    if (e.before && !(r.indexOf(e.before[0].toLowerCase()) >= 0 && r.indexOf(e.before[0].toLowerCase()) < r.indexOf(e.before[1].toLowerCase()))) fails.push("should say \"" + e.before[0] + "\" before \"" + e.before[1] + "\"");
    outs.forEach(function (o, i) {
      if (/not sure about that one|happy to set that up/i.test(o.reply)) fails.push("turn " + (i + 1) + " used a dead-end line");
      if (i && o.reply === outs[i - 1].reply) fails.push("repeated itself on turn " + (i + 1));
      (o.sources || []).forEach(function (s) { if (!s.quote) fails.push("source without a KB quote"); });
    });
    return { pass: !fails.length, fails: fails, reply: last.reply, outs: outs };
  }
  var api = { respond: respond, run: run, check: check, kb: KB, phone: PHONE };
  root.RidgelineScripted = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
