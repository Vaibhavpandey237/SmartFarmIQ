import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)

function plantExpertDevPlugin() {
  return {
    name: 'smartfarmiq-plant-expert-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/plant-expert', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'POST') {
          return next()
        }
        try {
          let raw = ''
          for await (const chunk of req) {
            raw += chunk
          }
          const body = raw ? JSON.parse(raw) : {}
          const expertModulePath = path.resolve(process.cwd(), '../api/plant-expert.js')
          delete require.cache[expertModulePath]
          const { processPlantExpertRequest } = require(expertModulePath)
          const { status, payload } = await processPlantExpertRequest(body)
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ success: false, error: err?.message || 'Dev API error' }))
        }
      })
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), plantExpertDevPlugin()],
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
