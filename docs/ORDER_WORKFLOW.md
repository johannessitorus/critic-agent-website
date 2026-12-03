# Order and fulfillment

The deployed checkout uses Midtrans Sandbox. Customers submit a request at `/order` and save a private status link. They send requirements through the official WhatsApp channel after submission. The team reviews requirements before approving checkout. Files are exchanged through the service workflow outside the website.

## Operator workflow

Use the authorized Supabase Dashboard SQL Editor. Limit access to named project members with the required database privileges and use MFA. The public website and API service role have no operator transition access. The examples below use a reference placeholder.

1. Inspect the order using its public reference. Review the customer contact information and requested service inside the private Dashboard.
2. Move submitted to awaiting_requirements when requesting the inputs, then under_review once the files and specification are received.
3. Move under_review to approved when the request is in scope. Use cancelled to reject a request or cancel an unpaid order. An active or uncertain checkout must first be resolved in the merchant dashboard.
4. Wait for the verified payment status paid. Then transition to processing and run Critic Agent locally.
5. Transition to quality_check and verify the revised files and evidence.
6. Send the result through the selected channel and record delivered. Then transition to completed.

Example SQL for a read-only queue check and a state transition:

```sql
select reference, plan_id, order_status, payment_status, payment_review, created_at
from public.orders where reference = 'CA-REPLACE-WITH-ORDER-REFERENCE';

select public.phase9_operator_transition('CA-REPLACE-WITH-ORDER-REFERENCE', 'under_review');
```

Inspect payment_events and payments in the authorized Dashboard for exceptions. Resolve disputed, partial, unknown, or conflicting gateway events manually with reference to the official merchant records before fulfillment. A payment flagged for review blocks checkout and progression. Never mark an order paid manually based on screenshots or checkout callbacks. For full refunds, the recorded status comes from gateway verification. Approval and fulfillment are auditable through order_timeline. Access to refunds in the merchant dashboard should be restricted.

## Deliverables

The evaluation team assembles the ZIP with original and revised controllers, feedback, PDF report, JSON result, testing evidence, specification, and a README. Bundles add a project summary and materials for up to five controllers. Installation orders deliver an environment checklist, configuration assistance, verification, and usage guidance. Confirm software distribution or license arrangements individually. Keep files in the team's authorized workflow and send results manually by WhatsApp or email. Do not ask for passwords, API keys, or production data dumps.

## Privacy and release decisions

The form collects name, email, WhatsApp, a requirements summary, consent, and delivery preference. Record the consent version alongside creation time. The private URL fragment is excluded from server requests and referrers, and the token is sent only in the API Authorization header. Advise customers to save the link and share only the order reference. A lost link requires an authorized recovery process outside this release.

Review draft terms, privacy notices, refund rules, retention and deletion, and support responsibilities before production. Choose an authorized deletion process for order and event records. Rate-limit buckets can be deleted by an authorized operator after expiry, independently of business record retention:

```sql
delete from public.order_rate_limits where bucket < now() - interval '1 day';
```
