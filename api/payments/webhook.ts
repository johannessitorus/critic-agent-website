import { createHandler } from '../../server/orders-api.ts'

export default { fetch: createHandler('payment-webhook') }
