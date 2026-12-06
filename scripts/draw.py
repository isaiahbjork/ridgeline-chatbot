"""Draws the two static SVGs in site/index.html (the 24-hour ring and the architecture diagram) between their
<!--NAME-->...<!--/NAME--> markers. Re-run after changing the geometry:  python3 scripts/draw.py"""
import math, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "site/index.html"
CO = "#6F87F5"      # cobalt, lifted for an ink background
SIG = "#FFC82E"


def pt(cx, cy, r, hour):
    a = math.radians(hour / 24 * 360 - 90)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def arc(cx, cy, r, h0, h1):
    x0, y0 = pt(cx, cy, r, h0); x1, y1 = pt(cx, cy, r, h1)
    large = 1 if (h1 - h0) / 24 * 360 > 180 else 0
    return f"M{x0:.1f} {y0:.1f}A{r} {r} 0 {large} 1 {x1:.1f} {y1:.1f}"


def ring():
    cx, cy = 260, 214
    s = ['<svg viewBox="0 0 520 428" role="img" aria-labelledby="ring-t"><title id="ring-t">A 24-hour clock. Ridgeline\'s office '
         'answers 7 a.m. to 6 p.m. on weekdays and 8 a.m. to 2 p.m. on Saturday; the chat answers all 24 hours. The three sample '
         'conversations sit at 2 a.m. (ceiling leak), 10 a.m. (out of the area) and 2 p.m. (drain price).</title>']
    for h in range(24):
        major = h % 6 == 0
        x0, y0 = pt(cx, cy, 182 if major else 186, h); x1, y1 = pt(cx, cy, 194, h)
        s.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="rgba(255,255,255,{.7 if major else .32})" stroke-width="{1.6 if major else 1}"/>')
    for h, lab in ((0, "MIDNIGHT"), (6, "6 AM"), (12, "NOON"), (18, "6 PM")):
        x, y = pt(cx, cy, 210, h)
        anchor = "middle" if h in (0, 12) else ("start" if h == 6 else "end")
        dy = -4 if h == 0 else (12 if h == 12 else 4)
        s.append(f'<text x="{x:.1f}" y="{y + dy:.1f}" text-anchor="{anchor}" class="rl-t">{lab}</text>')
    # the chat: all 24 hours
    s.append(f'<circle cx="{cx}" cy="{cy}" r="170" fill="none" stroke="{SIG}" stroke-width="3"/>')
    # office: weekdays 7-18, Saturday 8-14
    s.append(f'<circle cx="{cx}" cy="{cy}" r="146" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="16"/>')
    s.append(f'<path class="arc" d="{arc(cx, cy, 146, 7, 18)}" fill="none" stroke="{CO}" stroke-width="16"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="124" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>')
    s.append(f'<path class="arc" d="{arc(cx, cy, 124, 8, 14)}" fill="none" stroke="{CO}" stroke-opacity=".6" stroke-width="6"/>')
    # the three sample conversations
    for h, lab, anchor, dx in ((2, "2 AM · CEILING LEAK", "start", 14), (10, "10 AM · DELAWARE", "start", 14), (14, "2 PM · DRAIN PRICE", "end", -14)):
        x, y = pt(cx, cy, 170, h)
        s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7" fill="{SIG}" stroke="#121417" stroke-width="3"/>')
        s.append(f'<text x="{x + dx:.1f}" y="{y + 4:.1f}" text-anchor="{anchor}" class="rl-t rl-s">{lab}</text>')
    s.append(f'<text x="{cx}" y="{cy - 6}" text-anchor="middle" class="rl-big">24</text>')
    s.append(f'<text x="{cx}" y="{cy + 22}" text-anchor="middle" class="rl-t rl-y">HOURS OF CHAT</text>')
    s.append(f'<text x="{cx}" y="{cy + 40}" text-anchor="middle" class="rl-t rl-c">11 H OFFICE · WEEKDAY</text>')
    s.append("</svg>")
    return "".join(s)


# Architecture: nodes (key, title, sub, x, y, w) for the wide and the tall layout.
NODES = [
    ("v", "Visitor", "on the Ridgeline site"),
    ("w", "widget.js", "Shadow DOM · one tag"),
    ("a1", "/api/chat", "Node server · key stays here"),
    ("a2", "Retrieval", "14 sections of Ridgeline's pages"),
    ("a3", "Claude", "Anthropic Messages API"),
    ("a4", "capture_lead", "tool call · strict schema"),
    ("b1", "scripted.js", "rules in the browser"),
    ("b2", "ridgeline:lead", "the same lead event"),
    ("d", "Dispatch", "SMS · email · CRM webhook"),
]
WIDE = {"v": (0, 158), "w": (214, 158), "a1": (470, 44), "a2": (686, 44), "a3": (902, 44), "a4": (1118, 44),
        "b1": (470, 272), "b2": (902, 272), "d": (1118, 158)}
W_W, W_H = 196, 64
TALL = {"v": (92, 0), "w": (92, 92), "a1": (0, 206), "a2": (0, 296), "a3": (0, 386), "a4": (0, 476),
        "b1": (190, 206), "b2": (190, 476), "d": (92, 590)}
T_W, T_H = 170, 62


def diagram(layout, nw, nh, vb, tall):
    c = {k: (x + nw / 2, y + nh / 2) for k, (x, y) in layout.items()}
    L = {k: (x, y + nh / 2) for k, (x, y) in layout.items()}
    Rr = {k: (x + nw, y + nh / 2) for k, (x, y) in layout.items()}
    T = {k: (x + nw / 2, y) for k, (x, y) in layout.items()}
    B = {k: (x + nw / 2, y + nh) for k, (x, y) in layout.items()}
    if not tall:
        vw = f"M{Rr['v'][0]} {Rr['v'][1]}H{L['w'][0]}"
        p_ask = f"{vw}M{Rr['w'][0]} {Rr['w'][1]}H{Rr['w'][0] + 24}V{L['a1'][1]}H{L['a1'][0]}M{Rr['a1'][0]} {Rr['a1'][1]}H{L['a2'][0]}M{Rr['a2'][0]} {Rr['a2'][1]}H{L['a3'][0]}"
        p_lead = f"M{Rr['a3'][0]} {Rr['a3'][1]}H{L['a4'][0]}M{B['a4'][0]} {B['a4'][1]}V{T['d'][1]}"
        g_ask = f"{vw}M{Rr['w'][0]} {Rr['w'][1]}H{Rr['w'][0] + 24}V{L['b1'][1]}H{L['b1'][0]}"
        g_lead = f"M{Rr['b1'][0]} {Rr['b1'][1]}H{L['b2'][0]}M{Rr['b2'][0]} {Rr['b2'][1]}H{c['d'][0] + 30}V{B['d'][1]}"
        # continuous routes for the travelling dot
        r_p_ask = f"M{Rr['v'][0]} {Rr['v'][1]}H{Rr['w'][0] + 24}V{L['a1'][1]}H{L['a3'][0] + nw / 2}"
        r_p_lead = f"M{L['a3'][0] + nw / 2} {L['a3'][1]}H{c['a4'][0]}V{T['d'][1]}"
        r_g_ask = f"M{Rr['v'][0]} {Rr['v'][1]}H{Rr['w'][0] + 24}V{L['b1'][1]}H{c['b1'][0]}"
        r_g_lead = f"M{c['b1'][0]} {L['b1'][1]}H{c['d'][0] + 30}V{B['d'][1]}"
    else:
        vw = f"M{B['v'][0]} {B['v'][1]}V{T['w'][1]}"
        mid = B['w'][1] + 28
        p_ask = f"{vw}M{B['w'][0]} {B['w'][1]}V{mid}H{T['a1'][0]}V{T['a1'][1]}M{B['a1'][0]} {B['a1'][1]}V{T['a2'][1]}M{B['a2'][0]} {B['a2'][1]}V{T['a3'][1]}"
        p_lead = f"M{B['a3'][0]} {B['a3'][1]}V{T['a4'][1]}M{B['a4'][0]} {B['a4'][1]}V{T['d'][1] - 26}H{c['d'][0] - 20}V{T['d'][1]}"
        g_ask = f"{vw}M{B['w'][0]} {B['w'][1]}V{mid}H{T['b1'][0]}V{T['b1'][1]}"
        g_lead = f"M{B['b1'][0]} {B['b1'][1]}V{T['b2'][1]}M{B['b2'][0]} {B['b2'][1]}V{T['d'][1] - 26}H{c['d'][0] + 20}V{T['d'][1]}"
        r_p_ask = f"M{B['v'][0]} {B['v'][1]}V{mid}H{T['a1'][0]}V{c['a3'][1]}"
        r_p_lead = f"M{c['a3'][0]} {c['a3'][1]}V{T['d'][1] - 26}H{c['d'][0] - 20}V{T['d'][1]}"
        r_g_ask = f"M{B['v'][0]} {B['v'][1]}V{mid}H{T['b1'][0]}V{c['b1'][1]}"
        r_g_lead = f"M{c['b1'][0]} {c['b1'][1]}V{T['d'][1] - 26}H{c['d'][0] + 20}V{T['d'][1]}"
    s = [f'<svg class="dg {"tall" if tall else "wide"}" viewBox="{vb}" aria-hidden="true">',
         '<defs><marker id="ah{0}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>'.format("t" if tall else "w"),
         f'<g class="edge prod"><path d="{p_ask}"/><path d="{p_lead}"/></g>',
         f'<g class="edge page"><path d="{g_ask}"/><path d="{g_lead}"/></g>',
         f'<path class="route" data-r="prod-ask" d="{r_p_ask}"/><path class="route" data-r="prod-lead" d="{r_p_lead}"/>',
         f'<path class="route" data-r="page-ask" d="{r_g_ask}"/><path class="route" data-r="page-lead" d="{r_g_lead}"/>']
    if not tall:
        s.append(f'<text class="lane prod" x="{L["a1"][0]}" y="{layout["a1"][1] - 14}">PRODUCTION · CLAUDE</text>')
        s.append(f'<text class="lane page" x="{L["b1"][0]}" y="{layout["b1"][1] + nh + 24}">THIS PAGE · SCRIPTED</text>')
    else:
        s.append(f'<text class="lane prod" x="0" y="{layout["a1"][1] - 10}">PRODUCTION</text>')
        s.append(f'<text class="lane page" x="{layout["b1"][0]}" y="{layout["b1"][1] - 10}">THIS PAGE</text>')
    for k, title, sub in NODES:
        x, y = layout[k]
        grp = "prod" if k.startswith("a") else "page" if k.startswith("b") else "both"
        s.append(f'<g class="node {grp}" data-k="{k}" transform="translate({x} {y})"><rect width="{nw}" height="{nh}" rx="2"/>'
                 f'<text class="nt" x="14" y="{26 if not tall else 25}">{title}</text><text class="ns" x="14" y="{46 if not tall else 44}">{sub}</text></g>')
    s.append('<circle class="dot" r="6" cx="-20" cy="-20"/></svg>')
    return "".join(s)


html = PAGE.read_text()
for name, svg in (("RING", ring()), ("DIAGRAM", diagram(WIDE, W_W, W_H, "-2 0 1320 360", False) + diagram(TALL, T_W, T_H, "-2 -2 364 656", True))):
    html, n = re.subn(rf"<!--{name}-->.*?<!--/{name}-->", lambda m: f"<!--{name}-->{svg}<!--/{name}-->", html, flags=re.S)
    assert n == 1, name
PAGE.write_text(html)
print("drew ring + diagram")
