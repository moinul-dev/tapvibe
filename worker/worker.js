/* The deployed cloud-sync worker is ../_worker.js (Cloudflare Pages
   advanced mode: API + static assets + /c/* fallback, KV binding
   TAPVIBE_KV). This folder only holds wrangler.toml for running that
   same worker standalone; there is no second implementation to drift. */
export { default } from "../_worker.js";
