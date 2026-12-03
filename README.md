# React + TypeScript + Vite

## Interactive Demo

The `/demo` route runs a frontend-only simulation with predefined Laravel `store()` examples, feedback, revisions, and scores. It exports the revised PHP source and a JSON simulation report.

Monaco is loaded on demand through the default `@monaco-editor/loader` configuration, which retrieves Monaco 0.55.1 from jsDelivr. The syntax-highlighted code and diff editors therefore require CDN access. On a load failure or after 12 seconds, a read-only text viewer is shown. Evaluation and exports are available independently of the CDN.

## Pricing and About

- `/pricing` presents introductory service offers. Plan IDs, prices, coverage, and order URLs live in `src/data/pricing.ts`. Plan links use `/order?plan=<id>` with `single-controller`, `controller-bundle`, or `installation-support`. The current Order page is a placeholder for Phase 9.
- Set the official WhatsApp number in `src/constants/contact.ts` using international digits without a plus sign, spaces, or separators. When the number is blank or invalid, Contact Us links to Order.
- `/about` presents the Laravel CRUD REST API research scope, methodology, and a single Products Controller example. Add verified team roles, local photo paths, descriptions, and social links to `TEAM_MEMBERS` in `src/data/about.ts` as available. The recorded research example and website demo use separate datasets.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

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
