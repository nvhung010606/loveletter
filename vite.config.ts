import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // Served from a GitHub Pages *project* site at nvhung010606.github.io/loveletter/,
  // so every published asset lives under this sub-path. `vite dev` stays at "/"
  // (familiar localhost:5173/); `vite build` and `vite preview` use the sub-path
  // so a local preview matches production exactly.
  // If you later attach a custom domain (served at the root), set this to "/".
  base: command === 'serve' && !isPreview ? '/' : '/loveletter/',
  plugins: [react(), tailwindcss()],
  build: {
    // Pin the CSS floor to iOS Safari 15.4 — the version that shipped svh/dvh, which the
    // layout already depends on. Without an explicit target the minifier assumes a very
    // modern baseline and rewrites `@media (max-width: 820px)` into Level-4 range syntax
    // (`@media (width <= 820px)`). Safari below 16.4 does not parse that and DISCARDS the
    // whole block — which would silently switch off the entire mobile stylesheet on an
    // older iPhone, i.e. exactly the phone this is meant to fix.
    cssTarget: ['safari15.4', 'chrome108', 'firefox110', 'edge108'],
  },
  // Dev server is localhost-only — not exposed to the LAN or any tunnel.
  // To share on another device again, add: server: { host: true, allowedHosts: true }
}))
