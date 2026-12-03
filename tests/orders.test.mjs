import assert from 'node:assert/strict'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-order-tests',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
})
after(() => vite.close())
const { createHandler } = await vite.ssrLoadModule('/server/orders-api.ts')
const { readDatabaseConfig, readPaymentConfig, readSignatureSecret } =
  await vite.ssrLoadModule('/server/config.ts')
const { createGateway, toVerifiedPayment } = await vite.ssrLoadModule('/server/payments.ts')
const { orderSchema, checkoutSchema } = await vite.ssrLoadModule('/shared/orders.ts')
const { isPlanId } = await vite.ssrLoadModule('/shared/pricing.ts')
const { buildWhatsAppUrl } = await vite.ssrLoadModule('/src/utils/whatsapp.ts')
const payload = {
  planId: 'single-controller',
  customer: { name: '  Sandbox Test ', email: 'TEST@example.test', whatsapp: '+62 811-222-333' },
  requirements: {
    projectName: 'Fixture',
    resources: 'ProductController',
    specification: 'Controller pengujian',
  },
  delivery: 'both',
  consent: true,
}
const install = {
  ...payload,
  planId: 'installation-support',
  requirements: {
    os: 'Windows',
    ram: '16 GB',
    python: 'installed',
    docker: 'unknown',
    ollama: 'not_installed',
  },
}
const gatewayRef = 'CA-P-' + 'a'.repeat(32)
const signatureSecret = 'test fixture signature secret'
const statusFixture = {
  order_id: gatewayRef,
  gross_amount: '10000.00',
  currency: 'IDR',
  transaction_id: 'transaction-fixture',
  transaction_status: 'pending',
}
function notification(overrides = {}) {
  const fields = {
    order_id: gatewayRef,
    gross_amount: '10000.00',
    status_code: '200',
    currency: 'IDR',
    ...overrides,
  }
  const signature_key = createHash('sha512')
    .update(fields.order_id + fields.status_code + fields.gross_amount + signatureSecret)
    .digest('hex')
  return { ...fields, signature_key }
}
function fixture(overrides = {}) {
  const orders = new Map()
  let approved = false
  let payment = 'unpaid'
  let attempt = null
  let gatewayCreates = 0
  let canonical = null
  let available = true
  const eventKeys = new Set()
  const database = {
    async rate() {
      return true
    },
    async create(input) {
      const saved = orders.get(input.keyHash)
      if (saved)
        return { reference: saved.reference, conflict: saved.payloadHash !== input.payloadHash }
      orders.set(input.keyHash, input)
      return { reference: input.reference, conflict: false }
    },
    async overview(reference, tokenHash) {
      const value = [...orders.values()].find(
        (item) => item.reference === reference && item.tokenHash === tokenHash,
      )
      if (!value) return null
      return {
        reference,
        plan_id: value.order.planId,
        amount: value.amount,
        currency: 'IDR',
        order_status: approved ? 'approved' : 'submitted',
        payment_status: payment,
        can_pay: approved && !['paid', 'refunded'].includes(payment),
        timeline: [],
      }
    },
    async reserve() {
      if (!approved) return null
      if (attempt) return { ...attempt, lease: null }
      payment = 'pending'
      attempt = {
        gateway_reference: gatewayRef,
        amount: 10000,
        currency: 'IDR',
        status: 'pending',
        snap_token: null,
        lease: randomUUID(),
      }
      return { ...attempt }
    },
    async saveToken(reference, lease, token) {
      if (attempt?.lease !== lease || attempt.gateway_reference !== reference) return false
      attempt.snap_token = token
      return true
    },
    async latest() {
      return attempt
    },
    async byGateway(reference) {
      return attempt?.gateway_reference === reference ? attempt : null
    },
    async reconcile(event) {
      if (eventKeys.has(event.eventKey)) return true
      eventKeys.add(event.eventKey)
      if (
        payment !== 'refunded' &&
        (payment !== 'paid' || event.status === 'refunded') &&
        event.status !== 'review'
      )
        payment = event.status
      return true
    },
    ...overrides,
  }
  const gateway = {
    clientKey: 'SB-Mid-client-fixture',
    async create() {
      gatewayCreates++
      return 'snap-fixture'
    },
    async status() {
      if (!available) throw Error('gateway internal detail')
      return canonical
    },
  }
  const services = () => ({
    database,
    gateway: () => gateway,
    signatureSecret: () => signatureSecret,
    tokenSecret: randomSecret,
  })
  const call = (operation, value, headers = {}, method = 'POST') =>
    createHandler(
      operation,
      services,
    )(
      new Request('http://localhost/api', {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: method === 'POST' ? JSON.stringify(value) : undefined,
      }),
    )
  async function submit(value = payload, key = randomUUID()) {
    const result = await call('order-create', value, { 'Idempotency-Key': key })
    assert.equal(result.status, 201)
    const { reference, token } = await result.json()
    return { access: { reference }, headers: { Authorization: 'Bearer ' + token } }
  }
  async function open() {
    const session = await submit()
    approved = true
    const checkout = await call('payment-create', session.access, session.headers)
    assert.equal(checkout.status, 200)
    return session
  }
  return {
    call,
    submit,
    open,
    orders,
    eventKeys,
    gateway,
    gateways: () => gatewayCreates,
    approve() {
      approved = true
    },
    setStatus(status) {
      canonical = status
    },
    failStatus() {
      available = false
    },
  }
}
const randomSecret = randomBytes(32).toString('base64url')

test('validates plans, trims customer fields, normalizes phone, rejects incompatible requirements and missing consent', () => {
  const order = orderSchema.parse(payload)
  assert.equal(order.customer.whatsapp, '62811222333')
  assert.equal(order.customer.email, 'test@example.test')
  assert.equal(order.customer.name, 'Sandbox Test')
  assert(orderSchema.safeParse(install).success)
  assert(!orderSchema.safeParse({ ...install, requirements: payload.requirements }).success)
  assert(!orderSchema.safeParse({ ...payload, consent: false }).success)
  assert(
    !orderSchema.safeParse({
      ...payload,
      customer: { ...payload.customer, whatsapp: '0811222333' },
    }).success,
  )
  assert(!isPlanId('__proto__'))
})

test('authoritative prices reject tampering and idempotent retries return the same reference and token', async () => {
  const f = fixture()
  const key = randomUUID()
  const first = await f.submit(payload, key)
  assert.deepEqual(await f.submit(payload, key), first)
  assert.equal(f.orders.size, 1)
  const [stored] = f.orders.values()
  assert.equal(stored.amount, 10000)
  assert.match(stored.tokenHash, /^[0-9a-f]{64}$/)
  assert(!JSON.stringify(stored).includes(first.headers.Authorization.slice(7)))
  const conflict = await f.call(
    'order-create',
    { ...payload, delivery: 'email' },
    { 'Idempotency-Key': key },
  )
  assert.equal(conflict.status, 409)
  assert.equal(
    (await f.call('order-create', { ...payload, price: 1 }, { 'Idempotency-Key': randomUUID() }))
      .status,
    422,
  )
  await f.submit({ ...payload, planId: 'controller-bundle' })
  await f.submit(install)
  assert.deepEqual(
    [...f.orders.values()].map((order) => order.amount),
    [10000, 40000, 50000],
  )
})

test('methods, body size, request origin and durable rate-limit response', async () => {
  const f = fixture({
    async rate() {
      return false
    },
  })
  assert.equal((await f.call('order-create', null, {}, 'GET')).status, 405)
  assert.equal((await f.call('order-create', { big: 'x'.repeat(16500) })).status, 413)
  assert.equal(
    (await f.call('order-create', payload, { 'Sec-Fetch-Site': 'cross-site' })).status,
    403,
  )
  const limited = await f.call('order-create', payload)
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '60')
})

test('private access prevents IDOR and status never includes customer data', async () => {
  const f = fixture()
  const first = await f.submit()
  const second = await f.submit(install)
  assert.equal((await f.call('order-status', first.access)).status, 404)
  assert.equal((await f.call('order-status', first.access, second.headers)).status, 404)
  assert.equal((await f.call('payment-create', first.access, second.headers)).status, 404)
  const result = await f.call('order-status', first.access, first.headers)
  assert.equal(result.headers.get('cache-control'), 'no-store')
  assert(!JSON.stringify(await result.json()).includes('@example.test'))
})

test('approval prerequisite, concurrent checkout lease and reusable token prevent duplicate sessions', async () => {
  const f = fixture()
  const order = await f.submit()
  assert.equal((await f.call('payment-create', order.access, order.headers)).status, 409)
  f.approve()
  const responses = await Promise.all([
    f.call('payment-create', order.access, order.headers),
    f.call('payment-create', order.access, order.headers),
  ])
  assert(responses.some((value) => value.status === 200))
  assert(responses.every((value) => [200, 409].includes(value.status)))
  assert.equal(f.gateways(), 1)
  assert.deepEqual(await (await f.call('payment-create', order.access, order.headers)).json(), {
    token: 'snap-fixture',
    clientKey: 'SB-Mid-client-fixture',
  })
  assert.equal(f.gateways(), 1)
})

test('invalid signature, amount, currency and forged success cannot mark a payment paid', async () => {
  const f = fixture()
  const order = await f.open()
  f.setStatus({ ...statusFixture, transaction_status: 'settlement' })
  assert.equal(
    (await f.call('payment-webhook', { ...notification(), signature_key: '0'.repeat(128) })).status,
    401,
  )
  assert.equal(
    (await f.call('payment-webhook', notification({ gross_amount: '1.00' }))).status,
    422,
  )
  assert.equal((await f.call('payment-webhook', notification({ currency: 'USD' }))).status, 422)
  assert.equal(
    (await f.call('payment-status', { ...order.access, status: 'paid' }, order.headers)).status,
    422,
  )
  assert.equal(
    (await (await f.call('order-status', order.access, order.headers)).json()).payment_status,
    'pending',
  )
  f.setStatus({ ...statusFixture, gross_amount: '1.00', transaction_status: 'settlement' })
  assert.equal((await f.call('payment-webhook', notification())).status, 422)
})

test('verified pending, failed, expired, paid and refund states; duplicate and late notifications do not undo a final state', async () => {
  const f = fixture()
  const order = await f.open()
  const read = async () =>
    (await (await f.call('payment-status', order.access, order.headers)).json()).payment_status
  for (const [raw, expected] of [
    ['pending', 'pending'],
    ['deny', 'failed'],
    ['expire', 'expired'],
    ['settlement', 'paid'],
  ]) {
    f.setStatus({ ...statusFixture, transaction_status: raw })
    assert.equal(await read(), expected)
  }
  assert.equal((await f.call('payment-webhook', notification())).status, 200)
  const events = f.eventKeys.size
  assert.equal((await f.call('payment-webhook', notification())).status, 200)
  assert.equal(f.eventKeys.size, events)
  f.setStatus({ ...statusFixture, transaction_status: 'pending', transaction_id: 'late-pending' })
  assert.equal(await read(), 'paid')
  assert.equal((await f.call('payment-create', order.access, order.headers)).status, 409)
  f.setStatus({ ...statusFixture, transaction_status: 'refund' })
  assert.equal(await read(), 'refunded')
})

test('gateway status errors preserve confirmed information and never expose internal errors', async () => {
  const f = fixture()
  const order = await f.open()
  f.failStatus()
  const response = await f.call('payment-status', order.access, order.headers)
  const data = await response.json()
  assert.equal(data.payment_status, 'pending')
  assert.equal(data.verification_available, false)
  assert(!JSON.stringify(data).includes('internal detail'))
  assert.equal((await f.call('payment-webhook', notification())).status, 503)
})

test('sandbox transport uses server credentials only, supports Snap 404, and handles fraud status conservatively', async () => {
  const config = readPaymentConfig({
    MIDTRANS_SERVER_KEY: 'SB-Mid-server-fixture',
    MIDTRANS_CLIENT_KEY: 'SB-Mid-client-fixture',
  })
  const captured = []
  const gateway = createGateway(config, async (url, options) => {
    captured.push({ url, options })
    return url.includes('/snap/')
      ? Response.json({ token: 'sandbox-token' })
      : Response.json({ status_code: '404' }, { status: 404 })
  })
  const attempt = { gateway_reference: gatewayRef, amount: 10000, currency: 'IDR' }
  assert.equal(await gateway.create(attempt), 'sandbox-token')
  assert.equal(await gateway.status(gatewayRef), null)
  for (const request of captured) {
    assert.match(request.url, /sandbox\.midtrans\.com/)
    assert.equal(
      Buffer.from(request.options.headers.Authorization.slice(6), 'base64').toString(),
      'SB-Mid-server-fixture:',
    )
  }
  assert(!captured[0].options.body.includes('fixture'))
  assert.equal(
    toVerifiedPayment(attempt, {
      ...statusFixture,
      transaction_status: 'capture',
      fraud_status: 'challenge',
    }).status,
    'pending',
  )
  assert.equal(
    toVerifiedPayment(attempt, {
      ...statusFixture,
      transaction_status: 'capture',
      fraud_status: 'accept',
    }).status,
    'paid',
  )
  assert.equal(
    toVerifiedPayment(attempt, { ...statusFixture, transaction_status: 'capture' }).status,
    'review',
  )
  assert.equal(
    toVerifiedPayment(attempt, { ...statusFixture, transaction_status: 'partial_refund' }).status,
    'review',
  )
})

test('missing configuration and invalid environment fail closed; WhatsApp fallback and percent encoding', () => {
  assert.throws(() => readDatabaseConfig({}), { code: 'ORDER_UNAVAILABLE' })
  assert.throws(() => readPaymentConfig({}), { code: 'PAYMENT_UNAVAILABLE' })
  assert.throws(
    () =>
      readPaymentConfig({
        MIDTRANS_IS_PRODUCTION: 'true',
        MIDTRANS_SERVER_KEY: 'SB-Mid-server-test',
        MIDTRANS_CLIENT_KEY: 'SB-Mid-client-test',
      }),
    { code: 'PAYMENT_UNAVAILABLE' },
  )
  assert.throws(() => readSignatureSecret({}), { code: 'VERIFICATION_UNAVAILABLE' })
  assert.equal(
    readSignatureSecret({ MIDTRANS_SIGNATURE_SECRET_KEY: signatureSecret }),
    signatureSecret,
  )
  assert.equal(buildWhatsAppUrl('', 'test'), undefined)
  const message = 'Halo & terima kasih + test?'
  assert.equal(new URL(buildWhatsAppUrl('62811222333', message)).searchParams.get('text'), message)
})
test('sandbox configuration accepts both supported client key prefixes', () => {
  for (const clientKey of ['SB-Mid-client-fixture', 'Mid-client-fixture']) {
    const config = readPaymentConfig({
      MIDTRANS_SERVER_KEY: 'SB-Mid-server-fixture',
      MIDTRANS_CLIENT_KEY: clientKey,
      MIDTRANS_IS_PRODUCTION: 'false',
    })

    assert.equal(config.MIDTRANS_CLIENT_KEY, clientKey)
  }
})

test('payment configuration rejects invalid credentials and production mode', () => {
  const config = {
    MIDTRANS_SERVER_KEY: 'SB-Mid-server-fixture',
    MIDTRANS_CLIENT_KEY: 'Mid-client-fixture',
    MIDTRANS_IS_PRODUCTION: 'false',
  }

  const invalidConfigs = [
    { MIDTRANS_CLIENT_KEY: 'invalid-client-key' },
    { MIDTRANS_CLIENT_KEY: 'SB-Mid-server-fixture' },
    { MIDTRANS_CLIENT_KEY: '' },
    { MIDTRANS_CLIENT_KEY: 'Mid-client-' },
    { MIDTRANS_SERVER_KEY: 'Mid-server-fixture' },
    { MIDTRANS_IS_PRODUCTION: 'true' },
  ]

  for (const override of invalidConfigs) {
    assert.throws(() => readPaymentConfig({ ...config, ...override }), {
      code: 'PAYMENT_UNAVAILABLE',
    })
  }
})
test('checkout response accepts both supported client key prefixes', () => {
  for (const clientKey of ['SB-Mid-client-fixture', 'Mid-client-fixture']) {
    const result = checkoutSchema.safeParse({
      token: 'sandbox-snap-token-fixture',
      clientKey,
    })

    assert.equal(result.success, true)
  }
})

test('checkout response rejects malformed tokens and client keys', () => {
  const invalidResponses = [
    { token: '', clientKey: 'Mid-client-fixture' },
    { token: 'x'.repeat(513), clientKey: 'Mid-client-fixture' },
    { token: 'valid-token', clientKey: 'invalid-key' },
    { token: 'valid-token', clientKey: 'SB-Mid-server-fixture' },
    { token: 'valid-token', clientKey: 'Mid-client-' },
    { token: 'valid-token', clientKey: '' },
    { token: 'valid-token' },
    { clientKey: 'Mid-client-fixture' },
    {
      token: 'valid-token',
      clientKey: 'Mid-client-fixture',
      unexpected: true,
    },
  ]

  for (const response of invalidResponses) {
    assert.equal(checkoutSchema.safeParse(response).success, false)
  }
})
