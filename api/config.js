// GET /api/config — the public part of the settings: which ad pixels the site should load.
import { send, settings } from "./_lib.js";

export default async function handler(req, res) {
  const s = await settings();
  const id = (k, re) => { const v = (s[k] || "").trim(); return re.test(v) ? v : ""; };
  send(res, 200, {
    meta: id("meta_pixel_id", /^\d{6,20}$/),
    tiktok: id("tiktok_pixel_id", /^[A-Z0-9]{10,30}$/i),
    ga4: id("ga4_id", /^G-[A-Z0-9]{4,15}$/i)
  }, { "cache-control": "public, max-age=60, s-maxage=60, stale-while-revalidate=600" });
}
