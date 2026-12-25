# lordemmo.me

Personal site of Emmanuel Olubiyi. SvelteKit (Svelte 5), fully prerendered, deployed on Vercel.

## Develop

Requires Node 22.18+ (`.nvmrc` pins 24) and Google Chrome (the tests drive the installed Chrome; nothing downloads a browser).

```bash
npm ci          # install exact versions from the lockfile
npm run dev     # http://localhost:5173
npm run check   # type and Svelte checks
npm run build   # static output in build/ (or .vercel/output on Vercel)
npm run preview # serve the production build
```

## Test

```bash
npm test                         # everything below, in order (what CI runs)
npm run test:unit                # unit (Node) and component (real Chrome) tests
npm run test:unit -- --coverage  # …with V8 coverage and thresholds, report in coverage/
npm run test:watch               # the same, re-running on change
npm run test:build               # build: no errors or warnings, every page, CSP, size budgets
npm run test:e2e                 # end to end on the built site: intro, video, pages, responsive
npm run test:lighthouse          # Lighthouse mobile + desktop on the built site, reports in reports/
```

- **Unit** (`src/**/*.test.ts`): the intro logic (timeline, dice faces, glide maths, boot script) and the nav's scroll state.
- **Component** (`src/**/*.browser.test.ts`): each component rendered with the real stylesheet in Chrome (Vitest browser mode).
- **End to end** (`tests/e2e/`): Playwright against `vite preview`, on a desktop and a phone profile, plus eight viewports from 360 to 1920 wide. Any console error or CSP violation fails a test.
- **Lighthouse** (`scripts/lighthouse.ts`): a cold first visit, so the intro plays. The budgets are performance ≥ 95 and 100 for accessibility, best practices and SEO, taken from the median of 3 runs (`LH_RUNS` changes that).
- **Coverage**: 100% for the TypeScript in `src/lib`. Svelte templates have a lower branch bar, because V8 counts branches in code that Svelte compiles from static markup.

All of this is dev-only: none of it ends up in the build.

## Structure

```
src/
  app.html, app.css          document shell, boot script, design tokens (Tailwind v4 @theme)
  lib/
    content/site.ts          every piece of copy and the nav, in one place
    intro/                   the landing intro: timeline (single source of timing), dice, glide, state
    nav/scroll.ts            scroll state for the nav (scrolling? at the top?)
    components/
      hero/                  Hero → IntroCurtain, RoleTitle → Die, HeroBio, HeroPortrait → WatchButton
      nav/                   SiteNav (hides while scrolling, glass when it stops; menu below 1024px), NavLabel
      video/VideoDialog.svelte  native <dialog> lightbox for "Watch who I am"
  routes/                    landing, section placeholders, error page
scripts/                     build check and Lighthouse runner
tests/e2e/                   Playwright specs
```

## The intro

The hero is in its final place from the first paint. The intro is CSS animations that play from the storyboard states to the final layout, timed by `src/lib/intro/timeline.ts`. JavaScript only measures the title's glide and decides when the intro ends. It plays once per visit (sessionStorage); scrolling, tapping or pressing a key skips it, and reduced motion turns it off. Because nothing appears late or moves the layout, Lighthouse sees a fast LCP and no layout shift while the intro plays.

## Decisions

- **Static only.** Every route is prerendered (`src/routes/+layout.ts`). No server functions run in production.
- **Security.** Strict CSP with hashed scripts (no inline JS allowed), plus security headers added to the Vercel output in `vite.config.ts`. `.npmrc` blocks dependency install scripts and pins exact versions. CI actions are pinned to commit SHAs.
- **Lean.** Tailwind for styling, our own components on native elements (`<dialog>`, `popover`) instead of a UI kit: no runtime UI library ships to the browser.
- The previous Nuxt site lives on the `v1` branch.
