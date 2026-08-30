# R2 Markdown Studio

A small React app for editing Markdown with a live preview and saving it to
Cloudflare R2 as `storage.json` in the `test` bucket.

## Run locally

```bash
npm install
npm run dev
```

The Vite development server does not provide the R2 API route. Use
Cloudflare's Pages development command with a configured R2 binding to test
uploads locally.

## Deploy

Create the bucket once, then deploy the Pages site:

```bash
npx wrangler r2 bucket create test
npm run build
npx wrangler pages deploy dist
```

The [`wrangler.toml`](./wrangler.toml) file maps the `test` bucket to the
`TEST` binding used by [`functions/api/storage.js`](./functions/api/storage.js).
The API accepts `PUT /api/storage` with `{ "markdown": "..." }` and stores the
result as JSON at `storage.json`.
