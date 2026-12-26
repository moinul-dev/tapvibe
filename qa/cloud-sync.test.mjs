/* TapVibe cloud-sync worker tests — run: node qa/cloud-sync.test.mjs */
import worker from "../_worker.js";

const store = new Map();
const env = {
  TAPVIBE_KV: {
    get: async k => (store.has(k) ? store.get(k) : null),
    put: async (k, v) => { store.set(k, v); },
  },
  ASSETS: { fetch: async req => new Response("asset:" + new URL(req.url).pathname, {status: new URL(req.url).pathname === "/index.html" ? 200 : 404}) },
};
const call = (path, opts = {}) => worker.fetch(new Request("https://tapvibe.pages.dev" + path, opts), env);
const TOK = "owner-token-1234567890abcdef", WRONG = "wrong-token-1234567890abcdef";
let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? "PASS " : "FAIL ") + name); };

let r = await call("/api/cards/moinul");
let j = await r.json();
check("GET default moinul 200 unclaimed", r.status === 200 && j.card.name === "Moinul Islam" && j.claimed === false);

r = await call("/api/cards/nobody-here");
check("GET unknown 404", r.status === 404);

r = await call("/api/cards/BAD%20NAME!");
check("GET invalid username 400", r.status === 400);

r = await call("/api/cards/qa-user", {method: "PUT", headers: {"Content-Type": "application/json"},
  body: JSON.stringify({name: "QA User"})});
check("PUT without token 401", r.status === 401);

r = await call("/api/cards/qa-user", {method: "PUT", headers: {"Content-Type": "application/json", "X-Owner-Token": TOK},
  body: JSON.stringify({name: "QA User", title: "Tester", website: "javascript:alert(1)", template: "Nope", accent: "red", evil: "<script>", socials: {github: "https://github.com/x", facebook: "javascript:x"}})});
j = await r.json();
check("PUT claim 200 firstClaim", r.status === 200 && j.firstClaim === true);

r = await call("/api/cards/qa-user");
j = await r.json();
check("GET claimed card sanitized", j.claimed === true && j.card.website === "" && j.card.template === "Classic" && j.card.accent === "#0F3D9E" && !("evil" in j.card) && j.card.socials.facebook === "" && j.card.socials.github === "https://github.com/x");
check("raw token never stored", ![...store.values()].join("").includes(TOK));

r = await call("/api/cards/qa-user", {method: "PUT", headers: {"Content-Type": "application/json", "X-Owner-Token": WRONG},
  body: JSON.stringify({name: "Hijacker"})});
check("PUT wrong token 403", r.status === 403);

r = await call("/api/cards/qa-user", {method: "PUT", headers: {"Content-Type": "application/json", "X-Owner-Token": TOK},
  body: JSON.stringify({name: "QA User Updated"})});
check("PUT owner update 200", r.status === 200);
r = await call("/api/cards/qa-user"); j = await r.json();
check("GET shows update", j.card.name === "QA User Updated");

r = await call("/api/leads/qa-user", {method: "POST", headers: {"Content-Type": "application/json"},
  body: JSON.stringify({name: "Lead One", email: "lead@example.com"})});
check("POST lead no consent 400", r.status === 400);

r = await call("/api/leads/qa-user", {method: "POST", headers: {"Content-Type": "application/json"},
  body: JSON.stringify({name: "Lead One", email: "lead@example.com", consent: true})});
check("POST lead 200", r.status === 200);

r = await call("/api/leads/qa-user", {method: "POST", headers: {"Content-Type": "application/json"},
  body: JSON.stringify({name: "Bot", email: "bot@example.com", consent: true, hp: "spam"})});
check("POST honeypot silently dropped", r.status === 200);

r = await call("/api/leads/qa-user");
check("GET leads no token 401", r.status === 401);
r = await call("/api/leads/qa-user", {headers: {"X-Owner-Token": WRONG}});
check("GET leads wrong token 403", r.status === 403);
r = await call("/api/leads/qa-user", {headers: {"X-Owner-Token": TOK}});
j = await r.json();
check("GET leads owner sees 1 lead", r.status === 200 && j.leads.length === 1 && j.leads[0].name === "Lead One");

r = await call("/api/leads/ghost-user", {method: "POST", headers: {"Content-Type": "application/json"},
  body: JSON.stringify({name: "X", email: "x@example.com", consent: true})});
check("POST lead unknown card 404", r.status === 404);

const PHOTO = "data:image/jpeg;base64," + "A".repeat(4000);
r = await call("/api/cards/qa-user", {method: "PUT", headers: {"Content-Type": "application/json", "X-Owner-Token": TOK},
  body: JSON.stringify({name: "QA User Updated", photo: PHOTO})});
check("PUT photo accepted", r.status === 200);
r = await call("/api/cards/qa-user"); j = await r.json();
check("GET returns photo", j.card.photo === PHOTO);
r = await call("/api/cards/qa-user", {method: "PUT", headers: {"Content-Type": "application/json", "X-Owner-Token": TOK},
  body: JSON.stringify({name: "QA User Updated", photo: "data:text/html;base64,PHNjcmlwdD4="})});
r = await call("/api/cards/qa-user"); j = await r.json();
check("non-image photo stripped", j.card.photo === "");

r = await call("/c/moinul");
check("SPA fallback /c/moinul serves index", r.status === 200 && (await r.text()) === "asset:/index.html");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
