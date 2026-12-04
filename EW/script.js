// ---------- Data (demo, saved in localStorage) ----------
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

let attendance = store.get("attendance", [
  { date: "2026-12-01", in: "09:02", out: "17:30", status: "Present" },
  { date: "2026-12-02", in: "09:41", out: "17:45", status: "Late" },
  { date: "2026-12-03", in: "08:55", out: "17:20", status: "Present" }
]);
let leaves = store.get("leaves", [
  { id: 1, emp: "Ravi Kumar", type: "Sick Leave", from: "2026-12-10", to: "2026-12-11", reason: "Fever", status: "Pending" },
  { id: 2, emp: "Anita Rao", type: "Annual Leave", from: "2026-12-20", to: "2026-12-24", reason: "Family trip", status: "Pending" }
]);

const $ = id => document.getElementById(id);
const todayStr = () => new Date().toISOString().slice(0, 10);
const pad = n => String(n).padStart(2, "0");
const timeStr = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;

// ---------- Tabs ----------
document.querySelectorAll("#nav button").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#nav button").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    btn.classList.add("active");
    $(btn.dataset.tab).classList.add("active");
  };
});

// ---------- Clock ----------
function tick() {
  const n = new Date();
  $("clock").textContent = `${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`;
  $("date").textContent = n.toDateString();
}
setInterval(tick, 1000); tick();

// ---------- Check in / out ----------
function todayRecord() { return attendance.find(r => r.date === todayStr()); }

$("btnIn").onclick = () => {
  if (todayRecord()) return;
  const now = new Date();
  const late = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 30);
  attendance.push({ date: todayStr(), in: timeStr(now), out: "", status: late ? "Late" : "Present" });
  $("checkMsg").textContent = "Checked in at " + timeStr(now);
  save();
};

$("btnOut").onclick = () => {
  const rec = todayRecord();
  if (!rec || rec.out) return;
  rec.out = timeStr(new Date());
  $("checkMsg").textContent = "Checked out at " + rec.out;
  save();
};

// ---------- Leave form ----------
$("leaveForm").onsubmit = e => {
  e.preventDefault();
  const from = $("fromDate").value, to = $("toDate").value;
  if (to < from) { $("leaveMsg").textContent = "End date cannot be before start date."; return; }
  leaves.push({
    id: Date.now(), emp: "You", type: $("leaveType").value,
    from, to, reason: $("reason").value.trim(), status: "Pending"
  });
  e.target.reset();
  $("leaveMsg").textContent = "Leave request submitted.";
  save();
};

// ---------- Approve / reject ----------
function setStatus(id, status) {
  const l = leaves.find(x => x.id === id);
  if (l) { l.status = status; save(); }
}

// ---------- Rendering ----------
function save() {
  store.set("attendance", attendance);
  store.set("leaves", leaves);
  render();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function render() {
  // Dashboard stats
  $("statPresent").textContent = attendance.filter(r => r.status === "Present").length;
  $("statLate").textContent = attendance.filter(r => r.status === "Late").length;
  $("statLeave").textContent = leaves.filter(l => l.status === "Approved").reduce((s, l) => s + days(l.from, l.to), 0);
  $("statPending").textContent = leaves.filter(l => l.status === "Pending").length;

  const rec = todayRecord();
  $("todayStatus").textContent = !rec ? "Not checked in yet."
    : rec.out ? `Checked in ${rec.in}, checked out ${rec.out}.` : `Checked in at ${rec.in}. Not checked out yet.`;
  $("btnIn").disabled = !!rec;
  $("btnOut").disabled = !rec || !!rec.out;

  // History
  $("historyBody").innerHTML = [...attendance].sort((a, b) => b.date.localeCompare(a.date)).map(r => {
    let hrs = "-";
    if (r.out) {
      const [h1, m1] = r.in.split(":").map(Number), [h2, m2] = r.out.split(":").map(Number);
      hrs = (((h2 * 60 + m2) - (h1 * 60 + m1)) / 60).toFixed(1);
    }
    return `<tr><td>${r.date}</td><td>${r.in}</td><td>${r.out || "-"}</td><td>${hrs}</td>
            <td><span class="badge ${r.status}">${r.status}</span></td></tr>`;
  }).join("");

  // Leave requests
  $("leaveBody").innerHTML = leaves.map(l => `
    <tr>
      <td>${esc(l.emp)}</td><td>${esc(l.type)}</td><td>${l.from}</td><td>${l.to}</td><td>${esc(l.reason)}</td>
      <td><span class="badge ${l.status}">${l.status}</span></td>
      <td>${l.status === "Pending"
        ? `<button class="btn green small" data-id="${l.id}" data-act="Approved">Approve</button>
           <button class="btn red small" data-id="${l.id}" data-act="Rejected">Reject</button>` : "-"}</td>
    </tr>`).join("");
}

$("leaveBody").onclick = e => {
  const b = e.target.closest("button[data-id]");
  if (b) setStatus(Number(b.dataset.id), b.dataset.act);
};

render();