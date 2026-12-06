// Shared by the server functions. Runs on Vercel (Node) and in the local server (serve.cjs) the same way.
// Every secret comes from the environment: nothing secret is ever written in this repo.
import crypto from "node:crypto";

export const env = k => (process.env[k] || "").trim();
const SB = () => env("SUPABASE_URL");

export function send(res, code, data, headers = {}) {
  res.statusCode = code;
  for (const [k, v] of Object.entries({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers })) res.setHeader(k, v);
  res.end(data === undefined ? "" : JSON.stringify(data));
}

export async function readBody(req) {
  try {
    if (req.body !== undefined && req.body !== null) return typeof req.body === "string" ? JSON.parse(req.body || "{}") : Buffer.isBuffer(req.body) ? JSON.parse(req.body.toString("utf8") || "{}") : req.body;
  } catch { return {}; }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 64e3) return {}; chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { return {}; }
}

async function go(url, opts, tries = 2) {
  for (let i = 1; ; i++) {
    try { return await fetch(url, { ...opts, signal: AbortSignal.timeout(12000) }); }
    catch (e) { if (i >= tries) throw e; }
  }
}

// PostgREST with the secret key (the server's own access; RLS keeps everyone else out)
export async function sb(path, { method = "GET", body, prefer } = {}) {
  const headers = { apikey: env("SUPABASE_SECRET_KEY"), "content-type": "application/json" };
  if (prefer) headers.Prefer = prefer;
  const r = await go(SB() + "/rest/v1/" + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const txt = await r.text(); let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
  if (!r.ok) { const e = new Error("db " + r.status + " " + String(txt).slice(0, 200)); e.status = r.status; throw e; }
  return data;
}

export async function auth(path, body, key = env("SUPABASE_PUBLISHABLE_KEY"), token) {
  const headers = { apikey: key, "content-type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const r = await go(SB() + "/auth/v1/" + path, { method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch {}
  return { ok: r.ok, status: r.status, data: j };
}

export const admins = () => env("ADMIN_EMAILS").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);

// who is calling the admin API: a signed-in Supabase user whose email is on ADMIN_EMAILS
const seen = new Map();
export async function adminUser(req) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || ""); if (!m) return null;
  const tok = m[1], hit = seen.get(tok);
  if (hit && hit.until > Date.now()) return hit.email;
  const r = await auth("user", null, undefined, tok);
  const email = (r.data && r.data.email || "").toLowerCase();
  if (!r.ok || !admins().includes(email)) return null;
  if (seen.size > 200) seen.clear();
  seen.set(tok, { email, until: Date.now() + 60e3 });
  return email;
}

// ── who is visiting ──
export function client(req) {
  const h = req.headers, ua = String(h["user-agent"] || "").slice(0, 400);
  const ip = String(h["x-forwarded-for"] || h["x-real-ip"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  let city = h["x-vercel-ip-city"] || null; try { if (city) city = decodeURIComponent(city); } catch {}
  return { ua, ip, country: h["x-vercel-ip-country"] || null, city, ...parseUA(ua) };
}
export function parseUA(ua) {
  const device = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(ua) ? "mobile" : "desktop";
  const os = /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Android/i.test(ua) ? "Android" : /Windows/i.test(ua) ? "Windows" : /Mac OS X|Macintosh/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "other";
  const browser = /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? "Facebook app" : /Instagram/i.test(ua) ? "Instagram app" : /TikTok|musical_ly|BytedanceWebview/i.test(ua) ? "TikTok app"
    : /Messenger/i.test(ua) ? "Messenger" : /SamsungBrowser/i.test(ua) ? "Samsung" : /Edg\//i.test(ua) ? "Edge" : /OPR\/|Opera/i.test(ua) ? "Opera"
    : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /CriOS|Chrome/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "other";
  return { device, os, browser };
}
export const isBot = ua => !ua || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|facebookcatalog|whatsapp|telegram|discord|skype|curl|wget|python|node-fetch|axios|go-http|java\/|monitor|uptime|vercel/i.test(ua);
export const isLocal = () => env("GE_LOCAL") === "1";

export const cut = (v, n = 120) => v == null || v === "" ? null : String(v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) || null;

// ── settings (pixel ids, the Conversions API token), cached for a minute ──
let cache = { at: 0, v: {} };
export async function settings(fresh = false) {
  if (!fresh && Date.now() - cache.at < 60e3) return cache.v;
  try {
    const rows = await sb("settings?select=key,value");
    cache = { at: Date.now(), v: Object.fromEntries(rows.map(r => [r.key, r.value || ""])) };
  } catch { /* keep the last good copy */ }
  return cache.v;
}
export async function setSetting(key, value) {
  await sb("settings?on_conflict=key", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: [{ key, value, updated_at: new Date().toISOString() }] });
  cache.at = 0;
}

// ── Meta Conversions API: the same event the pixel sends, from the server (survives ad blockers, iOS) ──
const sha = s => crypto.createHash("sha256").update(String(s).trim().toLowerCase()).digest("hex");
export function phoneE164(p) {
  let d = String(p || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 8) d = "216" + d;
  return d.length >= 8 ? d : "";
}
export async function capi(name, { id, url, c, fbp, fbc, phone, fn, data, test } = {}) {
  const s = await settings();
  const pixel = (s.meta_pixel_id || "").trim(), token = (s.meta_capi_token || "").trim();
  if (!pixel || !token) return { skipped: true };
  const user = { client_user_agent: c.ua };
  if (c.ip) user.client_ip_address = c.ip;
  if (fbp) user.fbp = String(fbp).slice(0, 120);
  if (fbc) user.fbc = String(fbc).slice(0, 300);
  if (phone) { const e = phoneE164(phone); if (e) user.ph = [sha(e)]; }
  if (fn) user.fn = [sha(String(fn).split(/\s+/)[0])];
  if (c.country) user.country = [sha(c.country)];
  const body = { data: [{ event_name: name, event_time: Math.floor(Date.now() / 1000), event_id: id || undefined, action_source: "website", event_source_url: url || undefined, user_data: user, custom_data: data || undefined }] };
  const code = test || (s.meta_test_code || "").trim(); if (code) body.test_event_code = code;
  let out;
  try {
    const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixel)}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) });
    const j = await r.json().catch(() => ({}));
    out = r.ok ? { ok: true, received: j.events_received } : { ok: false, error: (j.error && (j.error.error_user_msg || j.error.message)) || "HTTP " + r.status };
  } catch (e) { out = { ok: false, error: e.message }; }
  if (!out.ok || name !== "PageView") setSetting("meta_capi_last", JSON.stringify({ at: new Date().toISOString(), event: name, ...out })).catch(() => {});
  return out;
}
