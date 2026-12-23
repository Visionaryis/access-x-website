/* Menu, form, sample postings and the still diagrams: used on every page */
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

/* ---------- Small seal in the exchange diagram ---------- */
if ($("seal")) $("seal").innerHTML = rosette(66, 34, 14, 8).map((c) => `<path d="${toPath(c)}"/>`).join("");

/* ---------- Two rings behind the at-a-glance diagram ---------- */
if ($("rings")) $("rings").innerHTML = [[375, GOLD], [825, NAVY]].map(([x, c]) => `<g fill="none" stroke="${c}" stroke-width=".7">` + [[296, 258, 44, 9, .8]].map(([R, r, n, k, o]) => rosette(R, r, n, k).map((p) => `<path opacity="${o}" d="${toPath(p, x, 300)}"/>`).join("")).join("") + "</g>").join("");

/* ---------- Circles of trust ---------- */
const CIRC = [["Family offices", GOLD], ["Founders", NAVY], ["Alumni", GOLD], ["Operators", NAVY], ["Philanthropy", GOLD], ["Industry peers", NAVY]];
if ($("circles")) {
  const X = 310, Y = 268; let h = "", l = "";
  CIRC.forEach(([n, c], i) => {
    const a = (-90 + i * 60) * Math.PI / 180, x = X + 200 * Math.cos(a), y = Y + 192 * Math.sin(a);
    l += `<path d="M${X} ${Y}L${x} ${y}" stroke="${BLUE}" stroke-width="2.5"/>`;
    h += `<circle cx="${x}" cy="${y}" r="72" fill="${CREAM}"/><g fill="none" stroke="${c}" stroke-width=".8" opacity=".7">${rosette(72, 40, 14, 8).map((p) => `<path d="${toPath(p, x, y)}"/>`).join("")}</g>`;
    for (let k = 0; k < 5; k++) { const b = k * 1.257 + i; h += `<path d="M${x} ${y}L${x + 24 * Math.cos(b)} ${y + 24 * Math.sin(b)}" stroke="${c}"/><circle cx="${x + 24 * Math.cos(b)}" cy="${y + 24 * Math.sin(b)}" r="3.6" fill="${c}"/>`; }
    h += `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><rect x="${x - n.length * 4.4 - 9}" y="${y + 62}" width="${n.length * 8.8 + 18}" height="28" fill="${CREAM}"/><text x="${x}" y="${y + 82}">${n}</text>`;
  });
  $("circles").innerHTML = l + h + `<circle cx="${X}" cy="${Y}" r="56" fill="${BLUE}"/><text x="${X}" y="${Y - 3}" style="fill:#fff">Referral</text><text x="${X}" y="${Y + 18}" style="fill:#fff">bank</text>`;
}

/* ---------- Score: automatic or by hand ---------- */
const WORD = ["Low", "Medium", "High"], WHAT = { Trust: 2, Priority: 2, Caliber: 1 }; let mine = null;
const HINT = { auto: "Suggested from her role, how you know her and how often you meet. Nothing is final until you confirm it.", self: "Move a slider to set your own view. Your score replaces the suggestion." };
function score(auto) {
  $("auto").setAttribute("aria-pressed", auto); $("self").setAttribute("aria-pressed", !auto); mine = mine || { ...WHAT }; const v = auto ? WHAT : mine;
  $("rows").innerHTML = Object.keys(WHAT).map((k) => auto ? `<div class="row"><span>${k}</span><span class="meter"><i style="width:${[34, 67, 100][v[k]]}%"></i></span><output>${WORD[v[k]]}</output></div>` : `<label class="row">${k}<input id="s-${k}" type="range" min="0" max="2" value="${v[k]}"><output>${WORD[v[k]]}</output></label>`).join("");
  $("why").textContent = auto ? HINT.auto : HINT.self;
  $("rows").querySelectorAll("input").forEach((i) => i.oninput = () => { mine[i.id.slice(2)] = +i.value; i.nextElementSibling.textContent = WORD[i.value]; });
}
if ($("auto")) { $("auto").onclick = () => score(true); $("self").onclick = () => score(false); score(true); }

/* ---------- Menu and form ---------- */
const nav = $("nav"), menu = $("menu");
const open = (v) => { nav.classList.toggle("open", v); menu.setAttribute("aria-expanded", v); };
menu.onclick = () => open(!nav.classList.contains("open"));
const subs = [...document.querySelectorAll(".sub")];
nav.addEventListener("click", (e) => { if (e.target.closest("a")) { open(false); subs.forEach((s) => s.open = false); } });
document.addEventListener("click", (e) => subs.forEach((s) => { if (!s.contains(e.target)) s.open = false; }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { subs.forEach((s) => s.open = false); open(false); } });
if ($("form")) {
  const want = (location.hash.match(/^#i-([\w-]+)/) || ["", ""])[1].split("-"); document.querySelectorAll("[data-k]").forEach((b) => { if (want.includes(b.dataset.k)) b.checked = true; });
  $("form").onsubmit = (e) => { e.preventDefault(); const f = e.target; if (!f.checkValidity()) { f.reportValidity(); return; } const btn = f.querySelector("[type=submit]"), say = (t) => $("fmsg").textContent = t; btn.disabled = true; say("Sending…");
    fetch("https://formspree.io/f/xyeeejeo", { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } }).then((r) => { if (!r.ok) throw 0; f.reset(); say("Thank you. We have it, and a person will read it."); }).catch(() => say("That didn't send. Please try again in a moment.")).finally(() => btn.disabled = false); };
}

/* ---------- Sample postings: all, sell or buy ---------- */
const fb = [...document.querySelectorAll(".filt button")];
fb.forEach((b) => b.onclick = () => { fb.forEach((x) => x.setAttribute("aria-pressed", x === b)); document.querySelectorAll(".posts tbody tr").forEach((r) => r.hidden = !!b.dataset.side && r.dataset.side !== b.dataset.side); });
}
