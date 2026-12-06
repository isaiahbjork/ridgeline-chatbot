// Runs tests/scripted.json against widget/scripted.js: `node tests/run.mjs` (add -v to print every reply).
// The page runs the same file with the same check() in the visitor's browser.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const bot = require(path.join(ROOT, "widget/scripted.js"));
const suite = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/scripted.json"), "utf8"));
const kbText = fs.readFileSync(path.join(ROOT, "server/kb/ridgeline.md"), "utf8").replace(/\s+/g, " ");
const verbose = process.argv.includes("-v");

let pass = 0;
const fails = [];
for (const tc of suite.cases) {
  const r = bot.check(tc, { now: Date.parse(suite.now) });
  // Every quote a source chip shows must be word for word in the KB file.
  for (const o of r.outs) for (const s of o.sources || []) if (!kbText.includes(s.quote)) r.fails.push(`source quote not in KB: "${s.quote}"`);
  r.pass = !r.fails.length;
  if (r.pass) pass++; else fails.push([tc, r]);
  if (verbose) console.log(`${r.pass ? "PASS" : "FAIL"} ${tc.id}\n  > ${tc.say.join("\n  > ")}\n  < ${r.reply}\n`);
}
for (const [tc, r] of fails) console.log(`FAIL ${tc.id} [${tc.cat}] ${tc.must}\n  said: ${r.reply}\n  ${r.fails.join("\n  ")}\n`);
const cats = {};
for (const tc of suite.cases) cats[tc.cat] = (cats[tc.cat] || 0) + 1;
console.log(`${pass}/${suite.cases.length} pass  (${Object.entries(cats).map(([k, v]) => `${k} ${v}`).join(", ")})`);
process.exit(pass === suite.cases.length ? 0 : 1);
