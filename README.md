# Ridgeline website chat

A chat widget for Ridgeline Plumbing & Drain, a Columbus, OH plumber, installed with one script tag. It answers from the business's own pages (prices, hours, service area, payment, guarantee) and quotes the price before it offers to book. It tells visitors outside the service area who to call instead, gives the safety step first in an emergency, and hands the office a lead written as a work order. In production every message goes to Claude.

![A visitor asks what a slow drain costs: the assistant looks up the pricing page, streams the answer with its source, shows the flat price and moves to booking](.github/readme/scroll.gif)

**Case study (62 s)** · click the frame to play

[![Ridgeline chat case study video, 62 seconds](.github/readme/case-study-poster.jpg)](https://isaiahbjork.github.io/ridgeline-chatbot/case-study.mp4)

**Live page:** https://isaiahbjork.github.io/ridgeline-chatbot/ · installed on the [Ridgeline WordPress site](https://isaiahbjork.github.io/ridgeline-wordpress/)

> **Scripted on the page, Claude in production.** GitHub Pages can't run a server or hold an API key, so the live page answers from `widget/scripted.js`: rules in the browser, built from the same knowledge base. The page says so in its notice, in the chat header and in the chat footer. The production build is the Node server in `server/`, which sends every message to Claude through the Anthropic Messages API with the matching sections of the business's pages, plus a `capture_lead` tool. The widget is the same in both; only `data-mode` changes.

## What's inside

- **A chat that feels like Claude or ChatGPT, not a chat kit.** Each reply opens with a trace row: the Ridgeline mark draws itself, then a shimmering step says what it's doing ("Looking up the pricing page…", "Looking up 43209…", "Writing the work order…"). The step settles into the source it used, a link that opens the exact sentence. The words stream in with a soft blur, pausing at commas and full stops, and screen readers get the finished reply once.
- **The message layout.** The assistant has no bubble or avatar, the visitor gets a quiet block, and everything uses one 4 px radius and hairlines. Cards rise in after the text, the work order prints in, and quick replies dock above a single input.
- **An emergency state.** The header turns yellow, the first step is set in bold, and a pinned call bar appears. For a gas smell the bar becomes "Leave the house · Call 911".
- **Three conversations to play.** A drain price that becomes a booking, an out-of-area visitor, and a 2 a.m. ceiling leak. Each runs at its own time of day in Columbus, so the fee and office-hours lines match the story. You can also type your own.
- **The office side.** What the customer typed is wired to the work order the office received, and to the text message on the dispatch phone.
- **Guardrails and a test bench.** Each guardrail has a Try button. `tests/scripted.json` holds 133 questions (prices, towns and ZIPs, emergencies, booking, messy typing, off-topic, guardrails); they run in the visitor's browser on load, and the page shows the real pass count.

## Screens

| Desktop | |
|---|---|
| ![The page and the chat](.github/readme/screens/desktop-1.jpg) | ![The office side](.github/readme/screens/desktop-2.jpg) |
| ![Guardrails](.github/readme/screens/desktop-3.jpg) | ![How it's built](.github/readme/screens/desktop-4.jpg) |

| Mobile | | | |
|---|---|---|---|
| ![Hero](.github/readme/screens/mobile-1.jpg) | ![Office side](.github/readme/screens/mobile-2.jpg) | ![Test bench](.github/readme/screens/mobile-3.jpg) | ![Architecture](.github/readme/screens/mobile-4.jpg) |

## Stack

The widget is dependency-free JavaScript in a Shadow DOM. The server is plain Node `http` with the official `@anthropic-ai/sdk`, using BM25 retrieval over a Markdown knowledge base. The page is static HTML and CSS.

## How it's built

```
site + widget.js  --POST /api/chat-->  Node server
                                       ├─ retrieval: BM25 over kb/ridgeline.md (one chunk per # section)
                                       ├─ Claude (Anthropic Messages API) with the top chunks + the chat
                                       └─ capture_lead tool → leads.jsonl + optional webhook → the office
site + widget.js  data-mode="scripted" → scripted.js (rules in the browser, KB copied in at build time)
```

- **`widget/widget.js`** has its styles sealed in a Shadow DOM. It floats (a launcher, full screen on phones with the page behind locked) or sits inside the page (`data-mount`). It fires `ridgeline:lead`, `ridgeline:reply` and `ridgeline:user` events and exposes `RidgelineChat.open() / close() / send(text) / reset() / history()`.
- **`server/agent.mjs`** calls Claude with a cached system prompt. It returns the same `{reply, sources, action, emergency, lead}` shape as the scripted build, so the widget's source chips mean the same thing in both modes.
- **`server/server.mjs`** serves the page, the widget and `/api/chat`, with a per-IP rate limit and a CORS allowlist from `ALLOWED_ORIGINS` (it defaults to `*` for local work). The API key is read only from `ANTHROPIC_API_KEY` and never reaches the browser. Without a key it starts `mock-anthropic.mjs`, a local stand-in for the Messages API, so the whole path can be built and tested for free.
- **`widget/scripted.js`** is a small slot-filling engine. It tracks what it asked for, reads the next reply as that, and checks intents in priority order: gas smell, water emergency, "are you a person", other trades and off-topic, then area, price, hours and booking. `scripts/gen-kb.mjs` copies `server/kb/ridgeline.md` into it, so the two can't drift.

## Performance

Lighthouse 12.8, mobile, on the live page (measured 2026-12-06, median of three runs):

| Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| 99 | 100 | 100 | 100 | 1.7 s | 80 ms | 0.015 |

The page and the widget have no dependencies: the widget is one file and the rules are another.

## Run locally

```bash
node tests/run.mjs             # the 133 test questions against scripted.js (-v prints every reply)
sh scripts/build-pages.sh      # KB block, diagrams and tests, then docs/ for GitHub Pages
cd server && npm ci
export ANTHROPIC_API_KEY=...   # optional; without it the local stand-in is used
npm start                      # http://localhost:8790
npm test                       # three conversations against the server
```

Environment variables: `ANTHROPIC_API_KEY`, `PORT` (8790), `ALLOWED_ORIGINS` (comma list), `LEAD_WEBHOOK_URL`, `KB_FILE`, `BUSINESS_NAME`, `BUSINESS_PHONE`, `CLAUDE_MODEL`. For another business, replace `server/kb/ridgeline.md` (one `#` section per topic) and set the name, phone and colours (`data-brand`, `data-accent`).

`scripts/deploy.sh` builds `docs/` and publishes it to the `gh-pages` branch, which GitHub Pages serves.

## Install on a website

Deploy `server/` to any Node host with `ANTHROPIC_API_KEY` in its secret settings and `ALLOWED_ORIGINS` set to the site's domain, then add one line before `</body>`:

```html
<script src="https://chat.example.com/widget.js" data-endpoint="https://chat.example.com/api/chat" defer></script>
```

This works on WordPress (WPCode, footer), Webflow (Site settings → Custom code), Shopify (`layout/theme.liquid`), and any site with a "code before `</body>`" setting.

## Credits

The photos on the page are shared with the Ridgeline site and were generated in Google Flow. IBM Plex and Big Shoulders Display are SIL OFL. See [CREDITS.md](CREDITS.md).

Designed and built by [Isaiah Bjorklund](https://isaiahbjork.com).
