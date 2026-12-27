# Lagos Rent Index: deploy on Cloudflare (free, no domain needed)

Your site will live at `https://lagos-rent-index.<your-subdomain>.workers.dev`. That address is free.

## One-time setup
1. `npm install`
2. `npx wrangler login`
3. `npx wrangler d1 create lagos-rent-index` and paste the `database_id` it prints into `wrangler.jsonc`.
4. `npx wrangler d1 execute lagos-rent-index --remote --file=schema.sql`
5. Secrets (each command asks you to type the value):
   - `npx wrangler secret put ADMIN_TOKEN`  (a long random string, your review password)
   - `npx wrangler secret put IP_SALT`      (any long random string)
   - `npx wrangler secret put TURNSTILE_SECRET`
6. Turnstile: Cloudflare dashboard > Turnstile > Add widget. Hostname = your workers.dev address. Put the **site key** in `public/config.js` and the **secret key** in step 5. (The default site key in config.js is Cloudflare's test key and lets everything through, so replace it before launch.)
7. `npx wrangler deploy`

## Reviewing reports
Reports with no street text and a rent within a normal band for that area and flat type (0.4x to 2.5x the published estimate) are approved automatically. Everything else waits as pending: open `/admin.html`, paste your ADMIN_TOKEN, and approve or reject. To review everything by hand, set `AUTO_APPROVE` to `"false"` in `wrangler.jsonc`.

## Change the contact email
Find and replace `lagosrentindex@gmail.com` in `public/` (index, privacy, terms).

## Local test
Create `.dev.vars` with `TURNSTILE_SECRET=1x0000000000000000000000000000000AA`, `ADMIN_TOKEN=test`, `IP_SALT=test`, run step 4 with `--local`, then `npx wrangler dev`.

## Auto deploy from GitHub
Push this folder to a GitHub repo, then in Workers & Pages connect the repo (build command empty, deploy command `npx wrangler deploy`).

## Before launch
Have a lawyer read `privacy.html` and `terms.html`. They are plain-language drafts, not legal advice.

Auto-deploys from GitHub (main) via Cloudflare Workers Builds.
