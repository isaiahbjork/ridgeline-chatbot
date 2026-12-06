// Copies server/kb/ridgeline.md (the knowledge base the production build sends to Claude) into the
// KB block of widget/scripted.js, so the scripted page can never drift from it.
//   node scripts/gen-kb.mjs          rewrite the block
//   node scripts/gen-kb.mjs --check  exit 1 if the block is stale
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const KB_FILE = path.join(ROOT, "server/kb/ridgeline.md");
const JS_FILE = path.join(ROOT, "widget/scripted.js");

export const slug = (s) => s.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function parseKb(md) {
  const sections = {}, prices = [];
  for (const block of md.split(/^# /m).filter((b) => b.trim())) {
    const [title, ...rest] = block.split("\n");
    const id = slug(title.replace(/^about .*/i, "about"));
    const lines = rest.map((l) => l.trim()).filter(Boolean);
    sections[id] = { title: title.trim(), text: lines.join("\n") };
    for (const l of lines) {
      const m = l.match(/^- (.+?): (\$[\d,]+(?:–\$[\d,]+)?)(.*)$/);
      if (m) prices.push({ item: m[1], amount: m[2], rest: m[3].trim(), line: l.slice(2) });
    }
  }
  return { source: "server/kb/ridgeline.md", sections, prices };
}

const kb = parseKb(fs.readFileSync(KB_FILE, "utf8"));
const block = "/*<kb>*/" + JSON.stringify(kb) + "/*</kb>*/";
const js = fs.readFileSync(JS_FILE, "utf8");
const next = js.replace(/\/\*<kb>\*\/[\s\S]*?\/\*<\/kb>\*\//, () => block);
if (next === js && !js.includes(block)) throw new Error("KB markers not found in widget/scripted.js");
if (process.argv.includes("--check")) {
  if (next !== js) { console.error("widget/scripted.js KB block is stale: run node scripts/gen-kb.mjs"); process.exit(1); }
  console.log("KB block current:", Object.keys(kb.sections).length, "sections,", kb.prices.length, "prices");
} else {
  fs.writeFileSync(JS_FILE, next);
  console.log("KB block written:", Object.keys(kb.sections).length, "sections,", kb.prices.length, "prices");
}
