# lordemmo.me

Personal site of Emmanuel Olubiyi. SvelteKit (Svelte 5), fully prerendered, deployed on Vercel.

## Develop

Requires Node 22.17+ (`.nvmrc` pins 24).

```bash
npm ci          # install exact versions from the lockfile
npm run dev     # http://localhost:5173
npm run check   # type and Svelte checks
npm run build   # static output in build/ (or .vercel/output on Vercel)
npm run preview # serve the production build
```

## Decisions

- **Static only.** Every route is prerendered (`src/routes/+layout.ts`). No server functions run in production.
- **Security.** Strict CSP with hashed scripts (no inline JS allowed), plus security headers added to the Vercel output in `vite.config.ts`. `.npmrc` blocks dependency install scripts and pins exact versions.
- **Lean.** Only SvelteKit, Svelte, Vite, TypeScript and svelte-check. Add tools when they're needed.
- The previous Nuxt site lives on the `v1` branch.
