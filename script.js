"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const EMAIL = "anushaneelgund25@gmail.com";
const GH = "https://github.com/anushaneelgund0X";
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast("Storage is full. Try a smaller image."); return false; } }
};
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2400); }
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
$("#yr").textContent = new Date().getFullYear();

/* Mobile nav */
const burger = $(".burger"), menu = $("#menu");
burger.onclick = () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
$$("#menu a").forEach(a => a.onclick = () => { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); });

/* Scroll reveal, skill bars and active nav link */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  $$(".skill", e.target).forEach(s => $("i", s).style.width = s.dataset.v + "%");
  $$("#menu a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { threshold: .2 });
$$(".reveal").forEach(s => io.observe(s));

/* Typed text */
const words = ["Python", "clean web design", "automation", "AI"];
let wi = 0, ci = 0, del = false;
(function type() {
  const w = words[wi], el = $("#typed");
  el.textContent = w.slice(0, ci += del ? -1 : 1);
  let d = del ? 50 : 110;
  if (!del && ci === w.length) { del = true; d = 1400; }
  else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; d = 400; }
  setTimeout(type, d);
})();

/* Profile photo (saved in this browser) */
const photo = $("#photo");
function showPhoto(src) { photo.src = src; photo.hidden = false; $("#photoHint").hidden = true; }
const savedPhoto = store.get("photo", null); if (savedPhoto) showPhoto(savedPhoto);
$("#photoInput").onchange = e => readImg(e.target.files[0], src => { showPhoto(src); store.set("photo", src); });
function readImg(file, cb) {
  if (!file) return cb(null);
  const r = new FileReader(); r.onload = () => cb(r.result); r.readAsDataURL(file);
}

/* Custom cursor */
const cur = $(".cursor");
addEventListener("mousemove", e => { cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px"; });
document.addEventListener("mouseover", e => cur.classList.toggle("big", !!e.target.closest("a,button,.card,.photo")));

/* Projects: add, edit, delete, filter */
const defaults = [
  { id: 1, title: "RuralWorks", desc: "A web platform concept connecting rural communities with work opportunities.", tech: "HTML, CSS, JavaScript", cat: "Web", live: "", github: GH, img: "" },
  { id: 2, title: "YatraGo", desc: "A unified India travel companion that helps travellers navigate, translate, plan trips, discover local places and connect with local communities. It promotes inclusive tourism, stronger local economies and greener travel.", tech: "Travel Platform, AI, Accessibility, Sustainable Tourism", cat: "Web", live: "", github: GH, img: "yatrago.webp" },
  { id: 3, title: "Peer Learning and Study Group Scheduler", desc: "Helps students form study groups and schedule sessions together.", tech: "Web, Python", cat: "Hackathon", live: "", github: GH, img: "peer-learning.png", award: "Best Project Award, CodeFiesta 6.0" }
];
let projects = store.get("projects", defaults);
const peer = projects.find(p =>
  p.title === "Peer Learning and Study Group Scheduler"
);

if (peer) {
  peer.img = "peer-learning.png";
}

store.set("projects", projects);
// Refresh these two project cards from the portfolio defaults so their new
// descriptions and image paths also appear for visitors with older saved data.
for (const updated of defaults.filter(p => p.title === "YatraGo" || p.title === "College AI WhatsApp Chatbot")) {
  const existing = projects.find(p =>
    p.title === updated.title ||
    (updated.title === "College AI WhatsApp Chatbot" && p.title === "College AI Assistant")
  );
  if (existing) Object.assign(existing, updated, { id: existing.id });
  else projects.push(updated);
}
store.set("projects", projects);
let filter = "All", editId = null;
const save = () => store.set("projects", projects);

function render() {
  const cats = ["All", ...new Set(projects.map(p => p.cat))];
  if (!cats.includes(filter)) filter = "All";
  $(".filters").innerHTML = cats.map(c => `<button class="${c === filter ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  const list = projects.filter(p => filter === "All" || p.cat === filter);
  $("#projGrid").innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="thumb">${p.img ? `<img src="${p.img}" alt="${esc(p.title)} screenshot">` : esc(p.title[0] || "?")}</div>
      <div class="cbody">
        ${p.award ? `<span class="badge">🏆 ${esc(p.award)}</span>` : ""}
        <h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
        <div class="chips s">${p.tech.split(",").filter(t => t.trim()).map(t => `<span>${esc(t.trim())}</span>`).join("")}</div>
        <div class="cbtns">
          <a class="btn primary ${p.live ? "" : "off"}" href="${esc(p.live || "#")}" target="_blank" rel="noopener" ${p.live ? "" : 'aria-disabled="true" title="Add a live demo link with Edit"'}>Live Demo</a>
          <a class="btn ghost ${p.github ? "" : "off"}" href="${esc(p.github || "#")}" target="_blank" rel="noopener">GitHub</a>
          <button class="btn ghost" data-edit="${p.id}">Edit</button>
          <button class="btn ghost" data-del="${p.id}">Delete</button>
        </div>
      </div>
    </article>`).join("") : "<p>No projects here yet. Use Add project to create one.</p>";
}
$(".filters").onclick = e => { if (e.target.dataset.c) { filter = e.target.dataset.c; render(); } };
$("#projGrid").onclick = e => {
  const ed = e.target.dataset.edit, dl = e.target.dataset.del;
  if (ed) openDlg(projects.find(p => p.id == ed));
  if (dl && confirm("Delete this project?")) { projects = projects.filter(p => p.id != dl); save(); render(); toast("Project deleted"); }
};
const dlg = $("#dlg"), pf = $("#pform");
function openDlg(p) {
  editId = p ? p.id : null;
  $("#dlgTitle").textContent = p ? "Edit project" : "Add project";
  pf.reset();
  if (p) ["title", "desc", "tech", "cat", "live", "github"].forEach(k => pf.elements[k].value = p[k] || "");
  dlg.showModal();
}
$("#addBtn").onclick = () => openDlg(null);
$("#cancel").onclick = () => dlg.close();
pf.onsubmit = e => {
  e.preventDefault();
  const f = pf.elements, file = f.img.files[0];
  readImg(file, src => {
    const old = projects.find(p => p.id === editId);
    const data = { title: f.title.value.trim(), desc: f.desc.value.trim(), tech: f.tech.value, cat: f.cat.value, live: f.live.value.trim(), github: f.github.value.trim(), img: src || old?.img || "" };
    if (old) Object.assign(old, data); else projects.push({ id: Date.now(), ...data });
    if (save()) { dlg.close(); render(); toast("Project saved"); }
  });
};
render();

/* Contact */
$("#copyBtn").onclick = async () => {
  try { await navigator.clipboard.writeText(EMAIL); toast("Email copied"); }
  catch { prompt("Copy this email:", EMAIL); }
};
$("#form").onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements, errs = $$(".err", e.target);
  const checks = [
    [f.name, f.name.value.trim().length >= 2, "Enter your name."],
    [f.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value), "Enter a valid email address."],
    [f.message, f.message.value.trim().length >= 10, "Write at least 10 characters."]
  ];
  let ok = true;
  checks.forEach(([, valid, msg], i) => { errs[i].textContent = valid ? "" : msg; if (!valid) ok = false; });
  if (!ok) return;
  const body = `${f.message.value}\n\nFrom: ${f.name.value} (${f.email.value})`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Portfolio message from " + f.name.value)}&body=${encodeURIComponent(body)}`;
  toast("Opening your email app"); e.target.reset();
};
