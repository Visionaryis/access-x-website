/* Homepage search section: ask, pool, earn together. Each frame depends only on the time, so any moment can be shown or exported. */
{
const $ = (id) => document.getElementById(id);
const GOLD = "#b07b14", NAVY = "#0a1a4a", BLUE = "#0a35d6", SOFT = "#44507a", PAPER = "#fffaf1";
const QUERY = "Private secondaries, Las Vegas";
const SOURCES = ["Member's network", "Another network", "Company listing", "Event host's list"];
const RESULTS = [
  ["Person", "Secondaries investor", "Name hidden until you both agree", BLUE],
  ["Company", "Secondaries manager", "Office in Las Vegas", NAVY],
  ["Deal", "Secondaries fund", "Details once you both agree", GOLD],
  ["Event", "Secondaries roundtable", "Las Vegas, January 7", SOFT]];
const END = 20, FADE = .6, STARTS = [0, 4.2, 11.4], HOLD = 17.6;
const PULL = (i) => 5.4 + i * 1.35, FILE = (i) => 11.6 + i * .3, PAY = (i) => 13.7 + i * .35;
const WIDE = { w: 1000, h: 620, bar: [170, 14, 660, 66], res: [292, 118, 416, 326], src: [[14, 128, 226, 146], [760, 128, 226, 146], [14, 328, 226, 146], [760, 328, 226, 146]], lib: [292, 538, 416, 66] };
const TALL = { w: 600, h: 960, bar: [12, 10, 576, 68], res: [40, 286, 520, 348], src: [[12, 116, 278, 140], [310, 116, 278, 140], [12, 664, 278, 140], [310, 664, 278, 140]], lib: [90, 878, 420, 70] };

const cv = $("pool"), c = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
cv.style.cssText = "display:block;width:100%";   // the canvas must never size itself from its own pixels
let S = WIDE, k = 1, dpr = 1, clock = still ? HOLD : 0, last = performance.now(), paused = still, seen = true, stage = -1;
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => (v = clamp(v)) < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const px = (n, min = 12) => Math.max(n, min / k);
const font = (n, wt = 600, f = "Figtree, sans-serif") => c.font = `${wt} ${n}px ${f}`;
const text = (s, x, y, col, al = "left") => { c.fillStyle = col; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y); };
const box = (x, y, w, h, fill, edge, lw = 1.5) => { if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); } if (edge) { c.strokeStyle = edge; c.lineWidth = Math.max(lw, .9 / k); c.strokeRect(x, y, w, h); } };
const ring = (x, y, r, fill, edge, w) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); } };
const bend = (a, b, f, lift) => { const m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - lift], u = 1 - f; return [u * u * a[0] + 2 * u * f * m[0] + f * f * b[0], u * u * a[1] + 2 * u * f * m[1] + f * f * b[1]]; };

function coin(x, y, s = 1) { const r = Math.max(23, 14 / k) * s; if (r < 1) return; ring(x, y, r, "#e3b04b", "#6e4a05", r * .08); ring(x, y, r * .82, null, "#6e4a05", r * .045); font(r * .86, 700); text("AC", x, y + r * .05, "#3d2800", "center"); }
function lock(x, y, s) { ring(x, y - s * .35, s * .42, null, "#0a1a4a80", s * .18); box(x - s * .62, y - s * .3, s * 1.24, s, "#8d94ad"); }
function slip(x, y, w, h, col, a = 1) { c.save(); c.globalAlpha *= a; c.shadowColor = "#0a1a4a40"; c.shadowBlur = 14 * k * dpr; c.shadowOffsetY = 4 * k * dpr; box(x - w / 2, y - h / 2, w, h, "#fff"); c.restore(); c.save(); c.globalAlpha *= a; box(x - w / 2, y - h / 2, 7, h, col); box(x - w / 2 + 20, y - 8, w * .55, 5, col); box(x - w / 2 + 20, y + 4, w * .36, 4, "#0a1a4a40"); c.restore(); }

/* where things sit */
const rowY = (i) => S.res[1] + 44 + (S.res[3] - 44) / 4 * (i + .5);
const shared = (i) => [S.src[i][0] + S.src[i][2] / 2, S.src[i][1] + 62];

function bar(t) {
  const [x, y, w, h] = S.bar, n = Math.floor(clamp((t - .9) / 2.8) * QUERY.length), sent = clamp((t - 4) / .3), fs = px(25, 14.5);
  c.save(); c.shadowColor = "#0a1a4a2e"; c.shadowBlur = 22 * k * dpr; c.shadowOffsetY = 6 * k * dpr; box(x, y, w, h, "#fff"); c.restore();
  box(x, y, w, h, null, sent > 0 ? BLUE : NAVY, sent > 0 ? 3 : 2);
  ring(x + 32, y + h / 2 - 3, 9.5, null, BLUE, 3.4); c.beginPath(); c.moveTo(x + 39, y + h / 2 + 4); c.lineTo(x + 47, y + h / 2 + 12); c.lineCap = "round"; c.stroke();
  font(fs, 500); const s = QUERY.slice(0, n), tx = x + 62; text(s, tx, y + h / 2 + 1, NAVY);
  const typing = t > .9 && t < 3.7; if (t < 4.2 && (typing || t % 1 < .55)) box(tx + (n ? c.measureText(s).width + 3 : 0), y + h * .24, Math.max(2.5, 1.6 / k), h * .52, BLUE);
}
function source(i, t) {
  const [x, y, w, h] = S.src[i], hot = ease((t - 4.3 - i * .12) / .5), gone = t > PULL(i), used = clamp((t - PULL(i)) / .3), paid = t - PAY(i) - 1.3;
  box(x + 10, y - 10, w - 20, 12, "#f4e7cf", "#0a1a4a40"); box(x + 5, y - 5, w - 10, 10, "#f9efdc", "#0a1a4a40");
  box(x, y, w, h, PAPER, "#0a1a4a66"); font(px(18), 600); text(SOURCES[i], x + 14, y + 23, NAVY);
  const [sx, sy] = shared(i), rw = w - 28;
  box(x + 14, sy - 16, rw, 32, hot > 0 ? `rgba(10,53,214,${.12 * hot})` : null, hot > 0 ? BLUE : "#0a1a4a33", 1 + hot);
  if (!gone) { box(x + 26, sy - 8, rw * .55, 5, hot > .5 ? RESULTS[i][3] : "#0a1a4a80"); box(x + 26, sy + 4, rw * .36, 4, "#0a1a4a40"); }
  else { c.globalAlpha *= used; font(px(15), 600); text("Shared", x + 26, sy + 1, BLUE); c.globalAlpha = fade(t); }
  [0, 1].forEach((j) => { const ly = y + 95 + j * 27; lock(x + 24, ly, 9); box(x + 42, ly - 3, rw * (j ? .42 : .58), 6, "#0a1a4a26"); });
  if (paid > 0) coin(x + w - 32, y + h - 31, 1 + .25 * Math.sin(clamp(paid / .4) * Math.PI));
}
function results(t) {
  const a = ease((t - 4.2) / .7); if (a <= 0) return; const [x, y, w, h] = S.res, rh = (h - 44) / 4, got = RESULTS.filter((_, i) => t > PULL(i) + 1).length;
  c.globalAlpha *= a; box(x, y, w, h, "#fff", NAVY); box(x, y, w, 44, NAVY); font(px(19), 600); text("Your results", x + 18, y + 23, "#fff");
  font(px(17), 500); text(got ? `${got} found` : "Searching", x + w - 18, y + 23, "#ccd6f3", "right");
  RESULTS.forEach(([type, title, sub, col], i) => { const top = y + 44 + rh * i, r = clamp((t - PULL(i) - 1) / .75); if (i) box(x + 16, top, w - 32, 1, "#0a1a4a26");
    if (r <= 0) { box(x + 18, top + rh / 2 - 12, w * .5, 7, "#0a1a4a14"); box(x + 18, top + rh / 2 + 6, w * .34, 6, "#0a1a4a14"); return; }
    box(x, top + 1, 7, rh - 1, col); font(px(22, 14), 500, "Newsreader, Georgia, serif"); text(title.slice(0, Math.ceil(r * title.length)), x + 20, top + rh * .33, NAVY);
    font(px(16.5), 400); text(sub.slice(0, Math.ceil(clamp(r * 1.6 - .6) * sub.length)), x + 20, top + rh * .7, SOFT);
    font(px(15), 600); text(type, x + w - 16, top + rh * .33, col, "right"); });
  c.globalAlpha = fade(t);
}
function library(t) {
  const [x, y, w, h] = S.lib, n = 26, step = (w - 40) / n;
  const slot = [6, 11, 16, 21];                       // where the four new records are filed
  for (let i = 0; i < n; i++) { const j = slot.indexOf(i), up = j < 0 ? 1 : ease((t - FILE(j) - .75) / .4); if (!up) continue;
    const tall = 18 + ((i * 7) % 5) * 2 + (j < 0 ? 0 : 16); box(x + 20 + i * step, y - tall * up, step * 1.7, tall * up + 4, j < 0 ? "#f4e7cf" : RESULTS[j][3], j < 0 ? "#0a1a4a59" : null, 1); }
  box(x, y, w, h, NAVY); const glow = clamp((t - 12.6) / .6) * (1 - clamp((t - 14.4) / 1)); if (glow) box(x - 4, y - 4, w + 8, h + 8, null, `rgba(227,176,75,${glow})`, 4);
  font(px(25, 15), 500, "Newsreader, Georgia, serif"); text("Shared repository", x + w / 2, y + h / 2 + 2, "#fff", "center");
}
const fade = (t) => Math.min(clamp(t / .4 + (t < .01 ? 0 : .2)), clamp((END - t) / FADE));
function draw(t) {
  c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); c.clearRect(0, 0, S.w, S.h); c.globalAlpha = fade(t);
  bar(t);
  // the question goes out to every collection
  const [bx, by, bw, bh] = S.bar; SOURCES.forEach((_, i) => { const f = ease((t - 4.1 - i * .08) / .7), o = 1 - clamp((t - 4.9) / .8); if (f <= 0 || o <= 0) return;
    const to = [S.src[i][0] + S.src[i][2] / 2, S.src[i][1] - 10], from = [bx + bw / 2 + (to[0] < S.w / 2 ? -1 : 1) * bw * .42, by + bh], p = bend(from, to, f, -10); c.globalAlpha = fade(t) * o; ring(p[0], p[1], 7, BLUE); c.globalAlpha = fade(t); });
  results(t); SOURCES.forEach((_, i) => source(i, t)); library(t);
  const rx = S.res[0] + S.res[2] / 2;
  RESULTS.forEach((r, i) => {
    const f = (t - PULL(i)) / 1.05; if (f > 0 && f < 1.25) { const p = bend(shared(i), [rx, rowY(i)], ease(f), 30); slip(p[0], p[1], 180, 40, r[3], 1 - clamp((f - 1) / .25)); }
    const g = (t - FILE(i)) / .85; if (g > 0 && g < 1) { const e = ease(g), to = S.lib[0] + 20 + [6, 11, 16, 21][i] * (S.lib[2] - 40) / 26 + 12; slip(rx + (to - rx) * e, rowY(i) + (S.lib[1] - 14 - rowY(i)) * e, 180 - 130 * e, 40 - 8 * e, r[3], 1 - clamp((g - .85) / .15)); }
    const q = (t - PAY(i)) / 1.3; if (q > 0 && q < 1) { const [x, y, w, h] = S.src[i], p = bend([S.lib[0] + S.lib[2] / 2, S.lib[1] + 10], [x + w - 32, y + h - 31], ease(q), 10); coin(p[0], p[1], Math.min(1, q * 5)); }
  });
}
const steps = [...document.querySelectorAll("#sparts button")], pz = $("spause"), STOPS = [...STARTS.slice(1), END];
const show = () => { draw(clock); const s = STARTS.filter((v) => clock >= v).length - 1; steps.forEach((b, i) => b.style.setProperty("--p", i < s ? 1 : i > s ? 0 : clamp((clock - STARTS[i]) / (Math.min(STOPS[i], HOLD) - STARTS[i])))); if (s !== stage) { stage = s; steps.forEach((b, i) => i === s ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); } };
function size() { const w = cv.clientWidth; if (!w) return; S = innerWidth <= 760 ? TALL : WIDE; k = w / S.w; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(S.h * k * dpr); show(); }
const setPause = (v) => { paused = v; pz.textContent = v ? "Play" : "Pause"; };
pz.onclick = () => setPause(!paused); setPause(paused);
steps.forEach((b, i) => b.onclick = () => { clock = still ? [4, 11, HOLD][i] : STARTS[i] + .01; show(); });
new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(cv);
new ResizeObserver(size).observe(cv); document.fonts.ready.then(size);
(function frame(now) { const d = Math.min(.05, (now - last) / 1000); last = now; if (!paused && seen) { clock = (clock + d) % END; show(); } requestAnimationFrame(frame); })(last);
}
