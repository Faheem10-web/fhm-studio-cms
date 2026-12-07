import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Serves website images from Cloudinary.
 * Source code keeps local paths (e.g. '/images/burgers/classic-smash.jpg');
 * this swaps each quoted path for its Cloudinary URL (f_auto,q_auto) using
 * src/cms/cloudinary-manifest.json, written by `npm run media:migrate`.
 * Paths not in the manifest keep loading from /public.
 */
function cloudinaryAssets(): Plugin {
  const manifestPath = path.resolve(__dirname, 'src/cms/cloudinary-manifest.json')
  let rules: { re: RegExp; url: string }[] = []

  const load = () => {
    let map: Record<string, string> = {}
    try {
      map = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    } catch {
      map = {}
    }
    rules = Object.entries(map).map(([local, url]) => ({
      // only exact, quoted occurrences: '…' "…" `…` or url(…)
      re: new RegExp(`(['"\`(])${local.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=['"\`)])`, 'g'),
      url,
    }))
  }
  load()

  return {
    name: 'bb11-cloudinary-assets',
    enforce: 'pre',
    configureServer(server) {
      server.watcher.add(manifestPath)
      server.watcher.on('change', (f) => {
        if (path.resolve(f) === manifestPath) {
          load()
          server.ws.send({ type: 'full-reload' })
        }
      })
    },
    transform(code, id) {
      const file = id.split('?')[0].replace(/\\/g, '/')
      if (!/\/src\/.+\.(tsx?|css)$/.test(file) || file.endsWith('cloudinary-manifest.json')) return null
      let out = code
      for (const { re, url } of rules) out = out.replace(re, `$1${url}`)
      return out === code ? null : { code: out, map: null }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  // npm run dev       → API on this computer (npm run api, port 4000)
  // npm run dev:live  → the LIVE site's API: same data as the live website
  const env = loadEnv(mode, process.cwd(), '')
  const live = mode === 'live'
  const target = live ? env.LIVE_SITE_URL : `http://localhost:${env.API_PORT || 4000}`
  if (live && !target) throw new Error('Set LIVE_SITE_URL in .env (e.g. https://your-site.example) to use npm run dev:live')
  if (live) console.log(`\n  Using LIVE data from ${target} — edits here change the live website.\n`)
  return {
    plugins: [cloudinaryAssets(), react(), tailwindcss()],
    // Dev-only login autofill: the .env admin login is passed to the page only
    // while running `npm run dev`. Production builds get empty strings.
    define: {
      __DEV_ADMIN_EMAIL__: JSON.stringify(command === 'serve' ? env.ADMIN_EMAIL ?? '' : ''),
      __DEV_ADMIN_PASSWORD__: JSON.stringify(command === 'serve' ? env.ADMIN_PASSWORD ?? '' : ''),
      // Demo autofill (live site too): only the VIEW-ONLY demo account, never the admin login.
      // Set DEMO_EMAIL / DEMO_PASSWORD (same values the API uses to create the demo account).
      __DEMO_EMAIL__: JSON.stringify(env.DEMO_EMAIL ?? ''),
      __DEMO_PASSWORD__: JSON.stringify(env.DEMO_PASSWORD ?? ''),
    },
    server: {
      proxy: {
        '/api': { target, changeOrigin: true, secure: true },
      },
    },
  }
})
