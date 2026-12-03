import type { z } from 'zod'

export class HttpError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function reply(value: unknown, status = 200, headers?: Record<string, string>) {
  return Response.json(value, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  })
}

export function failure(error: unknown) {
  if (error instanceof HttpError) {
    return reply(
      { code: error.code, message: error.message },
      error.status,
      error.status === 429 ? { 'Retry-After': '60' } : undefined,
    )
  }
  return reply({ code: 'UNAVAILABLE', message: 'Layanan belum dapat diakses. Coba lagi.' }, 503)
}

export async function readJson(request: Request, limit = 16_384): Promise<unknown> {
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  ) {
    throw new HttpError(415, 'CONTENT_TYPE', 'Gunakan application/json.')
  }
  if (Number(request.headers.get('content-length')) > limit) {
    throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Data melebihi batas ukuran.')
  }
  const reader = request.body?.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let text = ''
  let size = 0
  try {
    if (reader) {
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > limit) {
          void reader.cancel().catch(() => undefined)
          throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Data melebihi batas ukuran.')
        }
        text += decoder.decode(value, { stream: true })
      }
    }
    return JSON.parse(text + decoder.decode()) as unknown
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, 'INVALID_JSON', 'Format data tidak valid.')
  } finally {
    reader?.releaseLock()
  }
}

export function validate<Schema extends z.ZodType>(
  schema: Schema,
  value: unknown,
): z.output<Schema> {
  const result = schema.safeParse(value)
  if (!result.success)
    throw new HttpError(422, 'INVALID_INPUT', 'Periksa kembali informasi yang diisi.')
  return result.data
}
