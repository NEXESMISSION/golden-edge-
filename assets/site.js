// golden edge — shared script: icons, wordmark, three languages, WhatsApp, the request sheet, reveal on scroll.
// A page sets window.PAGE = { T: { key: [en, fr, ar] }, render(t, lang) } before this file runs.
(() => {
const WA = "21656260697", TEL = "+21656260697", TELS = "+216 56 260 697";
const LANGS = ["en", "fr", "ar"];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ── icons + the star ──
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3E2B8"/><stop offset=".55" stop-color="#C9A96A"/><stop offset="1" stop-color="#A5844A"/></linearGradient>
<symbol id="st" viewBox="0 0 20 20"><path d="M10 0C11 6 14 9 20 10C14 11 11 14 10 20C9 14 6 11 0 10C6 9 9 6 10 0Z"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 00-7.3 12.8L3.5 20.5l4.4-1.100A8.500 8.500 0 1012 3.500z"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l7 3v5.500c0 4.300-2.900 7.800-7 9.500-4.100-1.700-7-5.200-7-9.500V6z"/><path d="M9 12l2.200 2.200L15 10.400"/></symbol>
<symbol id="i-box" viewBox="0 0 24 24"><path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/></symbol>
<symbol id="i-up" viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></symbol>
<symbol id="i-key" viewBox="0 0 24 24"><circle cx="8" cy="15" r="4.500"/><path d="M11.300 11.800L20 3M16 7l3 3"/></symbol>
<symbol id="i-gift" viewBox="0 0 24 24"><rect x="3.500" y="9" width="17" height="11.500" rx="2"/><path d="M3.500 13h17M12 9v11.500M12 9C10 9 7.500 8 7.500 6S10 3.500 12 9zm0 0c2 0 4.500-1 4.500-3S14 3.500 12 9z"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><rect x="6.500" y="2.500" width="11" height="19" rx="3"/><path d="M10.500 18.500h3"/></symbol>
<symbol id="i-shop" viewBox="0 0 24 24"><path d="M4 9.500l1.500-5.500h13L20 9.500M4 9.500v10h16v-10M4 9.500c0 1.700 1.300 3 2.700 3s2.600-1.300 2.600-3c0 1.700 1.200 3 2.700 3s2.700-1.300 2.700-3c0 1.700 1.200 3 2.600 3s2.700-1.300 2.700-3M10 19.500v-4h4v4"/></symbol>
<symbol id="i-code" viewBox="0 0 24 24"><path d="M8.500 7.500L4 12l4.500 4.500M15.500 7.500L20 12l-4.500 4.500M13.500 5l-3 14"/></symbol>
<symbol id="i-app" viewBox="0 0 24 24"><rect x="3.500" y="4.500" width="17" height="13" rx="2.500"/><path d="M8.500 20.500h7M3.500 9h17"/></symbol>
<symbol id="i-brand" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.600 2.400 3.800 5.200 3.800 8.500s-1.200 6.100-3.800 8.500c-2.600-2.400-3.800-5.200-3.800-8.500s1.200-6.100 3.800-8.500z"/></symbol>
<symbol id="i-social" viewBox="0 0 24 24"><rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.800"/><path d="M16.800 7.200h.01"/></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 14.500h4"/></symbol>
<symbol id="i-hand" viewBox="0 0 24 24"><path d="M3.500 14.500l4-4 3.500 1 3-3 6.500 6.500M14 8.500l2-2 4.500 4.500M3.500 14.500l5 5 3-1.500 3 1.500 2.500-2.500"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.500v15l12.500-7.500z"/></symbol>
<symbol id="i-insta" viewBox="0 0 24 24"><rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.800"/><path d="M16.800 7.200h.01"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41Z"/></symbol>
<symbol id="i-call" viewBox="0 0 24 24"><path d="M5 4h4l1.500 4.500-2.200 1.400a11 11 0 005.800 5.800l1.400-2.200L20 15v4a1.500 1.500 0 01-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 015 4z"/></symbol>
</defs></svg>`);
const ST = '<svg viewBox="0 0 20 20" aria-hidden="true"><use href="#st"/></svg>';
// one footer for every page
const foot = document.querySelector("footer[data-foot]");
if (foot) foot.innerHTML = `<div class="wrap">
 <div class="cols">
  <div><a href="index.html" class="wm one" data-wm></a><p data-t="footLine"></p></div>
  <div><h2 class="fh" data-t="fStudio"></h2><a href="index.html#what" data-t="fWhat"></a><a href="index.html#us" data-t="fWhy"></a><a href="index.html#how" data-t="fHow"></a><a href="index.html#sell" data-t="navSell"></a><a href="index.html#faq" data-t="fQ"></a></div>
  <div><h2 class="fh" data-t="navProjects"></h2><a href="pointili.html">Pointili</a><a href="scaniha.html">Scaniha</a><a href="https://www.pointili.online" target="_blank" rel="noopener"><span class="n">pointili.online</span><svg class="ic"><use href="#i-up"/></svg></a><a href="https://www.instagram.com/pointili.online/" target="_blank" rel="noopener"><svg class="ic"><use href="#i-insta"/></svg><span class="n">@pointili.online</span></a></div>
  <div><h2 class="fh" data-t="fContact"></h2><a data-wa="waHello"><svg class="ic"><use href="#i-chat"/></svg><span data-t="navCta"></span></a><a href="tel:+21656260697"><svg class="ic"><use href="#i-call"/></svg><span class="n">+216 56 260 697</span></a><small><span lang="ar">العربية</span> · <span lang="fr">Français</span> · <span lang="en">English</span></small></div>
 </div>
 <div class="bot"><span data-t="footCopy"></span><span data-t="footNote"></span></div>
</div>`;
// a call button next to WhatsApp in the top bar
const navWa = document.querySelector(".nav > div > a.btn.gold[data-wa]");
if (navWa) navWa.insertAdjacentHTML("beforebegin", `<a class="btn ghost sm cbtn" href="tel:${TEL}" data-k="nav" data-ta="callUs"><svg class="ic"><use href="#i-call"/></svg></a>`);
// the dock: call + WhatsApp, always one tap away once the visitor scrolls (on phones it is the bottom bar)
const phoneBar = document.querySelector(".bar");
document.body.insertAdjacentHTML("beforeend", `<div class="dock${phoneBar ? " withbar" : ""}" id="dock"><a class="dk call" href="tel:${TEL}" data-k="dock"><svg class="ic"><use href="#i-call"/></svg><span data-t="callShort"></span></a><a class="dk wa" data-wa="waHello" data-k="dock"><svg class="icf"><use href="#i-wa"/></svg><span data-t="navCta"></span></a></div>`);
if (phoneBar) phoneBar.insertAdjacentHTML("afterbegin", `<a class="btn ghost" href="tel:${TEL}" data-k="bar" data-ta="callUs"><svg class="ic"><use href="#i-call"/></svg></a>`);
// «or reach us directly»: the number and WhatsApp, wherever a page asks for it
document.querySelectorAll("[data-reach]").forEach(e => { e.innerHTML = `<span data-t="reachT"></span><a href="tel:${TEL}"><svg class="ic"><use href="#i-call"/></svg><bdi dir="ltr">${TELS}</bdi></a><a data-wa="waHello"><svg class="icf"><use href="#i-wa"/></svg><span data-t="navCta"></span></a>`; });
$$("[data-wm]").forEach(e => { e.innerHTML = '<span class="a">golden' + ST + '</span><span>edge</span>'; e.setAttribute("aria-label", "golden edge"); });

// ── languages ──
const P = window.PAGE || { T: {}, render() {} };
const SHARED = {
 navProjects: ["Projects", "Projets", "المشاريع"], navHow: ["How it works", "Comment ça marche", "كيفاش تصير العملية؟"], navAbout: ["About us", "À propos", "شكون نحنا"],
 navCta: ["WhatsApp", "WhatsApp", "واتساب"],
 aSections: ["Sections", "Sections", "الأقسام"],
 aLang: ["Language", "Langue", "اللغة"],
 skip: ["Skip to content", "Aller au contenu", "امشي للمحتوى"],
 slogan: ["Small businesses. Big possibilities.", "De petites entreprises. De grandes ambitions.", "مشاريع صغار. فرص كبيرة."],
 footLine: ["A Tunisian studio that studies small digital businesses and sells them to new owners.", "Un studio tunisien qui étudie de petites entreprises digitales et les vend à de nouveaux propriétaires.", "ستوديو تونسي يدرس المشاريع الرقمية الصغار ويبيعها لمالكين جدد."],
 navSell: ["Sell your project", "Vendre votre projet", "بيع مشروعك"],
 sTitle: ["Send us your project", "Envoyez-nous votre projet", "ابعثلنا مشروعك"],
 sSub: ["We study it and reply on WhatsApp.", "Nous l'étudions et vous répondons sur WhatsApp.", "ندرسوه ونرجعولك بالجواب على واتساب."],
 fProject: ["Project name", "Nom du projet", "اسم المشروع"],
 fLink: ["Link", "Lien", "الرابط"],
 fAbout: ["Tell us about your project", "Parlez-nous de votre projet", "احكيلنا على مشروعك"],
 eProject: ["Enter the project's name.", "Indiquez le nom du projet.", "اكتب اسم المشروع."],
 mSellMsg: ["Hello, I have a project I would like to sell through golden edge:", "Bonjour, j'ai un projet que je souhaite vendre via golden edge :", "عسلامة، عندي مشروع نحب نبيعو عن طريق golden edge:"],
 mLink: ["Link:", "Lien :", "الرابط:"],
 footNote: ["The numbers on this site are real and dated. You can check them in a private demo.", "Les chiffres de ce site sont réels et datés. Vous pouvez les vérifier lors d'une démo privée.", "الأرقام اللي في الموقع حقيقية ومرفوقة بتاريخها. تنجم تتثبّت منها في ديمو خاص."],
 fStudio: ["The studio", "Le studio", "الستوديو"], fContact: ["Contact", "Contact", "كلّمنا"],
 fWhat: ["What we do", "Ce que nous faisons", "شنوّة نعملو"], fWhy: ["Why golden edge", "Pourquoi golden edge", "علاش golden edge"],
 fHow: ["How a sale works", "Le déroulement d'une vente", "كيفاش تصير البيعة"], fQ: ["Questions", "Questions", "أسئلة"],
 fLive: ["Live at", "En ligne sur", "تخدم على"],
 footCopy: ["© 2026 golden edge. All rights reserved.", "© 2026 golden edge. Tous droits réservés.", "© 2026 golden edge · كل الحقوق محفوظة"],
 waHello: ["Hello, I would like to know more about golden edge and the available businesses.", "Bonjour, je voudrais en savoir plus sur golden edge et les projets disponibles.", "عسلامة، نحب نعرف أكثر على golden edge والمشاريع المعروضة للبيع."],
 mGo: ["Continue on WhatsApp", "Continuer sur WhatsApp", "كمّل على واتساب"],
 mFine: ["WhatsApp opens with your message ready. Nothing is sent until you press send.", "WhatsApp s'ouvre avec votre message prêt. Rien n'est envoyé tant que vous n'appuyez pas sur Envoyer.", "واتساب يتحلّ والميساج يكون حاضر. ما يتبعث حتّى شي كان كي تضغط إنت على «إرسال»."],
 mDemoMsg: ["Hello, I would like a private demo of Pointili.", "Bonjour, je souhaite une démo privée de Pointili.", "عسلامة، نحب نعمل ديمو خاص على Pointili."],
 mOfferMsg: ["Hello, my offer for Pointili:", "Bonjour, mon offre pour Pointili :", "عسلامة، هذا العرض متاعي على Pointili:"],
 mName: ["Name:", "Nom :", "الاسم:"],
 // ChatGPT's Tunisian (6 Dec 2026)
 callShort: ["Call", "Appeler", "اتّصل"],
 callUs: ["Call us", "Appelez-nous", "اتّصل بينا"],
 fPhone: ["Phone number", "Numéro de téléphone", "نومرو التليفون"],
 ePhone: ["Enter a number we can reach you on.", "Indiquez un numéro où vous joindre.", "اكتب نومروك باش ننجمو نكلّموك."],
 phoneNote: ["Your number stays with us. We never share it.", "Votre numéro reste chez nous. Nous ne le partageons jamais.", "نومروك يبقى عندنا، وما يوصل لحتّى حد."],
 reachT: ["Or reach us directly:", "Ou contactez-nous directement\u00a0:", "ولاّ كلّمنا مباشرة:"],
 talkNow: ["Rather talk now?", "Vous préférez parler maintenant\u202f?", "تحب تحكي معانا توّا؟"]
};
let lang = "ar";
try { const s = localStorage.getItem("ge_lang"); if (LANGS.includes(s)) lang = s; } catch {}
const q = new URLSearchParams(location.search).get("lang"); if (LANGS.includes(q)) lang = q;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// numbers like «2 086» stay left-to-right inside Arabic lines
const h = s => esc(s).replace(/[⁦⁩]/g, "").replace(/\+?\d{1,3}(?:[   ,]\d{2,3})+|\d+ ?(?:DT|د)(?![؀-ۿ])/g, m => `<bdi dir="ltr">${m}</bdi>`);
const t = k => { const v = (P.T[k] || SHARED[k]); if (v) return v[LANGS.indexOf(lang)]; const pt = window.PT && window.PT[lang]; return pt && k in pt ? pt[k] : ""; };
const ic = (n, c = "") => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// our own icons: frosted mauve glass with a golden edge (made with ChatGPT, cut out in assets/ic)
const i3 = (n, c = "") => `<img class="i3 ${c}" src="assets/ic/${n}.webp" alt="" width="128" height="128" loading="lazy" decoding="async">`;
const wa = msg => "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
window.GE = { t, h, ic, i3, esc, $, $$, wa, get lang() { return lang; } };

function apply() {
 const d = document.documentElement; d.lang = lang; d.dir = lang === "ar" ? "rtl" : "ltr";
 $$("[data-t]").forEach(e => { const v = t(e.dataset.t); if (typeof v === "string") e.innerHTML = h(v); });
 $$("[data-th]").forEach(e => { const v = t(e.dataset.th); if (typeof v === "string") e.innerHTML = v; }); // our own fixed strings with one <em>
 $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === lang));
 $$("nav.links").forEach(n => n.setAttribute("aria-label", t("aSections"))); $$(".mbtn").forEach(b => b.setAttribute("aria-label", t("aSections"))); $$(".lang").forEach(n => n.setAttribute("aria-label", t("aLang")));
 $$("[data-ta]").forEach(e => e.setAttribute("aria-label", t(e.dataset.ta) + " " + TELS));
 $$("img[data-alt]").forEach(i => { const v = t(i.dataset.alt); i.alt = typeof v === "string" ? v : ""; });
 $$("[data-wa]").forEach(a => { a.href = wa(t(a.dataset.wa || "waHello") || t("waHello")); a.target = "_blank"; a.rel = "noopener"; });
 if (P.T.title) document.title = t("title");
 const md = $('meta[name="description"]'); if (md && P.T.desc) md.content = t("desc");
 P.render(t, lang);
 $$("[data-open]").forEach(b => b.onclick = () => open(b.dataset.open));
 $$(".vid").forEach(box => { const v = $("video", box), p = $(".play", box); if (p) p.onclick = () => { $$(".vid video").forEach(o => o !== v && o.pause()); box.classList.add("on"); v.controls = true; v.play(); }; });
 if (modal) setKind(kind);
 watch();
}
// ── under 1180px the section links fold into one menu button; on phones the languages go in it too ──
(() => {
 const bar = $(".nav > div"), links = $(".nav nav.links"), lg = $(".nav > div > .lang"); if (!bar || !links || !lg) return;
 const btn = document.createElement("button"); btn.type = "button"; btn.className = "mbtn"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "mpanel"); btn.innerHTML = "<i></i><i></i><i></i>";
 const panel = document.createElement("div"); panel.className = "mpanel"; panel.id = "mpanel";
 const ml = links.cloneNode(true); ml.className = "links mlinks"; const mg = lg.cloneNode(true); mg.classList.add("mlang");
 const nav = $(".nav"); panel.append(ml, mg); lg.before(btn); bar.append(panel);
 const set = on => { nav.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); };
 btn.onclick = () => set(!nav.classList.contains("open"));
 $$("a", ml).forEach(a => a.addEventListener("click", () => set(false)));
 $$("button", mg).forEach(b => b.addEventListener("click", () => { set(false); btn.focus(); }));
 addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); } });
 addEventListener("click", e => { if (nav.classList.contains("open") && !bar.contains(e.target) && !panel.contains(e.target)) set(false); });
})();
$$(".lang button").forEach(b => b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem("ge_lang", lang); } catch {} apply(); });

// ── the request sheet: a private demo, or an offer — it writes the WhatsApp message for the buyer ──
let modal = null, kind = "demo", opener = null;
function build() {
 document.body.insertAdjacentHTML("beforeend", `<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="box">
 <header><h3 id="mt"></h3><button class="x" type="button" data-close aria-label="Close">${ic("x")}</button></header>
 <p class="ms" id="ms"></p>
 <div class="seg"><button type="button" data-kind="demo"></button><button type="button" data-kind="offer"></button></div>
 <form class="f" id="f" novalidate>
  <div id="projBox"><label for="pname" id="lProject"></label><input id="pname" maxlength="80" autocomplete="off"><label for="plink"><span id="lLink"></span> <small class="opt2"></small></label><input id="plink" type="url" inputmode="url" maxlength="200" placeholder="https://" dir="ltr" autocomplete="url"></div>
  <div id="amountBox"><label for="amount" id="lAmount"></label><div class="amt"><input id="amount" inputmode="numeric" autocomplete="off"><span>DT</span></div></div>
  <label for="name" id="lName"></label><input id="name" autocomplete="name" maxlength="80">
  <label for="phone" id="lPhone"></label><input id="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" dir="ltr" placeholder="22 123 456">
  <input class="hp" id="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <label for="message"><span id="lMsg"></span> <small id="lOpt"></small></label><textarea id="message" maxlength="600"></textarea>
  <p class="err" id="err" role="alert"></p>
  <button class="btn gold" type="submit">${ic("chat")}<span id="lGo"></span></button>
  <p class="fine" id="lFine"></p>
  <p class="fine pnote">${ic("shield")}<span id="lPNote"></span></p>
 </form>
 <a class="talk" href="tel:${TEL}"><span id="lTalk"></span><b>${ic("call")}<bdi dir="ltr">${TELS}</bdi></b></a></div></div>`);
 modal = $("#modal");
 modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-close]")) close(); });
 document.addEventListener("keydown", e => {
  if (!modal.classList.contains("on")) return;
  if (e.key === "Escape") return close();
  if (e.key !== "Tab") return;
  // keep the keyboard inside the sheet while it is open
  const f = $$("button,input,textarea,a[href]", modal).filter(x => !x.closest("[hidden]") && x.offsetParent !== null);
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
 });
 $$(".seg button", modal).forEach(b => b.onclick = () => setKind(b.dataset.kind));
 $("#amount").addEventListener("input", e => { const n = e.target.value.replace(/\D/g, "").slice(0, 7); e.target.value = n ? Number(n).toLocaleString("fr-FR").replace(/[  ]/g, " ") : ""; });
 $("#f").addEventListener("input", clearErr);
 $("#f").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#name").value.trim(), phone = $("#phone").value.trim(), amount = $("#amount").value.trim(), msg = $("#message").value.trim(), pname = $("#pname").value.trim(), plink = $("#plink").value.trim();
  if (kind === "sell" && !pname) return showErr("#pname", t("eProject"));
  if (kind === "offer" && !amount) return showErr("#amount", t("eAmount"));
  if (!name) return showErr("#name", t("eName"));
  const pd = phone.replace(/\D/g, ""); if (pd.length < 8 || pd.length > 15) return showErr("#phone", t("ePhone"));
  sendLead({ kind, name, phone, amount, project: pname, link: plink, message: msg, hp: $("#hp").value });
  const lines = kind === "sell" ? [t("mSellMsg") + " " + pname].concat(plink ? [t("mLink") + " " + plink] : [], [t("mName") + " " + name])
   : [kind === "offer" ? t("mOfferMsg") + " " + amount + " DT" : t("mDemoMsg"), t("mName") + " " + name];
  if (msg) lines.push(msg);
  window.open(wa(lines.join("\n")), "_blank", "noopener");
  close();
 });
}
function clearErr() { $("#err").textContent = ""; $$("#f [aria-invalid]").forEach(x => { x.setAttribute("aria-invalid", "false"); }); }
function showErr(sel, msg) {
 clearErr(); const x = $(sel), box = x.closest(".amt") || x;
 x.setAttribute("aria-invalid", "true"); x.setAttribute("aria-describedby", "err");
 box.insertAdjacentElement("afterend", $("#err")); $("#err").textContent = msg; x.focus();
}
function setKind(k) {
 kind = k === "offer" || k === "sell" ? k : "demo";
 $("#mt").textContent = t({ offer: "tOffer", sell: "sTitle", demo: "tDemo" }[kind]);
 $("#ms").textContent = { offer: t("askS"), sell: t("sSub"), demo: t("saleLine") }[kind];
 $(".seg", modal).hidden = kind === "sell"; $("#projBox").hidden = kind !== "sell";
 $("#lProject").textContent = t("fProject"); $("#lLink").textContent = t("fLink"); $(".opt2", modal).textContent = t("opt");
 $$(".seg button", modal).forEach(b => { b.textContent = t(b.dataset.kind === "offer" ? "tabOffer" : "tabDemo"); b.setAttribute("aria-pressed", b.dataset.kind === kind); });
 $("#amountBox").hidden = kind !== "offer";
 $("#lAmount").textContent = t("fAmount"); $("#lName").textContent = t("fName"); $("#lPhone").textContent = t("fPhone"); $("#lPNote").textContent = t("phoneNote"); $("#lTalk").textContent = t("talkNow"); $("#lMsg").textContent = t(kind === "sell" ? "fAbout" : "fMsg"); $("#lOpt").textContent = t("opt");
 $("#lGo").textContent = t("mGo"); $("#lFine").textContent = t("mFine"); clearErr();
 $(".modal .x").setAttribute("aria-label", t("close") || "Close");
}
function open(k) { opener = document.activeElement; if (!modal) build(); setKind(k); modal.classList.add("on"); document.body.style.overflow = "hidden"; setTimeout(() => $({ offer: "#amount", sell: "#pname" }[kind] || "#name").focus(), 60); }
function close() { if (!modal || !modal.classList.contains("on")) return; modal.classList.remove("on"); document.body.style.overflow = ""; if (opener && opener.focus) opener.focus(); }

// ── reveal on scroll + the phone bar ──
let io;
function watch() {
 if (!("IntersectionObserver" in window)) { $$(".rv").forEach(e => e.classList.add("in")); return; }
 io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
 $$(".rv:not(.in)").forEach(e => io.observe(e));
}
const bar = $(".bar"), dock = $("#dock");
addEventListener("scroll", () => { const on = scrollY > 500; if (bar) bar.classList.toggle("on", on); if (dock) dock.classList.toggle("on", scrollY > 380); document.body.classList.toggle("baron", on); }, { passive: true });

// ── visits, clicks, requests and the ad pixels ──
// Each visit is counted on our own server (/api/track) and, when a pixel id is set in the admin console,
// the same events go to Meta / TikTok / Google with one shared event id so they are counted once.
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 20);
const local = /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname) || location.protocol === "file:";
const qs = new URLSearchParams(location.search);
if (qs.get("ge_test") === "1") store("ge_test", "1"); if (qs.get("ge_test") === "0") store("ge_test", "0");
const testing = store("ge_test") === "1";
let vid = store("ge_vid"), isNew = false; if (!vid) { vid = rid(); store("ge_vid", vid); isNew = true; }
let sid = store("ge_sid"); if (!sid || Date.now() - (+store("ge_last") || 0) > 30 * 60e3) { sid = rid(); store("ge_sid", sid); }
store("ge_last", String(Date.now()));
// where they came from: an ad link (utm_*, fbclid…) or another site replaces what we kept; it lasts 30 days
const utm = {}; ["source", "medium", "campaign", "content", "term"].forEach(k => { const v = qs.get("utm_" + k); if (v) utm[k] = v.slice(0, 120); });
const cid = qs.get("fbclid") ? "fb" : qs.get("gclid") ? "g" : qs.get("ttclid") ? "tt" : "";
if (!utm.source && cid) utm.source = { fb: "facebook", g: "google", tt: "tiktok" }[cid];
let refHost = ""; try { if (document.referrer) { const r = new URL(document.referrer); if (r.host !== location.host) refHost = r.host.replace(/^(www|m|l|lm)\./, ""); } } catch {}
let src = null; try { src = JSON.parse(store("ge_src") || "null"); } catch {}
if (Object.keys(utm).length || cid || refHost) { src = { u: utm, c: cid, r: refHost, at: Date.now() }; store("ge_src", JSON.stringify(src)); }
else if (!src || Date.now() - src.at > 30 * 864e5) { src = { u: {}, c: "", r: "", at: Date.now() }; store("ge_src", JSON.stringify(src)); }
if (qs.get("fbclid")) { const fbc = "fb.1." + Date.now() + "." + qs.get("fbclid"); document.cookie = "_fbc=" + fbc + ";path=/;max-age=7776000;SameSite=Lax"; }
const page = (location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/").slice(0, 120);
const cookie = n => (document.cookie.match("(?:^|; )" + n + "=([^;]*)") || [])[1] || "";
const ctx = () => ({ v: vid, s: sid, p: page, lg: lang, r: src.r, u: src.u, c: src.c, url: location.href.split("#")[0].slice(0, 300), fbp: cookie("_fbp"), fbc: cookie("_fbc"), test: testing || undefined });
const post = (path, body) => { const b = JSON.stringify(body); try { if (navigator.sendBeacon && navigator.sendBeacon(path, b)) return; } catch {} fetch(path, { method: "POST", body: b, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {}); };
const track = (t, extra = {}) => { if (location.protocol !== "file:") post("/api/track", { ...ctx(), t, ...extra }); };
const px = { meta: "", tiktok: "", ga4: "" };
function pixel(name, data, id) {
 try {
  if (px.meta && window.fbq) fbq("track", name, data || {}, id ? { eventID: id } : undefined);
  const tt = { ViewContent: "ViewContent", Contact: "Contact", Lead: "SubmitForm" }[name];
  if (px.tiktok && window.ttq && tt) ttq.track(tt, data || {}, id ? { event_id: id } : undefined);
  const g = { ViewContent: "view_item", Contact: "contact", Lead: "generate_lead" }[name];
  if (px.ga4 && window.gtag && g) gtag("event", g, data || {});
 } catch {}
}
function loadPixels(cfg, viewId) {
 if (cfg.meta) {
  px.meta = cfg.meta;
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", cfg.meta); fbq("track", "PageView", {}, { eventID: viewId });
 }
 if (cfg.tiktok) {
  px.tiktok = cfg.tiktok;
  !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"]; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; }; ttq.load = function (e, n) { var i = "https://analytics.tiktok.com/i18n/pixel/events.js"; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = i; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {}; var o = d.createElement("script"); o.type = "text/javascript"; o.async = !0; o.src = i + "?sdkid=" + e + "&lib=" + t; var a = d.getElementsByTagName("script")[0]; a.parentNode.insertBefore(o, a); }; ttq.load(cfg.tiktok); ttq.page(); }(window, document, "ttq");
 }
 if (cfg.ga4) {
  px.ga4 = cfg.ga4;
  const g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + cfg.ga4; document.head.append(g);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date()); gtag("config", cfg.ga4);
 }
 if (page.startsWith("/pointili")) pixel("ViewContent", { content_name: "Pointili", content_type: "product" }, viewId + "-vc");
 if (page.startsWith("/scaniha")) pixel("ViewContent", { content_name: "Scaniha", content_type: "product" }, viewId + "-vc");
}
const viewId = rid(), t0 = Date.now(); let depth = 0, left = false;
track("view", { n: isNew, e: viewId });
if (!local && !testing && location.protocol !== "file:") fetch("/api/config").then(r => r.ok ? r.json() : {}).then(cfg => loadPixels(cfg || {}, viewId)).catch(() => {});
addEventListener("scroll", () => { const h = document.documentElement.scrollHeight - innerHeight; if (h > 0) depth = Math.max(depth, Math.min(100, Math.round(scrollY / h * 100))); }, { passive: true });
const leave = () => { if (left) return; left = true; track("leave", { d: Math.round((Date.now() - t0) / 1000), dp: depth }); };
addEventListener("pagehide", leave); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") leave(); });
// which button, and where on the page it sits («wa:hero», «call:dock», «sell:projects»)
const place = el => el.dataset.k || (el.closest(".nav") ? "nav" : el.closest(".modal") ? "sheet" : el.closest("footer") ? "footer" : el.closest(".bar") ? "bar" : el.closest(".dock") ? "dock" : el.closest("header") ? "hero" : (el.closest("section[id]") || {}).id || "page");
document.addEventListener("click", e => {
 const el = e.target.closest('a[href^="tel:"], [data-wa], a[href*="wa.me/"], [data-open]'); if (!el) return;
 if (el.matches("[data-open]")) return track("sheet", { l: el.dataset.open + ":" + place(el) });
 const k = el.matches('a[href^="tel:"]') ? "call" : "wa", id = rid();
 track("click", { l: k + ":" + place(el), e: id });
 pixel("Contact", { content_name: k + ":" + place(el) }, id);
}, true);
document.addEventListener("play", e => { if (e.target.tagName === "VIDEO") track("video", { l: (e.target.currentSrc || "").split("/").pop().slice(0, 60) }); }, true);
function sendLead(d) {
 const id = rid();
 if (location.protocol !== "file:") fetch("/api/lead", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ ...ctx(), ...d, e: id }) }).catch(() => {});
 pixel("Lead", { content_name: d.kind }, id);
}

document.documentElement.classList.add("js");
apply();
})();
