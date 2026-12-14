import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import routes from './vercel.json'

// Serve the same multi-page routes in development, preview and production.
function installRoutes(server) {
  server.middlewares.use((req, _res, next) => {
    const path = req.url.split('?')[0]
    const route = routes.rewrites.find(({ source }) => source === path)
    if (route) req.url = route.destination + req.url.slice(path.length)
    next()
  })
}

export default defineConfig({
  plugins: [react(), {
    name: 'site-routes',
    configureServer: installRoutes,
    configurePreviewServer: installRoutes,
  }],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        shop: resolve(import.meta.dirname, 'shop/index.html'),
        oracle: resolve(import.meta.dirname, 'oracle/index.html'),
      },
    },
  },
})
