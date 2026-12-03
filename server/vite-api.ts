import { Readable } from 'node:stream'
import type { Plugin, ViteDevServer } from 'vite'
import { loadEnv } from 'vite'

const paths = new Map([
  ['/api/orders/create', '/api/orders/create.ts'],
  ['/api/orders/status', '/api/orders/status.ts'],
  ['/api/payments/create', '/api/payments/create.ts'],
  ['/api/payments/status', '/api/payments/status.ts'],
  ['/api/payments/webhook', '/api/payments/webhook.ts'],
])
const keys = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'ORDER_TOKEN_SECRET',
  'MIDTRANS_SERVER_KEY',
  'MIDTRANS_CLIENT_KEY',
  'MIDTRANS_IS_PRODUCTION',
  'MIDTRANS_SIGNATURE_SECRET_KEY',
  'MIDTRANS_LEGACY_SIGNATURE',
]

export function localOrderApi(): Plugin {
  return {
    name: 'local-order-api',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      const env = loadEnv(server.config.mode, server.config.envDir, '')
      for (const key of keys) {
        if (process.env[key] === undefined && env[key] !== undefined) process.env[key] = env[key]
      }
      server.middlewares.use(async (request, response, next) => {
        const url = new URL(request.url ?? '/', 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()
        const pathname = paths.get(url.pathname)
        if (!pathname) {
          response.writeHead(404, { 'Cache-Control': 'no-store' }).end()
          return
        }
        try {
          const headers = new Headers()
          for (let index = 0; index < request.rawHeaders.length; index += 2) {
            headers.append(request.rawHeaders[index], request.rawHeaders[index + 1])
          }
          const method = request.method ?? 'GET'
          const init = {
            method,
            headers,
            duplex: 'half',
            body:
              method === 'POST'
                ? (Readable.toWeb(request) as ReadableStream<Uint8Array>)
                : undefined,
          } as RequestInit
          const module = (await server.ssrLoadModule(pathname)) as {
            default: { fetch: (req: Request) => Promise<Response> }
          }
          const result = await module.default.fetch(new Request(url, init))
          response.writeHead(result.status, Object.fromEntries(result.headers))
          response.end(await result.text())
        } catch {
          response
            .writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
            .end(JSON.stringify({ code: 'UNAVAILABLE', message: 'API lokal belum dapat diakses.' }))
        }
      })
    },
  }
}
