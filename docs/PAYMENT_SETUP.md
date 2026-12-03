# Sandbox setup

Phase 9 uses Vercel Functions, Supabase PostgreSQL through PostgREST RPC, and Midtrans Snap Sandbox. The repository rejects production gateway mode. No sandbox or production credentials are provided.

## Database and local development

1. Use a dedicated Supabase test project. Enable its Data API, with public as an exposed schema. Apply the versioned migration using your team's Supabase CLI workflow or run it once in the project SQL Editor. The exposed schema does not grant table or function access to anonymous or authenticated clients. Only the application RPCs are granted to service_role.
2. Create .env.local from .env.example. Set SUPABASE_URL and the server-only Supabase service key with service-role privileges. Generate a stable ORDER_TOKEN_SECRET with the command in the example. Keep it consistent across instances. Rotating it without a compatibility plan affects idempotent replay of previous submissions. Keep sandbox customer data in the sandbox project.
3. Use npm run dev for the Vite frontend and its local API adapter. The same handlers run under Vercel. Bind local development to loopback. npm run preview serves static output only.
4. Run npm run check, npm run test:orders, and npm run build. The application tests use mocked gateway and database adapters. To test SQL constraints and transitions, apply the migration to a disposable PostgreSQL database with Supabase-compatible anon, authenticated, and service_role roles, then run psql -v ON_ERROR_STOP=1 -f tests/order-database.sql as the database owner. The SQL fixtures roll back.

## Midtrans Sandbox

Set MIDTRANS_SERVER_KEY and MIDTRANS_CLIENT_KEY to the keys from the same sandbox merchant. Set MIDTRANS_SIGNATURE_SECRET_KEY to the sandbox merchant's Signature Secret Key. Legacy installations that explicitly use Server Key signatures can set MIDTRANS_LEGACY_SIGNATURE=true with the signature key field blank. Confirm the merchant's signature scheme before testing. MIDTRANS_IS_PRODUCTION remains false. Set VITE_WHATSAPP_NUMBER to the official number in international digits, without punctuation or a plus sign. If blank or invalid, the site offers a copyable message and the private status link.

Place server variables in Vercel Environment Variables for the appropriate sandbox deployment environment. Never prefix server keys with VITE_. The browser receives the sandbox client key only from the authorized checkout API. Deploy using the Vite project configuration and its api directory. Set the Midtrans sandbox Payment Notification URL to the sandbox deployment's HTTPS /api/payments/webhook endpoint and ensure Vercel deployment protection permits Midtrans notifications. Do not enter test credentials in chat or commit local env files.

- [Midtrans Snap integration](https://docs.midtrans.com/docs/snap-snap-integration-guide)
- [Midtrans signature credentials](https://docs.midtrans.com/docs/access-keys)
- [Midtrans transaction status API](https://docs.midtrans.com/reference/get-transaction-status)
- [Supabase Data API privileges](https://supabase.com/docs/guides/api/securing-your-api)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)

## Verification and recovery

Approve a test order only after reviewing it in the Dashboard. Open Snap from the private Order Status page. Use only Midtrans sandbox payment instruments. A Snap callback changes the screen, and server verification determines payment state. Webhooks validate the configured signature and reconcile using the authenticated Get Status API. Verify one successful and one failed or expired attempt and confirm the Dashboard timeline before opening the service.

A short database lease prevents simultaneous Snap creation. An unexpired Snap token is reused. For an interrupted or expired page, a retry checks the official status first and reuses the same gateway reference when Midtrans reports it has no transaction. A 404 can mean a payment channel has not been chosen, so it never signals a paid or expired transaction. A new reference is reserved after a verified expiry or cancellation. Uncertain transactions require operator attention. Payment status refresh is bounded and stops on verification errors or a terminal frontend status.

## Release gates

Verify the actual Supabase Data API, Vercel routing and trusted client-IP headers, merchant signature configuration, public HTTPS webhook, and payment reconciliation end to end before release. Enable provider monitoring and appropriately scoped rate limiting at deployment. The database uses atomic rate buckets, with a shared bucket for local and untrusted-proxy environments. Third-party Snap JavaScript runs on the checkout page after customer action. Review that integration and the private-link handling as part of release security. Grant operator access separately as described in [Order and fulfillment](ORDER_WORKFLOW.md). Confirm merchant verification, official contact, service terms, refund rules, and retention policy. Live payments need a separate approved implementation and rollout.
