// Local stand-in for the Anthropic Messages API, used only when ANTHROPIC_API_KEY is not set.
// It speaks the same wire format (POST /v1/messages -> message with text / tool_use blocks),
// so the real agent code, SDK, retrieval and tool loop all run unchanged against it.
// Replies are rule-based but written from the retrieved <business_info>, like the model would.
import http from "node:http";

const AREA = ["columbus", "dublin", "westerville", "hilliard", "grove city", "worthington"];
const OTHER_CITIES = ["delaware", "lancaster", "newark", "marysville", "pickerington", "reynoldsburg", "gahanna",
  "upper arlington", "powell", "lewis center", "canal winchester", "london", "circleville", "cincinnati",
  "cleveland", "dayton", "zanesville", "mount vernon", "plain city", "sunbury", "pataskala"];
const EMERGENCY = /(burst|flood|water everywhere|gushing|spraying|sewage|backing up|backed up into|no water|pipe (broke|split)|leaking water heater|water heater.*leak)/i;
const PRICE = /(how much|price|cost|charge|fee|quote|expensive|rate)/i;
const HOURS = /(hours|open|close|saturday|sunday|weekend)/i;
const BOOK = /(book|schedule|come out|send someone|appointment|someone (to )?(come|look)|get someone)/i;
const cap = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function plainText(content) {
  if (typeof content === "string") return content;
  return content.filter((b) => b.type === "text").map((b) => b.text).join(" ");
}
const stripInfo = (t) => t.replace(/<business_info>[\s\S]*?<\/business_info>/, "").trim();
const infoOf = (t) => (t.match(/<business_info>([\s\S]*?)<\/business_info>/) || [, ""])[1];

function extract(userTexts) {
  const all = userTexts.join(" \n ");
  const phone = (all.match(/\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/) || [])[0];
  let name = (all.match(/\b(?:i'?m|i am|my name is|name'?s|this is|it'?s)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/) || [])[1];
  if (!name) { // "Dana Ruiz, 614-555-..." style
    const m = all.match(/(?:^|\n)\s*([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s*[,-]\s*\(?\d{3}/m);
    if (m) name = m[1];
  }
  const low = all.toLowerCase();
  const city = AREA.find((c) => low.includes(c));
  const outside = OTHER_CITIES.find((c) => low.includes(c));
  const first = userTexts.find((t) => /(drain|pipe|leak|clog|toilet|sink|water|heater|sewage|flood|faucet|shower|tub|basement)/i.test(t));
  const issue = first ? first.replace(/\s+/g, " ").replace(/^(hi|hey|hello)[,!.\s]*/i, "").slice(0, 90) : null;
  return { phone, name, city, outside, issue, emergency: EMERGENCY.test(all) };
}

function respond(body) {
  const msgs = body.messages || [];
  const last = msgs[msgs.length - 1];
  const userTexts = msgs.filter((m) => m.role === "user" && typeof m.content === "string" || (m.role === "user" && m.content.some?.((b) => b.type === "text")))
    .map((m) => stripInfo(plainText(m.content)));
  const asstTexts = msgs.filter((m) => m.role === "assistant").map((m) => plainText(m.content));
  const f = extract(userTexts);

  // After the tool ran: confirm and close the loop.
  if (Array.isArray(last.content) && last.content[0]?.type === "tool_result") {
    const r = JSON.parse(last.content[0].content);
    const first = (f.name || "").split(" ")[0];
    const tail = f.emergency ? " Keep the main water shut off until the tech gets there." : "";
    return text(`You're all set${first ? ", " + first : ""}. ${r.next_step}${tail} Your reference number is ${r.lead_id}.`);
  }

  const q = userTexts[userTexts.length - 1] || "";
  const info = infoOf(plainText(last.content));
  const collecting = asstTexts.some((t) => /best (phone|number)|your name/i.test(t)) || f.emergency;

  if (f.outside && !f.city) {
    return text(`Sorry, ${cap(f.outside)} is just outside our service area. We cover Columbus, Dublin, Westerville, Hilliard, Grove City and Worthington. Give the office a call at (614) 555-0142 and they'll tell you if a tech is nearby, or point you to someone closer.`);
  }
  if (collecting && f.name && f.phone && f.city && f.issue) {
    return toolUse({ name: f.name, phone: f.phone, city: cap(f.city), issue: f.issue,
      urgency: f.emergency ? "emergency" : "soon" });
  }
  if (EMERGENCY.test(q)) {
    const fee = /\$150/.test(info) ? " We're on call 24/7; after-hours visits add a $150 fee." : " We're on call 24/7.";
    return text(`That sounds urgent, let's get someone out to you. First, shut off the main water valve (usually where the water line comes in, near the meter) and turn off the water heater.${fee} What's your name, best phone number, and which city are you in?`);
  }
  if (PRICE.test(q)) {
    if (/drain|clog|slow|sink|tub|shower/i.test(q + " " + userTexts.join(" ")) && /\$149/.test(info))
      return text(`Drain cleaning starts at $149 for a standard clog in a sink, tub or shower. If it turns out to be the main line or roots, the tech gives you the exact price before starting. Want me to have the office set up a visit?`);
    if (/after|night|weekend|emergency/i.test(q) && /\$150/.test(info))
      return text(`Emergency and after-hours visits add a $150 fee on top of the repair. We're available 24/7 for things like burst pipes or sewage backups.`);
    if (/\$89/.test(info))
      return text(`A diagnostic visit is $89. The tech finds the problem and gives you a written price first, and the $89 is waived if you go ahead with the repair.`);
  }
  if (HOURS.test(q) && /7am/.test(info)) {
    return text(`We're open Monday to Friday 7am to 6pm and Saturday 8am to 2pm. Emergencies are covered 24/7, including Sundays.`);
  }
  if (collecting || BOOK.test(q)) {
    const missing = [!f.name && "your name", !f.phone && "best phone number", !f.city && "which city you're in", !f.issue && "what's going on"].filter(Boolean);
    if (missing.length) return text(`Happy to set that up. Could I get ${missing.slice(0, 3).join(", ").replace(/, ([^,]*)$/, " and $1")}?`);
  }
  if (f.city && !collecting) {
    return text(`Yes, we serve ${cap(f.city)}. Want me to get you on the schedule? I'd just need your name, best phone number and what's going on.`);
  }
  return text(`I'm not sure about that one. The office can answer it at (614) 555-0142, or I can have someone call you back if you leave your name and number.`);
}

let n = 0;
const base = () => ({ id: "msg_mock_" + (++n), type: "message", role: "assistant", model: "mock-claude",
  stop_sequence: null, usage: { input_tokens: 0, output_tokens: 0 } });
const text = (t) => ({ ...base(), content: [{ type: "text", text: t }], stop_reason: "end_turn" });
const toolUse = (input) => ({ ...base(), stop_reason: "tool_use",
  content: [{ type: "tool_use", id: "toolu_mock_" + n, name: "capture_lead", input }] });

export function startMock(port = 8788) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        if (req.method !== "POST" || !req.url.startsWith("/v1/messages")) { res.writeHead(404); return res.end(); }
        const out = respond(JSON.parse(raw));
        setTimeout(() => { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(out)); }, 350);
      });
    });
    srv.listen(port, "127.0.0.1", () => resolve(srv));
  });
}
