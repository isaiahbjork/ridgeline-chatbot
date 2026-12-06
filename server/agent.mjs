// The chat agent: retrieval over the business content + Claude (Messages API) + one tool
// to capture a lead and hand it to the office.
import Anthropic from "@anthropic-ai/sdk";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadChunks, makeRetriever } from "./retrieve.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BUSINESS = process.env.BUSINESS_NAME || "Ridgeline Plumbing & Drain";
const PHONE = process.env.BUSINESS_PHONE || "(614) 555-0142";
const KB_FILE = process.env.KB_FILE || path.join(HERE, "kb", "ridgeline.md");
const LEADS_FILE = process.env.LEADS_FILE || path.join(HERE, "leads.jsonl");
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

const search = makeRetriever(loadChunks(KB_FILE));

// The SDK reads ANTHROPIC_API_KEY from the environment. ANTHROPIC_BASE_URL (set by
// server.mjs when no key exists) points it at the local mock instead.
const client = new Anthropic();

const SYSTEM = `You are the website assistant for ${BUSINESS}, a local plumbing company. You chat with homeowners on the company website.

How to answer:
- Answer only from the <business_info> provided with each message. If the answer is not there, say it isn't in Ridgeline's pages, give the phone number ${PHONE} and offer a callback. Never guess prices, times or policies.
- Price first: when someone describes a problem, give the matching price from <business_info> and what it includes, then offer to book.
- Keep replies short: 1-3 sentences, plain words, like a friendly front-desk person. No lists unless asked. No markdown headings.
- Quote prices exactly as written, including what they include and when a fee is waived.
- Service area: if the customer's town or ZIP is not in the listed service area, say so kindly and give the phone number in case the office can help or refer them. Do not book them.
- You are a virtual assistant, not a person. If asked, say so plainly, and say that a person at the office reads every request.
- Plumbing only. For heating, air conditioning, electrical or roofing, say Ridgeline doesn't do that work. For anything unrelated to Ridgeline's plumbing, steer back politely without a booking pitch.
- You can't cancel or change bookings: send them to ${PHONE} with their reference number.

Getting a lead:
- When someone wants a visit, a quote, or has a problem to fix, collect: name, best phone number, city, and a one-line description of the issue. Ask for whatever is missing, one or two items at a time.
- Gas smell: before anything else, tell them to leave the house, not to flip switches or light anything, and to call 911 or the gas company's emergency line from outside. Ask nothing until that is said.
- Emergencies (burst or leaking pipe, flooding, sewage backup, no water, leaking water heater): be calm and quick. Give the one most useful safety step from <business_info> (for example, shut off the main water valve), ask them to keep clear of any water near lights or outlets, mention the after-hours fee if it is outside regular hours, then get name, phone and address city fast.
- As soon as you have all four items, call capture_lead. Then tell the customer what happens next, using the tool result. Do not call it twice for the same person.
- Never ask for card numbers or payment details. If someone types one, ask them not to share it; payment happens in person.`;

const TOOLS = [{
  name: "capture_lead",
  description: "Send a new customer lead to the office. Call once you have the customer's name, phone, city and issue.",
  strict: true,
  input_schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      name: { type: "string", description: "Customer's name" },
      phone: { type: "string", description: "Best callback number" },
      city: { type: "string", description: "City where the work is" },
      issue: { type: "string", description: "A short dispatch note in the office's words, not the customer's raw sentence: the problem, where in the house, any price already quoted, preferred time. Example: \"Slow kitchen drain, gurgles. Quoted from $149. First available.\"" },
      urgency: { type: "string", enum: ["emergency", "soon", "routine"] },
    },
    required: ["name", "phone", "city", "issue", "urgency"],
  },
}];

function captureLead(input) {
  const id = "L-" + Date.now().toString(36).slice(-5).toUpperCase();
  const lead = { id, created: new Date().toISOString(), source: "website-chat", ...input };
  fs.appendFileSync(LEADS_FILE, JSON.stringify(lead) + "\n");
  // Hand-off: forward to any webhook (Zapier, Make, Slack, a CRM) if configured.
  if (process.env.LEAD_WEBHOOK_URL) {
    fetch(process.env.LEAD_WEBHOOK_URL, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(lead),
    }).catch((e) => console.error("lead webhook failed:", e.message));
  }
  console.log("LEAD", JSON.stringify(lead));
  const next = input.urgency === "emergency"
    ? "Emergency flagged. The on-call technician calls back within 10 minutes."
    : "The office texts to confirm a time, usually within 15 minutes during business hours.";
  return { ok: true, lead_id: id, next_step: next };
}

// The same {label, quote} shape the scripted build returns, so the widget's source chips mean the same thing in both modes.
function sourcesOf(hits) {
  return hits.slice(0, 2).map((h) => ({ label: h.title, quote: (h.text.match(/[^.]+\./) || [h.text])[0].trim() }));
}

// history: [{role:"user"|"assistant", content:string}], newest last (a user turn).
export async function chat(history) {
  const msgs = history.slice(-16).map((m) => ({ role: m.role, content: String(m.content).slice(0, 2000) }));
  const userTurns = msgs.filter((m) => m.role === "user").map((m) => m.content);
  const query = userTurns.slice(-2).join(" ");
  const hits = search(query, 4);
  const context = hits.map((h) => `## ${h.title}\n${h.text}`).join("\n\n");
  const last = msgs.pop();
  msgs.push({ role: "user", content: `<business_info>\n${context}\n</business_info>\n\n${last.content}` });

  let lead = null;
  for (let step = 0; step < 3; step++) {
    const res = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      tools: TOOLS,
      messages: msgs,
    });
    if (res.stop_reason === "refusal") {
      return { reply: `Sorry, I can't help with that here. You can always call us at ${PHONE}.`, sources: [], action: null, lead };
    }
    const uses = res.content.filter((b) => b.type === "tool_use");
    if (res.stop_reason !== "tool_use" || !uses.length) {
      const reply = res.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
      return { reply, sources: sourcesOf(hits), action: lead ? "capture_lead → office" : null, emergency: lead?.urgency === "emergency", lead };
    }
    msgs.push({ role: "assistant", content: res.content });
    const results = uses.map((u) => {
      if (u.name !== "capture_lead") return { type: "tool_result", tool_use_id: u.id, is_error: true, content: "unknown tool" };
      if (lead) return { type: "tool_result", tool_use_id: u.id, content: JSON.stringify({ ok: true, lead_id: lead.id, note: "already captured" }) };
      const out = captureLead(u.input);
      lead = { id: out.lead_id, urgency: u.input.urgency, name: u.input.name, phone: u.input.phone, city: u.input.city, issue: u.input.issue };
      return { type: "tool_result", tool_use_id: u.id, content: JSON.stringify(out) };
    });
    msgs.push({ role: "user", content: results });
  }
  return { reply: `Thanks! The office has your details and will reach out shortly. You can also call ${PHONE}.`, sources: [], action: lead ? "capture_lead → office" : null, lead };
}
