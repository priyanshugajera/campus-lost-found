# CampusFind — Frontend deployment package

This is the **frontend-only deployment package** for the existing CampusFind React + Vite + Tailwind UI. The React components, styles, layout, and interactions are preserved. The only application-code change is that API requests use the `VITE_API_URL` environment variable, so the frontend can call an API hosted separately.

## Important architecture note

A Render **Static Site** hosts only the React frontend. It does not run Express, Mongoose, or MongoDB. For report listing, searching, creating, and deleting to work after deployment, you must already have a publicly reachable backend API. Set `VITE_API_URL` to that backend's origin, for example `https://campus-lost-found-api.onrender.com` (no trailing slash and no `/api` suffix). The frontend calls `/api/reports` on that origin.

Your Express backend must allow browser requests from the deployed Render frontend origin via CORS. The original Express starter uses `cors()` with open origin access; retain that or configure the deployed frontend origin explicitly. Keep MongoDB credentials only in the backend service's environment variables.

## Deploy this repository as a Render Static Site

This package is arranged at the repository root.

1. Push these files to `https://github.com/priyanshugajera/campus-lost-found`.
2. In Render, select **New → Static Site** and connect that GitHub repository.
3. Use:
   - **Root Directory:** leave blank
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Add an environment variable:
   - **Key:** `VITE_API_URL`
   - **Value:** your deployed backend origin, e.g. `https://your-backend-name.onrender.com`
5. Create the Static Site and wait for deployment to finish.
6. Open its `onrender.com` URL and test creating, searching, refreshing, and deleting reports.

Vite embeds `VITE_*` values at build time. Set or change `VITE_API_URL` in Render and trigger a new deploy after changing it.

## Local frontend development

Install Node.js LTS, then in this folder:

```bash
npm install
```

For local development against the original backend on port 5000, leave `VITE_API_URL` unset. The included `vite.config.js` proxies `/api` to `http://localhost:5000`.

```bash
npm run dev
```

Build:

```bash
npm run build
```

## GitHub Bash commands

Run from the extracted folder:

```bash
git init
git add .
git commit -m "Deploy CampusFind frontend"
git branch -M main
git remote add origin https://github.com/priyanshugajera/campus-lost-found.git
git push -u origin main
```

If the Git remote already exists:

```bash
git remote set-url origin https://github.com/priyanshugajera/campus-lost-found.git
git push -u origin main
```

Do not upload `.env` files with real secrets. The `.env.example` is safe to commit.
