# About Us Page Redesign — Design Document

## 1. Intent and Why

Rebuild ScholarX's public About Us route (`/about` and `/[locale]/about`) to match the approved full-page visual design and align seamlessly with ScholarX's Homepage 3.0 editorial maritime-blue aesthetic (`src/components/home/v3/`). The existing About page uses an older generic layout (`SectionShell`/`PillarCard`) with no photography, no visual rhythm contrast, and a mismatched footer. This redesign brings authentic photography, clear storytelling cadence, high-contrast scannability, SOLID modular architecture, and end-to-end `V3Footer` consistency across English (LTR) and Arabic (RTL).

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Match the approved visual design across all 9 bands (Hero, Our Story, Movement, What We Believe + Mission & Vision, What We Are Building, Our Journey Timeline, Our People, Closing CTA Banner, and `V3Footer`).
- Follow SOLID principles and clean design patterns:
  - **Single Responsibility (SRP):** Separate domain/view-model configuration (`about-view-model.ts`), shared About UI primitives (`about-primitives.tsx`), and section orchestrators.
  - **Open/Closed & Registry Pattern (OCP):** Drive partners, beliefs, ecosystem pillars, and timeline milestones from typed configuration registries and icon lookup maps rather than hardcoded JSX branches.
  - **Dependency Inversion & Composition (DIP):** Sections consume typed contracts and reusable layout primitives (`AboutSectionBand`, `AboutSectionHeader`, `AboutFeatureCard`, `AboutStatementCard`, `AboutTimelineItem`) and reuse shared V3 primitives (`V3Footer`, `V3TrackedLink`).
- Apply `design-taste-frontend` and `ui-ux-pro-max` standards:
  - One clear idea per section, equal container edges (`max-w-7xl` / `max-w-6xl` aligned with V3), zero unrequested captions under images, `next/image` optimization, SVG Lucide icons (no emojis), WCAG AA+ contrast, visible focus rings, `44px+` touch targets, `prefers-reduced-motion` support, and quiet micro-interactions (`sx-hero-enter`, `sx-card-lift`, `sx-photo-zoom`, `sx-btn`).
- Preserve full bilingual EN/AR support (`src/messages/en/about.json`, `src/messages/ar/about.json`) using logical Tailwind properties (`start`/`end`, `ps`/`pe`) and keeping `pnpm i18n:check` and `pnpm typecheck` passing.
- Adopt `V3Footer` on `/about` and `/[locale]/about` cleanly without SSR flicker, dead anchor links, or breaking existing `shouldUseV3Shell` tests.

### Non-Goals
- Redesigning `PremiumHeader`, `/v3`, `/contact`, `/summit`, `/bootcamp`, or global `src/components/marketing/` components.
- Adding new npm dependencies or third-party animation/UI libraries.
- Changing database schemas, API routes, or authentication boundaries.

### Anti-Goals
- **No stock placeholders:** Never use generic stock photos when authentic ScholarX photos exist in `public/about/`.
- **No violet/lavender tints:** Strictly adhere to the ScholarX maritime palette (`#071A2B`–`#2596CE`, `#EDF7FD`, `#0B1F33`, `#4A5D73`, `#F5C542`).
- **No scroll-jacking or scroll-triggered fade-ins on every card:** Entrance animation is restricted to the hero on load (`sx-hero-enter`) plus CSS pointer-fine hover micro-interactions (`sx-card-lift`, `sx-photo-zoom`, `sx-btn`), honoring `prefers-reduced-motion`.
- **No regression to existing V3 shell tests:** `shouldUseV3Shell("/about", ...)` in `src/lib/home/homepage-versions.test.ts` must continue to pass untouched.

## 3. Constraints

- **Framework & Rendering:** Next.js App Router (`force-static`, `revalidate = 86400`), React Server Components by default; only interactive/tracking leaves (`V3TrackedLink`) are Client Components.
- **Typography:** Scoped via `.sx-v3-typography` in `src/app/globals.css` (`Montserrat` display headings, `Inter` body in LTR; `Cairo` in `[dir="rtl"]`).
- **Available Authentic Assets (`public/about/`):**
  - Story portrait: `/about/founder-1.png` (or `/about/founder-2.png`)
  - Community photo: `/about/img-2.png` (students group) or `/about/img-students.png`
- **Canonical Metrics (`src/config/site-content.ts`):**
  - `SITE_CONTENT.impactMetrics` defines `studentsReached: 20_000+` and `communityContacts: 13_000+` (formatted via `Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US")` per `docs/i18n-glossary.md`).
- **Existing Shell Contract:**
  - `src/app/layout.tsx` wraps `<main>` and `<div data-sx-global-footer=""><GlobalShellExclusions slot="footer">...</GlobalShellExclusions></div>`.
  - `src/app/globals.css` hides `[data-sx-global-footer]` via `body:has([data-sx-v3-page]) [data-sx-global-footer] { display: none; }`.
  - `src/lib/home/homepage-versions.test.ts` asserts `shouldUseV3Shell("/about", "v2") === false` and `shouldUseV3Shell("/about", "v3") === false`.

## 4. Approaches Considered

1. **Selected — Modular Feature Architecture + Shared V3 Shell & Tokens:**
   - Keep the About redesign self-contained under `src/app/about/` with a typed `about-view-model.ts`, composable `about-primitives.tsx`, and thin section components, orchestrated by `AboutPageView({ locale })` used by both `src/app/about/page.tsx` and `src/app/[locale]/about/page.tsx`.
   - Reuse `V3Footer` and `V3TrackedLink` from `src/components/home/v3/`. Parameterize `V3Footer` with an optional `isHomeRoute = true` prop so non-home routes (`/about`) resolve `#community` and `#our-story` to `${ROUTES.HOME}#community` and `${ROUTES.HOME}#our-story` without altering `/v3` or `/` behavior.
   - Add a dedicated `shouldUseV3Footer(pathname, activeVersion)` helper in `src/lib/home/homepage-versions.ts` used by `GlobalShellExclusions` (alongside `data-sx-v3-page="true"` on the About wrapper), leaving `shouldUseV3Shell` intact.
   - *Trade-off:* Imports `V3Footer` and `V3TrackedLink` from `src/components/home/v3/` with a backward-compatible prop on `V3Footer`; zero code duplication and zero disturbance to `/v3` or other routes.
2. **Rejected — Local Footer & Utility Duplication inside `src/app/about/`:**
   - Duplicates `V3Footer` links, social links, and styles, creating maintenance drift.
3. **Rejected — Global `src/components/marketing/` Reskin:**
   - Leaks V3 visual tokens into `/contact`, `/summit`, and `/bootcamp`, exceeding scope and violating `AGENTS.md` boundary rules.

## 5. Architecture & Detailed Section Design

### Page Shell & Routing
- `AboutPageView` (`src/app/about/components/about-page-view.tsx`) renders:
  - Wrapper `<div data-sx-v3-page="true" className="sx-v3-typography relative flex w-full flex-col overflow-x-clip bg-white text-[#0B1F33]">`
  - 8 content bands + `<V3Footer locale={locale} isHomeRoute={false} />`
- `src/app/about/page.tsx` resolves `locale` via `getLocale()` and renders `<AboutPageView locale={locale} />`.
- `src/app/[locale]/about/page.tsx` resolves `locale` from `params`, calls `setRequestLocale(locale)`, and renders `<AboutPageView locale={locale} />`.
- `V3Footer` (`src/components/home/v3/v3-footer.tsx`) accepts optional `isHomeRoute?: boolean` (defaults to `true`). When `false`, `community` and `ourStory` links use `${ROUTES.HOME}#community` and `${ROUTES.HOME}#our-story` (rendered with `next-intl` `<Link>`), avoiding dead `#` anchors on `/about` while keeping `/v3` in-page scrolling untouched.
- `GlobalShellExclusions` (`src/components/global-shell-exclusions.tsx`) calls `shouldUseV3Footer(pathname, activeHomepageVersion)` (returns `true` when `shouldUseV3Shell(...)` is true OR normalized pathname is `"/about"`).

### View-Model & SOLID Module Structure (`src/app/about/`)
- `src/app/about/about-view-model.ts`:
  - Defines TypeScript interfaces (`AboutPartnerItem`, `AboutBeliefCardItem`, `AboutEcosystemCardItem`, `AboutTimelineMilestone`, `AboutImageConfig`) and an icon registry (`LucideIcon` components mapped by semantic key).
  - Exports immutable configuration arrays (`ABOUT_PARTNERS`, `ABOUT_BELIEFS`, `ABOUT_ECOSYSTEM_PILLARS`, `ABOUT_TIMELINE_MILESTONES`, `ABOUT_MEDIA`) and a helper `getAboutCommunityBadgeMetric(locale)` pulling `communityContacts` (`13,000+`) from `SITE_CONTENT.impactMetrics` (keeping site-wide metrics consistent with `V3CommunitySection` and `SITE_CONTENT`).
- `src/app/about/components/about-primitives.tsx`:
  - `AboutSectionBand`: Strategy-driven surface wrapper (`"white" | "tinted" | "navy"`) with consistent `max-w-7xl px-4 sm:px-6 lg:px-8` container and vertical spacing (`py-16 lg:py-24`).
  - `AboutSectionHeader`: Eyebrow (`11px` uppercase `#2596CE` tracking) + `h2` (`font-display font-extrabold tracking-[-0.03em] text-[#0B1F33]`) + optional description (`#4A5D73`).
  - `AboutFeatureCard`: Reusable white elevated card (`rounded-2xl border border-slate-200/80 bg-white p-7 shadow-[0_12px_36px_-22px_rgba(11,31,51,0.12)] sx-card-lift`) supporting an optional step number (`01`/`02`/`03`) and soft-blue icon badge (`bg-[#E6F4FC] text-[#2596CE]`).
  - `AboutStatementCard`: Variant-driven statement card (`"dark"` ocean gradient vs `"light"` crisp white card) for Mission & Vision.
- Remove unused legacy `src/app/about/about-animations.module.css` and `src/app/about/constants.ts` after verifying zero external imports.

### Section-by-Section Specification (Matching Approved Design)
1. **Hero (`about-hero-section.tsx`):**
   - **Geometry:** Full-width maritime dark-blue rounded-bottom banner (`rounded-b-[2rem] lg:rounded-b-[2.75rem]`, `bg-[linear-gradient(126deg,#071A2B_0%,#0B2B42_42%,#145985_82%,#1F7FB0_100%)]`) with subtle radial ambient glow (zero violet). Start-aligned editorial block (`max-w-3xl`), no CTA buttons and no right-side image.
   - **Content:** Translucent pill eyebrow (`About ScholarX`) with `#F5C542` dot; `h1` (`font-display font-black leading-[1.06]`) rendered from two explicit i18n keys (`hero.titlePrefix` + underlined `hero.titleHighlight` with the curved `#F5C542` SVG brush stroke underneath so both EN and AR wrap cleanly without word-splitting heuristics); followed by `hero.lead` + `hero.description` in `text-sky-100/85`. Entrance via `sx-hero-enter`.
2. **Our Story (`about-story-section.tsx` — Part 1):**
   - **Geometry:** White band (`#FFFFFF`), 12-col split grid (`items-center gap-10 lg:gap-14`).
   - **Start column (`lg:col-span-5`):** Framed portrait (`aspect-[4/4.4] rounded-3xl overflow-hidden shadow-[0_24px_60px_-24px_rgba(11,31,51,0.28)] sx-photo-frame`) using `/about/founder-1.png` (`object-cover object-top sx-photo-zoom`).
   - **End column (`lg:col-span-7`):** Start-aligned eyebrow `OUR STORY`, `h2` `"It started with one student and one question."`, and 2 paragraphs (`paragraph1`, `paragraph2`).
3. **Movement & Partners (`about-story-section.tsx` — Part 2):**
   - **Geometry:** Tinted band (`bg-[#EDF7FD]`), start-aligned `max-w-4xl` editorial column.
   - **Content:** Eyebrow `FROM AN IDEA TO A MOVEMENT`, `h2` `"What started as a student initiative grew into a platform working with students across Egypt."`, 2 paragraphs, and horizontal wrap list of crisp white pill chips (`Microsoft`, `Ashoka`, `U.S. Department of State`, `Erasmus+`, `Youth-Focused Institutions`).
4. **Beliefs + Mission & Vision (`about-beliefs-section.tsx`):**
   - **Geometry:** White band.
   - **Top block:** Start-aligned eyebrow `WHAT WE BELIEVE`, `h2` `"Three beliefs behind everything we build."`, 3-column grid (`grid-cols-1 gap-6 md:grid-cols-3`) of `AboutFeatureCard`s (`01` Access, `02` Preparation, `03` Agency) with subtle top step index + soft-blue icon badge.
   - **Bottom block (`mt-12 lg:mt-14`):** 2-column grid (`grid-cols-1 gap-6 md:grid-cols-2`) of `AboutStatementCard`:
     - Mission (`variant="dark"`): Ocean-blue gradient (`linear-gradient(135deg,#071A2B_0%,#0E3554_55%,#145985_100%)`), eyebrow `OUR MISSION` in `#F5C542`, bold white statement.
     - Vision (`variant="light"`): Crisp white card (`border border-slate-200/80 bg-white`), eyebrow `OUR VISION` in `#2596CE`, bold `#0B1F33` statement.
5. **What We Are Building (`about-mission-ecosystem-section.tsx`):**
   - **Geometry:** Tinted band (`bg-[#EDF7FD]`), start-aligned header + 3-column grid (`grid-cols-1 gap-6 md:grid-cols-3`).
   - **Content:** Eyebrow `WHAT WE ARE BUILDING`, `h2` `"One ecosystem: discovery, preparation, learning, and community."`, 3 `AboutFeatureCard`s (`Discover`, `Prepare`, `Achieve`) with soft-blue Lucide icons (`Compass`, `BookOpen`, `Lightbulb`).
6. **Our Journey Timeline (`about-journey-timeline.tsx`):**
   - **Geometry:** White band, start-aligned header + single-column vertical timeline (`ol` with `max-w-3xl` list across all breakpoints, matching the visual mockup).
   - **Content:** Eyebrow `OUR JOURNEY`, `h2` `"From a student initiative to a growing platform."`. Continuous subtle vertical track line along the `start` edge, circular dots (`#2596CE` for `2022` through `2025–2026`, `#F5C542` with soft halo ring for `Today`), bold period heading (`#0B1F33`) above concise description (`#4A5D73`).
7. **Our People (`about-people-closing-section.tsx` — Part 1):**
   - **Geometry:** White band, 12-col split grid (`items-center gap-12 lg:gap-14`).
   - **Start column (`lg:col-span-6`):** Framed `aspect-[4/3]` community photo (`/about/img-2.png` with `sx-photo-frame` / `sx-photo-zoom`) and bottom-end floating white pill badge displaying the formatted `SITE_CONTENT` `communityContacts` count (`13,000+` / `١٣٬٠٠٠+`) + `"Active Community"` label (`people.badgeLabel`), with soft-blue `Users` icon box.
   - **End column (`lg:col-span-6`):** Start-aligned eyebrow `OUR PEOPLE`, `h2` `"Built by students and young people who believe access to opportunity can change lives."`, and concise body paragraph (`people.paragraph2`, omitting redundant `paragraph1` repetition).
8. **Final CTA Banner (`about-people-closing-section.tsx` — Part 2):**
   - **Geometry:** White outer band (`py-14 lg:py-20`), inner `max-w-6xl` rounded-`[2rem]` ocean-blue gradient card (`linear-gradient(108deg,#115887_0%,#2481B8_52%,#69BBE2_100%)`), subtle geometric `X` watermark at bottom-start (matching `V3FinalCTASection`).
   - **Content:** Centered eyebrow `THE JOURNEY CONTINUES`, `h2` `"There are still millions of students who have never heard about the opportunities available to them."`, subtitle `"We are building ScholarX for them."`, and white pill `V3TrackedLink` button `"Explore Opportunities"` → `ROUTES.OPPORTUNITIES`.
9. **Footer:**
   - `<V3Footer locale={locale} isHomeRoute={false} />` directly below the closing CTA band.

### Internationalization Schema (`src/messages/en/about.json` & `src/messages/ar/about.json`)
- Update both `en/about.json` and `ar/about.json` in strict key parity:
  - `hero`: split `title` into `titlePrefix` and `titleHighlight` for clean EN/AR SVG underline placement; keep `eyebrow`, `lead`, `description`.
  - `ourStory`: add `imageAlt` for Asaf Nady portrait.
  - `movement`: update `title` to `"What started as a student initiative grew into a platform working with students across Egypt."` (and matching Arabic), shorten `partners.erasmus` to `"Erasmus+"`, add `partners.youthInstitutions` (`"Youth-Focused Institutions"` / `"مؤسسات مهتمة بالشباب"`), drop unused `partnersLabel` if omitted from render.
  - `beliefs`: update `title` to `"Three beliefs behind everything we build."` (and matching Arabic).
  - `building`: update `title` to `"One ecosystem: discovery, preparation, learning, and community."` (and matching Arabic); remove redundant `description` since the title now carries it.
  - `journey`: update `title` to `"From a student initiative to a growing platform."` (and matching Arabic).
  - `people`: update `title` to `"Built by students and young people who believe access to opportunity can change lives."`, keep `paragraph2` as `body` (or keep `paragraph2` key and remove unused `paragraph1` / `gallery`), and add `badgeLabel` + `imageAlt`.
  - `closing`: keep `eyebrow`, `title`, `subtitle`, `cta`; remove unused `tagline` key if omitted from the banner.
- Ensure `src/types/next-intl.d.ts` (if generated/typechecked against `en/*.json`) and `pnpm i18n:check` + `pnpm typecheck` stay green.

## 6. Left to the Builder

- Exact responsive spacing adjustments, measure tuning (`max-w-xl`/`max-w-2xl`), and subtle shadow values verified via rendered screenshots at desktop (`1440px`), tablet (`768px`), and mobile (`390px`), plus RTL (`/ar/about`) layout verification.
- Choosing between `/about/founder-1.png` vs `/about/founder-2.png` and `/about/img-2.png` vs `/about/img-students.png` based on visual framing inside the aspect containers.
- Ensuring zero TypeScript, ESLint, `i18n:check`, and unit test regressions (`homepage-versions.test.ts`).
