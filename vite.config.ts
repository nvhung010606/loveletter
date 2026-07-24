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
  // Dev server is localhost-only — not exposed to the LAN or any tunnel.
  // To share on another device again, add: server: { host: true, allowedHosts: true }
}))
