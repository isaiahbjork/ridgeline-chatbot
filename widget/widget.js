/*! Ridgeline chat widget. One script tag, no dependencies, styles sealed in Shadow DOM.
 *  <script src="https://YOUR-SERVER/widget.js" data-endpoint="https://YOUR-SERVER/api/chat" defer></script>
 *  Options (data-*): endpoint, business, phone, greeting, accent, brand, chips ("a|b|c"),
 *  mode ("live" | "scripted"), script, open ("true"), mount (CSS selector: render inside that element),
 *  launcher ("false": no floating button; open it with RidgelineChat.open()), label (launcher text), explain ("true": show sources)
 *  API: window.RidgelineChat.{open, close, send(text, {pace, now}), reset, busy, history, draft(text)}
 *  Events on window: "ridgeline:lead" (detail = lead), "ridgeline:reply" (detail = reply, sources, action,
 *  emergency), "ridgeline:user" (detail = {text})
 *
 *  Each reply runs in three beats: a trace row (the mark draws itself, then a shimmering step such as
 *  "Looking up the pricing page…"), the words streaming in with a soft blur, then any card and the quick replies.
 *  The trace row settles into the source it used ("Pricing › Drain cleaning"), which opens the exact sentence.
 */
(function () {
  if (window.__ridgelineChat) return;
  window.__ridgelineChat = true;
  var tag = document.currentScript || document.querySelector("script[data-endpoint],script[src*='widget.js']");
  var d = (tag && tag.dataset) || {};
  var base = tag && tag.src ? tag.src.replace(/\/[^/]*$/, "") : "";
  var cfg = {
    endpoint: d.endpoint || base + "/api/chat",
    business: d.business || "Ridgeline Plumbing & Drain",
    phone: d.phone || "(614) 555-0142",
    greeting: d.greeting || "Flat prices, service area and booking, answered from Ridgeline's own pages. A plumber takes it from there.",
    brand: d.brand || "#121417",
    accent: d.accent || "#1F3FBF",
    mode: d.mode || "live",
    script: d.script || "",
    open: d.open === "true",
    mount: d.mount || "",
    launcher: d.launcher !== "false",
    label: d.label || "Ask a question",
    explain: d.explain === "true",
    chips: (d.chips || "What does a drain clean cost?|Do you come to Bexley?|Water is coming through the ceiling").split("|")
  };
  var scriptedMode = cfg.mode === "scripted";
  var tel = "tel:" + cfg.phone.replace(/[^\d+]/g, "").replace(/^(\d{10})$/, "+1$1");
  var KEY = "rl-chat-" + location.host;
  var history = [];
  try { history = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) {}
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var mountEl = cfg.mount && document.querySelector(cfg.mount);
  var inline = !!mountEl;
  var host = document.createElement("div");
  host.id = "ridgeline-chat";
  if (inline) host.style.cssText = "display:block;height:100%";
  (mountEl || document.body).appendChild(host);
  var root = host.attachShadow({ mode: "open" });

  var MARK = function (w, h, cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 40 26" width="' + w + '" height="' + h + '" aria-hidden="true"><path class="rp" d="M2 23h7l8-15 6 9 5-7 10 13" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="miter" stroke-linecap="square"/><g class="sq" fill="#FFC82E"><rect x="15.2" y="5.6" width="4" height="4"/><rect x="26.2" y="7.8" width="4" height="4"/></g></svg>'; };
  var BUBBLE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h16v10.5h-8.5l-4.5 3.5v-3.5h-3z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>';
  var PHONE_ICO = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5.25 3.25h3.5l1.5 4.25-2.25 1.5a11 11 0 0 0 5 5l1.5-2.25 4.25 1.5v3.5a2 2 0 0 1-2 2A15.25 15.25 0 0 1 3.25 5.25a2 2 0 0 1 2-2z"/></svg>';
  var CHECK = '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path class="ck" d="M2 6.5 4.8 9 10 3"/></svg>';
  var CHEV = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
  var UP = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M8 13.5V3M3.5 7.5 8 3l4.5 4.5"/></svg>';
  var E = "cubic-bezier(.2,.7,.2,1)";

  var css = "\
:host{all:initial;font-family:'IBM Plex Sans',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--ink:#121417;--paper:#F7F5F0;--plaster:#EEEBE4;--quiet:#E8E4DA;--line:#DDD9D0;--steel:#5A5F66;--signal:#FFC82E;--e:" + E + "}\
*{box-sizing:border-box;margin:0;font-family:inherit}\
.mono{font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace}\
button,input,select{font:inherit;color:inherit}\
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\
.launch{position:fixed;right:24px;bottom:24px;z-index:2147483000;display:flex;align-items:center;height:52px;min-width:52px;padding:0 15px;border:0;border-radius:4px;background:var(--accent);color:#fff;cursor:pointer;box-shadow:0 14px 30px -12px rgba(18,20,23,.6);transition:background-color .16s var(--e),transform .16s var(--e)}\
.launch:active{transform:scale(.96)}\
.launch .lb{display:inline-block;max-width:0;opacity:0;overflow:hidden;white-space:nowrap;font-size:15px;font-weight:600;transition:max-width .42s var(--e),opacity .25s,margin .42s var(--e)}\
.launch:hover .lb,.launch:focus-visible .lb{max-width:150px;opacity:1;margin-left:10px}\
.launch:hover{background:var(--brand)}\
.panel{position:fixed;right:24px;bottom:24px;z-index:2147483001;width:400px;height:min(680px,calc(100vh - 48px));display:flex;flex-direction:column;background:var(--paper);border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(18,20,23,.9),0 30px 60px -20px rgba(18,20,23,.45);opacity:0;transform:translateY(12px) scale(.985);transform-origin:bottom right;pointer-events:none;visibility:hidden;transition:opacity .2s,transform .32s var(--e),visibility 0s .32s}\
.panel.on{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .2s,transform .32s var(--e),visibility 0s}\
.panel.inline{position:relative;right:auto;bottom:auto;width:100%;height:100%;opacity:1;transform:none;pointer-events:auto;visibility:visible;border-radius:4px;box-shadow:0 0 0 1px var(--ink),0 24px 50px -24px rgba(18,20,23,.35)}\
.head{height:56px;flex:none;background:var(--brand);color:#fff;padding:0 8px 0 14px;display:flex;align-items:center;gap:11px;position:relative;z-index:2;transition:background-color .35s var(--e),color .35s var(--e)}\
.head .mk{display:grid;place-items:center;flex:none;color:#fff}\
.ht{flex:1;min-width:0;line-height:1.2}.ht b{display:flex;align-items:center;gap:7px;font-size:14.5px;font-weight:600}\
.tag{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:9px;font-weight:500;letter-spacing:.09em;text-transform:uppercase;padding:2px 5px 1px;border-radius:2px;background:rgba(255,255,255,.14);white-space:nowrap}\
.sub{display:block;font-size:12px;color:rgba(255,255,255,.7);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.hb{background:transparent;border:0;color:inherit;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;flex:none;border-radius:4px;opacity:.8;text-decoration:none;transition:background-color .16s var(--e),opacity .16s}\
.hb:hover{opacity:1;background:rgba(255,255,255,.12)}\
.panel.inline .x{display:none}\
.panel.sos .head{background:var(--signal);color:var(--ink)}.panel.sos .head .mk{color:var(--ink)}.panel.sos .sub{color:rgba(18,20,23,.72)}.panel.sos .tag{background:rgba(18,20,23,.1)}.panel.sos .hb:hover{background:rgba(18,20,23,.08)}\
.pin:empty{display:none}.pin{padding:10px 12px 0;background:var(--paper);flex:none}\
.call{display:flex;align-items:center;justify-content:center;gap:9px;white-space:nowrap;background:var(--ink);color:var(--signal);text-decoration:none;font-weight:600;font-size:14.5px;height:44px;border-radius:4px;animation:up .32s var(--e) both}\
.call:hover{background:var(--accent);color:#fff}\
.log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:20px 16px 8px;position:relative;scrollbar-width:thin;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 10px);mask-image:linear-gradient(to bottom,transparent 0,#000 10px)}\
.ts{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:10px;letter-spacing:.06em;color:var(--steel);text-align:center;margin:4px 0 14px}\
.turn{display:flex;flex-direction:column;align-items:flex-start;margin-top:20px}\
.turn:first-child,.ts+.turn{margin-top:0}.turn.b+.turn.b,.turn.u+.turn.u{margin-top:6px}\
.turn.u{align-items:flex-end;margin-left:auto;max-width:78%}\
.turn.u.in{animation:up .24s var(--e) both}\
.u .m{background:var(--quiet);color:var(--ink);padding:9px 13px;border-radius:4px;font-size:15px;line-height:22px;white-space:pre-wrap;overflow-wrap:anywhere}\
.b{max-width:336px;width:100%}\
.b .m{font-size:15px;line-height:24px;color:var(--ink);overflow-wrap:anywhere}\
.b .m p+p{margin-top:10px}.b .m b{font-weight:600}\
.trace+.m{margin-top:8px}\
.w{display:inline-block;opacity:0;filter:blur(6px);transform:translateY(2px);animation:w .42s var(--e) forwards;will-change:opacity,filter}\
@keyframes w{to{opacity:1;filter:blur(0);transform:none}}\
@keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\
@keyframes fade{from{opacity:0}to{opacity:1}}\
.trace{display:flex;align-items:flex-start;gap:8px;min-height:18px;max-width:100%;color:var(--steel);transition:opacity .2s var(--e)}\
.trace .mk{flex:none;color:var(--accent);display:grid;place-items:center;height:16px}\
.panel.sos .trace .mk{color:var(--ink)}\
.trace .mk .rp{stroke-dasharray:64;stroke-dashoffset:0}\
.trace.run .mk .rp{animation:draw 1.4s var(--e) infinite}\
.trace.run .mk .sq rect{transform-box:fill-box;transform-origin:center;animation:sq 1.4s var(--e) infinite}\
@keyframes draw{0%{stroke-dashoffset:64;opacity:1}64%{stroke-dashoffset:0;opacity:1}82%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:.3}}\
@keyframes sq{0%,44%{transform:scale(.4);opacity:0}56%{transform:scale(1);opacity:1}82%{opacity:1}100%{opacity:.3}}\
.trace .lb{font:11.5px/16px 'IBM Plex Mono',ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;transition:opacity .18s var(--e)}\
.trace.run .lb{color:transparent;background:linear-gradient(90deg,rgba(90,95,102,.5) 0 40%,#121417 50%,rgba(90,95,102,.5) 60% 100%) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;animation:sh 1.4s linear infinite}\
@keyframes sh{from{background-position:100% 0}to{background-position:0 0}}\
.trace.swap .lb{opacity:0}\
.trace.done .mk .sq{opacity:1}\
.trace .srcs{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;animation:fade .18s var(--e)}\
.trace .dot{color:#A9A49A}\
.sc{all:unset;box-sizing:border-box;cursor:pointer;font:11.5px/16px 'IBM Plex Mono',ui-monospace,monospace;color:var(--accent);white-space:nowrap;border-bottom:1px dotted rgba(31,63,191,.45);transition:color .16s var(--e),border-color .16s}\
.sc:hover,.sc[aria-expanded=true]{color:var(--ink);border-bottom-color:var(--ink)}\
.sc:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:2px}\
.act{display:inline-flex;align-items:center;gap:5px;font:11.5px/16px 'IBM Plex Mono',ui-monospace,monospace;color:#1E7A45;white-space:nowrap}\
.nil{font:11.5px/16px 'IBM Plex Mono',ui-monospace,monospace;color:var(--steel)}\
.trace.quiet{height:0;min-height:0;opacity:0;overflow:hidden;transition:height .2s var(--e),opacity .2s var(--e),min-height .2s}\
.trace.quiet+.m{margin-top:0}\
.panel:not(.explain) .trace.done:not(.keep){height:0;min-height:0;opacity:0;overflow:hidden;transition:height .2s var(--e),opacity .2s var(--e),min-height .2s}\
.panel:not(.explain) .trace.done:not(.keep)+.m{margin-top:0}\
.qt{display:none;margin-top:8px;background:var(--plaster);box-shadow:inset 2px 0 0 var(--accent);padding:9px 11px 10px 13px;font-size:12.5px;line-height:1.5;color:var(--ink);border-radius:0 4px 4px 0}\
.qt.on{display:block;animation:up .22s var(--e)}\
.qt span{display:block;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:9.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--steel);margin-bottom:4px}\
.card{width:100%;max-width:320px;margin-top:12px;background:#fff;border-radius:4px;box-shadow:0 0 0 1px var(--line),0 8px 20px -14px rgba(18,20,23,.25);padding:14px 16px}\
.card.enter{animation:up .32s var(--e) both}\
.lab{display:block;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--steel)}\
.amt{display:flex;align-items:baseline;gap:7px;margin:8px 0 6px}\
.amt b{font-family:'Big Shoulders Display','Arial Narrow',sans-serif;font-weight:800;font-size:40px;line-height:.85;letter-spacing:.005em;color:var(--ink)}\
.amt small{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:10.5px;color:var(--steel);text-transform:uppercase;letter-spacing:.06em}\
.card h4{font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.35}\
.card p{font-size:12.5px;line-height:1.45;color:var(--steel);margin-top:2px}\
.card a.lk{display:inline-block;margin-top:9px;font-size:12.5px;font-weight:600;color:var(--accent);text-decoration:none;border-bottom:1px solid currentColor}\
.card a.lk:hover{color:var(--ink)}\
.area{display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center;padding:10px 14px 10px 10px}\
.area svg{display:block;background:var(--paper);border-radius:2px}\
.area h4{font-size:15px}.area .st{display:block;margin-top:6px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}.area.no .st{color:var(--steel)}\
.pulse{animation:pu 1.8s ease-out infinite;transform-origin:center;transform-box:fill-box}@keyframes pu{0%{opacity:.7;transform:scale(.6)}100%{opacity:0;transform:scale(2.4)}}\
.form fieldset{border:0;padding:0;display:grid;gap:10px;min-width:0}\
.form .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}\
.form label{display:grid;gap:2px;min-width:0;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:var(--steel)}\
.form input,.form select{width:100%;min-width:0;border:0;border-bottom:1px solid #B9B4A9;border-radius:0;background:transparent;padding:6px 0;font-family:'IBM Plex Sans',ui-sans-serif,system-ui,sans-serif;font-size:16px;letter-spacing:0;text-transform:none;color:var(--ink);outline:none;-webkit-appearance:none;appearance:none;transition:border-color .16s var(--e)}\
.form select{background:linear-gradient(45deg,transparent 50%,var(--ink) 50%) right 5px center/5px 5px no-repeat,linear-gradient(-45deg,transparent 50%,var(--ink) 50%) right 0 center/5px 5px no-repeat;padding-right:16px}\
.form input:focus,.form select:focus{border-bottom-color:var(--accent);box-shadow:0 1px 0 var(--accent)}\
.form input.fillin,.form select.fillin{animation:fillin .26s var(--e) both}\
@keyframes fillin{from{opacity:0;filter:blur(4px)}to{opacity:1;filter:blur(0)}}\
.form button{height:40px;border:0;background:var(--accent);color:#fff;font-weight:600;font-size:14px;cursor:pointer;border-radius:4px;transition:background-color .16s var(--e),transform .16s var(--e)}\
.form button:hover{background:var(--ink)}.form button:active{transform:scale(.98)}\
.form fieldset:disabled{opacity:.6}.form fieldset:disabled button{display:none}\
.ticket{align-self:stretch;margin-top:12px;background:#fff;box-shadow:inset 0 0 0 1px var(--ink);border-radius:2px;padding:12px 14px}\
.ticket.print{animation:print .48s var(--e) both}\
@keyframes print{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}\
.ticket.print dl>*{animation:fade .3s var(--e) both}\
.ticket .t{display:flex;justify-content:space-between;gap:10px;white-space:nowrap;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--steel);padding-bottom:8px;border-bottom:1px dashed var(--ink)}\
.ticket>b{display:block;font-size:14px;font-weight:600;margin:9px 0 5px}\
.ticket dl{display:grid;grid-template-columns:52px 1fr;gap:3px 10px;font-size:12.5px;color:var(--ink)}\
.ticket dt{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--steel);padding-top:2px}\
.ticket dd{margin:0}\
.ticket .ok{display:flex;align-items:center;gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:10.5px;letter-spacing:.05em;color:var(--steel)}\
.ticket .ok svg{color:#1E8E4E}\
.ticket.print .ok .ck{stroke-dasharray:14;stroke-dashoffset:14;animation:ck .14s linear .5s forwards}@keyframes ck{to{stroke-dashoffset:0}}\
.ticket.em{box-shadow:inset 0 0 0 1px var(--ink),4px 4px 0 0 var(--signal)}.ticket.em .t{color:var(--ink)}\
.intro{padding:4px 0 8px;transition:opacity .22s var(--e),transform .22s var(--e)}\
.intro .mk{color:var(--accent)}\
.intro h3{font-family:'Big Shoulders Display','Arial Narrow',sans-serif;font-weight:800;font-size:30px;line-height:.95;letter-spacing:.01em;text-transform:uppercase;color:var(--ink);margin:14px 0 8px}\
.intro p{font-size:14px;line-height:21px;color:var(--steel);max-width:320px}\
.starts{list-style:none;padding:0;margin:18px 0 0;border-top:1px solid var(--line)}\
.starts button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:10px 2px;border-bottom:1px solid var(--line);font-size:14.5px;color:var(--ink);transition:color .16s var(--e),padding .16s var(--e)}\
.starts button svg{color:var(--steel);flex:none;transition:transform .16s var(--e)}\
.starts button:hover{color:var(--accent);padding-left:6px}.starts button:hover svg{transform:translateX(2px);color:var(--accent)}\
.starts button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}\
.starts .em{display:inline-block;width:7px;height:7px;background:var(--signal);margin-right:8px;box-shadow:0 0 0 1px var(--ink)}\
.intro.gone{opacity:0;transform:translateY(-6px)}\
.dock{flex:none;padding:0 16px 10px}\
.sug{display:flex;flex-wrap:wrap;gap:6px;max-height:80px;overflow:hidden}\
.sug:empty{display:none}\
.chip{border:0;background:var(--plaster);color:var(--ink);padding:8px 12px;font-size:13px;line-height:1.25;cursor:pointer;text-align:left;text-decoration:none;border-radius:4px;transition:background-color .16s var(--e),color .16s var(--e),transform .16s var(--e)}\
.chip.in{animation:up .22s var(--e) both}\
.chip:hover{background:var(--ink);color:#fff}.chip:active{transform:scale(.97)}\
.chip.tel{background:var(--ink);color:#fff;display:inline-flex;align-items:center;gap:7px}.chip.tel:hover{background:var(--accent)}\
.chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\
form.compose{flex:none;display:flex;align-items:center;gap:6px;margin:0 12px;padding:4px 4px 4px 14px;min-height:48px;background:#fff;border:1px solid var(--line);border-radius:6px;transition:border-color .16s var(--e),box-shadow .16s var(--e)}\
form.compose:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px rgba(31,63,191,.14)}\
.compose input{flex:1;min-width:0;border:0;padding:8px 0;font-size:16px;color:var(--ink);outline:none;background:transparent}\
.compose input::placeholder{color:#8B8F95}\
.send{border:0;width:36px;height:36px;flex:none;border-radius:4px;background:var(--accent);color:#fff;cursor:pointer;display:grid;place-items:center;transition:background-color .16s var(--e),color .16s var(--e),transform .16s var(--e)}\
.send:disabled{background:var(--plaster);color:#9A9EA4;cursor:default}\
.send:not(:disabled):hover{background:var(--ink)}.send:not(:disabled):active{transform:scale(.94)}\
.foot{flex:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px 10px;font-size:11px;line-height:1.4;color:var(--steel)}\
.foot b{font-weight:600;color:var(--ink)}\
.sw{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--steel);white-space:nowrap}\
.sw i{width:24px;height:14px;border-radius:8px;background:#B9B4A9;position:relative;transition:background-color .2s}\
.sw i:after{content:'';position:absolute;left:2px;top:2px;width:10px;height:10px;border-radius:50%;background:#fff;transition:transform .24s var(--e)}\
.sw[aria-checked=true] i{background:var(--accent)}.sw[aria-checked=true] i:after{transform:translateX(10px)}\
.sw:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\
.spacer{flex:none}\
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\
@media (max-width:520px){.panel:not(.inline){right:0;bottom:0;width:100vw;height:100%;height:100dvh;border-radius:0;transform-origin:bottom center}}\
@media (max-width:781px){.launch{right:16px;bottom:16px}}\
@media (prefers-reduced-motion:reduce){*{animation-duration:.15s!important;animation-iteration-count:1!important;transition:none!important}.w{animation:fade .15s both!important;filter:none!important;transform:none!important}.trace.run .lb{animation:none!important;color:var(--steel);background:none}}";

  var note = scriptedMode ? '<span><b>Scripted on this page</b> · Claude in production</span>' : '<span>AI assistant · a person reads every request</span>';
  root.innerHTML = "<style>" + css + "</style>" +
    (inline || !cfg.launcher ? "" : '<button class="launch" part="launcher" aria-label="Ask ' + esc(cfg.business) + ' a question">' + BUBBLE + '<span class="lb" part="launcher-label" aria-hidden="true">' + esc(cfg.label) + '</span></button>') +
    '<section class="panel' + (inline ? " inline" : "") + (cfg.explain ? " explain" : "") + '" role="' + (inline ? "region" : "dialog") + '" aria-label="Chat with ' + esc(cfg.business) + '">' +
    '<div class="head"><span class="mk">' + MARK(28, 18) + '</span>' +
    '<div class="ht"><b>' + esc(cfg.business.replace(/ Plumbing.*$/, "")) + ' assistant<span class="tag">' + (scriptedMode ? "Scripted" : "AI") + '</span></b><span class="sub">Answers from Ridgeline\'s pages</span></div>' +
    '<a class="hb ph" href="' + tel + '" aria-label="Call ' + esc(cfg.phone) + '">' + PHONE_ICO + '</a>' +
    '<button class="hb x" type="button" aria-label="Close chat"><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg></button></div>' +
    '<div class="pin"></div><div class="log" role="log" aria-live="off"></div><p class="sr" aria-live="polite"></p>' +
    '<div class="dock"><div class="sug" role="group" aria-label="Suggested replies"></div></div>' +
    '<form class="compose"><input placeholder="Ask about prices, area or a problem" aria-label="Message" maxlength="600" autocomplete="off" enterkeyhint="send"/>' +
    '<button class="send" aria-label="Send" disabled>' + UP + '</button></form>' +
    '<div class="foot">' + note + '<button class="sw" type="button" role="switch" aria-checked="' + cfg.explain + '"><i></i>Sources</button></div></section>';
  host.style.setProperty("--brand", cfg.brand);
  host.style.setProperty("--accent", cfg.accent);
  var $ = function (s) { return root.querySelector(s); };
  var panel = $(".panel"), launch = $(".launch"), log = $(".log"), form = $("form.compose"), input = $(".compose input"), send = $(".send"), pin = $(".pin"), sub = $(".sub"), sw = $(".sw"), sug = $(".sug"), live = $(".sr");
  var SUB = sub.textContent;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(tagName, cls, html) { var e = document.createElement(tagName); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // A replay can run at a set time in Columbus (RidgelineChat.send(text, {now})); its timestamps follow that clock.
  var convNow = null, convStart = 0;
  function now() { return convNow ? convNow + (Date.now() - convStart) : Date.now(); }
  // Times show in Columbus time (the office's clock, which the rules use too), marked ET for visitors elsewhere.
  var awayTZ = false; try { awayTZ = Intl.DateTimeFormat().resolvedOptions().timeZone !== "America/New_York"; } catch (e) {}
  function clock(t) { try { return new Date(t || now()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) + (awayTZ ? " ET" : ""); } catch (e) { return new Date(t || now()).toLocaleTimeString(); } }

  /* ---------- the log: content, a spacer that keeps the last question near the top, and follow-scroll ---------- */
  var spacer = el("div", "spacer"), anchor = null, follow = true;
  function add(e) { log.insertBefore(e, spacer); fit(); return e; }
  function fit() {
    if (!spacer.parentNode) log.appendChild(spacer);
    if (!anchor) { spacer.style.height = "0px"; return; }
    var below = spacer.offsetTop - anchor.offsetTop + 20;
    spacer.style.height = Math.max(0, log.clientHeight - below - 28) + "px";
  }
  function keep() {
    fit();
    if (!follow) return;
    var last = spacer.previousElementSibling; if (!last) return;
    var over = last.getBoundingClientRect().bottom - log.getBoundingClientRect().bottom + 16;
    if (over > 0) log.scrollTop += over;
  }
  log.addEventListener("wheel", function (e) { if (e.deltaY < 0) follow = false; }, { passive: true });
  log.addEventListener("touchmove", function () { follow = false; }, { passive: true });
  log.addEventListener("scroll", function () { if (log.scrollHeight - log.scrollTop - log.clientHeight < 40) follow = true; }, { passive: true });

  var lastT = 0;
  function stamp(t) { if (!lastT || Math.abs(t - lastT) > 5 * 60000) add(el("p", "ts", esc(clock(t)))); lastT = t; }
  var srcN = 0;

  /* ---------- message text: paragraphs, **bold**, and the word stream ---------- */
  function paras(text, emergency) {
    var ps = String(text || "").split(/\n\n+/);
    if (emergency && ps.length === 1) {
      var m = ps[0].match(/^(.+?[.!])\s+(?=[A-Z])/);
      if (m && m[1].length < 170) ps = ["**" + m[1] + "**", ps[0].slice(m[0].length)];
    }
    return ps;
  }
  function inline_(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function staticText(m, text, emergency) { m.innerHTML = paras(text, emergency).map(function (p) { return "<p>" + inline_(p) + "</p>"; }).join(""); }
  function streamText(m, text, emergency, pace) {
    var ps = paras(text, emergency);
    if (reduce) { staticText(m, text, emergency); m.style.animation = "fade .15s both"; return Promise.resolve(); }
    var cad = emergency ? [22, 40, 90] : pace === "film" ? [48, 70, 160] : [26, 50, 110];
    var t = 0, nodes = [];
    ps.forEach(function (p) {
      var pe = el("p"), bold = /^\*\*(.+)\*\*$/.exec(p), host_ = pe;
      if (bold) { host_ = el("b"); pe.appendChild(host_); p = bold[1]; }
      m.appendChild(pe);
      p.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { host_.appendChild(document.createTextNode(part)); return; }
        var w = el("span", "w"); w.textContent = part; w.style.animationDelay = t + "ms"; host_.appendChild(w); nodes.push([w, t]);
        t += cad[0] + (/[,;:]$/.test(part) ? cad[1] : /[.!?]$/.test(part) ? cad[2] : 0);
      });
      t += cad[2];
    });
    // Follow the stream as it grows, then swap the spans for plain text.
    var start = performance.now();
    return new Promise(function (res) {
      (function tick() {
        keep();
        if (performance.now() - start < t + 60) return requestAnimationFrame(tick);
        setTimeout(function () { staticText(m, text, emergency); keep(); res(); }, 400);
      })();
    });
  }

  /* ---------- the trace row: what it is doing, then where the answer came from ---------- */
  function stepsFor(out, userText) {
    var srcs = (out.sources || []).map(function (s) { return typeof s === "string" ? s : s.label; });
    var first = srcs[0] || "", card = [].concat(out.card || [])[0];
    var zip = (String(userText || "").match(/\b\d{5}\b/) || [])[0];
    if (out.lead) return ["Writing the work order…", "Sending it to the office…"];
    if (out.emergency && !out.lead && /^(Safety|Pricing › After)/.test(first)) return [];
    if (out.nothing) return ["Searching Ridgeline's pages…"];
    if (/^Service area/.test(first) || (card && card.type === "area")) return [zip ? "Looking up " + zip + "…" : "Checking the service area…"];
    if (/^Pricing/.test(first)) return ["Looking up the pricing page…"];
    if (/^Hours/.test(first)) return ["Checking office hours…"];
    if (/^Booking/.test(first)) return ["Reading how booking works…"];
    if (/^Safety/.test(first)) return ["Finding the safety steps…"];
    if (srcs.length) return ["Reading Ridgeline's pages…"];
    return null;   // nothing looked up: the mark alone
  }
  function traceEl() {
    var t = el("div", "trace run", '<span class="mk">' + MARK(16, 11) + '</span><span class="lb"></span>');
    t.setAttribute("aria-hidden", "true");
    return t;
  }
  function settleTrace(t, m) {
    t.classList.remove("run", "swap"); t.classList.add("done");
    var list = (m.sources || []).map(function (s) { return typeof s === "string" ? { label: s } : s; });
    var seen = {}; list = list.filter(function (s) { if (seen[s.label]) return false; seen[s.label] = 1; return true; }).slice(0, 3);
    t.removeAttribute("aria-hidden");
    var wrap = el("span", "srcs"), quotes = [];
    if (m.lead) { t.classList.add("keep"); wrap.appendChild(el("span", "act", CHECK + "Sent to the office · capture_lead")); }
    else if (m.nothing) wrap.appendChild(el("span", "nil", "Nothing on that in Ridgeline's pages"));
    if (m.lead) list = [];
    list.forEach(function (s, i) {
      if (i || m.lead || m.nothing) wrap.appendChild(el("span", "dot", "·"));
      var b = el("button", "sc", esc(s.label)); b.type = "button";
      if (s.quote) {
        var id = "rlq" + (++srcN), q = el("div", "qt", "<span>From Ridgeline's pages · " + esc(s.label.split(" › ")[0]) + "</span>“" + esc(s.quote) + "”");
        q.id = id; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", id);
        b.onclick = function () {
          var on = b.getAttribute("aria-expanded") !== "true", turn = t.parentNode;
          turn.querySelectorAll(".sc[aria-controls]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
          turn.querySelectorAll(".qt").forEach(function (x) { x.classList.remove("on"); });
          b.setAttribute("aria-expanded", on); q.classList.toggle("on", on);
          if (on) { var r = q.getBoundingClientRect(), lr = log.getBoundingClientRect(); if (r.bottom > lr.bottom - 8) log.scrollTop += r.bottom - lr.bottom + 12; }
        };
        quotes.push(q);
      } else b.tabIndex = -1;
      wrap.appendChild(b);
    });
    var mk = t.querySelector(".mk"), lb = t.querySelector(".lb");
    if (lb) lb.remove();
    if (!wrap.childNodes.length) { t.classList.add("quiet"); return; }
    t.appendChild(wrap);
    quotes.forEach(function (q) { t.parentNode.insertBefore(q, t.nextSibling); });
    if (mk && !m.lead) mk.style.opacity = ".9";
  }
  function runSteps(t, steps, pace) {
    var lb = t.querySelector(".lb"), min = pace === "film" ? 900 : 650;
    if (pace === "instant") return Promise.resolve();
    return (steps || []).reduce(function (p, label, i) {
      return p.then(function () {
        if (i) { t.classList.add("swap"); return wait(180).then(function () { lb.textContent = label; t.classList.remove("swap"); return wait(min); }); }
        lb.textContent = label; return wait(min);
      });
    }, wait(steps === null ? 350 : steps.length ? 350 : 0));
  }

  /* ---------- cards ---------- */
  var MAP_DOTS = [[30, 16], [18, 39], [42, 72], [58, 15], [86, 11], [61, 44]];
  // Rough compass spots for places outside the ring (the ✕ goes where the town is).
  var OUT_AT = { delaware: [64, 3], powell: [44, 5], "lewis center": [72, 4], "new albany": [104, 24], gahanna: [100, 36], reynoldsburg: [106, 50], pickerington: [104, 66], "canal winchester": [96, 74], groveport: [84, 74], "plain city": [8, 14], marysville: [10, 6], sunbury: [92, 4], galena: [84, 4], granville: [112, 30], newark: [114, 36], lancaster: [108, 74], circleville: [64, 76], "west jefferson": [6, 50], pataskala: [112, 46], johnstown: [108, 16] };
  function cardEl(c, live) {
    if (!c) return null;
    if (c.type === "price") {
      var p = el("div", "card");
      p.innerHTML = '<span class="lab">' + esc(c.tag || "Flat price · from the pricing page") + '</span><div class="amt"><b>' + esc(c.amount) + "</b><small>" + esc(c.unit || "") + "</small></div><h4>" + esc(c.title) + "</h4>" + (c.text ? "<p>" + esc(c.text) + "</p>" : "") +
        (c.href ? '<a class="lk" href="' + esc(c.href) + '" target="_blank" rel="noopener">Pricing page ↗</a>' : "");
      return p;
    }
    if (c.type === "area") {
      var a = el("div", "card area" + (c.in ? "" : " no"));
      var dots = MAP_DOTS.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.6" fill="#5A5F66"/>'; }).join("");
      var o = OUT_AT[String(c.town || "").toLowerCase()] || [100, 70];
      var here = c.in ? '<circle class="pulse" cx="' + c.x + '" cy="' + c.y + '" r="4" fill="' + cfg.accent + '"/><circle cx="' + c.x + '" cy="' + c.y + '" r="3.4" fill="' + cfg.accent + '" stroke="#fff" stroke-width="1.2"/>' : '<path d="M' + (o[0] - 4) + " " + (o[1] - 4) + "l8 8M" + (o[0] + 4) + " " + (o[1] - 4) + 'l-8 8" stroke="#121417" stroke-width="1.6"/>';
      a.innerHTML = '<svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true"><path d="M60 10c17 0 31 6 34 18 3 11-1 26-12 34-9 7-22 9-33 6-12-3-21-11-24-22-3-12 2-25 12-31 6-3 14-5 23-5z" fill="none" stroke="#121417" stroke-width="1"/><path d="M46 8c4 14 2 22 8 30s14 10 14 26" fill="none" stroke="#B9B4A9" stroke-width="1"/><text x="3" y="77" font-family="IBM Plex Mono,monospace" font-size="6.5" fill="#5A5F66" letter-spacing=".5">I-270</text>' + dots + here + "</svg>" +
        "<div><h4>" + esc(c.town) + "</h4>" + (c.sub ? "<p>" + esc(c.sub) + "</p>" : "") + '<span class="st">' + esc(c.status) + "</span></div>";
      return a;
    }
    if (c.type === "form") {
      var f = el("form", "card form"), pf = c.prefill || {}, need = c.fields || ["name", "phone", "town"];
      var towns = ["Columbus", "Upper Arlington", "Grandview Heights", "Bexley", "Dublin", "Hilliard", "Grove City", "Worthington", "Westerville"];
      var nm = need.indexOf("name") >= 0 ? '<label>Name<input name="name" autocomplete="name" required value="' + esc(pf.name) + '"></label>' : "";
      var ph = need.indexOf("phone") >= 0 ? '<label>Phone<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required value="' + esc(pf.phone) + '"></label>' : "";
      f.innerHTML = '<fieldset><span class="lab">Book a visit · sent to the office</span>' +
        (nm && ph ? '<div class="two">' + nm + ph + "</div>" : nm + ph) +
        (need.indexOf("town") >= 0 ? '<label>Town<select name="town" required><option value="">Choose a town</option>' + towns.map(function (t) { return "<option" + (t === pf.town ? " selected" : "") + ">" + t + "</option>"; }).join("") + '<option value="other">Somewhere else</option></select></label>' : "") +
        (need.indexOf("issue") >= 0 ? '<label>What\'s going on<input name="issue" autocomplete="off" placeholder="e.g. slow kitchen drain"></label>' : "") +
        '<button type="submit">Send to the office</button></fieldset>';
      if (!live) f.querySelector("fieldset").disabled = true;
      f.onsubmit = function (e) {
        e.preventDefault();
        var v = function (n) { var i = f.elements[n]; return i ? String(i.value || "").trim() : ""; };
        var parts = [v("name"), v("phone"), v("town") === "other" ? "" : v("town"), v("issue")].filter(Boolean);
        if (!parts.length) return;
        f.querySelector("fieldset").disabled = true; f.dataset.sent = "1";
        submit(parts.join(", "));
      };
      return f;
    }
    return null;
  }
  // When the visitor answers in a sentence, write what was read into the open form, then close it.
  function fillForm(f, slots) {
    if (!f || !slots || f.dataset.sent) return Promise.resolve();
    var towns = [].slice.call(f.querySelectorAll("select option")).map(function (o) { return o.textContent; });
    var jobs = [["name", slots.name], ["phone", slots.phone], ["town", slots.town && towns.indexOf(slots.town) >= 0 ? slots.town : ""]].filter(function (j) { return j[1] && f.elements[j[0]] && !f.elements[j[0]].value; });
    return jobs.reduce(function (p, j, i) {
      return p.then(function () { var inp = f.elements[j[0]]; inp.value = j[1]; inp.classList.remove("fillin"); void inp.offsetWidth; inp.classList.add("fillin"); return wait(reduce ? 0 : 140); });
    }, Promise.resolve());
  }

  /* ---------- quick replies (docked above the input) ---------- */
  function setQuick(list, animate) {
    sug.innerHTML = "";
    (list || []).forEach(function (c, i) {
      var b;
      if (typeof c === "object" && c.href) { b = el("a", "chip tel", PHONE_ICO + esc(c.label)); b.href = c.href; }
      else { var label = typeof c === "object" ? c.label : c; b = el("button", "chip", esc(label)); b.type = "button"; b.onclick = function () { submit(label); }; }
      if (animate && !reduce) { b.classList.add("in"); b.style.animationDelay = i * 40 + "ms"; }
      sug.appendChild(b);
    });
    fit();
  }

  function ticket(lead, t, animate) {
    var em = lead.urgency === "emergency", cb = lead.urgency === "callback";
    var e = el("div", "ticket" + (em ? " em" : "") + (animate && !reduce ? " print" : ""));
    var rows = [["Name", lead.name], ["Phone", lead.phone], ["Town", lead.city + (lead.hood && lead.hood !== lead.city ? " · " + lead.hood : "")], ["Note", lead.issue]].filter(function (r) { return r[1]; });
    e.innerHTML = '<div class="t mono"><span>' + (em ? "Emergency · on-call plumber" : cb ? "Callback · office" : "Work order · office") + "</span><span>" + esc(lead.id) + "</span></div>" +
      "<b>" + (em ? "Paged. Expect a call within 10 minutes." : cb ? "Someone will call you back." : "Sent. The office will text you a window.") + "</b>" +
      (rows.length ? "<dl>" + rows.map(function (r, i) { var s = animate ? ' style="animation-delay:' + (200 + i * 60) + 'ms"' : ""; return '<dt class="mono"' + s + ">" + r[0] + "</dt><dd" + s + ">" + esc(r[1]) + "</dd>"; }).join("") + "</dl>" : "") +
      '<div class="ok mono">' + CHECK + "Sent to the office · " + esc(clock(t).toLowerCase().replace(/ et$/, " ET")) + "</div>";
    return e;
  }
  function callBtn(kind) {
    var cur = pin.querySelector(".call");
    if (cur && cur.dataset.kind === kind) return;
    pin.innerHTML = "";
    var a = el("a", "call", PHONE_ICO + (kind === "gas" ? "Leave the house · Call 911" : "Call the on-call plumber · " + esc(cfg.phone)));
    a.href = kind === "gas" ? "tel:911" : tel; a.dataset.kind = kind;
    pin.appendChild(a);
  }
  var EM = /shut off the main|turn off the main|main water valve|valve behind the toilet|leave the house/i;
  function sos(on, kind) { panel.classList.toggle("sos", on); sub.textContent = on ? (kind === "gas" ? "Gas smell · get everyone outside" : "Emergency · on-call plumber") : SUB; if (on) callBtn(kind || "water"); else pin.innerHTML = ""; }

  /* ---------- turns ---------- */
  function introEl() {
    var w = el("div", "intro");
    w.innerHTML = '<span class="mk">' + MARK(34, 22) + "</span><h3>Ask Ridgeline</h3><p>" + esc(cfg.greeting) + '</p><ul class="starts">' +
      cfg.chips.map(function (c) { return '<li><button type="button">' + (/ceiling|flood|burst|emergency|gas/i.test(c) ? '<span><i class="em" aria-hidden="true"></i>' : "<span>") + esc(c) + "</span>" + CHEV + "</button></li>"; }).join("") + "</ul>";
    [].slice.call(w.querySelectorAll(".starts button")).forEach(function (b, i) { b.onclick = function () { submit(cfg.chips[i]); }; });
    return w;
  }
  function botStatic(m, liveCard) {
    var w = el("div", "turn b");
    var t = traceEl(); w.appendChild(t);
    var mm = el("div", "m"); staticText(mm, m.content, m.emergency); w.appendChild(mm);
    add(w); settleTrace(t, m);
    [].concat(m.card || []).forEach(function (c) { var ce = cardEl(c, liveCard); if (ce) w.appendChild(ce); });
    return w;
  }
  function userTurn(m, animate) {
    stamp(m.t || Date.now());
    var w = el("div", "turn u" + (animate && !reduce ? " in" : "")); w.appendChild(el("div", "m")).textContent = m.content;
    return add(w);
  }
  function render() {
    log.innerHTML = ""; lastT = 0; anchor = null; sos(false); log.appendChild(spacer);
    if (!history.length) { add(introEl()); setQuick(null); return; }
    var lastBot = -1;
    history.forEach(function (m, i) { if (m.role === "assistant") lastBot = i; });
    history.forEach(function (m, i) {
      if (m.lead) { var bs = log.querySelectorAll(".turn.b"), tw = bs[bs.length - 1]; if (tw) tw.appendChild(ticket(m.lead, m.t, false)); return; }
      if (m.role === "user") userTurn(m, false); else { stamp(m.t || Date.now()); botStatic(m, i === lastBot); }
      if (m.role === "assistant" && (m.emergency || (!scriptedMode && EM.test(m.content)))) sos(true, m.gas ? "gas" : "water");
    });
    var last = history[lastBot];
    setQuick(last && (lastBot === history.length - 1 || history[history.length - 1].lead) ? last.chips : null);
    fit(); log.scrollTop = log.scrollHeight;
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(history)); } catch (e) {} }

  // Floating panel: full screen on phones, with the page behind locked (iOS-safe) and its scroll restored.
  var lockY = 0, locked = false, opener = null;
  function lock(on) {
    var b = document.body, h = document.documentElement;
    if (on && !locked) {
      lockY = window.scrollY; locked = true;
      h.style.overflow = "hidden"; b.style.position = "fixed"; b.style.top = -lockY + "px"; b.style.left = "0"; b.style.right = "0";
    } else if (!on && locked) {
      locked = false; h.style.overflow = ""; b.style.position = ""; b.style.top = ""; b.style.left = ""; b.style.right = "";
      var se = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, lockY); h.style.scrollBehavior = se;
    }
  }
  function toggle(on) {
    if (inline) return;
    if (on) opener = document.activeElement;
    panel.classList.toggle("on", on); if (launch) launch.style.display = on ? "none" : "";
    lock(on && matchMedia("(max-width: 520px)").matches);
    if (on) setTimeout(function () { fit(); input.focus({ preventScroll: true }); }, 150);
    else if (launch) launch.focus({ preventScroll: true });
    else if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  if (launch) launch.onclick = function () { toggle(true); };
  $(".x").onclick = function () { toggle(false); };
  root.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  sw.onclick = function () { var on = sw.getAttribute("aria-checked") !== "true"; sw.setAttribute("aria-checked", on); panel.classList.toggle("explain", on); fit(); };
  input.addEventListener("input", function () { send.disabled = !input.value.trim(); });

  var scripted = null;
  function getResponder() {
    if (!scriptedMode) return Promise.resolve(null);
    if (scripted) return Promise.resolve(scripted);
    return new Promise(function (res) {
      if (window.RidgelineScripted) return res(scripted = window.RidgelineScripted);
      var s = document.createElement("script"); s.src = cfg.script || base + "/scripted.js";
      s.onload = function () { res(scripted = window.RidgelineScripted); }; document.head.appendChild(s);
    });
  }

  var busy = false;
  function submit(text, opts) {
    text = String(text || "").trim(); opts = opts || {};
    if (!text || busy) return Promise.resolve(null);
    input.placeholder = "Ask about prices, area or a problem";
    if (opts.now && opts.now !== convNow) { convNow = opts.now; convStart = Date.now(); }
    var pace = opts.pace || "typed";
    busy = true; send.disabled = true;
    setQuick(null);
    var intro = log.querySelector(".intro");
    if (intro) intro.classList.add("gone");
    var um = { role: "user", content: text.slice(0, 600), t: now() };
    history.push(um);
    // The intro fades out first, then leaves, so the question can be pinned near the top.
    var go = (intro && !reduce ? wait(200) : Promise.resolve()).then(function () { if (intro) intro.remove(); });
    var ub, w, t, turns, openForm = log.querySelector(".form:not([data-sent]) fieldset:not([disabled])");
    return go.then(function () {
      ub = userTurn(um, true); save();
      anchor = ub; follow = true; fit();
      var target = ub.offsetTop - 20;
      if (pace === "instant" || reduce) log.scrollTop = target; else log.scrollTo({ top: target, behavior: "smooth" });
      window.dispatchEvent(new CustomEvent("ridgeline:user", { detail: { text: text, replay: !!opts.replay } }));
      w = el("div", "turn b"); t = traceEl(); w.appendChild(t);
      turns = history.filter(function (m) { return !m.lead; }).map(function (m) { return { role: m.role, content: m.content }; });
      return wait(pace === "instant" ? 0 : 160);
    }).then(function () {
      add(w);
      return getResponder().then(function (r) {
        if (r) return r.respond(turns, convNow ? { now: convNow } : undefined);
        return fetch(cfg.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: turns }) })
          .then(function (x) { return x.json(); });
      }).catch(function () {
        return { reply: "Sorry, I couldn't connect. You can reach us any time at " + cfg.phone + "." };
      });
    }).then(function (out) {
      var steps = stepsFor(out, text);
      if (out.redact) { um.content = um.content.replace(/\b(?:\d[ -]?){9,15}(\d{4})\b/g, "•••• $1"); ub.querySelector(".m").textContent = um.content; }
      var emergencyNow = !!out.emergency || (!scriptedMode && EM.test(out.reply || ""));
      if (emergencyNow) sos(true, out.gas ? "gas" : "water");
      var bm = { role: "assistant", content: out.reply, t: Date.now(), sources: out.sources || [], action: out.action || null, chips: out.chips || [], card: out.card || null, emergency: emergencyNow, gas: !!out.gas, nothing: !!out.nothing, lead: !!out.lead };
      bm.t = now();
      return runSteps(t, steps, pace).then(function () {
        return fillForm(openForm && openForm.parentNode, out.slots);
      }).then(function () {
        var prev = log.querySelectorAll(".form fieldset:not([disabled])");
        [].forEach.call(prev, function (f) { f.disabled = true; });
        var mm = el("div", "m"); w.appendChild(mm);
        var streamed = pace === "instant" ? (staticText(mm, out.reply, emergencyNow), Promise.resolve()) : streamText(mm, out.reply, emergencyNow, pace);
        // The source settles in as the words start, so the answer reads with its citation.
        setTimeout(function () { settleTrace(t, bm); keep(); }, pace === "instant" ? 0 : 120);
        return streamed.then(function () { return bm; });
      }).then(function (bm) {
        history.push(bm);
        var gap = pace === "instant" ? 0 : 120;
        return wait(gap).then(function () {
          [].concat(out.card || []).forEach(function (c) { var ce = cardEl(c, true); if (ce) { if (pace !== "instant") ce.classList.add("enter"); w.appendChild(ce); } });
          keep();
          live.textContent = out.reply;
          if (out.lead) {
            history.push({ lead: out.lead, t: now() });
            return wait(pace === "instant" ? 0 : 200).then(function () {
              w.appendChild(ticket(out.lead, now(), pace !== "instant")); keep();
              window.dispatchEvent(new CustomEvent("ridgeline:lead", { detail: out.lead }));
              return wait(pace === "instant" ? 0 : 480);
            });
          }
        }).then(function () {
          setQuick(bm.chips, pace !== "instant"); keep();
          window.dispatchEvent(new CustomEvent("ridgeline:reply", { detail: { reply: out.reply, sources: bm.sources, action: bm.action, emergency: bm.emergency, card: bm.card } }));
          save(); busy = false; send.disabled = !input.value.trim();
          if (!inline && !opts.replay) input.focus({ preventScroll: true });
          // A message sent while this reply was still arriving goes out now.
          if (queued) { var qv = queued; queued = ""; setTimeout(function () { submit(qv); }, 250); }
          return out;
        });
      });
    });
  }
  var queued = "";
  form.onsubmit = function (e) {
    e.preventDefault(); var v = input.value; if (!v.trim()) return;
    input.value = ""; send.disabled = true;
    if (busy) { queued = (queued ? queued + " " : "") + v.trim(); input.placeholder = "Sending when this reply finishes…"; return; }
    submit(v);
  };
  window.addEventListener("resize", function () { fit(); });
  render();
  if (cfg.open) toggle(true);
  window.RidgelineChat = {
    open: function () { toggle(true); }, close: function () { toggle(false); }, send: submit,
    busy: function () { return busy; }, history: function () { return history.slice(); },
    draft: function (v) { input.value = v || ""; input.scrollLeft = input.scrollWidth; send.disabled = !input.value.trim(); },
    reset: function () { history = []; convNow = null; queued = ""; save(); render(); }
  };
})();
