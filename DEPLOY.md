# Deploy

## Local

```
npm install
./scripts/fetch-covers.sh   # replaces the two placeholder track covers
npm run dev                 # http://localhost:4321 (Astro dev server)
npm run build               # -> .cloudflare/output/v1/ (Build Output)
npm run preview             # build, then astro preview (the real workerd runtime)
npm run check               # astro type diagnostics
```

> `public/uploads/track-dimb.jpg` and `track-hopeurhappynow.jpg` currently
> hold a placeholder image so the build is never broken. Run
> `fetch-covers.sh` before shipping or both tracks show the War$Dogs cover.

## Push to GitHub

```
git init
git add -A
git commit -m "themed1c site: design handoff build"
git branch -M main
git remote add origin https://github.com/themed1c/website.git
git push -u origin main
```

## Cloudflare Workers

The site deploys as a **Worker** (not Pages). `cloudflare.config.ts` is
the config (the Cloudflare CLI `cf` format; `wrangler.jsonc` is gone):
custom domains `themed1c.com` and `www.themed1c.com`, the `SESSION` KV
binding, and the two melody secrets. `astro build` writes Build Output to
`.cloudflare/output/v1/` (gitignored): static assets and the Worker bundle
in separate folders, so server code is never in the public asset upload.

Wrangler cannot deploy this build (Astro 7 / `@astrojs/cloudflare` 15 use
Cloudflare Vite plugin v2). Deploy with `cf`:

```
npx cf auth login     # once, or set CLOUDFLARE_API_TOKEN
npm run deploy        # cf deploy: builds, uploads, deploys
npx cf deploy --dry-run   # build + show bindings, upload nothing
```

**Workers Builds (push to `main`):** the dashboard deploy command must be
`npx cf deploy` (Worker > Settings > Build). The old default
`npx wrangler deploy` will fail on this build.

Secrets live on the Worker (dashboard: Worker > Settings > Variables and
Secrets, type **Secret**). Redeploying with `cf deploy` keeps them. Saving
a secret deploys a new Worker version **immediately**.

The API route is `src/pages/api/subscribe.js`, served at `/api/subscribe`
by the Worker. It reads secrets via `import { env } from
'cloudflare:workers'` (`locals.runtime.env` was removed in Astro 6).

See `melody-list/SETUP.md` for the Google Sheet half.

## Post-deploy checks

1. All three routes load: `/`, `/artwork`, `/store`.
2. Active tab shows the coral underline on each.
3. Submit the melody form once; confirm the row lands in the Sheet.
4. View source on `/store` and search `script.google.com` - zero hits.
5. Resize to 375px wide and confirm the single-column collapse.
