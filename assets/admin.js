// golden edge — the admin console: numbers, requests, visits, pixels. Talks only to /api/admin.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = n => Number(n || 0).toLocaleString("fr-FR").replace(/[  ]/g, " ");
const KEY = "ge_admin";
let sess = null; try { sess = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
const state = { tab: "stats", range: "7", tests: false, vtype: "", leads: [], timer: null };

// ── signing in, and keeping the session fresh ──
async function call(action, body = {}, retry = true) {
  if (sess && sess.expires_at && sess.expires_at * 1000 - Date.now() < 60e3) await refresh();
  const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json", ...(sess ? { authorization: "Bearer " + sess.access_token } : {}) }, body: JSON.stringify({ action, tests: state.tests, ...body }) });
  if (r.status === 401 && retry && sess) { if (await refresh()) return call(action, body, false); }
  if (r.status === 401) { signOut(); throw new Error("sign in"); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "HTTP " + r.status);
  return j;
}
async function refresh() {
  if (!sess || !sess.refresh_token) return false;
  const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "refresh", refresh_token: sess.refresh_token }) });
  if (!r.ok) return false;
  sess = await r.json(); localStorage.setItem(KEY, JSON.stringify(sess)); return true;
}
function signOut() { sess = null; localStorage.removeItem(KEY); clearInterval(state.timer); $("#app").hidden = true; $("#login").hidden = false; }
$("#lform").addEventListener("submit", async e => {
  e.preventDefault(); $("#lerr").textContent = "";
  const btn = $("#lform button"); btn.disabled = true;
  try {
    const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "login", email: $("#lemail").value.trim(), password: $("#lpass").value }) });
    if (!r.ok) throw new Error(r.status === 401 ? "الإيميل ولاّ كلمة السر غالطين." : "مشكل في السيرفر، عاود جرّب.");
    sess = await r.json(); localStorage.setItem(KEY, JSON.stringify(sess));
    if (localStorage.getItem("ge_test") === null) localStorage.setItem("ge_test", "1");   // the owner's own visits stay out of the numbers
    $("#lpass").value = ""; start();
  } catch (err) { $("#lerr").textContent = err.message; }
  btn.disabled = false;
});
$("#logout").onclick = signOut;

// ── tabs, range, tests ──
$$("#tabs button").forEach(b => b.onclick = () => show(b.dataset.tab));
function show(tab) {
  state.tab = tab;
  $$("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === tab));
  $$("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== tab);
  $(".range").style.visibility = tab === "stats" ? "visible" : "hidden";
  clearInterval(state.timer);
  load();
  if (tab === "visits") state.timer = setInterval(() => document.visibilityState === "visible" && loadVisits(), 20e3);
  if (tab === "stats") state.timer = setInterval(() => document.visibilityState === "visible" && loadStats(true), 60e3);
}
$$("#range button").forEach(b => b.onclick = () => { state.range = b.dataset.r; $$("#range button").forEach(x => x.setAttribute("aria-pressed", x === b)); loadStats(); });
$("#tests").onchange = e => { state.tests = e.target.checked; load(); };
$("#refresh").onclick = () => load();
function load() { return { stats: loadStats, leads: loadLeads, visits: loadVisits, settings: loadSettings }[state.tab](); }
function span() {
  const to = new Date(), d = new Date();
  if (state.range === "today") { d.setHours(0, 0, 0, 0); return { from: d.toISOString(), to: to.toISOString() }; }
  if (state.range === "all") return { from: "2026-12-01T00:00:00Z", to: to.toISOString() };
  d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (+state.range - 1));
  return { from: d.toISOString(), to: to.toISOString() };
}

// ── words for what the site records ──
const PLACE = { nav: "القائمة الفوقانية", hero: "أول الصفحة", dock: "الأزرار العايمة", bar: "البار اللوطاني", footer: "آخر الصفحة", sheet: "داخل الفورم", sell: "«بيع مشروعك»", projects: "المشاريع", about: "شكون ورانا", faq: "الأسئلة", us: "علاش نحنا", how: "كيفاش تصير البيعة", mission: "المهمّة", what: "شنوّة نعملو", own: "آخر صفحة Pointili", page: "الصفحة", deal: "البيعة" };
const KIND = { wa: "واتساب", call: "تليفون", demo: "فورم ديمو", offer: "فورم عرض", sell: "فورم «بيع مشروعك»" };
const TYPE = { view: "زيارة", click: "نقرة", sheet: "فتح فورم", lead: "طلب", leave: "خرج", video: "فيديو" };
const LEADK = { demo: "ديمو خاص", offer: "عرض سوم", sell: "يحب يبيع مشروع" };
const STATUS = { new: "جديد", contacted: "كلّمناه", serious: "جدّي", won: "تمّت", lost: "ما تمّتش", spam: "سبام" };
const button = l => { const [k, p] = String(l || "").split(":"); return (KIND[k] || k) + (p ? " · " + (PLACE[p] || p) : ""); };
const pageName = p => ({ "/": "الرئيسية", "/pointili": "Pointili", "/admin": "الإدارة" }[p] || p || "—");
const srcName = s => ({ direct: "مباشرة (من غير مصدر)", facebook: "Facebook", instagram: "Instagram", "facebook.com": "Facebook", "instagram.com": "Instagram", google: "Google", "google.com": "Google", tiktok: "TikTok", whatsapp: "WhatsApp" }[s] || s);
const dur = s => s == null ? "—" : s < 60 ? Math.round(s) + " ث" : Math.floor(s / 60) + " د " + String(Math.round(s % 60)).padStart(2, "0") + " ث";
const when = iso => { const d = new Date(iso), m = (Date.now() - d) / 60e3; if (m < 1) return "توّا"; if (m < 60) return "قبل " + Math.round(m) + " دقيقة"; if (m < 1440) return "قبل " + Math.round(m / 60) + " ساعة"; return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
const clock = iso => { const d = new Date(iso); return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
const device = (d, b) => [{ mobile: "تليفون", desktop: "كمبيوتر", tablet: "تابلات" }[d] || d, b].filter(Boolean).join(" · ");

// ── the numbers ──
async function loadStats(quiet) {
  if (!quiet) $("#kpis").classList.add("ld");
  try {
    const s = await call("stats", span());
    const t = s.totals || {}, p = s.prev || {};
    $("#live b").textContent = s.live || 0; $("#live").classList.toggle("on", s.live > 0);
    const nl = $("#nl"); nl.hidden = !s.new_leads; nl.textContent = s.new_leads;
    const conv = t.visitors ? Math.min(100, (t.contacts_people || 0) / t.visitors * 100) : 0;
    const k = [
      ["الزوّار", t.visitors, p.visitors, "ناس مختلفين"],
      ["الصفحات المشافة", t.views, p.views, (t.sessions || 0) + " زيارة"],
      ["طلبات الفورم", t.leads, p.leads, "ديمو، عرض، بيع", "hot"],
      ["نقرات واتساب", t.wa, p.wa, "ضغطو على واتساب"],
      ["نقرات تليفون", t.calls, p.calls, "ضغطو على النومرو"],
      ["فتحو الفورم", t.forms, p.forms, "ديمو، عرض ولاّ بيع"],
      ["نسبة التواصل", conv.toFixed(1) + "%", null, "من الزوّار كلّمونا ولاّ بعثو طلب"],
      ["الوقت في الصفحة", dur(t.avg_dur), null, "معدّل · هبطو " + (t.avg_depth ?? 0) + "% من الصفحة"]
    ];
    $("#kpis").innerHTML = k.map(([l, v, pv, sub, cls]) => {
      let d = ""; if (pv != null && typeof v === "number") { const diff = v - pv; d = pv === 0 && v === 0 ? "" : `<span class="d ${diff > 0 ? "up" : diff < 0 ? "dn" : ""}">${diff > 0 ? "▲" : diff < 0 ? "▼" : "="} ${nf(Math.abs(diff))}</span>`; }
      return `<div class="kpi ${cls || ""}"><span class="l">${l}</span><b>${typeof v === "number" ? nf(v) : esc(v)}</b><span class="s">${esc(sub)} ${d}</span></div>`;
    }).join("");
    $("#chSub").textContent = s.bucket === "hour" ? "بالساعة" : "بالنهار";
    bars($("#chV"), s.series, [["visitors", "c0", "زوّار"]], s.bucket);
    bars($("#chC"), s.series, [["wa", "c1", "واتساب"], ["calls", "c2", "تليفون"], ["leads", "c3", "طلبات"]], s.bucket);
    const f = s.funnel || {}, base = f.visitors || 0;
    $("#funnel").innerHTML = [["دخلو للموقع", f.visitors], ["هبطو لنصّ الصفحة", f.scrolled], ["ضغطو على زر تواصل ولاّ فورم", f.contacted], ["بعثو طلب", f.leads]].map(([l, n]) =>
      `<div class="fr"><span>${l}</span><div class="ft"><i style="width:${base && n ? Math.max(2, n / base * 100) : 0}%"></i></div><b>${nf(n)}</b><small>${base ? Math.round(n / base * 100) : 0}%</small></div>`).join("");
    const tbl = (title, rows, cols, opts = {}) => {
      if (!rows || !rows.length) return `<div class="card"><h2>${title}</h2><p class="empty">حتّى شي مازال.</p></div>`;
      const max = Math.max(...rows.map(r => r[cols[0][0]] || 0), 1);
      return `<div class="card"><h2>${title}</h2><table class="tbl"><thead><tr><th></th>${cols.map(c => `<th>${c[1]}</th>`).join("")}</tr></thead><tbody>${rows.map(r =>
        `<tr><td class="nm"><span class="bgbar" style="width:${(r[cols[0][0]] || 0) / max * 100}%"></span><span>${esc(opts.name ? opts.name(r.name) : r.name)}</span></td>${cols.map(c => `<td>${nf(r[c[0]])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    };
    const vcl = [["visitors", "زوّار"], ["contacts", "تواصل"], ["leads", "طلبات"]];
    $("#tables").innerHTML = [
      tbl("المصادر", s.sources, vcl, { name: srcName }),
      tbl("الحملات (utm_campaign)", s.campaigns, vcl),
      tbl("الإعلانات (utm_content)", s.ads, [["visitors", "زوّار"], ["contacts", "تواصل"]]),
      tbl("أنهي زر ضغطو عليه", s.buttons, [["n", "مرّات"], ["people", "ناس"]], { name: button }),
      tbl("الصفحات", s.pages, [["views", "مشاهدات"], ["visitors", "زوّار"]], { name: pageName }),
      tbl("الأجهزة", s.devices, [["n", "زوّار"]], { name: d => device(d) }),
      tbl("المتصفّح / التطبيق", s.browsers, [["n", "زوّار"]]),
      tbl("البلدان", s.countries, [["n", "زوّار"]]),
      tbl("المدن", s.cities, [["n", "زوّار"]]),
      tbl("اللغة", s.langs, [["n", "زوّار"]], { name: l => ({ ar: "العربية", fr: "Français", en: "English" }[l] || l) }),
      tbl("أنواع الطلبات", s.lead_kinds, [["n", "طلبات"]], { name: k => LEADK[k] || k })
    ].join("");
  } catch (e) { if (e.message !== "sign in") $("#kpis").innerHTML = `<p class="empty">ما نجمتش نجيب الأرقام: ${esc(e.message)}</p>`; }
  $("#kpis").classList.remove("ld");
}
function bars(box, series, keys, bucket) {
  series = series || [];
  const tot = series.map(r => keys.reduce((a, [k]) => a + (r[k] || 0), 0)), max = Math.max(1, ...tot);
  const W = 640, H = 170, pad = 22, n = Math.max(series.length, 1), bw = (W - 8) / n, g = Math.min(2, bw * .2);
  const lab = t => bucket === "hour" ? t.slice(11, 13) + "h" : t.slice(8, 10) + "/" + t.slice(5, 7);
  const step = Math.ceil(n / 10);
  let svg = `<svg viewBox="0 0 ${W} ${H + pad}" preserveAspectRatio="none" role="img"><line x1="0" x2="${W}" y1="${H}" y2="${H}" class="ax"/>`;
  series.forEach((r, i) => {
    let y = H; const x = 4 + i * bw;
    keys.forEach(([k, c]) => { const h = (r[k] || 0) / max * (H - 14); if (h > 0) { y -= h; svg += `<rect class="${c}" x="${x + g / 2}" y="${y}" width="${Math.max(1, bw - g)}" height="${h}" rx="${Math.min(4, (bw - g) / 2)}"/>`; y -= h > 3 ? 1.5 : 0; } });
    svg += `<rect class="hit" x="${x}" y="0" width="${bw}" height="${H}" data-i="${i}"/>`;
    if (i % step === 0) svg += `<text x="${x + bw / 2}" y="${H + 16}" text-anchor="middle">${lab(r.t)}</text>`;
  });
  svg += `<text x="${W - 2}" y="11" text-anchor="end" class="mx">${nf(max)}</text></svg>`;
  box.innerHTML = svg;
  const tip = $("#tip");
  $$(".hit", box).forEach(h => {
    h.onmouseenter = h.ontouchstart = ev => { const r = series[+h.dataset.i]; tip.innerHTML = `<b>${bucket === "hour" ? r.t.slice(8, 10) + "/" + r.t.slice(5, 7) + " · " + r.t.slice(11, 16) : r.t.slice(8, 10) + "/" + r.t.slice(5, 7)}</b>` + keys.map(([k, c, l]) => `<span><i class="${c}"></i>${l}: ${nf(r[k])}</span>`).join(""); tip.hidden = false; const b = h.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - 170, Math.max(8, b.left + b.width / 2 - 80)) + "px"; tip.style.top = (b.top + scrollY - 10 - tip.offsetHeight + 40) + "px"; h.classList.add("on"); };
    h.onmouseleave = () => { tip.hidden = true; h.classList.remove("on"); };
  });
}

// ── requests ──
let lt; $("#lq").oninput = () => { clearTimeout(lt); lt = setTimeout(loadLeads, 300); };
$("#lst").onchange = () => loadLeads();
async function loadLeads() {
  try {
    const { leads } = await call("leads", { q: $("#lq").value, status: $("#lst").value || undefined, limit: 500 });
    state.leads = leads;
    $("#leads").innerHTML = leads.length ? leads.map(card).join("") : `<p class="empty card">ما فمّا حتّى طلب ${$("#lq").value ? "بالبحث هذا" : "مازال"}. كي يبعث حد الفورم يظهر هنا.</p>`;
  } catch (e) { if (e.message !== "sign in") $("#leads").innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
}
const intl = p => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("00")) d = d.slice(2); if (d.length === 8) d = "216" + d; return d; };
function card(l) {
  const src = [l.utm_source || l.ref ? "من " + srcName(l.utm_source || l.ref) : "مباشرة", l.utm_campaign && "حملة: " + l.utm_campaign, l.utm_content && "إعلان: " + l.utm_content, device(l.device, l.browser), [l.city, l.country].filter(Boolean).join(", ")].filter(Boolean);
  const det = [l.project && ["المشروع", l.project], l.link && ["الرابط", `<a href="${esc(/^https?:\/\//.test(l.link) ? l.link : "https://" + l.link)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(l.link)}</a>`, true], l.amount && ["السوم المقترح", l.amount + " DT"], l.message && ["الميساج", l.message]].filter(Boolean);
  return `<article class="lead st-${l.status}${l.is_test ? " test" : ""}" data-id="${l.id}">
   <div class="lh"><span class="k k-${l.kind}">${LEADK[l.kind] || l.kind}</span><span class="w" title="${esc(clock(l.at))}">${when(l.at)}</span>${l.is_test ? '<span class="tt">تجربة</span>' : ""}
    <select class="ls" aria-label="الحالة">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${k === l.status ? " selected" : ""}>${v}</option>`).join("")}</select></div>
   <div class="lb"><div><b class="n">${esc(l.name)}</b><a class="ph" href="tel:+${intl(l.phone)}" dir="ltr">${esc(l.phone)}</a></div>
    <div class="la"><a class="b sm call" href="tel:+${intl(l.phone)}">📞 اتّصل</a><a class="b sm wa" href="https://wa.me/${intl(l.phone)}?text=${encodeURIComponent("عسلامة " + (l.name || "") + "، معاك golden edge.")}" target="_blank" rel="noopener">واتساب</a>${l.vid ? `<button class="b ghost sm" type="button" data-vid="${esc(l.vid)}">المسار</button>` : ""}</div></div>
   ${det.length ? `<dl>${det.map(([k, v, raw]) => `<dt>${k}</dt><dd>${raw ? v : esc(v)}</dd>`).join("")}</dl>` : ""}
   <p class="src">${src.map(esc).join(" · ")}</p>
   <textarea class="note" rows="1" placeholder="ملاحظة (تتسجّل وحدها)…">${esc(l.note || "")}</textarea>
  </article>`;
}
$("#leads").addEventListener("change", async e => {
  const a = e.target.closest(".lead"); if (!a || !e.target.matches(".ls")) return;
  a.className = a.className.replace(/st-\w+/, "st-" + e.target.value);
  try { await call("lead", { id: +a.dataset.id, status: e.target.value }); flash(a); } catch (err) { alert("ما تسجّلتش: " + err.message); }
});
$("#leads").addEventListener("focusout", async e => {
  if (!e.target.matches(".note")) return; const a = e.target.closest(".lead"), l = state.leads.find(x => x.id == a.dataset.id);
  if (!l || (l.note || "") === e.target.value) return;
  try { await call("lead", { id: l.id, note: e.target.value }); l.note = e.target.value; flash(a); } catch (err) { alert("ما تسجّلتش: " + err.message); }
});
const flash = el => { el.classList.add("ok"); setTimeout(() => el.classList.remove("ok"), 900); };
$("#csv").onclick = async () => {
  const { leads } = await call("leads", { q: $("#lq").value, status: $("#lst").value || "all", limit: 5000 });
  const cols = ["at", "kind", "status", "name", "phone", "project", "link", "amount", "message", "note", "utm_source", "utm_campaign", "utm_content", "ref", "device", "browser", "city", "country", "lang", "page"];
  const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const csv = "﻿" + cols.join(",") + "\n" + leads.map(l => cols.map(c => q(c === "at" ? clock(l.at) : l[c])).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "golden-edge-leads-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
};

// ── visits ──
$$("#vtype button").forEach(b => b.onclick = () => { state.vtype = b.dataset.t; $$("#vtype button").forEach(x => x.setAttribute("aria-pressed", x === b)); loadVisits(); });
async function loadVisits() {
  try {
    const { events } = await call("events", { type: state.vtype || undefined, limit: 200 });
    $("#vt").innerHTML = `<thead><tr><th>الوقت</th><th>شنوّة</th><th>التفاصيل</th><th>المصدر</th><th>الجهاز</th><th>وين</th><th>الزائر</th></tr></thead><tbody>${events.map(e => {
      const what = e.type === "view" ? pageName(e.page) + (e.is_new ? ' <span class="nw">جديد</span>' : "") : e.type === "leave" ? pageName(e.page) + " · " + dur(e.dur) + " · " + (e.depth ?? 0) + "%" : e.type === "lead" ? (LEADK[e.label] || e.label) : e.type === "video" ? esc(e.label) : esc(button(e.label));
      const src = [e.utm_source || e.ref ? srcName(e.utm_source || e.ref) : "", e.utm_campaign].filter(Boolean).join(" · ") || "—";
      return `<tr class="t-${e.type}${e.is_test ? " test" : ""}"><td title="${esc(clock(e.at))}">${when(e.at)}</td><td><span class="ty">${TYPE[e.type] || e.type}</span></td><td>${what}</td><td>${esc(src)}</td><td>${esc(device(e.device, e.browser))}</td><td>${esc([e.city, e.country].filter(Boolean).join(", ") || "—")}</td><td>${e.vid ? `<button class="vl" type="button" data-vid="${esc(e.vid)}">${esc(e.vid.slice(0, 6))}</button>` : ""}</td></tr>`;
    }).join("") || '<tr><td colspan="7" class="empty">حتّى زيارة مازال.</td></tr>'}</tbody>`;
  } catch (e) { if (e.message !== "sign in") $("#vt").innerHTML = `<tr><td class="empty">${esc(e.message)}</td></tr>`; }
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-vid]"); if (!b) return;
  const { events, leads } = await call("visitor", { vid: b.dataset.vid });
  const first = events[0];
  $("#jbody").innerHTML = (first ? `<p class="hint">أوّل مرّة: ${esc(clock(first.at))} · ${esc(device(first.device, first.browser))} · ${esc([first.city, first.country].filter(Boolean).join(", "))} · ${esc(first.utm_source || first.ref ? srcName(first.utm_source || first.ref) : "مباشرة")}${first.utm_campaign ? " · حملة " + esc(first.utm_campaign) : ""}</p>` : "")
    + (leads.length ? `<p class="hint">بعث ${leads.length} طلب: ${leads.map(l => esc(l.name) + " (" + esc(l.phone) + ")").join("، ")}</p>` : "")
    + `<ol class="jr">${events.map(e => `<li class="t-${e.type}"><time>${esc(clock(e.at))}</time><span>${TYPE[e.type] || e.type}</span><em>${e.type === "view" ? pageName(e.page) : e.type === "leave" ? dur(e.dur) + " · " + (e.depth ?? 0) + "%" : e.type === "lead" ? LEADK[e.label] || e.label : esc(button(e.label))}</em></li>`).join("")}</ol>`;
  $("#jm").hidden = false;
});
$("#jm").addEventListener("click", e => { if (e.target === $("#jm") || e.target.closest("[data-close]")) $("#jm").hidden = true; });
addEventListener("keydown", e => { if (e.key === "Escape") $("#jm").hidden = true; });

// ── pixels and settings ──
async function loadSettings() {
  try {
    const s = await call("settings_get");
    ["meta_pixel_id", "meta_test_code", "tiktok_pixel_id", "ga4_id"].forEach(k => $("#" + k).value = s[k] || "");
    $("#meta_capi_token").value = ""; $("#meta_capi_token").placeholder = s.meta_capi_token ? "مسجّل (" + s.meta_capi_token + ") — اكتب واحد جديد باش تبدّلو" : "EAAG…";
    const l = s.meta_capi_last;
    $("#mMeta").innerHTML = (s.meta_pixel_id ? `<span class="okc">✓ البيكسل ${esc(s.meta_pixel_id)} مركّب على الموقع.</span> ` : `<span class="wr">البيكسل مازال ما تحطّش: حطّ الرقم وسجّل.</span> `)
      + (s.meta_capi_token ? "Conversions API: مركّبة." : "Conversions API: ما فمّاش توكن (اختياري).")
      + (l ? `<br>آخر إرسال من السيرفر: ${esc(l.event)} · ${esc(clock(l.at))} · ${l.ok ? '<span class="okc">وصل</span>' : '<span class="wr">ما وصلش: ' + esc(l.error) + "</span>"}` : "");
  } catch (e) { if (e.message !== "sign in") $("#mMeta").textContent = e.message; }
  self();
}
async function save(form, keys, msg) {
  const values = {}; keys.forEach(k => values[k] = $("#" + k).value.trim());
  try { const r = await call("settings_set", { values }); $(msg).innerHTML = '<span class="okc">✓ تسجّل.</span>'; loadSettings(); }
  catch (e) { $(msg).innerHTML = `<span class="wr">ثمّة حاجة موش صحيحة: ثبّت في الأرقام (${esc(e.message)}).</span>`; }
}
$("#sMeta").onsubmit = e => { e.preventDefault(); save(e.target, ["meta_pixel_id", "meta_capi_token", "meta_test_code"], "#mMeta"); };
$("#sOther").onsubmit = e => { e.preventDefault(); save(e.target, ["tiktok_pixel_id", "ga4_id"], "#mOther"); };
$("#capiClear").onclick = async () => { if (!confirm("نمسحو التوكن متاع Conversions API؟")) return; await call("settings_set", { values: { clear_capi_token: true } }); loadSettings(); };
$("#capiTest").onclick = async () => {
  $("#mMeta").textContent = "نبعث…";
  const r = await call("capi_test", {});
  $("#mMeta").innerHTML = r.skipped ? '<span class="wr">لازم Pixel ID و توكن Conversions API باش نجرّبو من السيرفر.</span>' : r.ok ? `<span class="okc">✓ فيسبوك قبل الحدث (${r.received}).</span> ${r.test_code ? "شوفو في Test events بالكود " + esc(r.test_code) + "." : "حطّ Test event code باش تشوفو في Test events."}` : `<span class="wr">فيسبوك رفض: ${esc(r.error)}</span>`;
};
function self() {
  const on = localStorage.getItem("ge_test") === "1";
  $("#mSelf").innerHTML = on ? '<span class="okc">✓ زياراتك من الجهاز هذا ما تتحسبش.</span>' : '<span class="wr">زياراتك من الجهاز هذا تتحسب كيف أي زائر.</span>';
  $("#selfToggle").textContent = on ? "احسب زياراتي" : "ما تحسبش زياراتي";
}
$("#selfToggle").onclick = () => { localStorage.setItem("ge_test", localStorage.getItem("ge_test") === "1" ? "0" : "1"); self(); };
const ub = () => { const camp = $("#uCamp").value.trim(), ad = $("#uAd").value.trim(), src = $("#uSrc").value; const u = new URL(location.origin + $("#uPage").value); u.searchParams.set("utm_source", src); u.searchParams.set("utm_medium", src === "whatsapp" ? "message" : "paid"); if (camp) u.searchParams.set("utm_campaign", camp); if (ad) u.searchParams.set("utm_content", ad); $("#uOut").textContent = u.href; };
["#uCamp", "#uAd", "#uSrc", "#uPage"].forEach(s => $(s).addEventListener("input", ub)); ub();
$$("[data-copy]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText($("#" + b.dataset.copy).textContent); b.textContent = "✓ تنسخ"; setTimeout(() => b.textContent = "انسخ", 1200); } catch {} });

function start() { $("#login").hidden = true; $("#app").hidden = false; show(state.tab); }
if (sess) start(); else { $("#login").hidden = false; }
})();
