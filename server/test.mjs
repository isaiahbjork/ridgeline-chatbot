// Runs three sample conversations against a running server (npm start first).
const BASE = process.env.CHAT_URL || "http://localhost:8790";
const convos = {
  price: ["How much do you charge to clear a clogged kitchen sink?"],
  outOfArea: ["Do you guys come out to Delaware? Our basement drain is slow."],
  emergency: ["A pipe just burst under my kitchen sink and there's water everywhere",
              "Dana Ruiz, 614-555-0188, we're in Westerville"],
};
let fail = 0;
for (const [name, turns] of Object.entries(convos)) {
  const history = [];
  console.log(`\n=== ${name}`);
  let last;
  for (const t of turns) {
    history.push({ role: "user", content: t });
    const r = await fetch(BASE + "/api/chat", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: history }) });
    last = await r.json();
    history.push({ role: "assistant", content: last.reply });
    console.log("USER :", t); console.log("BOT  :", last.reply, last.lead ? `\n      [lead ${last.lead.id} ${last.lead.urgency}]` : "");
  }
  const ok = { price: /\$149/.test(last.reply), outOfArea: /outside/.test(last.reply) && /555-0142/.test(last.reply),
    emergency: last.lead?.urgency === "emergency" }[name];
  console.log(ok ? "PASS" : "FAIL"); if (!ok) fail++;
}
process.exit(fail ? 1 : 0);
