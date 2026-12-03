import { createServer } from 'node:http'

const PORT = 8787
const WEBHOOK_PATH = '/api/payments/webhook'
const TARGET = `http://[::1]:5173${WEBHOOK_PATH}`
const MAX_BODY_SIZE = 64 * 1024

function reply(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  })

  res.end(JSON.stringify(data))
}

const server = createServer(async (req, res) => {
  if (req.url !== WEBHOOK_PATH) {
    return reply(res, 404, { error: 'Not Found' })
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return reply(res, 405, { error: 'Method Not Allowed' })
  }

  const contentType = req.headers['content-type'] ?? ''

  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return reply(res, 415, { error: 'Unsupported Media Type' })
  }

  try {
    const chunks = []
    let size = 0

    for await (const chunk of req) {
      size += chunk.length

      if (size > MAX_BODY_SIZE) {
        return reply(res, 413, { error: 'Payload Too Large' })
      }

      chunks.push(chunk)
    }

    const upstream = await fetch(TARGET, {
      method: 'POST',
      headers: {
        'Content-Type': contentType,
      },
      body: Buffer.concat(chunks),
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    })

    const response = await upstream.text()

    res.writeHead(upstream.status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    })

    res.end(response)

    console.log(`[WEBHOOK] POST ${WEBHOOK_PATH} -> ${upstream.status}`)
  } catch (error) {
    console.error('[WEBHOOK PROXY ERROR]', error instanceof Error ? error.message : 'Unknown error')

    reply(res, 502, {
      error: 'Webhook backend unavailable',
    })
  }
})

server.requestTimeout = 30000
server.headersTimeout = 10000

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Webhook proxy: http://127.0.0.1:${PORT}`)
  console.log(`Forwarding to: ${TARGET}`)
  console.log('Only POST webhook requests are allowed.')
})
