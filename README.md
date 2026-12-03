# Critic Agent Website

Critic Agent is a promotional website for reviewing and refining AI-generated Laravel REST API controllers. The site includes an interactive demo, service plans, and an approval-based order workflow.

The [public Vercel deployment](https://critic-agent-website.vercel.app) runs a React, TypeScript, and Vite frontend with Vercel Functions, Supabase PostgreSQL, and Midtrans Snap Sandbox. Phase 11 deployment verification is complete for the tested Sandbox flow. Live commercial payments remain disabled.

## Local development

1. Install the locked dependencies with `npm ci`.
2. For order and payment development, create `.env.local` from `.env.example` and follow the [payment setup guide](docs/PAYMENT_SETUP.md).
3. Run `npm run dev` for the frontend and local API adapter.

Run `npm run check`, `npm run test:orders`, and `npm run build` before proposing a release.

## Interactive Demo

The `/demo` route runs a frontend-only simulation with predefined Laravel `store()` examples, feedback, revisions, and scores. It exports the revised PHP source and a JSON simulation report.

Monaco is loaded on demand through the default `@monaco-editor/loader` configuration, which retrieves Monaco 0.55.1 from jsDelivr. The syntax-highlighted code and diff editors therefore require CDN access. On a load failure or after 12 seconds, a read-only text viewer is shown. Evaluation and exports are available independently of the CDN.

## Pricing and About

- `/pricing` presents introductory service offers. Prices and controller quantities live in `shared/pricing.ts`. Plan links use `/order?plan=<id>` with `single-controller`, `controller-bundle`, or `installation-support`.
- Set the official WhatsApp number through `VITE_WHATSAPP_NUMBER` using international digits without a plus sign, spaces, or separators. When the number is blank or invalid, Contact Us links to Order.
- `/about` introduces Critic Agent’s Laravel controller review service, product capabilities, technology, and development team. Add verified profile details to `TEAM_MEMBERS` in `src/data/about.ts` as available.

## Order and payment

`/order` records service requests. Private order and payment links authorize access to status. An operator verifies the requirements and approves the request before Midtrans Snap Sandbox can open. Critic Agent processing and delivery are handled manually by the team.

- [Database, deployment, Sandbox payment setup, and Phase 11 verification record](docs/PAYMENT_SETUP.md)
- [Operator workflow, fulfillment, and operational policies](docs/ORDER_WORKFLOW.md)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
