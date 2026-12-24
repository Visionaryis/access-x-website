{
const $ = (id) => document.getElementById(id);
const GOLD = "#b07b14", NAVY = "#0a1a4a", BLUE = "#0a35d6", CREAM = "#fdf3e4";

/* ---------- Banknote-style weave: a ring of evenly shifted waves around 0,0 ---------- */
function rosette(R, inner, petals, lines) {
  const mid = (R + inner) / 2, half = (R - inner) / 2, n = Math.max(240, petals * 16), out = [];
  for (let k = 0; k < lines; k++) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = mid + half * Math.sin(petals * a + (k / lines) * Math.PI * 2); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    out.push(pts);
  }
  return out;
}
const toPath = (pts, x = 0, y = 0) => "M" + pts.map((p) => (p[0] + x).toFixed(1) + " " + (p[1] + y).toFixed(1)).join("L") + "Z";

/* ---------- Hero: one story in three parts (1000 x 640 space, times in seconds) ----------
   1 Own:  scattered contacts gather, duplicates merge, your network takes shape
   2 Earn: you refer people into the bank and Access Credits come back
   3 Meet: you redeem credits, the other network opens and new people meet you */
const B = [500, 320], ME = 5, STACK = [226, 246];
const G = [[70, 250], [135, 130], [190, 205], [262, 92], [150, 345], [240, 310], [95, 430], [185, 465], [300, 415], [255, 555], [140, 555], [338, 200], [352, 325], [318, 480]];
const N = G.map(([x, y]) => [1000 - x, 640 - y]);
const E = [[0, 2], [1, 2], [2, 3], [2, 5], [0, 4], [4, 5], [4, 7], [6, 7], [7, 10], [7, 9], [7, 8], [5, 12], [8, 12], [3, 11], [11, 2], [8, 13], [9, 13], [0, 6]];
const BIG = new Set([2, 7]);
const SRC = [["LinkedIn", 150, 95], ["Gmail", 470, 120], ["WhatsApp", 810, 110], ["Calendar", 845, 470], ["Phone", 505, 545], ["Notes", 130, 520]];
const ENDS = [4.6, 9.4, 16], FADE = .7, HOLD = [4.3, 9.1, 15];
const REFER = [[3, 11], [8, 12], [9, 13]];             // who you refer, and their way to the bank
const MEET = [[13, 7], [11, 2], [12, 5]];              // the way out of the bank, and who you meet
// two copies of each contact start out scattered around the apps they live in
const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const DOTS = G.flatMap((g, i) => [0, 1].map((c) => { const k = i * 2 + c, s = SRC[k % SRC.length], a = rnd(k) * 6.28, d = 48 + rnd(k + 50) * 78; return { i, x: Math.min(965, Math.max(35, s[1] + d * 1.25 * Math.cos(a))), y: Math.min(610, Math.max(30, s[2] + d * Math.sin(a))), w: rnd(k + 90) }; }));
const cv = $("net"), cx = cv.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let L = null, scale = 1, dpr = 1, clock = still ? HOLD[2] : 0, last = performance.now(), paused = still, shown = true, stage = -1;

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const line = (g, pts) => { g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.stroke(); };
const dot = (x, y, r, fill, edge, w) => { cx.beginPath(); cx.arc(x, y, Math.max(0, r), 0, 7); if (fill) { cx.fillStyle = fill; cx.fill(); } if (edge) { cx.strokeStyle = edge; cx.lineWidth = w; cx.stroke(); } };

// the engraving is drawn once per size, then only faded in and out
function layer(paint) { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const g = c.getContext("2d"); g.scale(scale * dpr, scale * dpr); paint(g); return c; }
function weave(x, col) {
  return layer((g) => { g.translate(x, 320); g.strokeStyle = col; g.lineWidth = Math.max(.55, .45 / scale);
    for (const [R, r, n, k, a] of [[304, 262, 40, 8, .42], [262, 178, 14, 14, .34], [178, 60, 8, 14, .26]]) { g.globalAlpha = a; rosette(R, r, n, k).forEach((c) => line(g, c)); } });
}
function build() {
  L = { gold: weave(318, GOLD), navy: weave(682, NAVY), bank: layer((g) => {
    g.translate(...B); g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.fill();
    g.strokeStyle = BLUE; g.lineWidth = Math.max(.9, .5 / scale); g.globalAlpha = .85; rosette(98, 60, 18, 9).forEach((c) => line(g, c));
    g.globalAlpha = 1; g.fillStyle = BLUE; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `500 ${Math.min(31, Math.max(23, 11 / scale))}px Newsreader, Georgia, serif`; g.fillText("Referral", 0, -12); g.fillText("bank", 0, 13); }) };
}
function put(c, a) { if (a <= 0) return; cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = a; cx.drawImage(c, 0, 0); cx.restore(); }

function along(p, f) {
  const d = []; let sum = 0; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); d.push(l); sum += l; }
  let s = clamp(f) * sum; for (let i = 0; i < d.length; i++) { if (s <= d[i] || i === d.length - 1) { const k = Math.min(1, s / d[i]); return { x: p[i][0] + (p[i + 1][0] - p[i][0]) * k, y: p[i][1] + (p[i + 1][1] - p[i][1]) * k, i }; } s -= d[i]; }
}
function trail(p, f, col, w) { const q = along(p, f); cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = cx.lineJoin = "round"; line(cx, [...p.slice(0, q.i + 1), [q.x, q.y]]); return q; }
/* An Access Credit: a gold coin marked AC, never smaller than 28px across on screen */
function coin(x, y) {
  const r = Math.max(27, 14 / scale);
  dot(x, y, r, "#e3b04b", "#6e4a05", r * .08); dot(x, y, r * .82, null, "#6e4a05", r * .045);
  cx.fillStyle = "#3d2800"; cx.font = `700 ${r * .86}px Figtree, sans-serif`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("AC", x, y + r * .05);
}
/* A meeting: two circles that overlap, the whole picture in miniature */
function meeting(x, y, k) {
  const r = Math.max(23, 9.5 / scale) * Math.min(1, k * 1.15), g = r * (1.7 - 1.12 * k);
  dot(x, y, r * 2.15, CREAM, BLUE, Math.max(2, 1 / scale)); dot(x - g, y, r, "#d49a2c"); dot(x + g, y, r, NAVY);
  if (g < r) { cx.save(); cx.beginPath(); cx.arc(x - g, y, r, 0, 7); cx.clip(); dot(x + g, y, r, BLUE); cx.restore(); }
}
function chip(x, y, txt, a, col) {
  if (a <= 0) return; const fs = Math.max(20, 12 / scale); cx.globalAlpha = a; cx.font = `600 ${fs}px Figtree, sans-serif`; cx.textAlign = "center"; cx.textBaseline = "middle";
  const w = cx.measureText(txt).width + fs * 1.1, h = fs * 1.65, X = Math.max(w / 2 + 4, Math.min(996 - w / 2, x));
  cx.fillStyle = col || "#fff"; cx.fillRect(X - w / 2, y - h / 2, w, h); if (!col) { cx.strokeStyle = NAVY; cx.lineWidth = 1 / scale; cx.strokeRect(X - w / 2, y - h / 2, w, h); }
  cx.fillStyle = col ? "#fff" : NAVY; cx.fillText(txt, X, y + 1); cx.globalAlpha = 1;
}

/* The attribution ledger under the bank: who referred whom, the attribution received, then the credit redeemed */
const ROLE = { "Access partner": "#c98f1f", "Investor": NAVY, "Seeker": BLUE };
const ENTRIES = [["Access partner", "Investor"], ["Investor", "Seeker"], ["Seeker", "Access partner"]];
function person(x, y, r, col) {
  dot(x, y, r, col, "#fff", 2.5); cx.save(); cx.beginPath(); cx.arc(x, y, r - 1.5, 0, 7); cx.clip();
  dot(x, y - r * .22, r * .34, "#fff"); dot(x, y + r * .82, r * .62, "#fff"); cx.restore();
}
function mark3(x, y, r, got, used) {                 // empty, then a gold credit, then a blue tick
  dot(x, y, r, "#fff", "#0a1a4a59", 2); if (got > 0) { dot(x, y, r * got, "#e3b04b", "#6e4a05", r * .13); if (r > 15 && got === 1 && !used) { cx.fillStyle = "#3d2800"; cx.font = `700 ${r * .9}px Figtree, sans-serif`; cx.textAlign = "center"; cx.fillText("AC", x, y + 1); } }
  if (used > 0) { dot(x, y, r * used * (1 + .3 * Math.sin(used * Math.PI)), BLUE); cx.strokeStyle = "#fff"; cx.lineWidth = r * .26; cx.lineCap = cx.lineJoin = "round"; line(cx, [[x - r * .43, y], [x - r * .1, y + r * .33], [x + r * .46, y - r * .33]]); }
}
function ledger(a, rows) {
  if (a <= 0) return; const y = 456, hh = 36, rh = 48, small = scale < .56, fs = small ? 11 / scale : Math.max(19, 11.5 / scale);
  cx.font = `600 ${fs}px Figtree, sans-serif`; const w = small ? 66 + Math.max(...ENTRIES.map((e) => cx.measureText(e.join(" → ")).width)) : 316, x = B[0] - w / 2;   // on phones the box fits its longest line
  const used = rows.some((r) => r[1] > .5);
  cx.globalAlpha = a; cx.strokeStyle = BLUE; cx.lineWidth = Math.max(3, 1.3 / scale); line(cx, [[B[0], 418], [B[0], y]]);
  cx.fillStyle = "#fff"; cx.fillRect(x, y, w, hh + rh * 3); cx.fillStyle = NAVY; cx.fillRect(x, y, w, hh); cx.strokeStyle = NAVY; cx.lineWidth = Math.max(2, 1 / scale); cx.strokeRect(x, y, w, hh + rh * 3);
  cx.textBaseline = "middle"; cx.fillStyle = "#fff"; cx.font = `600 ${small ? fs : 21}px Figtree, sans-serif`; cx.textAlign = "center";
  cx.fillText(!small ? "Attribution ledger" : used ? "Credits redeemed" : rows[0][0] > .5 ? "Attribution received" : "Attribution ledger", B[0], y + hh / 2 + 1);
  rows.forEach(([k, u], i) => { const [from, to] = ENTRIES[i], cy = y + hh + rh * (i + .5);
    if (i) { cx.globalAlpha = a * .22; cx.strokeStyle = NAVY; cx.lineWidth = 1.5; line(cx, [[x + 8, cy - rh / 2], [x + w - 8, cy - rh / 2]]); }
    cx.globalAlpha = a * (.3 + .7 * k);
    if (small) { mark3(x + 27, cy, 17, k, u); cx.fillStyle = NAVY; cx.font = `600 ${fs}px Figtree, sans-serif`; cx.textAlign = "left"; cx.fillText(`${from} → ${to}`, x + 52, cy + 1); return; }
    person(x + 40, cy, 14, ROLE[to]); person(x + 22, cy, 14, ROLE[from]);
    cx.textAlign = "left"; cx.fillStyle = NAVY; cx.font = `600 ${fs}px Figtree, sans-serif`; cx.fillText(`${from} → ${to}`, x + 63, cy - 10);
    if (k <= 0) return; cx.globalAlpha = a * k; cx.fillStyle = u > .5 ? BLUE : "#7a5306"; cx.font = `500 ${fs * .92}px Figtree, sans-serif`; cx.fillText(u > .5 ? "Credit redeemed" : "Attribution received", x + 63, cy + 12); mark3(x + w - 20, cy + 11, 10, k, u); });
  cx.globalAlpha = 1;
}

function draw(t) {
  if (!L) return;
  const p = (a, b) => ease(clamp((t - a) / (b - a))), fade = 1 - clamp((t - (ENDS[2] - FADE)) / FADE);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  const open = p(9.9, 12.6), out = fade < 1 ? fade : 1;
  put(L.gold, (.16 + .84 * p(2.3, 4)) * out + .16 * (1 - out)); put(L.navy, (.16 + .84 * open) * out + .16 * (1 - out));
  cx.globalAlpha = 1;

  // the other network: a faint outline until you redeem credit
  const nv = (.2 + .8 * open) * p(3.6, 4.6) * out;
  cx.globalAlpha = nv; cx.strokeStyle = NAVY; cx.lineWidth = Math.max(1.5, .9 / scale);
  for (const [a, b] of E) line(cx, [N[a], N[b]]); for (const i of [11, 12, 13]) line(cx, [N[i], B]);
  N.forEach((q, i) => dot(q[0], q[1], BIG.has(i) ? 14 : 8, NAVY)); cx.globalAlpha = 1;

  // your network
  const web = p(2.7, 3.9) * out; cx.strokeStyle = GOLD; cx.lineWidth = Math.max(1.6, 1 / scale);
  if (web > 0) { cx.globalAlpha = web; for (const [a, b] of E) trail([G[a], G[b]], web, GOLD, cx.lineWidth); for (const i of [11, 12, 13]) trail([G[i], B], p(3.7, 4.6), GOLD, cx.lineWidth); cx.globalAlpha = 1; }
  SRC.forEach(([n, x, y], i) => chip(x, y, n, clamp(t / .4) * (1 - p(1.5 + i * .1, 2.3 + i * .1))));
  cx.globalAlpha = t < .4 ? clamp(t / .4) : out;
  DOTS.forEach((d) => { const k = p(1.2 + d.w * .9, 2.5 + d.w * .9), s = (1 - k) * 7, g = G[d.i], x = d.x + (g[0] - d.x) * k + s * Math.sin(t * 1.3 + d.w * 9), y = d.y + (g[1] - d.y) * k + s * Math.cos(t * 1.1 + d.w * 7);
    const r = 7 + (BIG.has(d.i) ? 7 : 1.5) * k; if (d.i !== ME || k < 1) dot(x, y, r, GOLD); });
  cx.globalAlpha = 1;

  // redeemed connections reach out from you, through the bank, to someone new
  const meet = MEET.map(([gate, who], i) => { const s = 9.6 + i * 1.15; return { s, who, path: [G[ME], G[12], B, N[gate], N[who]], f: p(s + .65, s + 1.6), k: p(s + 1.45, s + 2.1) }; });
  cx.globalAlpha = out; meet.forEach((m) => { if (m.f > 0) trail(m.path, m.f, BLUE, Math.max(5, 2.2 / scale)); });

  // referrals travel to the bank
  const ref = REFER.map(([who, gate], i) => { const s = 4.8 + i * 1.2; return { s, who, path: [G[who], G[gate], B], f: p(s, s + .85), w: p(s + .85, s + 1.3), c: p(s + 1.15, s + 1.95) }; });
  ref.forEach((m) => { if (m.f <= 0) return; if (m.w < 1) { cx.globalAlpha = out * (1 - m.w); const q = trail(m.path, m.f, BLUE, Math.max(5, 2.2 / scale)); dot(q.x, q.y, 13, BLUE, "#fff", 2.5); cx.globalAlpha = out; } dot(G[m.who][0], G[m.who][1], 11, BLUE, "#fff", 2.5); });

  // you
  const me = p(2.9, 3.6) * out; if (me > 0) { cx.globalAlpha = me; dot(G[ME][0], G[ME][1], 19, BLUE, "#fff", 3); cx.globalAlpha = 1; chip(G[ME][0], G[ME][1] + 44, "You", me, BLUE); }

  // credits: out of the bank, onto your stack, then back in
  cx.globalAlpha = out;
  const spot = (i) => [STACK[0] + i * 47, STACK[1]];
  ref.forEach((m, i) => { const back = p(meet[2 - i].s, meet[2 - i].s + .75); if (m.c <= 0 || back >= 1) return;
    const q = back > 0 ? along([spot(i), G[12], B], back) : along([B, G[12], spot(i)], m.c); coin(q.x, q.y); });

  // the bank sits on top, so everything visibly passes through it
  cx.globalAlpha = 1; put(L.bank, (.25 + .75 * p(3.4, 4.5)) * out + .25 * (1 - out));
  for (const s of [...ref.map((m) => m.s + .8), ...meet.map((m) => m.s + .65)]) { const k = (t - s) / .8; if (k > 0 && k < 1) { cx.globalAlpha = (1 - k) * out; dot(B[0], B[1], 64 + k * 58, null, BLUE, 4); } }
  ledger(p(4.3, 4.9) * out, ref.map((m, i) => [m.w, p(meet[i].s + .6, meet[i].s + 1.1)]));
  meet.forEach((m) => { if (m.k > 0) { cx.globalAlpha = out * clamp(m.k * 3); meeting(N[m.who][0], N[m.who][1], m.k); } });
  cx.globalAlpha = 1;
}

const parts = [...document.querySelectorAll("#parts button")];
function mark(t) {
  const n = t < ENDS[0] ? 0 : t < ENDS[1] ? 1 : 2;
  parts.forEach((b, i) => b.style.setProperty("--p", i < n ? 1 : i > n ? 0 : clamp((t - (n ? ENDS[n - 1] : 0)) / (HOLD[n] - (n ? ENDS[n - 1] : 0)))));
  if (n !== stage) { stage = n; parts.forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); }
}
const show = () => { draw(clock); mark(clock); };
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!paused && shown) { clock = (clock + dt) % ENDS[2]; show(); }
  requestAnimationFrame(frame);
}
function size() { const w = cv.clientWidth; if (!w) return; dpr = Math.min(2, devicePixelRatio || 1); scale = w / 1000; cv.width = Math.round(w * dpr); cv.height = Math.round(w * .64 * dpr); build(); show(); }
const ro = new ResizeObserver(size); ro.observe(cv);
document.fonts && document.fonts.ready.then(size);
const io = new IntersectionObserver((e) => { shown = e[0].isIntersecting; }); io.observe(cv);
// playing: jump to the start of that part; paused: show how it ends
parts.forEach((b, i) => b.onclick = () => { clock = paused ? HOLD[i] : i ? ENDS[i - 1] : 0; show(); });
const pz = $("pause");
const setPause = (v) => { paused = v; pz.textContent = v ? "Play" : "Pause"; };
pz.onclick = () => setPause(!paused); setPause(paused); requestAnimationFrame(frame);

/* ---------- Qualified Arranged Meeting: the double opt-in (1000 x 570 space, times in seconds) ----------
   1 Vet:    an opportunity goes to Access-X, and reviewers around it check it
   2 Match:  it is featured without names, and one member stands out
   3 Opt in: the match answers questions, the answers are shared, both sides say yes
   4 Meet:   names appear, the meeting happens, Access-X keeps a private line to each side */
{
  const qv = $("qam-net"), q = qv.getContext("2d"), C = [500, 215], P = [150, 215], M = [850, 215], T = [500, 462];
  const END = [4.6, 8.8, 14.4, 21], REST = [4.3, 8.5, 14.1, 20.2], OUT = .7;
  const ring = (c, r, n, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.2832; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
  const REV = ring(C, 142, 8, -Math.PI / 2), LEFT = ring(P, 98, 7, .3), RIGHT = ring(M, 98, 7, -.4);
  let bg = null, sc = 1, dp = 1, now = still ? REST[3] : 0, prev = performance.now(), stop = still, seen = false, at = -1;
  const d = (x, y, r, fill, edge, w) => { q.beginPath(); q.arc(x, y, Math.max(0, r), 0, 7); if (fill) { q.fillStyle = fill; q.fill(); } if (edge) { q.strokeStyle = edge; q.lineWidth = w; q.stroke(); } };
  const px = (v, min) => Math.max(v, min / sc);
  const alpha = (a) => { q.globalAlpha = clamp(a); };
  function tick(x, y, s, col, w) { q.strokeStyle = col; q.lineWidth = w; q.lineCap = q.lineJoin = "round"; line(q, [[x - s, y], [x - s * .25, y + s * .7], [x + s, y - s * .7]]); }
  function word(x, y, s, col) { const f = px(20, 12.5); q.font = `600 ${f}px Figtree, sans-serif`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = col; q.fillText(s, x, y); }
  // a sheet of paper: the opportunity (gold corner) or the answers (ticked lines)
  function sheet(x, y, k, kind, ok) {
    q.save(); q.translate(x, y); q.scale(k, k); q.fillStyle = "#fff"; q.strokeStyle = NAVY; q.lineWidth = 2.5; q.beginPath(); q.moveTo(-32, -42); q.lineTo(16, -42); q.lineTo(32, -26); q.lineTo(32, 42); q.lineTo(-32, 42); q.closePath(); q.fill(); q.stroke();
    if (kind === "deal") { q.fillStyle = "#e3b04b"; q.fillRect(-21, -30, 30, 17); q.fillStyle = "#0a1a4a59"; for (const [w, h] of [[42, 0], [42, 11], [28, 22]]) q.fillRect(-21, h - 3, w, 4.5); }
    else for (const h of [-20, 2, 24]) { tick(-16, h, 5.5, BLUE, 3.4); q.fillStyle = "#0a1a4a59"; q.fillRect(-3, h - 2, 26, 4.5); }
    if (ok > 0) { d(28, 36, 17 * ok, BLUE, "#fff", 2.5); if (ok > .5) tick(28, 36, 7, "#fff", 3.4); }
    q.restore();
  }
  // a person: hidden behind a pattern until both sides have said yes
  function person(x, y, r, col, open) {
    d(x, y, r, CREAM, col, 3.5); q.save(); q.beginPath(); q.arc(x, y, r - 2, 0, 7); q.clip();
    q.strokeStyle = col; q.lineWidth = 2; const a = q.globalAlpha; q.globalAlpha = a * .55 * (1 - open); for (let i = -r * 2; i < r * 2; i += 9) line(q, [[x + i, y + r], [x + i + r * 2, y - r]]);
    q.globalAlpha = a * open; q.fillStyle = col; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore(); alpha(a);
  }
  function yes(x, y, k) { if (k <= 0) return; const r = px(24, 10) * k; d(x, y, r, BLUE, "#fff", 3); if (k > .5) tick(x, y, r * .42, "#fff", r * .17); }
  function setup() {
    bg = document.createElement("canvas"); bg.width = qv.width; bg.height = qv.height; const g = bg.getContext("2d"); g.scale(sc * dp, sc * dp); g.lineWidth = Math.max(.6, .45 / sc);
    for (const [c, col, R, r, n, k, a] of [[P, GOLD, 138, 112, 30, 8, .6], [M, NAVY, 138, 112, 30, 8, .5], [C, BLUE, 98, 60, 18, 9, .85]]) { g.save(); g.translate(...c); g.strokeStyle = col; g.globalAlpha = a; rosette(R, r, n, k).forEach((p) => line(g, p)); g.restore(); }
    g.fillStyle = BLUE; g.beginPath(); g.arc(...C, 62, 0, 7); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `500 ${Math.min(31, Math.max(25, 11 / sc))}px Newsreader, Georgia, serif`; g.fillText("Access-X", C[0], C[1] + 1);
  }
  function scene(t) {
    if (!bg) return; const p = (a, b) => ease(clamp((t - a) / (b - a))), fd = 1 - clamp((t - (END[3] - OUT)) / OUT), pulse = (s, c, r0, r1) => { const k = (t - s) / .9; if (k > 0 && k < 1) { alpha((1 - k) * fd); d(c[0], c[1], r0 + k * (r1 - r0), null, BLUE, 4); alpha(1); } };
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, qv.width, qv.height); q.globalAlpha = 1; q.drawImage(bg, 0, 0); q.setTransform(sc * dp, 0, 0, sc * dp, 0, 0);
    const lit = p(.2, 1), wide = px(5, 2);
    // the people around each side, and the reviewers around Access-X
    alpha(.3); q.strokeStyle = NAVY; q.lineWidth = px(1.5, .8); q.beginPath(); q.arc(...C, 142, 0, 7); q.stroke();
    LEFT.forEach((n) => { alpha(.4); d(...n, 7, GOLD); });
    const told = p(6.1, 7), away = p(7.4, 8.1) * fd;
    RIGHT.forEach((n) => { alpha(.35 + .55 * told * (1 - away)); d(...n, 7 + 3 * told * (1 - away), NAVY); });
    REV.forEach((n, i) => { const k = p(1.9 + i * .2, 2.35 + i * .2) * fd; alpha(.45 + .55 * k); if (k > 0) { q.strokeStyle = BLUE; q.lineWidth = wide * .6; const a = 1 - .32 * k; line(q, [n, [C[0] + (n[0] - C[0]) * a, C[1] + (n[1] - C[1]) * a]]); } d(...n, 10 + 4 * k, k > .5 ? BLUE : i % 2 ? NAVY : GOLD, "#fff", 2); if (k > .6) tick(n[0], n[1], 5, "#fff", 2.6); });
    alpha(1);

    // lines drawn by the second yes
    const join = p(12.9, 13.9) * (1 - p(14.6, 15.4)); if (join > 0) { alpha(join * fd); q.strokeStyle = BLUE; q.lineWidth = wide; q.lineCap = "round"; const f = p(12.9, 13.7); line(q, [[P[0] + 46, P[1]], [P[0] + 46 + (C[0] - P[0] - 108) * f, C[1]]]); line(q, [[M[0] - 46, M[1]], [M[0] - 46 - (M[0] - C[0] - 108) * f, C[1]]]); alpha(1); }

    // notices go out to likely matches, with no names on them
    if (t > 5.9 && t < 7.6) RIGHT.concat([M]).forEach((n, i) => { const f = p(5.9 + i * .05, 6.9 + i * .05), z = along([C, n], .22 + .78 * f); alpha((1 - p(6.9, 7.4)) * .9); d(z.x, z.y, 7, BLUE, "#fff", 2); });
    alpha(1);

    // the two people
    const go = p(14.9, 16.3), show = p(14.4, 15.2) * fd, mt = p(16.1, 16.8), found = p(7, 7.6), R = 42;
    const place = (from, side) => [from[0] + (T[0] + side * 30 - from[0]) * go, from[1] + (T[1] - from[1]) * go];
    const a = place(P, -1), b = place(M, 1);
    if (go > 0) { alpha(.35 * fd); d(...P, R, null, GOLD, 2); d(...M, R, null, NAVY, 2); }
    alpha(.4 * (1 - mt * fd)); q.setLineDash([px(7, 4), px(8, 5)]); d(...T, 98, null, BLUE, px(2, 1)); q.setLineDash([]);
    if (mt > 0) { alpha(mt * fd); d(...T, 60 + 38 * mt, CREAM, BLUE, px(3, 1.2)); }
    alpha(lit * fd); person(...a, R, GOLD, show);
    alpha((.35 + .65 * found) * fd); person(...b, R, NAVY, show);
    if (go >= .97) { alpha(fd * p(16.2, 16.6)); q.save(); q.beginPath(); q.arc(...a, R, 0, 7); q.clip(); d(...b, R, BLUE); q.restore(); }
    if (found > 0 && t < 8.8) { alpha(found * (1 - p(8.5, 8.8))); d(...M, R + 9, null, BLUE, px(5, 2)); } alpha(1); pulse(7, M, 46, 104);

    // the opportunity: posted, checked, featured
    if (t > .7 && t < 9.2) { const f = p(.8, 1.8), z = along([P, C], f), up = p(4.7, 5.4), gone = p(8.7, 9.2), k = (.7 + .35 * f + .4 * up) * (1 - gone);
      if (up > 0) { alpha(up * (1 - gone)); for (let i = 0; i < 20; i++) { const w = i / 20 * 6.2832 + t * .12, r0 = 84, r1 = i % 2 ? 98 : 112; q.strokeStyle = "#e3b04b"; q.lineWidth = px(5, 1.8); q.lineCap = "round"; line(q, [[C[0] + r0 * Math.cos(w), C[1] + r0 * Math.sin(w)], [C[0] + r1 * Math.cos(w), C[1] + r1 * Math.sin(w)]]); } }
      alpha(p(.7, 1)); if (k > .02) sheet(z.x, z.y, k, "deal", p(3.7, 4.1)); alpha(1); }

    // the answers: to Access-X, then on to the member who posted
    if (t > 8.8 && t < 12.1) { const f1 = p(9, 9.8), f2 = p(10.8, 11.6), z = along([M, C, P], f1 * .5 + f2 * .5); alpha(p(8.8, 9.1) * (1 - p(11.7, 12.1))); sheet(z.x, z.y, .95, "answers", 0); alpha(1); }
    pulse(10.1, C, 64, 122);

    // both sides say yes, twice over: to sharing, then to meeting
    const bye = 1 - p(14.5, 14.9);
    alpha(bye * fd); for (const [c, a1, a2] of [[M, 9.9, 12.2], [P, 10.2, 12.5]]) { yes(c[0] - 27, c[1] + 48, p(a1, a1 + .4) * bye); yes(c[0] + 27, c[1] + 48, p(a2, a2 + .4) * bye); } alpha(1); pulse(13.7, C, 64, 150);

    // the meeting, then a private line back to each side
    const cal = p(16.7, 17.2) * fd, todo = p(18.2, 18.7) * fd, w = p(17.3, 18.1);
    if (w > 0) { alpha(w * fd); q.strokeStyle = BLUE; q.lineWidth = px(3.4, 1.4); q.lineCap = "round"; q.setLineDash([1, px(10, 5)]);
      for (const s of [-1, 1]) { const c1 = [C[0] + s * 190, C[1] + 60], c2 = [T[0] + s * 210, T[1] - 70], e = [T[0] + s * 98, T[1] - 14], o = [C[0] + s * 88, C[1] + 46]; q.strokeStyle = BLUE; q.lineWidth = px(3.4, 1.4); q.beginPath(); q.moveTo(...o); q.bezierCurveTo(...c1, ...c2, ...e); q.stroke();
        q.setLineDash([]); let f = ((t - 17.6) * .55 + (s > 0 ? .5 : 0)) % 2; f = f > 1 ? 2 - f : f; if (t > 17.6) { const u = 1 - f, B = (i) => u * u * u * o[i] + 3 * u * u * f * c1[i] + 3 * u * f * f * c2[i] + f * f * f * e[i]; d(B(0), B(1), px(9, 4), BLUE, "#fff", 2); } q.setLineDash([1, px(10, 5)]); }
      q.setLineDash([]); }
    if (cal > 0) { const x = T[0] - 205, y = T[1] + 14; alpha(cal); q.fillStyle = "#fff"; q.strokeStyle = NAVY; q.lineWidth = 3; q.fillRect(x - 38, y - 34, 76, 72); q.fillStyle = NAVY; q.fillRect(x - 38, y - 34, 76, 20); q.strokeRect(x - 38, y - 34, 76, 72); tick(x, y + 13, 12, BLUE, 6); }
    if (todo > 0) { const x = T[0] + 205, y = T[1] + 14; alpha(todo); q.fillStyle = "#fff"; q.strokeStyle = NAVY; q.lineWidth = 3; q.fillRect(x - 38, y - 38, 76, 78); q.strokeRect(x - 38, y - 38, 76, 78); [-19, 1, 21].forEach((h, i) => { if (t > 18.5 + i * .45) tick(x - 20, y + h, 6, BLUE, 4); q.fillStyle = "#0a1a4a59"; q.fillRect(x - 5, y + h - 2, 32, 5); }); }
    alpha(1);
    word(P[0], 382, "Member", "#87590a"); word(M[0], 382, "Match", NAVY);
  }
  const bs = [...document.querySelectorAll("#qparts button")];
  function show(t) { scene(t); const n = END.findIndex((e) => t < e); bs.forEach((b, i) => { const s = i ? END[i - 1] : 0; b.style.setProperty("--p", i < n ? 1 : i > n ? 0 : clamp((t - s) / (REST[i] - s))); }); if (n !== at) { at = n; bs.forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); } }
  function run(ts) { const dt = Math.min(.1, (ts - prev) / 1000); prev = ts; if (!stop && seen) { now = (now + dt) % END[3]; show(now); } requestAnimationFrame(run); }
  function fit() { const w = qv.clientWidth; if (!w) return; dp = Math.min(2, devicePixelRatio || 1); sc = w / 1000; qv.width = Math.round(w * dp); qv.height = Math.round(w * .57 * dp); setup(); show(now); }
  const qro = new ResizeObserver(fit); qro.observe(qv); document.fonts && document.fonts.ready.then(fit);
  const qio = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { threshold: .35 }); qio.observe(qv);
  bs.forEach((b, i) => b.onclick = () => { now = stop ? REST[i] : i ? END[i - 1] : 0; show(now); });
  const qp = $("qpause"), set = (v) => { stop = v; qp.textContent = v ? "Play" : "Pause"; }; qp.onclick = () => set(!stop); set(stop); requestAnimationFrame(run);
}

/* ---------- 360 concierge: services in one circle around you (1000 x 640 space, times in seconds) ----------
   1 Choose: the services you pick light up
   2 Grow:   the circle makes room for services still to come */
{
  const ov = $("orbit-net"), o = ov.getContext("2d"), btns = [...document.querySelectorAll("#services button")];
  const ICON = btns.map((b) => new Path2D([...b.querySelectorAll("path")].map((p) => p.getAttribute("d")).join(" "))), PLUS = new Path2D("M12 6v12M6 12h12");
  const END = [6.4, 11.6], REST = [6.1, 10.7], OUT = .6, C = [500, 320], R = 242, AUTO = [1, 0, 3, 4], OPEN = 2;
  let seal = null, sc = 1, dp = 1, now = still ? REST[1] : 0, prev = performance.now(), stop = still, seen = false, at = -1, mine = null, shownSet = "";
  const alpha = (a) => { o.globalAlpha = clamp(a); }, px = (v, min) => Math.max(v, min / sc);
  const d = (x, y, r, fill, edge, w) => { o.beginPath(); o.arc(x, y, Math.max(0, r), 0, 7); if (fill) { o.fillStyle = fill; o.fill(); } if (edge) { o.strokeStyle = edge; o.lineWidth = w; o.stroke(); } };
  function setup() { seal = document.createElement("canvas"); const z = 270 * sc * dp; seal.width = seal.height = Math.ceil(z); const g = seal.getContext("2d"); g.translate(z / 2, z / 2); g.scale(sc * dp, sc * dp); g.strokeStyle = GOLD; g.lineWidth = Math.max(.6, .45 / sc); g.globalAlpha = .8; rosette(130, 92, 24, 9).forEach((p) => line(g, p)); }
  function bust(x, y, r, col) { d(x, y, r, col); o.save(); o.beginPath(); o.arc(x, y, r, 0, 7); o.clip(); o.fillStyle = "#fffaf1"; o.beginPath(); o.arc(x, y - r * .22, r * .33, 0, 7); o.fill(); o.beginPath(); o.ellipse(x, y + r * .86, r * .62, r * .64, 0, 0, 7); o.fill(); o.restore(); }
  function sat(x, y, r, icon, on, a) {
    const pop = 1 + .2 * Math.sin(on * Math.PI);
    alpha(a); d(x, y, r * pop, "#fffaf1"); alpha(a * (1 - on) * .7); o.setLineDash([px(7, 3.5), px(6, 3)]); d(x, y, r, null, NAVY, px(2, 1)); o.setLineDash([]);
    if (on > 0) { alpha(a * on); d(x, y, r * pop, BLUE); }
    const k = r * 1.12 * pop / 24; o.save(); o.translate(x - 12 * k, y - 12 * k); o.scale(k, k); o.lineWidth = 1.6; o.lineCap = o.lineJoin = "round"; o.strokeStyle = on > .5 ? "#fff" : NAVY; alpha(a * (on > .5 ? 1 : .7)); o.stroke(icon); o.restore(); alpha(1);
  }
  const autoOn = (i, t) => { const n = AUTO.indexOf(i); return n < 0 ? 0 : ease(clamp((t - 1.3 - n * 1.05) / .55)); };
  function scene(t) {
    if (!seal) return; const p = (a, b) => ease(clamp((t - a) / (b - a))), fd = clamp(t / .5) * (1 - clamp((t - (END[1] - OUT)) / OUT));
    o.setTransform(sc * dp, 0, 0, sc * dp, 0, 0); o.clearRect(0, 0, 1000, 640);
    alpha(fd * .7); d(...C, R, null, GOLD, px(2.5, 1.2)); alpha(fd); o.drawImage(seal, C[0] - 135, C[1] - 135, 270, 270); bust(...C, 84, GOLD);
    const room = p(6.6, 7.8), all = ICON.length + OPEN * room, pos = (i, r) => { const w = i / all * 6.2832 - 1.9 + t * .1; return [C[0] + r * Math.cos(w), C[1] + r * Math.sin(w)]; };
    ICON.forEach((ic, i) => sat(...pos(i, R), 50, ic, mine ? (mine.has(i) ? p(.4, .9) : 0) : autoOn(i, t), fd));
    for (let j = 0; j < OPEN; j++) { const k = p(7.3 + j * .6, 8.5 + j * .6); if (k > 0) sat(...pos(ICON.length + j, R + (1 - k) * 190), 50, PLUS, 0, k * fd); }
    const f = px(22, 12.5); alpha(fd); o.font = `600 ${f}px Figtree, sans-serif`; o.textAlign = "center"; o.textBaseline = "middle"; const w = o.measureText("You").width + f * 1.2; o.fillStyle = BLUE; o.fillRect(C[0] - w / 2, C[1] + 92 - f * .85, w, f * 1.7); o.fillStyle = "#fff"; o.fillText("You", C[0], C[1] + 93); alpha(1);
  }
  const bs = [...document.querySelectorAll("#oparts button")];
  function show(t) {
    scene(t); const n = END.findIndex((e) => t < e);
    bs.forEach((b, i) => { const s = i ? END[i - 1] : 0; b.style.setProperty("--p", i < n ? 1 : i > n ? 0 : clamp((t - s) / (REST[i] - s))); }); if (n !== at) { at = n; bs.forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); }
    const set = btns.map((_, i) => mine ? mine.has(i) : autoOn(i, t) > .5), key = set.join(); if (key !== shownSet) { shownSet = key; btns.forEach((b, i) => b.setAttribute("aria-pressed", set[i])); }
  }
  function run(ts) { const dt = Math.min(.1, (ts - prev) / 1000); prev = ts; if (!stop && seen) { now = (now + dt) % END[1]; show(now); } requestAnimationFrame(run); }
  function fit() { const w = ov.clientWidth; if (!w) return; dp = Math.min(2, devicePixelRatio || 1); sc = w / 1000; ov.width = Math.round(w * dp); ov.height = Math.round(w * .64 * dp); setup(); show(now); }
  const oro = new ResizeObserver(fit); oro.observe(ov); document.fonts && document.fonts.ready.then(fit);
  const oio = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { threshold: .3 }); oio.observe(ov);
  bs.forEach((b, i) => b.onclick = () => { now = stop ? REST[i] : i ? END[i - 1] : 0; show(now); });
  // the first click takes over from the animation: from then on the orbit holds your own choices
  btns.forEach((b, i) => b.onclick = () => { if (!mine) mine = new Set(btns.map((x, j) => x.getAttribute("aria-pressed") === "true" ? j : -1).filter((j) => j >= 0)); mine.has(i) ? mine.delete(i) : mine.add(i); if (now < 1) now = 1; show(now); });
  const op = $("opause"), set = (v) => { stop = v; op.textContent = v ? "Play" : "Pause"; }; op.onclick = () => set(!stop); set(stop); requestAnimationFrame(run);
}

/* ---------- Event aggregator: a world map (1000 x 560 space, times in seconds) ----------
   1-3 The map zooms to a main event, and the side events around it appear
   4   You post an event, friends join through you, and Access Credits come back */
{
  const ev = $("map-net"), m = ev.getContext("2d");
  // rough coastlines as longitude, latitude pairs; the map is drawn as dots inside them
  const LAND = ["-168 66 -156 71 -128 70 -115 68 -95 68 -94 72 -82 69 -82 64 -94 60 -92 57 -82 55 -79 52 -78 58 -77 62 -70 61 -65 59 -56 53 -60 50 -66 50 -61 46 -66 44 -70 43 -74 40 -76 35 -81 31 -80 25 -83 29 -90 30 -97 27 -97 21 -91 18.5 -87 21 -88 16 -83 15 -83 9 -78 8.5 -83 8 -88 13 -95 16 -105 20 -110 27 -114 31 -117 33 -121 35 -124 40 -124 47 -130 54 -136 58 -147 61 -152 59 -160 56 -164 55 -157 59 -165 62", "-88 73 -70 70 -64 66 -72 63 -80 68", "-118 72 -105 73 -103 69 -116 69", "-55 74 -53 67 -45 60 -40 65 -24 70 -22 74", "-85 22 -75 20 -77 20 -83 23",
    "-77 8 -72 12 -62 10.5 -52 5 -50 0 -35 -6 -39 -14 -41 -22 -48 -27 -54 -34 -58 -38 -65 -42 -67 -47 -69 -52 -68 -55 -74 -52 -74 -42 -71 -30 -70 -18 -76 -14 -81 -5 -80 1", "-6 35.5 10 37 11 34 20 31 31 31 34 28 37 21 43 12 51 12 47 4 40 -4 40 -15 35 -20 35 -25 31 -30 25 -34 18 -34 14 -25 12 -17 13 -6 9 1 9 4.5 -2 5 -8 4.5 -13 9 -17 15 -16 22 -10 30", "49 -12 50 -16 47 -25 44 -23 44 -17",
    "-9 43 -1 44 -4 48 2 51 8 54 8 57 11 56 12 54 20 55 24 59 30 60 22 60.5 22 64 25 66 18 62 17 58 13 55.5 11 59 5 59 6 62 14 68 25 71 40 67 33 66.5 38 64 45 68 60 69 68 68 72 73 85 74 105 77 115 74 140 73 160 70 180 69 178 63 163 60 162 56 156 51 155 58 142 59 135 54 141 52 138 46 130 42 129 36 126 34.5 125 40 118 39 122 37 120 33 122 30 118 24 108 21.5 109 12 105 9 100 13.5 103 2 101 3 98 9 98 16 94 17 90 22 86 20 80 15 80 11 77 8 74 15 72 21 67 25 57 26 50 30 49 28.5 56 24.5 59 22.5 52 16 43 13 39 21 35 28 35 36 27 37 26 40 30 41 41 41.5 38 45 33 46 28 43 23 40 22 37 19 41 13 45.5 18 40 16 38 12 42 8 44 3 42 0 39 -2 37 -6 36.5 -9 37",
    "-5 50 1 51 0 54 -3 58 -6 57", "-10 52 -6 52 -6 55 -9 54", "-24 66 -14 66 -15 64 -22 64", "130 32 136 34 141 36 142 43 145 44 141 45 140 40 136 36 131 34", "95 5 104 -3 105 -6 100 -1", "105 -6.5 114 -7 114 -9 106 -8", "109 1 117 7 119 1 116 -4 110 -3", "119 -5 120 1 125 1 121 -2 122 -5", "131 -1 141 -3 150 -10 141 -9 138 -8 132 -4", "120 18 122 18 126 7 122 8 120 14",
    "114 -22 122 -18 130 -12 136 -12 137 -16 140 -17 142 -11 146 -19 153 -26 150 -37 145 -38 138 -34 131 -31 118 -35 115 -33", "173 -35 178 -38 172 -44 167 -46 171 -42 175 -41"].map((s) => { const n = s.split(" ").map(Number); return n.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), []); });
  const SEA = [[48, 46], [53, 46], [53, 37], [49, 38]];
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const land = (x, y) => LAND.some((P) => inside(P, x, y)) && !inside(SEA, x, y), xy = (lon, lat) => [(lon + 170) * 2.857, 42 + (74 - lat) * 3.55];
  const grid = (x0, x1, y0, y1, s) => { const o = []; for (let y = y1; y > y0; y -= s) for (let x = x0; x < x1; x += s * 1.24) if (land(x, y)) o.push(xy(x, y)); return o; };
  const WIDE = grid(-169, 180, -56, 74, 2.2), NEAR = [grid(-154, -84, 20, 54, .55), grid(-22, 42, 31, 63, .55)];
  const I = { chip: "M7 7h10v10H7zM10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5", health: "M9.5 4h5v5.5H20v5h-5.500V20h-5v-5.500H4v-5h5.500z", peak: "M2.500 19l7-12 4 6.800 2-3L21.500 19z", dine: "M7 4v6a2 2 0 0 0 4 0V4M9 12v8M16 4c-2 2-2.500 5-2 8h2zM16 12v8", talk: "M9 6.500a3 3 0 0 1 6 0v4.500a3 3 0 0 1-6 0zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7", cup: "M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4.500h-2M9 4v2M12 4v2", glass: "M6 4h12l-6 7zM12 11v8M8.500 19.500h7", meet: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19a5.500 5.500 0 0 1 11 0M16 5.500a3 3 0 0 1 0 5.500M17 14a5 5 0 0 1 3.500 5", plus: "M12 5v14M5 12h14" };
  for (const k in I) I[k] = new Path2D(I[k]);
  const CITY = [{ at: xy(-115.1, 36.2), icon: "chip", name: "CES", place: "Las Vegas", on: 2, side: ["dine", "talk", "meet", "glass", "cup"] }, { at: xy(-122.4, 37.8), icon: "health", name: "J.P. Morgan Healthcare", place: "San Francisco", on: 6.5, side: ["cup", "meet", "talk", "dine", "glass"] }, { at: xy(9.8, 46.8), icon: "peak", name: "World Economic Forum", place: "Davos", on: 11.4, side: ["talk", "dine", "glass", "meet", "cup"] }];
  const END = [5.3, 9.6, 14.4, 21], REST = [5, 9.3, 14.1, 20], OUT = .6, FRIENDS = [[770, 120], [820, 285], [770, 450]], YOU = [180, 285], POST = [470, 285];
  let sc = 1, dp = 1, now = still ? REST[2] : 0, prev = performance.now(), stop = still, seen = false, at = -1;
  const alpha = (a) => { m.globalAlpha = clamp(a); }, px = (v, min) => Math.max(v, min / sc);
  const d = (x, y, r, fill, edge, w) => { m.beginPath(); m.arc(x, y, Math.max(0, r), 0, 7); if (fill) { m.fillStyle = fill; m.fill(); } if (edge) { m.strokeStyle = edge; m.lineWidth = w; m.stroke(); } };
  const icon = (n, x, y, s, col, w = 1.7) => { m.save(); m.translate(x - s / 2, y - s / 2); m.scale(s / 24, s / 24); m.strokeStyle = col; m.lineWidth = w; m.lineCap = m.lineJoin = "round"; m.stroke(I[n]); m.restore(); };
  function tag(x, y, s, col, a, big) { if (a <= 0) return; const f = px(big ? 24 : 20, 12.5); alpha(a); m.font = `600 ${f}px Figtree, sans-serif`; m.textAlign = "center"; m.textBaseline = "middle"; const w = m.measureText(s).width + f * 1.2, h = f * 1.7; m.fillStyle = col; m.fillRect(x - w / 2, y - h / 2, w, h); m.fillStyle = "#fff"; m.fillText(s, x, y + 1); alpha(1); }
  function man(x, y, r, col) { d(x, y, r, col); m.save(); m.beginPath(); m.arc(x, y, r, 0, 7); m.clip(); m.fillStyle = CREAM; m.beginPath(); m.arc(x, y - r * .22, r * .33, 0, 7); m.fill(); m.beginPath(); m.ellipse(x, y + r * .86, r * .62, r * .64, 0, 0, 7); m.fill(); m.restore(); }
  function money(x, y) { const r = px(27, 14); d(x, y, r, "#e3b04b", "#6e4a05", r * .08); d(x, y, r * .82, null, "#6e4a05", r * .045); m.fillStyle = "#3d2800"; m.font = `700 ${r * .86}px Figtree, sans-serif`; m.textAlign = "center"; m.textBaseline = "middle"; m.fillText("AC", x, y + r * .05); }
  // where the map is looking: x, y, zoom
  const WORLD = [500, 280, 1], view = (c) => [...c.at, 6.2], SHOTS = [[1, 2.4, WORLD, view(CITY[0]), 0], [5.3, 6.5, view(CITY[0]), view(CITY[1]), 0], [9.6, 11.5, view(CITY[1]), view(CITY[2]), 4.6], [14.4, 15.7, view(CITY[2]), WORLD, 0]];
  function camera(t) { let c = SHOTS[0][2]; for (const [a, b, f, g, dip] of SHOTS) if (t >= a) { const k = ease(clamp((t - a) / (b - a))), z = Math.exp(Math.log(f[2]) + (Math.log(g[2]) - Math.log(f[2])) * k) - dip * Math.sin(k * Math.PI), q = dip ? k : g[2] === f[2] ? k : (1 / f[2] - 1 / z) / (1 / f[2] - 1 / g[2]); c = [f[0] + (g[0] - f[0]) * q, f[1] + (g[1] - f[1]) * q, z]; } return c; }
  function scene(t) {
    const p = (a, b) => ease(clamp((t - a) / (b - a))), fd = clamp(t / .5) * (1 - clamp((t - (END[3] - OUT)) / OUT)), [cx0, cy0, z] = camera(t), S = ([x, y]) => [500 + (x - cx0) * z, 280 + (y - cy0) * z], share = p(14.9, 15.9), zoomed = clamp((z - 2.4) / 2.6);
    m.setTransform(sc * dp, 0, 0, sc * dp, 0, 0); m.clearRect(0, 0, 1000, 560); m.save(); m.beginPath(); m.rect(0, 0, 1000, 560); m.clip();
    const dots = (list, r, a) => { if (a <= 0) return; alpha(a); m.fillStyle = "#0a1a4a"; m.beginPath(); for (const q of list) { const [x, y] = S(q); if (x > -20 && x < 1020 && y > -20 && y < 580) { m.moveTo(x + r, y); m.arc(x, y, r, 0, 7); } } m.fill(); };
    dots(WIDE, 2.3 * Math.min(2.2, Math.sqrt(z)), fd * .34 * (1 - zoomed) * (1 - .55 * share)); NEAR.forEach((n) => dots(n, 3.1 * z / 6.2, fd * .24 * zoomed));
    CITY.forEach((c, i) => {
      const [x, y] = S(c.at), end = SHOTS[i + 1][0], live = p(c.on, c.on + .6) * (1 - p(end, end + .5)), k = (t * .7 + i * .33) % 1, quiet = (1 - live) * fd * (1 - .6 * share); if (x < -80 || x > 1080) return;
      if (quiet > 0 && !(zoomed > .4 && CITY.some((o, j) => j !== i && t > o.on && t < SHOTS[j + 1][0]))) { alpha(quiet * (1 - k) * .7); d(x, y, 10 + k * 24, null, BLUE, px(2.5, 1.2)); alpha(quiet); d(x, y, px(10, 5), BLUE, "#fff", px(2.5, 1)); }
      if (live <= 0) return;
      c.side.forEach((s, j) => { const on = p(c.on + .7 + j * .32, c.on + 1.2 + j * .32) * live; if (on <= 0) return; const [dx, dy] = [[-228, 14], [-158, -132], [8 + i * 14, -188], [172, -120], [226, 30]][j], f = .6 + .4 * on, X = x + dx * f, Y = y + (dy + (j % 2 ? i * 9 : -i * 7)) * f; alpha(on * fd * .8); m.strokeStyle = GOLD; m.lineWidth = px(2, 1); line(m, [[x, y], [X, Y]]); alpha(on * fd); const r = px(33, 14); d(X, Y, r, "#fff", GOLD, px(2.6, 1.2)); icon(s, X, Y, r * 1.15, NAVY); });
      alpha(live * fd); d(x, y, 66 * live, BLUE, "#fff", 4); icon(c.icon, x, y, 74 * live, "#fff", 1.5); tag(x, y + 92, c.name, NAVY, live * fd, true); alpha(1);
    });
    if (t > 14.4) { // your own event, shared
      const a = share * fd, sent = FRIENDS.map((_, i) => p(17 + i * .25, 17.9 + i * .25)), paid = FRIENDS.map((_, i) => p(18.1 + i * .35, 19.1 + i * .35)), posted = p(16, 16.8);
      alpha(a); m.strokeStyle = BLUE; m.lineCap = "round"; m.lineWidth = px(5, 2.2); if (posted > 0) line(m, [YOU, [YOU[0] + (POST[0] - YOU[0]) * posted, YOU[1]]]); FRIENDS.forEach((f, i) => { if (sent[i] > 0) line(m, [POST, [POST[0] + (f[0] - POST[0]) * sent[i], POST[1] + (f[1] - POST[1]) * sent[i]]]); });
      FRIENDS.forEach((f, i) => { alpha(a); d(...f, 50, CREAM); man(...f, 44, NAVY); const y = clamp((sent[i] - .8) * 5); if (y > 0) { d(f[0] + 34, f[1] + 32, px(19, 9) * y, BLUE, "#fff", 3); m.strokeStyle = "#fff"; m.lineWidth = px(4, 1.8); if (y > .6) { const u = px(8, 3.8); line(m, [[f[0] + 34 - u, f[1] + 32], [f[0] + 34 - u * .2, f[1] + 32 + u * .7], [f[0] + 34 + u, f[1] + 32 - u * .7]]); } } });
      if (posted > .3) { const g = clamp((posted - .3) * 1.5); alpha(a * g); d(...POST, 62 * g, "#e3b04b", "#fff", 4); icon("plus", ...POST, 58 * g, "#3d2800", 2); tag(POST[0], POST[1] + 88, "Your event", NAVY, a * g); }
      alpha(a); d(...YOU, 66, CREAM); man(...YOU, 58, GOLD); tag(YOU[0], YOU[1] + 84, "You", BLUE, a); tag(860, 285 + 248, "Friends who join", NAVY, a * sent[2]);
      FRIENDS.forEach((f, i) => { if (paid[i] <= 0) return; const q = along([f, POST, [YOU[0] - 50 + i * 50, YOU[1] - 104]], paid[i]); alpha(a); money(q.x, q.y); }); alpha(1);
    }
    m.restore();
  }
  const bs = [...document.querySelectorAll("#eparts button")];
  function show(t) { scene(t); const n = END.findIndex((e) => t < e); bs.forEach((b, i) => { const s = i ? END[i - 1] : 0; b.style.setProperty("--p", i < n ? 1 : i > n ? 0 : clamp((t - s) / (REST[i] - s))); }); if (n !== at) { at = n; bs.forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); } }
  function run(ts) { const dt = Math.min(.1, (ts - prev) / 1000); prev = ts; if (!stop && seen) { now = (now + dt) % END[3]; show(now); } requestAnimationFrame(run); }
  function fit() { const w = ev.clientWidth; if (!w) return; dp = Math.min(2, devicePixelRatio || 1); sc = w / 1000; ev.width = Math.round(w * dp); ev.height = Math.round(w * .56 * dp); show(now); }
  const ero = new ResizeObserver(fit); ero.observe(ev); document.fonts && document.fonts.ready.then(fit);
  const eio = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { threshold: .3 }); eio.observe(ev);
  bs.forEach((b, i) => b.onclick = () => { now = stop ? REST[i] : i ? END[i - 1] : 0; show(now); });
  // a city is clickable while its events are on screen; the cards under the map are the same links
  const links = [...document.querySelectorAll(".lcard")], hit = (e) => { const b = ev.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 1000, y = (e.clientY - b.top) / b.height * 560, i = CITY.findIndex((c, i) => now >= c.on && now < SHOTS[i + 1][0]); return i >= 0 && Math.hypot(x - 500, y - 280) < 270 ? links[i] : null; };
  ev.addEventListener("pointermove", (e) => { ev.style.cursor = hit(e) ? "pointer" : ""; }); ev.addEventListener("click", (e) => { const a = hit(e); if (a) a.click(); });
  const ep = $("epause"), set = (v) => { stop = v; ep.textContent = v ? "Play" : "Pause"; }; ep.onclick = () => set(!stop); set(stop); requestAnimationFrame(run);
}

/* The services someone picks are carried into the survey */
$("services").addEventListener("click", () => setTimeout(() => { const on = [...document.querySelectorAll("#services button")].map((b, i) => b.getAttribute("aria-pressed") === "true" ? "s" + i : "").filter(Boolean); $("survey").href = "join.html" + (on.length ? "#i-" + on.join("-") : ""); }));
}
