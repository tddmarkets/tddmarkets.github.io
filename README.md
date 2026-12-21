# TDD Markets — The Discipline Desk

A UI-only, offline-ready mobile web app prototype for **The Discipline Desk** (`TDD Markets`). Built with Vite, React, TypeScript, Tailwind CSS, Framer Motion, self-hosted fonts (`@fontsource/inter`, `@fontsource/jetbrains-mono`), `HashRouter`, and `vite-plugin-pwa`.

All market figures, signals, and checkout flows run locally from `src/data/mock.ts` and `localStorage` with no backend, external API calls, or runtime network dependencies.

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Resetting the Demo

You can reset the simulated VIP membership state in two ways:

1. **Header Logo Long-Press**: Press and hold the `TDD` logo in the top-left header for **1.5 seconds** on any tab until `"Demo reset"` appears.
2. **VIP Member View**: When VIP is unlocked, open the **VIP** tab and tap **Reset demo** at the bottom.

Reloading the page replays the short launch splash.

## GitHub Pages Deployment

1. Push this repository to GitHub on the `main` branch.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow at `.github/workflows/deploy.yml` builds the app and deploys automatically on every push to `main`.

Your live app URL follows the format:

```text
https://<username>.github.io/<repo-name>/
```

Because the app uses `base: './'`, relative PWA manifest/icon paths, and `HashRouter`, refreshes and deep links work cleanly from any sub-path.


