// POST /api/track — one visit event from the site (a page view, a click on WhatsApp / call, a form opened, leaving the page).
import { send, readBody, sb, client, isBot, isLocal, cut, capi } from "./_lib.js";

const TYPES = new Set(["view", "click", "sheet", "leave", "video"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  const b = await readBody(req), c = client(req);
  if (!TYPES.has(b.t) || isBot(c.ua)) return send(res, 204);
  const u = b.u && typeof b.u === "object" ? b.u : {};
  const n = v => Number.isFinite(+v) ? Math.max(0, Math.min(86400, Math.round(+v))) : null;
  const row = {
    type: b.t, label: cut(b.l, 80), page: cut(b.p, 120), lang: cut(b.lg, 5), vid: cut(b.v, 40), sid: cut(b.s, 40),
    ref: cut(b.r, 120), utm_source: cut(u.source), utm_medium: cut(u.medium), utm_campaign: cut(u.campaign), utm_content: cut(u.content), utm_term: cut(u.term),
    click_id: cut(b.c, 4), device: c.device, os: c.os, browser: c.browser, country: c.country, city: cut(c.city, 60),
    is_new: b.n === true, dur: b.t === "leave" ? n(b.d) : null, depth: b.t === "leave" ? Math.min(100, n(b.dp) ?? 0) : null,
    is_test: isLocal() || b.test === true
  };
  try { await sb("events", { method: "POST", prefer: "return=minimal", body: row }); }
  catch (e) { return send(res, 500, { error: "save failed" }); }

  // the same events go to Meta from the server, with the browser's event id so Meta counts them once
  if (!row.is_test) {
    const base = { id: cut(b.e, 60), url: cut(b.url, 300), c, fbp: b.fbp, fbc: b.fbc };
    if (b.t === "view") {
      await capi("PageView", base);
      if (row.page && row.page.startsWith("/pointili")) await capi("ViewContent", { ...base, id: base.id && base.id + "-vc", data: { content_name: "Pointili", content_type: "product" } });
      if (row.page && row.page.startsWith("/scaniha")) await capi("ViewContent", { ...base, id: base.id && base.id + "-vc", data: { content_name: "Scaniha", content_type: "product" } });
    } else if (b.t === "click" && /^(wa|call):/.test(row.label || "")) {
      await capi("Contact", { ...base, data: { content_name: row.label } });
    }
  }
  send(res, 204);
}
