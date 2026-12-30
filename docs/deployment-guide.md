# Deployment Guide — Top EV Car Repository (MERN + GitHub Pages)

This project is structured for split production deployment:

1. **Static Client (`apps/client`)** on **GitHub Pages** (`/Top-EV-Car-Repository-/`) — works standalone using the build-verified catalog snapshot and upgrades automatically to the live MERN API whenever `VITE_API_BASE_URL` is configured.
2. **Express + MongoDB API (`apps/server`)** on a managed Node.js host (**Render**, **Railway**, **Fly.io**, or **Google Cloud Run**) backed by **MongoDB Atlas**.

---

## 1. Provision MongoDB Atlas & Seed the Verified Catalog

1. Create a MongoDB Atlas cluster and copy its connection string into `MONGODB_URI`.
2. From the repository root, run:

```bash
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/top-ev-repo?retryWrites=true&w=majority" npm run seed
```

This idempotently upserts all **21 brands**, **51 verified vehicles**, **51 model asset records**, **6 featured experience profiles**, and **3 audited catalog discrepancies**.

---

## 2. Deploy Express Backend (`apps/server`)

Use the provided container image (`apps/server/Dockerfile`) or deploy directly as a Node 22 service:

- **Build command:** `npm ci && npm run build:shared && npm run build:server`
- **Start command:** `node apps/server/dist/index.js`
- **Required environment variables:**
  - `NODE_ENV=production`
  - `PORT=4000` (or platform-injected port)
  - `MONGODB_URI=<your MongoDB Atlas URI>`
  - `CORS_ORIGINS=https://aryananand-25raj.github.io` (comma-separated exact origins; `*` is intentionally rejected)

Verify backend health after deployment:

```bash
curl https://<your-api-host>/api/health
curl https://<your-api-host>/api/brands
curl https://<your-api-host>/api/experience/featured
```

---

## 3. Deploy Client to GitHub Pages

The workflow `.github/workflows/deploy-pages.yml` builds `@top-ev/client` with `VITE_APP_BASE_PATH=/Top-EV-Car-Repository-/` and creates `dist/404.html` for SPA routing.

1. In GitHub repository **Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_API_BASE_URL` = `https://<your-api-host>`
2. In **Settings → Pages**, set Source to **GitHub Actions**.
3. Merge `feat/cinematic-mern-rebuild` into `main` (or trigger `Deploy Client to GitHub Pages` via `workflow_dispatch`).

---

## 4. Production End-to-End Smoke Verification

Once both hosts are live, confirm:

- `https://aryananand-25raj.github.io/Top-EV-Car-Repository-/` shows `"Live API"` badge in the HUD header.
- Header displays `"Fan project, not linked to the brands."` and specs display `"Price, year and mileage are examples."`.
- All 21 brands / 51 models load from `/api/vehicles` with zero CORS errors in DevTools.
