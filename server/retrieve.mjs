// Small, dependency-free retrieval over the business's own content.
// The knowledge base is a Markdown file; every "# Heading" section becomes one chunk.
// Scoring is BM25 with light stemming and a few domain synonyms, which is plenty for
// a 1-50 page small-business site. Swap in embeddings later without touching the agent.
import fs from "node:fs";

const SYNONYMS = {
  cost: "price", costs: "price", charge: "price", charges: "price", fee: "price", fees: "price",
  much: "price", expensive: "price", cheap: "price", quote: "price", rate: "price", rates: "price",
  open: "hours", close: "hours", closed: "hours", weekend: "hours", saturday: "hours", sunday: "hours",
  tonight: "emergency", night: "emergency", burst: "emergency", flood: "emergency", flooding: "emergency",
  urgent: "emergency", asap: "emergency", leak: "leaking", leaks: "leaking",
  area: "service", serve: "service", cover: "service", city: "service", town: "service", near: "service",
  clog: "drain", clogged: "drain", backed: "drain", slow: "drain", sink: "drain",
  heater: "water", tankless: "water",
};
const STOP = new Set("a an the and or of to in on for is are do does you your we our i my me it this that with at be can how what when".split(" "));

export function tokens(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .flatMap((w) => {
      const stem = w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w;
      return SYNONYMS[w] ? [stem, SYNONYMS[w]] : [stem];
    });
}

export function loadChunks(file) {
  const md = fs.readFileSync(file, "utf8");
  return md.split(/^# /m).filter(Boolean).map((block, i) => {
    const [title, ...rest] = block.split("\n");
    const text = rest.join(" ").trim();
    return { id: i, title: title.trim(), text, toks: tokens(title + " " + title + " " + text) };
  });
}

export function makeRetriever(chunks) {
  const N = chunks.length;
  const avg = chunks.reduce((s, c) => s + c.toks.length, 0) / N;
  const df = new Map();
  for (const c of chunks) for (const t of new Set(c.toks)) df.set(t, (df.get(t) || 0) + 1);
  const k1 = 1.4, b = 0.75;
  return function search(query, k = 3) {
    const q = [...new Set(tokens(query))];
    return chunks.map((c) => {
      let score = 0;
      for (const t of q) {
        const f = c.toks.filter((x) => x === t).length;
        if (!f) continue;
        const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
        score += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * c.toks.length / avg));
      }
      return { ...c, score };
    }).filter((c) => c.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
  };
}
