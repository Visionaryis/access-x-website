// Trust Graph site — shared script. Runs only the parts a page has.

// 1. Scoring-model explorer (model.html). Illustrative balances, not measured values; each mix sums to 100.
const MIXES = [
  { label: "Investor communities", mix: [22, 24, 18, 14, 10, 8, 4], lead: "Caliber and Trust lead", note: "Track record in the sector and follow-through matter most; readiness to act decides the order of access." },
  { label: "Affinity networks", mix: [16, 12, 14, 14, 10, 30, 4], lead: "Affinity leads, for now", note: "Shared membership solves cold start. Its weight fades as members build a real record." },
  { label: "Cause communities", mix: [16, 22, 14, 8, 8, 28, 4], lead: "Mission and Caliber lead", note: "Here Affinity means mission alignment, earned through actions, paired with specialist diligence." },
  { label: "Crisis readiness", mix: [18, 24, 6, 16, 4, 6, 26], lead: "Surge Capacity leads", note: "Verified quality and spare capacity count most; holding to commitments under stress is rewarded." },
];
const MAX = 30; // the largest share in any mix fills the bar

const explorer = document.getElementById("explorer");
if (explorer) {
  const tabs = explorer.querySelectorAll(".tab");
  const pick = (i) => {
    const m = MIXES[i];
    tabs.forEach((t, k) => { t.classList.toggle("on", k === i); t.setAttribute("aria-pressed", String(k === i)); });
    explorer.querySelector("#mx-lead").textContent = m.lead;
    explorer.querySelector("#mx-note").textContent = m.note;
    explorer.querySelectorAll(".fill").forEach((el) => { el.style.width = Math.round(m.mix[+el.dataset.k] / MAX * 100) + "%"; });
    explorer.querySelectorAll(".pct").forEach((el) => { el.textContent = m.mix[+el.dataset.k] + "%"; });
  };
  tabs.forEach((t) => t.addEventListener("click", () => pick(+t.dataset.i)));
  pick(0);
}

// 2. White-paper request form (white-paper.html). Posts to the form service in the form's action attribute.
const form = document.getElementById("wp-form");
if (form) {
  const thanks = document.getElementById("wp-thanks");
  const error = document.getElementById("wp-error");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      error.textContent = "Please fill in the required fields marked *.";
      error.hidden = false;
      form.querySelector(":invalid")?.focus();
      return;
    }
    error.hidden = true;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // spam trap filled: drop quietly
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Sending…";
    let ok = false;
    try {
      const res = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      ok = res.ok;
    } catch {}
    button.disabled = false;
    button.textContent = "Request the white paper";
    if (!ok) {
      error.textContent = "Something went wrong sending your request. Please try again in a moment.";
      error.hidden = false;
      return;
    }
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });
}
