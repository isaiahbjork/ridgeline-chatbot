#!/bin/sh
# Builds the static GitHub Pages copy (scripts/build-pages.sh -> docs/) and publishes docs/ to the gh-pages branch of
# github.com/isaiahbjork/ridgeline-chatbot as a normal commit (no force-push). GitHub Pages serves gh-pages;
# main holds the source and README and is never touched here. No .env, leads or keys are ever published.
set -e
# case-study.mp4 at the site root is the README's case-study video, published on its own; the exclude keeps --delete from removing it.
cd "$(dirname "$0")/.."
ROOT=$(pwd)
sh scripts/build-pages.sh
REPO="${REPO:-isaiahbjork/ridgeline-chatbot}"
TMP="$(mktemp -d)"
git clone -q --depth 1 --branch gh-pages "https://github.com/${REPO}.git" "$TMP"
rsync -a --delete --exclude .git --exclude case-study.mp4 --exclude .DS_Store "$ROOT/docs/" "$TMP/"
touch "$TMP/.nojekyll"
cd "$TMP" && git add -A
if git diff --cached --quiet; then echo "gh-pages already up to date"; else git commit -q -m "Publish site build" && git push -q origin gh-pages; fi
cd "$ROOT" && rm -rf "$TMP"
echo "https://isaiahbjork.github.io/${REPO#*/}/"
