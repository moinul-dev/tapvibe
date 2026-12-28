/* TapVibe cloud sync — Cloudflare Pages advanced-mode worker (free tier).
   - GET  /api/cards/:username   public card JSON (built-in default for
                                  moinul / moinul-events until claimed)
   - PUT  /api/cards/:username   publish/update; first publisher claims the
                                  username with an owner token (only its
                                  SHA-256 hash is stored in KV)
   - POST /api/leads/:username   visitor Exchange submission (consent req.)
   - GET  /api/leads/:username   owner-only lead list (X-Owner-Token)
   Static site is served via env.ASSETS; /c/* falls back to index.html.
   KV binding: TAPVIBE_KV. No secrets in code. */

const TEMPLATES = ["Classic","Executive","Luxe","Aurora","Bold","Glass","Bento","Minimal","Midnight","Slate","Studio","Ember"];
const SOCIALS = ["facebook","instagram","linkedin","youtube","github","x"];
const USERNAME_RE = /^[a-z0-9-]{2,40}$/;
const LEAD_CAP = 200;

const DEFAULT_CARDS = {
  "moinul": {username:"moinul",name:"Moinul Islam",title:"Founder & Web Creator",company:"Moinul Studio",location:"Noakhali, Bangladesh",bio:"I build fast websites, web apps and browser tools for creators and small brands — demo first, then we build it together.",phone:"+8801618043931",email:"",whatsapp:"+8801618043931",website:"https://moinulstudio.xyz",template:"Classic",accent:"#0F3D9E",photo:"",socials:{facebook:"",instagram:"",linkedin:"",youtube:"",github:"https://github.com/moinul-dev",x:""}},
  "moinul-events": {username:"moinul-events",name:"Moinul Islam",title:"Creator — Events Card",company:"TapVibe",location:"Dhaka, Bangladesh",bio:"Tap, scan or open the link — my details save straight to your phone. No app needed on your side.",phone:"+8801618043931",email:"",whatsapp:"+8801618043931",website:"https://tapvibe.moinulstudio.xyz",template:"Aurora",accent:"#0E7C7B",photo:"",socials:{facebook:"",instagram:"",linkedin:"",youtube:"",github:"https://github.com/moinul-dev",x:""}}
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"},
  });
}
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
function safeUrl(v) {
  const s = str(v, 300);
  if (!s) return "";
  try {
    const u = new URL(s);
    if (!["http:","https:"].includes(u.protocol) || u.username || u.password) return "";
    return u.toString().slice(0, 300);
  } catch { return ""; }
}
function sanitizeCard(body, username) {
  if (!body || typeof body !== "object") return null;
  const name = str(body.name, 80);
  if (!name) return null;
  const socials = {};
  for (const k of SOCIALS) socials[k] = safeUrl(body.socials && body.socials[k]);
  const accent = /^#[0-9a-fA-F]{6}$/.test(body.accent || "") ? body.accent : "#0F3D9E";
  return {
    username,
    name,
    title: str(body.title, 80),
    company: str(body.company, 80),
    location: str(body.location, 80),
    bio: str(body.bio, 400),
    phone: str(body.phone, 32),
    email: str(body.email, 120),
    whatsapp: str(body.whatsapp, 32),
    website: safeUrl(body.website),
    template: TEMPLATES.includes(body.template) ? body.template : "Classic",
    accent,
    photo: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.photo || "") && body.photo.length <= 180000 ? body.photo : "",
    socials,
  };
}
async function sha256hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
async function readJsonCapped(request, maxBytes) {
  const text = await request.text();
  if (text.length > maxBytes) return {error: "Payload too large.", status: 413};
  try { return {body: JSON.parse(text)}; }
  catch { return {error: "Invalid JSON.", status: 400}; }
}
function ownerToken(request) {
  const t = request.headers.get("x-owner-token") || "";
  return t.length >= 16 && t.length <= 128 ? t : "";
}

/* tiny in-memory abuse guard (per isolate; best-effort only) */
const hits = new Map();
function rateLimited(key, max) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter(t => now - t < 10 * 60 * 1000);
  if (arr.length >= max) { hits.set(key, arr); return true; }
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return false;
}

async function getRecord(env, username) {
  const raw = await env.TAPVIBE_KV.get("card:" + username);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

async function handleApi(request, env, url) {
  if (!env.TAPVIBE_KV) return json({error: "Cloud sync storage is not configured."}, 503);
  const m = url.pathname.match(/^\/api\/(cards|leads)\/([^/]+)$/);
  if (!m) return json({error: "Not found."}, 404);
  const kind = m[1];
  let username;
  try { username = decodeURIComponent(m[2]).toLowerCase(); } catch { return json({error: "Invalid username."}, 400); }
  if (!USERNAME_RE.test(username)) return json({error: "Invalid username."}, 400);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";

  if (kind === "cards" && request.method === "GET") {
    const rec = await getRecord(env, username);
    if (rec && rec.card) return json({card: rec.card, claimed: true, updatedAt: rec.updatedAt || null});
    if (DEFAULT_CARDS[username]) return json({card: DEFAULT_CARDS[username], claimed: false, updatedAt: null});
    return json({error: "Card not found."}, 404);
  }

  if (kind === "cards" && request.method === "PUT") {
    if (rateLimited("put:" + ip, 60)) return json({error: "Too many publishes. Please wait a few minutes."}, 429);
    const token = ownerToken(request);
    if (!token) return json({error: "Missing owner token."}, 401);
    const {body, error, status} = await readJsonCapped(request, 262144);
    if (error) return json({error}, status);
    const card = sanitizeCard(body, username);
    if (!card) return json({error: "A card needs a name."}, 400);
    const hash = await sha256hex(token);
    const existing = await getRecord(env, username);
    if (existing && existing.ownerHash && existing.ownerHash !== hash) {
      return json({error: "This username is already claimed by another device. Restore your owner key to publish."}, 403);
    }
    const updatedAt = new Date().toISOString();
    await env.TAPVIBE_KV.put("card:" + username, JSON.stringify({card, ownerHash: hash, updatedAt}));
    return json({ok: true, username, claimed: true, firstClaim: !existing, updatedAt});
  }

  if (kind === "leads" && request.method === "POST") {
    if (rateLimited("lead:" + ip, 30)) return json({error: "Too many submissions. Please wait a few minutes."}, 429);
    const rec = await getRecord(env, username);
    if (!rec && !DEFAULT_CARDS[username]) return json({error: "Card not found."}, 404);
    const {body, error, status} = await readJsonCapped(request, 8192);
    if (error) return json({error}, status);
    if (!body || body.consent !== true) return json({error: "Consent is required."}, 400);
    if (str(body.hp, 100)) return json({ok: true}); /* honeypot: silently drop */
    const lead = {
      id: crypto.randomUUID(),
      name: str(body.name, 80),
      phone: str(body.phone, 32),
      email: str(body.email, 120),
      company: str(body.company, 80),
      note: str(body.note, 500),
      at: new Date().toISOString(),
    };
    if (!lead.name) return json({error: "Please add your name."}, 400);
    if (!lead.email && !lead.phone) return json({error: "Please add an email or phone number."}, 400);
    let leads = [];
    try { leads = JSON.parse(await env.TAPVIBE_KV.get("leads:" + username) || "[]"); } catch { leads = []; }
    if (!Array.isArray(leads)) leads = [];
    leads.unshift(lead);
    await env.TAPVIBE_KV.put("leads:" + username, JSON.stringify(leads.slice(0, LEAD_CAP)));
    return json({ok: true, id: lead.id});
  }

  if (kind === "leads" && request.method === "GET") {
    const token = ownerToken(request);
    if (!token) return json({error: "Missing owner token."}, 401);
    const rec = await getRecord(env, username);
    if (!rec || !rec.ownerHash || rec.ownerHash !== await sha256hex(token)) {
      return json({error: "This device does not own that username."}, 403);
    }
    let leads = [];
    try { leads = JSON.parse(await env.TAPVIBE_KV.get("leads:" + username) || "[]"); } catch { leads = []; }
    return json({leads: Array.isArray(leads) ? leads : []});
  }

  return json({error: "Method not allowed."}, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/favicon.ico")
      return Response.redirect(new URL("/icons/icon-192.png", url).toString(), 302);
    if (url.pathname.startsWith("/api/")) return handleApi(request, env, url);
    if (!env.ASSETS) return json({error: "Static assets are not bound in this deployment."}, 404);
    let res = await env.ASSETS.fetch(request);
    if (res.status === 404 && request.method === "GET" && !/\.[a-z0-9]+$/i.test(url.pathname)) {
      res = await env.ASSETS.fetch(new Request(new URL("/index.html", url), request));
    }
    const headers = new Headers(res.headers);
    headers.set("x-content-type-options", "nosniff");
    headers.set("referrer-policy", "strict-origin-when-cross-origin");
    headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
    headers.set("x-frame-options", "SAMEORIGIN");
    headers.set("cross-origin-opener-policy", "same-origin");
    headers.set("permissions-policy", "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()");
    headers.set("content-security-policy",
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; " +
      "connect-src 'self' https://cdn.jsdelivr.net; worker-src 'self' blob: https://cdn.jsdelivr.net; " +
      "object-src 'none'; base-uri 'self'; form-action 'self'; " +
      "frame-ancestors 'self'; manifest-src 'self'; upgrade-insecure-requests");
    if (url.pathname === "/" || /\/(index\.html|app\.js|styles\.css|sw\.js)$/.test(url.pathname)) {
      headers.set("cache-control", "no-cache");
    }
    return new Response(res.body, {status: res.status, headers});
  },
};
