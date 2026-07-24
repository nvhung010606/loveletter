# love-letter 💌

A cinematic love-letter / wedding-story site for **Hung & Nhi** — a horizontal-scroll
story that opens with a playful surprise and drifts through the moments that led here.

**Live:** https://nvhung010606.github.io/loveletter/

## Develop

```bash
npm install
npm run dev      # http://localhost:5173/  (root path in dev)
```

## Build & deploy

```bash
npm run build    # type-checks + bundles to dist/ (base "/loveletter/")
npm run preview  # serve the build locally at http://localhost:4173/loveletter/
```

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site and
publishes `dist/` to GitHub Pages automatically.

## Notes

- Built with **Vite + React + TypeScript + Tailwind + Framer Motion**.
- Because it's served from a Pages *project* sub-path (`/loveletter/`), every asset in
  `public/` is referenced through the `asset()` helper in [`src/asset.ts`](src/asset.ts)
  so paths resolve both in dev (`/`) and in production (`/loveletter/`). If you attach a
  custom domain later, set `base` back to `/` in `vite.config.ts`.
- The couple's raw media library (the `💖/` folder) is intentionally **git-ignored** —
  only the processed assets in `public/` are published.
