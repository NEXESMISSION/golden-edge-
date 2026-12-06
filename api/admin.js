// POST /api/admin — the admin console's only door. Sign-in goes through here (only ADMIN_EMAILS may even try),
// and every other action checks the signed-in user's email again.
import { send, readBody, sb, auth, admins, adminUser, settings, setSetting, capi, client } from "./_lib.js";

const STATUS = new Set(["new", "contacted", "serious", "won", "lost", "spam"]);
const iso = (v, d) => { const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString() : d; };
const clean = q => String(q || "").replace(/[^\p{L}\p{N} @+._-]/gu, " ").trim().slice(0, 60);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  const b = await readBody(req);

  if (b.action === "login" || b.action === "refresh") {
    const r = b.action === "login"
      ? (admins().includes(String(b.email || "").trim().toLowerCase()) ? await auth("token?grant_type=password", { email: String(b.email).trim(), password: String(b.password || "") }) : { ok: false })
      : await auth("token?grant_type=refresh_token", { refresh_token: String(b.refresh_token || "") });
    const email = (r.data && r.data.user && r.data.user.email || "").toLowerCase();
    if (!r.ok || !admins().includes(email)) return send(res, 401, { error: "wrong" });
    return send(res, 200, { access_token: r.data.access_token, refresh_token: r.data.refresh_token, expires_at: r.data.expires_at, email });
  }

  const who = await adminUser(req);
  if (!who) return send(res, 401, { error: "sign in" });
  const tests = b.tests === true;
  const now = new Date().toISOString();
  const from = iso(b.from, "2026-01-01T00:00:00Z"), to = iso(b.to, now);

  try {
    switch (b.action) {
      case "stats": {
        const s = await sb("rpc/admin_stats", { method: "POST", body: { p_from: from, p_to: to, p_tests: tests } });
        const newLeads = await sb("leads?select=id&status=eq.new" + (tests ? "" : "&is_test=eq.false"));
        return send(res, 200, { ...s, new_leads: newLeads.length, who });
      }
      case "leads": {
        let q = "leads?select=*&order=at.desc&limit=" + Math.min(5000, +b.limit || 300);
        if (!tests) q += "&is_test=eq.false";
        if (STATUS.has(b.status)) q += "&status=eq." + b.status; else if (b.status !== "all") q += "&status=neq.spam";
        const s = clean(b.q); if (s) q += "&or=(" + ["name", "phone", "project", "message", "utm_campaign"].map(k => `${k}.ilike.*${encodeURIComponent(s)}*`).join(",") + ")";
        return send(res, 200, { leads: await sb(q) });
      }
      case "lead": {
        const id = +b.id; if (!id) return send(res, 400, { error: "id" });
        const patch = { updated_at: now };
        if (b.status !== undefined) { if (!STATUS.has(b.status)) return send(res, 400, { error: "status" }); patch.status = b.status; }
        if (b.note !== undefined) patch.note = String(b.note).slice(0, 2000);
        await sb("leads?id=eq." + id, { method: "PATCH", prefer: "return=minimal", body: patch });
        return send(res, 200, { ok: true });
      }
      case "events": {
        let q = "events?select=at,type,label,page,lang,vid,sid,ref,utm_source,utm_campaign,utm_content,device,os,browser,country,city,dur,depth,is_new,is_test&order=at.desc&limit=" + Math.min(500, +b.limit || 150);
        if (!tests) q += "&is_test=eq.false";
        if (/^(view|click|sheet|lead|leave|video)$/.test(b.type || "")) q += "&type=eq." + b.type;
        return send(res, 200, { events: await sb(q) });
      }
      case "visitor": {
        const v = String(b.vid || "").replace(/[^\w-]/g, "").slice(0, 40); if (!v) return send(res, 400, { error: "vid" });
        const [events, leads] = await Promise.all([
          sb("events?select=at,type,label,page,ref,utm_source,utm_campaign,utm_content,device,browser,country,city,dur,depth&vid=eq." + v + "&order=at.asc&limit=500"),
          sb("leads?select=id,at,kind,name,phone&vid=eq." + v + "&order=at.asc")]);
        return send(res, 200, { events, leads });
      }
      case "settings_get": {
        const s = await settings(true), tok = s.meta_capi_token || "";
        let last = null; try { last = JSON.parse(s.meta_capi_last || "null"); } catch {}
        return send(res, 200, {
          meta_pixel_id: s.meta_pixel_id || "", meta_test_code: s.meta_test_code || "", tiktok_pixel_id: s.tiktok_pixel_id || "", ga4_id: s.ga4_id || "",
          meta_capi_token: tok ? "…" + tok.slice(-6) : "", meta_capi_last: last
        });
      }
      case "settings_set": {
        const v = b.values || {}, bad = [];
        const put = async (k, val, re) => { val = String(val ?? "").trim(); if (val && re && !re.test(val)) return bad.push(k); await setSetting(k, val); };
        if ("meta_pixel_id" in v) await put("meta_pixel_id", v.meta_pixel_id, /^\d{6,20}$/);
        if ("meta_test_code" in v) await put("meta_test_code", v.meta_test_code, /^[A-Z0-9]{3,20}$/i);
        if ("tiktok_pixel_id" in v) await put("tiktok_pixel_id", v.tiktok_pixel_id, /^[A-Z0-9]{10,30}$/i);
        if ("ga4_id" in v) await put("ga4_id", v.ga4_id, /^G-[A-Z0-9]{4,15}$/i);
        if (typeof v.meta_capi_token === "string" && v.meta_capi_token.trim() && !v.meta_capi_token.startsWith("…")) await put("meta_capi_token", v.meta_capi_token, /^[A-Za-z0-9_-]{40,600}$/);
        if (v.clear_capi_token === true) await setSetting("meta_capi_token", "");
        return send(res, bad.length ? 400 : 200, { ok: !bad.length, bad });
      }
      case "capi_test": {
        const s = await settings(true);
        const code = String(b.code || s.meta_test_code || "").trim();
        const out = await capi("PageView", { id: "test-" + Date.now(), url: "https://" + (req.headers.host || "golden-edge") + "/", c: client(req), test: code || undefined });
        return send(res, 200, { ...out, test_code: code || null });
      }
      default: return send(res, 400, { error: "action" });
    }
  } catch (e) { return send(res, 500, { error: String(e.message || e).slice(0, 200) }); }
}
