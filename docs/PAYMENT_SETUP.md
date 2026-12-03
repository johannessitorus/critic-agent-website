# Sandbox setup

The [public Vercel deployment](https://critic-agent-website.vercel.app) uses Vercel Functions, Supabase PostgreSQL through PostgREST RPC, and Midtrans Snap Sandbox. The application rejects Midtrans Production mode. Configure credentials outside the repository.

## Database and local development

1. Use a dedicated Supabase test project. Enable its Data API, with public as an exposed schema. Apply the versioned migration using your team's Supabase CLI workflow or run it once in the project SQL Editor. The exposed schema does not grant table or function access to anonymous or authenticated clients. Only the application RPCs are granted to service_role.
2. Create .env.local from .env.example. Set SUPABASE_URL and the server-only Supabase service key with service-role privileges. Generate a stable ORDER_TOKEN_SECRET with the command in the example. Keep it consistent across instances. Rotating it without a compatibility plan affects idempotent replay of previous submissions. Keep sandbox customer data in the sandbox project.
3. Use npm run dev for the Vite frontend and its local API adapter. The same handlers run under Vercel. Bind local development to loopback. npm run preview serves static output only.
4. Run npm run check, npm run test:orders, and npm run build. The application tests use mocked gateway and database adapters. To test SQL constraints and transitions, apply the migration to a disposable PostgreSQL database with Supabase-compatible anon, authenticated, and service_role roles, then run psql -v ON_ERROR_STOP=1 -f tests/order-database.sql as the database owner. The SQL fixtures roll back.

## Midtrans Sandbox

Set MIDTRANS_SERVER_KEY and MIDTRANS_CLIENT_KEY to the keys from the same sandbox merchant. Set MIDTRANS_SIGNATURE_SECRET_KEY to the sandbox merchant's Signature Secret Key. Legacy installations that explicitly use Server Key signatures can set MIDTRANS_LEGACY_SIGNATURE=true with the signature key field blank. Confirm the merchant's signature scheme before testing. MIDTRANS_IS_PRODUCTION remains false. Set VITE_WHATSAPP_NUMBER to the official number in international digits, without punctuation or a plus sign. If blank or invalid, the site offers a copyable message and the private status link.

Place server variables in the Vercel environment serving the Sandbox checkout. The public site uses the Vercel Production environment while Midtrans stays in Sandbox. Never prefix server keys with `VITE_`. The browser receives the Sandbox client key only from the authorized checkout API. The Vite project configuration and `api` directory define the deployed frontend and functions. The permanent Sandbox payment notification URL is `https://critic-agent-website.vercel.app/api/payments/webhook`. Keep it reachable by Midtrans and preserve its signature verification. Do not enter test credentials in chat or commit local env files.

- [Midtrans Snap integration](https://docs.midtrans.com/docs/snap-snap-integration-guide)
- [Midtrans signature credentials](https://docs.midtrans.com/docs/access-keys)
- [Midtrans transaction status API](https://docs.midtrans.com/reference/get-transaction-status)
- [Supabase Data API privileges](https://supabase.com/docs/guides/api/securing-your-api)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)

## Verification and recovery

Approve a test order only after reviewing it in the Dashboard. Open Snap from the private Order Status page. Use only Midtrans sandbox payment instruments. A Snap callback changes the screen, and server verification determines payment state. Webhooks validate the configured signature and reconcile using the authenticated Get Status API. Verify one successful and one failed or expired attempt and confirm the Dashboard timeline before opening the service.

A short database lease prevents simultaneous Snap creation. An unexpired Snap token is reused. For an interrupted or expired page, a retry checks the official status first and reuses the same gateway reference when Midtrans reports it has no transaction. A 404 can mean a payment channel has not been chosen, so it never signals a paid or expired transaction. A new reference is reserved after a verified expiry or cancellation. Uncertain transactions require operator attention. Payment status refresh is bounded and stops on verification errors or a terminal frontend status.

## Deployed Sandbox verification

1. Read the baseline in the Supabase Dashboard before opening Payment Status. Inspect the sandbox transaction using its gateway reference in Midtrans Dashboard. Record the order and payment states, amount and currency, attempt number, Snap expiry, and event counts. A missing gateway transaction can mean the customer has yet to select a payment channel. A local expiry timestamp is evidence of the stored Snap lease window, while the popup or provider confirms whether the session is usable.
2. When the baseline allows checkout, open the saved private link and use **Open Sandbox Payment** on **Order Status**. **Payment Status** displays verification and links back to Order Status for checkout. For a session-reuse check, reopen one time before selecting a channel and compare the attempt, gateway reference, and stored expiry. If the stored session already expired, compare those fields after a single retry. Avoid a concurrent checkout or starting another payment for a gateway transaction already pending or settled.
3. Confirm checkout is in Sandbox. Before selecting **Bank Transfer → BCA**, block only the browser request to `/api/payments/status` for the test tab and keep the block enabled through the read-only settlement check. Payment Status can poll as soon as checkout returns. Check the Midtrans notification delivery and Vercel webhook invocation, then check Supabase for a pending event. If a browser request already reached the status endpoint, record it and use matching delivery logs to verify webhook delivery.
4. After capturing the pending baseline, use the [Midtrans Sandbox simulator](https://simulator.sandbox.midtrans.com/bca/va/index) with the Sandbox VA and confirm the amount in the simulator. Check the settlement delivery, Vercel response, and Supabase event before clearing the request block and refreshing Payment Status. Verify that the website shows **Verified Payment** and that paying does not complete the order.
5. If the Sandbox dashboard supports resending the same settlement notification, resend it once for the same test transaction and check that the event count and `verified_paid_at` remain unchanged after the second successful delivery. Preview only the records tied to the test references. Any deletion needs separate approval after identifying exactly which rows are involved.

Read-only baseline query for the Supabase SQL Editor. Use only the test order reference and share the selected fields. The query omits access tokens, token hashes, Snap tokens, customer information, and VA numbers.

```sql
select
  o.reference, o.plan_id, o.order_status, o.payment_status, o.payment_review,
  o.amount, o.currency,
  p.gateway_reference, p.gateway_provider, p.attempt,
  p.status as attempt_status, p.gateway_status, p.snap_expires_at,
  p.snap_expires_at > now() as stored_snap_window_open,
  p.verified_paid_at,
  count(e.event_key) as event_count,
  count(e.event_key) filter (where e.verified_status = 'pending') as pending_events,
  count(e.event_key) filter (where e.gateway_status = 'settlement') as settlement_events
from public.orders o
left join public.payments p on p.order_id = o.id
left join public.payment_events e on e.payment_id = p.id
where o.reference = 'CA-REPLACE-WITH-TEST-REFERENCE'
group by o.id, p.id
order by p.attempt;
```

For screenshots, capture the page content or a sanitized Network row. Exclude the browser address bar, request headers, checkout response bodies, and private links. Capture numeric HTTP status codes directly from the Network row if needed.

### Settlement replay and test-record preview

Use the successful settlement entry for the exact Sandbox gateway reference. Midtrans documents automatic retry behavior for unsuccessful deliveries and a manual reproduction procedure from Notification History. If the dashboard offers a resend action for the individual successful settlement entry, resend it once. If it does not, open **Settings → Configuration → See History**, select the matching HTTP entry, and save its original **Request Body** to a temporary JSON file outside the repository. Send it once to the permanent webhook with `Content-Type: application/json`. Preserve the original signature and amount text. Share only the HTTP status, timestamp, and sanitized database result. [Midtrans Technical FAQ](https://docs.midtrans.com/docs/technical-faq)

```powershell
$payloadFile = Join-Path $env:TEMP 'critic-sandbox-settlement.json'
curl.exe --silent --show-error --max-time 40 --proto "=https" --request POST --header "Content-Type: application/json" --data-binary "@$payloadFile" --output NUL --write-out "HTTP %{http_code}`n" "https://critic-agent-website.vercel.app/api/payments/webhook"
```

Use the baseline query again after the replay. A successful replay returns HTTP 200 while keeping the original attempt, verified payment timestamp, order and payment states, review flag, and event counts. Keep the payload off chat, logs, and source control.

Before requesting cleanup approval, preview the exact order and payment. A result is eligible for review only if it matches the one Sandbox payment, the two expected events, and the expected state. The timeline count is shown separately because it can include earlier order lifecycle entries.

```sql
select o.reference, o.order_status, o.payment_status, o.payment_review,
       p.gateway_reference, p.gateway_provider, p.attempt, p.status as attempt_status,
       p.amount, p.currency, p.gateway_status, p.verified_paid_at,
       (select count(*) from public.payments all_p where all_p.order_id = o.id) as all_attempts,
       (select count(*) from public.payment_events e where e.payment_id = p.id) as event_rows,
       (select count(*) from public.payment_events e where e.payment_id = p.id
          and e.gateway_status = 'pending' and e.verified_status = 'pending'
          and e.transaction_id = p.transaction_id) as matching_pending,
       (select count(*) from public.payment_events e where e.payment_id = p.id
          and e.gateway_status = 'settlement' and e.verified_status = 'paid'
          and e.transaction_id = p.transaction_id) as matching_settlement,
       (select count(*) from public.order_timeline t where t.order_id = o.id) as timeline_rows
from public.orders o
join public.payments p on p.order_id = o.id
where o.reference = 'CA-REPLACE-WITH-TEST-REFERENCE'
  and p.gateway_reference = 'CA-P-REPLACE-WITH-GATEWAY-REFERENCE'
  and p.gateway_provider = 'midtrans-sandbox';
```

Inspect live inbound foreign keys before approving any deletion. The versioned migration declares `payments → orders`, `payment_events → payments`, and `order_timeline → orders`, all without a cascading delete.

```sql
select conrelid::regclass as child_table, confrelid::regclass as parent_table,
       pg_get_constraintdef(oid) as dependency
from pg_constraint
where contype = 'f'
  and confrelid in ('public.orders'::regclass, 'public.payments'::regclass,
                    'public.payment_events'::regclass, 'public.order_timeline'::regclass)
order by confrelid::regclass::text, conrelid::regclass::text;
```

After explicit approval, use one transaction to lock the matched order and payment, recheck the approved counts, Sandbox provider, gateway reference, amount, and verified state, then remove event rows for that payment and timeline rows for that order. Remove the exact payment before removing the exact order. Roll back on any mismatch or unexpected dependency. Leave rate-limit buckets, other orders, the Midtrans test transaction, and webhook configuration in place.

### Phase 11 verification record

**Closed for the verified deployed Sandbox scope on December 3, 2026 (WIB).** Any earlier local tunnel test is separate historical evidence. The acceptance run used the permanent Vercel webhook and the BCA Sandbox payment channel.

- **PASS, 11.1–11.5 deployment setup.** Previous verification covered Vercel project and environment configuration, public deployment, serverless API routing, and the permanent Sandbox webhook.
- **PASS, 11.6.1–11.6.7.** Operator evidence from December 3, 2026 confirms BCA Sandbox checkout and session reuse on Vercel. Pending and settlement each returned HTTP 200 at the permanent webhook. Supabase recorded two events and reached paid while browser payment-status requests were blocked. The order remained approved, without a review flag or duplicate attempt. Both status views later displayed Verified Payment.
- **PASS, 11.6.8 deployed sequential replay.** The operator replayed the original signed settlement notification for IDR 10,000 at **23:26:54 WIB**. The permanent webhook returned HTTP 200 with `{"received":true}`. Supabase still showed attempt 1, exactly 2 payment events, order `approved`, payment `paid`, gateway status `settlement`, and `payment_review=false`. Both the verified-paid timestamp (`2026-12-03 15:09:35.138922+00`) and the updated timestamp were unchanged. The operator confirmed removal of the temporary payload file and cleared payload variables and clipboard. This result covers sequential replay for the tested transaction. Exhaustive concurrent replay on the deployment was not tested.
- **PASS, 11.6.9 local release checks.** Fourteen order and payment tests passed. Type checking, lint, formatting, production build, Git whitespace validation, and the npm dependency audit passed.
- **PASS, 11.6.10 targeted cleanup.** An authorized transaction with row-count validation removed 8 test rows: 1 order, 1 payment, 2 payment events, and 4 timeline entries. The live foreign keys were confirmed as `NO ACTION`. Follow-up queries found zero target orders, payments, or events. The recorded post-cleanup totals were 1 unrelated order, 1 unrelated timeline entry, 0 payments, 0 payment events, and 59 rate-limit rows. Preserve the remaining records and permanent webhook configuration. The exposed test link was excluded from the evidence, and the underlying order was removed during the authorized cleanup.
- **PASS, public 11.7–11.8 checks.** Seven deployed routes loaded and refreshed in Chrome at widths from 320 to 1920 px. A public mobile Lighthouse run scored 95 for performance and 100 for accessibility. The desktop run scored 100 in both categories. These are laboratory results. Field data was unavailable from the PageSpeed request.
- **NOT TESTED, private Chrome diagnostics follow-up.** Public Demo diagnostics reproduced Chrome's autofill issue on Monaco's internal read-only input used for input-method editing. Public testing did not reproduce Console errors or warnings. The private checkout's remaining diagnostics and canceled requests require sanitized Console, Issues, or Network evidence from that session.

## Commercial payment release gates

Live payments need a separate approved implementation and rollout. Verify the Supabase Data API, Vercel routing and trusted client-IP headers, merchant signature configuration, public HTTPS webhook, and payment reconciliation against the intended live setup. Enable monitoring and appropriately scoped rate limits. The database uses atomic rate buckets, with a shared bucket for local and untrusted-proxy environments. Third-party Snap JavaScript runs on checkout after customer action. Review the integration and private-link handling before commercial use. Grant operator access separately as described in [Order and fulfillment](ORDER_WORKFLOW.md). Confirm merchant verification, official contact, service terms, refund rules, and retention policy.
