# lordemmo.me

Personal site of Emmanuel Olubiyi. SvelteKit (Svelte 5), fully prerendered, deployed on Vercel.

## Develop

Requires Node 22.18+ (`.nvmrc` pins 24) and Google Chrome (the tests drive the installed Chrome; nothing downloads a browser).

```bash
npm ci             # install exact versions from the lockfile
npm run dev        # http://localhost:5173
npm run check      # type and Svelte checks
npm run build      # static output in build/ (or .vercel/output on Vercel)
npm run preview    # serve the production build
npm run seo:images # redraw the link-preview cards and icons (see Search and sharing)
```

## Test

```bash
npm test                         # everything below, in order (what CI runs)
npm run test:unit                # unit (Node) and component (real Chrome) tests
npm run test:unit -- --coverage  # …with V8 coverage and thresholds, report in coverage/
npm run test:watch               # the same, re-running on change
npm run test:build               # build: no errors or warnings, every page, CSP, what search engines read, size budgets
npm run test:e2e                 # end to end on the built site: intro, video, pages, responsive, search tags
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
    content/                 copy: site.ts (hero, nav, contact, resume), problems.ts (the ten problems), review.ts (the review call to action), services.ts (the six services), talk.ts (the booking aside), contact.ts (the contact page and the links behind it), seo.ts (the link-preview cards, who the site is about), experience.ts (the roles), skills.ts (the three rows of names), footer.ts (the footer)
    intro/                   the landing intro: timeline (single source of timing), dice, glide, state
    nav/                     for the nav: scroll state, idle timer, the surface under it (for its tint)
    problems/cycle.ts        wrap-around stepping and arrow-key targets for the problem list
    experience/walk.ts       scroll position ↔ active stop for the pinned experience walk, rail offset, rail keys
    seo/schema.ts            structured data (schema.org, as JSON-LD) for the landing and contact pages
    components/
      hero/                  Hero → IntroCurtain, RoleTitle → Die, HeroBio, HeroPortrait → WatchButton
      nav/                   SiteNav (hides while scrolling, glass when it stops; menu below 1024px), NavLabel
      problems/              Problems → ProblemItem: list and case from 1024px, accordion below
      review/ReviewCta.svelte   the technical review call to action, between the problem section and services
      cta/CtaLink.svelte     the brand call-to-action pill, shared by the review and booking calls to action
      talk/TalkCta.svelte    the booking aside after services
      experience/Experience.svelte  the roles, earliest to latest: a rail of tabs and a card
      skills/Skills.svelte  three rows of very large names, one per depth, drifting sideways
      footer/SiteFooter.svelte  the footer on every page: resume, quick links, where to find me, copyright, my name across the bottom
      services/              Services → ServiceDialog: card grid, and a <dialog> lightbox (a sheet on phones)
      video/VideoDialog.svelte  native <dialog> lightbox for "Watch who I am"
      contact/ContactPage.svelte  the contact page: "Let’s talk.", what to tell me, and WhatsApp, email and X
      seo/Seo.svelte         every page's head: title, description, canonical address or noindex, link-preview card, structured data
  routes/                    landing, contact page, placeholders for the pages still to design, error page, sitemap.xml
static/                      served as is: resume, video, icons, link-preview cards (og/), robots.txt
scripts/                     build check, Lighthouse runner, and the maker of the cards and icons (seo-images.ts)
tests/e2e/                   Playwright specs
```

## The intro

The hero is in its final place from the first paint. The intro is CSS animations that play from the storyboard states to the final layout, timed by `src/lib/intro/timeline.ts`. JavaScript only measures the title's glide and decides when the intro ends. It plays once per visit (sessionStorage); scrolling, tapping or pressing a key skips it, and reduced motion turns it off. Because nothing appears late or moves the layout, Lighthouse sees a fast LCP and no layout shift while the intro plays.

## The problem section

One set of markup for every size. From 1024px it is a grid: each problem's row sits in the list column and every case shares the panel cell, so the panel is as tall as the longest case and never jumps (`ProblemItem` dissolves with `display: contents`). Below 1024px the same items are an accordion whose cases open through a `0fr → 1fr` grid row. A highlight glides to the open row; cases cross-fade and stagger in. Auto-advance is a CSS progress bar: when it ends, the next case opens, so hovering, focusing or scrolling away pauses it for free. Any click or key press stops it for good, and reduced motion turns it off. The section enters once it scrolls into view (only if it started off screen) and marks itself `data-surface="muted"` so the nav's glass turns taupe over it.

## The review call to action

Between the problem section and services: "Need a technical review or a plan for your system?", three questions a review answers (environments, load, security), a charcoal planning card (design and architecture research, requirements, cost) and one button, "Contact me now", to the contact page. Cornsilk, so it reads as its own section between the taupe above and the sky blue below (`data-surface="cornsilk"` for the nav). Copy left and questions right from 1024px, fitted to the screen; stacked below that. The copy rises in and the questions slide in from the right once it scrolls into view.

## The services section

Six cards on sky 100, a hard change from the problem section's taupe so the new section is obvious; it marks itself `data-surface="sky"` for the nav. Three by two from 1024px, fitted to the screen with `vh`-clamped type and spacing; two columns on tablets; one on phones. Each card is a single button named by its title, with its proof line as the description. It opens one shared native `<dialog>`: a centred lightbox with the proof in a sky-blue column from 896px, a full-height sheet below that with the proof straight after the intro. The pager and the arrow keys move between services without closing, and the new service slides in from the side you went. Closing hands focus to the card of the service on screen. The lightbox renders nothing until it first opens, so its copy stays out of the page's HTML.

## The booking aside

After services: "Want to talk more about my services? Message me on WhatsApp, by email or on X." and a **Let’s talk** button to the contact page (there's no booking yet). An `<aside>`, and a short band rather than a full screen, on amaranth 50 (`data-surface="amaranth"`), with a faint dashed ring turning slowly in the corner as a nod to the gears in the logo. Words left and button right from 1024px; stacked below.

Everything you can click shows the pointer: a base rule in `app.css` covers links, buttons, `[role="button"]`, `summary`, `label[for]` and `select` (Tailwind's preflight leaves buttons on the arrow), and an e2e test checks every visible one on the page.

## The experience section

After the booking aside: "Six years, earliest to latest.", a line on how I work, then a rail of seven roles and a card for the active one. The card opens with one plain-words line on the difference it made, then What I handled (responsibilities, not just tech), Impact (numbers where the content pack has them, words where it doesn't) and Skills. "Along the way" follows below. The stops are tabs and the card is their panel (arrow keys, Home and End).

From 1024px the section is pinned: it is tall, its stage sticks, and the scroll position picks the stop (`walk.ts`). The buttons, the stops and the left and right arrow keys (while it fills the screen) scroll the page to a stop, so scroll and state never disagree. The rail slides so the active stop sits a third of the way in, running off both edges under a fade. Every stop fits 1024×768, 1280×720, 1440×900 and 1920×1080. Below 1024px it isn't pinned: the rail scrolls sideways and a tap opens a stop. Page background with a pink card, so it reads apart from the deeper pink aside above (`data-surface="page"`).

## The skills section

After experience, and broader than the fintech sections: "Backend first. The whole product when you need it." Three rows of very large names, one per depth: solid ink for what I build with every day, brand pink for what I plan and lead with my team, outlined for what I've explored and can lead (Go, Rust, Svelte and whatever the problem needs). Each row is a real list with a heading; a second copy sits beside it, hidden from assistive tech, so a CSS animation can loop it by sliding half its width. The middle row drifts the other way, and each loop lasts in proportion to the row's length, so every row moves at about the same speed. The drift stops off screen, while the pointer is on the names, and with the Pause button (WCAG 2.2.2). With reduced motion there is no drift, no copy and no button, and the names wrap at a smaller size. The outlined names are a double-width stroke painted under a cornsilk fill, which hides the font's inner overlaps. Cornsilk, after the white experience section (`data-surface="cornsilk"`). Fitted to the screen from 1024px, with the names sized by the screen height; the sub sits beside the headline as in experience.

## The work with me aside

After skills, the last thing on the home page before the footer: "Got a hard problem? Bring it to me." in very large type (the answer in brand red), two lines on the kinds of work I take on, and one **Start a conversation** button to the contact page. No email here; the footer has it. An `<aside>` and a short band on light sky (`data-surface="sky"`), after the cornsilk skills section. From 1024px the second line starts on its own line ("Tell me…") and the button sits to the right; below that the lines wrap freely and the button follows them.

## The footer

On every page, from the layout. Charcoal, the only dark band on the site, used as an accent to close the page (the site stays light-only). Left: the logo and "Backend engineer in Lagos, Nigeria.", then "Take my resume with you." with a cornsilk download button. Right: three link columns: the pages, the landing sections ("On this page" at home, "On the home page" elsewhere; they link to `/#problems`, `/#services`, `/#experience`, `/#skills`) and where to find me (email in place; LinkedIn and GitHub in a new tab, said so to screen readers). Under a hairline: the copyright, with the build year, and Back to top, which scrolls up (instantly with reduced motion) and puts focus on the nav's logo without changing the address. My name runs across the bottom in white at 28%: a container query sizes it to the content width (`--ratio` is the name's width in ems), and it's cut just under the baseline. It's decoration, so it's `aria-hidden`.

**The resume** is `static/resume.pdf`; to update it, replace that file. It downloads as `Emmanuel-Olubiyi-resume.pdf` from the footer block, the nav's outlined Resume pill after the links, and the full-width button at the foot of the phone menu. All three show only while `resume.href` is set in `src/lib/content/site.ts`; remove it to hide them. The build check fails if `href` is set and the file is missing.

## The contact page

Conversations first: for now every enquiry goes to WhatsApp, email or X, and a booking flow comes later, once pricing is drafted from these conversations. A poster on amaranth 50 (`data-surface="amaranth"`): "Let’s talk." in very large brand type, "What to tell me" beside it (what you're building, what's not working, when, the budget), then the three channels as big words under hairlines, with what opens next to each. WhatsApp (`wa.me`) and email (`mailto:` with a subject) open with those four lines ready to fill in, so each first message carries what it takes to price the work; X opens the profile. WhatsApp and X open in a new tab, said so to screen readers. From 1024px it fits one screen (1024×768 to 1920×1080), with the headline and channel sizes following the screen's height too; below that it stacks: headline, what to tell me, channels. The links are built in `src/lib/content/contact.ts` from `contact` in `site.ts` (email, WhatsApp number, X). The `[section]` route now only serves the pages still to design (`placeholders` in `site.ts`).

## Search and sharing

Every page gets its head from `Seo.svelte`: the title and description search results show, one canonical address on `https://www.lordemmo.me`, and the card a shared link shows on WhatsApp, LinkedIn, X and Slack (Open Graph, plus X's own tags). The landing page's title and description name the work and the place people search with: backend engineer, payment, banking and compliance systems, Lagos, Nigeria.

- **What's listed.** Home and the contact page (`indexed` in `site.ts`) are the pages in `/sitemap.xml`, which `robots.txt` points to. The placeholders ask to stay out of search (`noindex`) while they say "on its way"; when a page is designed, add it to `built` in `site.ts` and it joins the sitemap. The error page stays out too.
- **Who it's about.** `src/lib/seo/schema.ts` gives search engines structured data: the landing page is a profile page about a person (name, the brand name lordemmo, photo, job title, Lagos, email, what I work on, and the LinkedIn, GitHub and X profiles that are the same person); the contact page points to the same person. It's JSON-LD in the head: data, not a script the browser runs, so the CSP stays strict, and every `<` in it is escaped.
- **The cards** are 1200 × 630 JPEGs in `static/og/`, one for home (the portrait and role) and one for contact (its poster). `npm run seo:images` draws them in Chrome from the site's own fonts, colours, portrait and copy, picks the best quality under the 100 KB image budget, and also draws `favicon.ico` (16, 32 and 48 px) and `apple-touch-icon.png` from `static/favicon.svg`. Run it after changing anything they show, and commit the pictures: the build doesn't need a browser.
- **The icons** are plain files at fixed addresses, because search results can't fetch an icon that's inlined into the page.
- **Checked.** The build check fails if a listed page loses its title, description, canonical address or card, if a placeholder loses `noindex`, or if the sitemap or `robots.txt` drift from `indexed`; `tests/e2e/seo.spec.ts` checks the same in the browser, that the tags swap (never double) when you move between pages, and that the cards are the right size.
- **Outside the code.** Verify the domain in Google Search Console (a DNS TXT record on `lordemmo.me` covers www and every address) and submit `https://www.lordemmo.me/sitemap.xml`; Bing Webmaster Tools can import the site from there.

## Decisions

- **Static only.** Every route is prerendered (`src/routes/+layout.ts`). No server functions run in production.
- **Security.** Strict CSP with hashed scripts (no inline JS allowed), plus security headers added to the Vercel output in `vite.config.ts`. `.npmrc` blocks dependency install scripts and pins exact versions. CI actions are pinned to commit SHAs.
- **Lean.** Tailwind for styling, our own components on native elements (`<dialog>`, `popover`) instead of a UI kit: no runtime UI library ships to the browser.
- The previous Nuxt site lives on the `v1` branch.
