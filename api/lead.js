// POST /api/lead — a request sent from the site's form (private demo, an offer, or «sell your project»).
// Saved before WhatsApp opens, so the request is kept even if the person never presses send there.
import { send, readBody, sb, client, isBot, isLocal, cut, capi } from "./_lib.js";

const KINDS = new Set(["demo", "offer", "sell"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  const b = await readBody(req), c = client(req);
  if (b.hp) return send(res, 200, { ok: true });                       // the hidden trap field: a robot filled it
  if (!KINDS.has(b.kind)) return send(res, 400, { error: "kind" });
  const name = cut(b.name, 80), phone = cut(b.phone, 30);
  const digits = String(phone || "").replace(/\D/g, "");
  if (!name || digits.length < 8 || digits.length > 15) return send(res, 400, { error: "name and phone" });
  if (isBot(c.ua) && !isLocal()) return send(res, 200, { ok: true });
  const u = b.u && typeof b.u === "object" ? b.u : {};
  const test = isLocal() || b.test === true;
  const row = {
    kind: b.kind, name, phone, amount: cut(b.amount, 20), project: cut(b.project, 80), link: cut(b.link, 200), message: cut(b.message, 600),
    lang: cut(b.lg, 5), page: cut(b.p, 120), vid: cut(b.v, 40),
    ref: cut(b.r, 120), utm_source: cut(u.source), utm_medium: cut(u.medium), utm_campaign: cut(u.campaign), utm_content: cut(u.content), click_id: cut(b.c, 4),
    device: c.device, browser: c.browser, country: c.country, city: cut(c.city, 60), is_test: test
  };
  try {
    await sb("leads", { method: "POST", prefer: "return=minimal", body: row });
    await sb("events", { method: "POST", prefer: "return=minimal", body: {
      type: "lead", label: b.kind, page: row.page, lang: row.lang, vid: row.vid, sid: cut(b.s, 40), ref: row.ref,
      utm_source: row.utm_source, utm_medium: row.utm_medium, utm_campaign: row.utm_campaign, utm_content: row.utm_content, click_id: row.click_id,
      device: c.device, os: c.os, browser: c.browser, country: c.country, city: row.city, is_test: test } });
  } catch (e) { return send(res, 500, { error: "save failed" }); }
  if (!test) await capi("Lead", { id: cut(b.e, 60), url: cut(b.url, 300), c, fbp: b.fbp, fbc: b.fbc, phone, fn: name, data: { content_name: b.kind, ...(b.kind === "offer" && row.amount ? { value: Number(String(row.amount).replace(/\D/g, "")) || undefined, currency: "TND" } : {}) } });
  send(res, 200, { ok: true });
}
