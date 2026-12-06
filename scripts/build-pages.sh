#!/bin/sh
# Builds the static GitHub Pages copy into docs/: the same page and widget with data-mode="scripted"
# (rules in the browser, no server, no key). Run before every deploy.
set -e
cd "$(dirname "$0")/.."
node scripts/gen-kb.mjs                      # server/kb/ridgeline.md -> the KB block in widget/scripted.js
python3 scripts/draw.py                      # the ring and the architecture diagram in site/index.html
node tests/run.mjs || echo "WARNING: some scripted test questions fail (the page shows the real count)"
rm -rf docs && mkdir -p docs/tests
cp widget/widget.js widget/scripted.js docs/
cp tests/scripted.json docs/tests/
cp -R site/assets docs/assets
rm -f docs/assets/fonts/big-shoulders.woff2  # inlined below
node -e '
const fs = require("fs");
let html = fs.readFileSync("site/index.html", "utf8");
const font = fs.readFileSync("site/assets/fonts/big-shoulders.woff2").toString("base64");
const swaps = [
  ["url(assets/fonts/big-shoulders.woff2)", "url(data:font/woff2;base64," + font + ")"],
  ["<script src=\"/scripted.js\" defer></script>", "<script src=\"scripted.js\" defer></script>"],
  ["<script src=\"/widget.js\" data-endpoint=\"/api/chat\"", "<script src=\"widget.js\" data-mode=\"scripted\" data-script=\"scripted.js\""],
];
for (const [a, b] of swaps) { if (!html.includes(a)) { console.error("build: missing " + a.slice(0, 60)); process.exit(1); } html = html.replace(a, b); }
fs.writeFileSync("docs/index.html", html);
'
grep -q 'data-mode="scripted"' docs/index.html
[ -f site/og.png ] && cp site/og.png docs/og.png
touch docs/.nojekyll
echo "built docs/ ($(du -sk docs | cut -f1) KB)"
