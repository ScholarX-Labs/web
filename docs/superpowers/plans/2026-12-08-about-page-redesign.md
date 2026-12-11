# About Us Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/about` and `/[locale]/about` to match the approved maritime-blue visual design, adopt `V3Footer` end-to-end, and enforce SOLID principles and clean design patterns across EN (LTR) and AR (RTL).

**Architecture:** Separate data/registries (`about-view-model.ts`), reusable UI primitives (`about-primitives.tsx`), and thin server section components under `src/app/about/`, orchestrated by `AboutPageView` and wired into both `src/app/about/page.tsx` and `src/app/[locale]/about/page.tsx`. Reuse `V3Footer` (with an optional `isHomeRoute` prop for non-home anchor routing) and `V3TrackedLink`, while extending `homepage-versions.ts` with `shouldUseV3Footer` so `shouldUseV3Shell` and its existing tests remain untouched.

**Tech Stack:** Next.js 16 App Router (Server Components, `force-static`), React 19, TypeScript, Tailwind CSS v4, `next-intl`, `lucide-react`, `node:test`, Playwright.

**Spec:** [2026-12-07-about-page-design.md](file:///Users/mac/Documents/ScholarX/web/docs/superpowers/specs/2026-12-07-about-page-design.md)

## Global Constraints

- Maritime palette only (`#071A2B`, `#0B2B42`, `#145985`, `#1F7FB0`, `#2596CE`, `#EDF7FD`, `#0B1F33`, `#4A5D73`, `#F5C542`); zero violet or lavender tints.
- Scoped typography via `.sx-v3-typography` and `data-sx-v3-page="true"` on the About wrapper (`Montserrat` display + `Inter` body in LTR; `Cairo` in `[dir="rtl"]`).
- Authentic photography from `public/about/` (`founder-1.png`, `img-2.png`) via `next/image`; no stock placeholders and no captions beneath images.
- Lucide SVG icons only; no emojis. `44px+` interactive touch targets; visible focus rings; `prefers-reduced-motion` safe (`sx-hero-enter`, `sx-card-lift`, `sx-photo-zoom`, `sx-btn`).
- Logical RTL Tailwind classes (`start-`, `end-`, `ps-`, `pe-`, `text-start`, `rtl:rotate-180`) and `Link` imported exclusively from `@/lib/i18n/navigation`.
- Existing `shouldUseV3Shell("/about", ...)` contract in `src/lib/home/homepage-versions.test.ts` must continue to return `false`.

## Review Focus

- **Dead footer anchors on `/about`:** Reusing `V3Footer` with `#community` or `#our-story` must navigate to `/#community` and `/#our-story` on `/about` while keeping `#community` / `#our-story` on `/` and `/v3`.
- **Arabic (RTL) hero underline wrapping:** Splitting `hero.title` into `titlePrefix` and `titleHighlight` must keep the `#F5C542` SVG underline aligned beneath the highlighted phrase in both LTR and RTL without word-splitting heuristics.
- **SSR footer flash / double footer:** Both `data-sx-v3-page="true"` (CSS hide on first paint) and `shouldUseV3Footer` in `GlobalShellExclusions` must agree on `/about`, `/en/about`, `/ar/about`, and `/about/`.
- **Image framing & aspect ratio integrity:** Both `/about/founder-1.png` and `/about/img-2.png` must render with `naturalWidth > 0`, `object-cover`, and proper focal alignment (`object-top` for portrait, `object-center` for group photo) across 360px–1440px without horizontal overflow.
- **Translation key parity & type safety:** `en/about.json` and `ar/about.json` must share identical nested keys with zero `__NEEDS_TRANSLATION__` stubs, verified via `pnpm i18n:check` and `pnpm typecheck`.

---

### Task 1: Footer Shell & `V3Footer` Route-Awareness

**Files:**
- Modify: `src/lib/home/homepage-versions.ts`
- Modify: `src/lib/home/homepage-versions.test.ts`
- Modify: `src/components/global-shell-exclusions.tsx`
- Modify: `src/components/home/v3/v3-footer.tsx`

**Interfaces:**
- Produces: `shouldUseV3Footer(pathname: string | null | undefined, activeVersion: HomepageVersion): boolean` in `src/lib/home/homepage-versions.ts`.
- Produces: `V3Footer({ locale, isHomeRoute = true }: { locale: Locale; isHomeRoute?: boolean })` in `src/components/home/v3/v3-footer.tsx`.

- [ ] **Step 1: Write failing unit tests for `shouldUseV3Footer` in `src/lib/home/homepage-versions.test.ts`**

Add assertions verifying `shouldUseV3Footer` returns `true` for `/about`, `/ar/about`, `/en/about`, `/about/` under both `"v2"` and `"v3"`, delegates to `shouldUseV3Shell` for `/`, `/v3`, and returns `false` for `/courses` and `/opportunities` — while keeping existing `shouldUseV3Shell("/about", ...)` assertions returning `false`.

- [ ] **Step 2: Run unit test to verify it fails**

Run: `node --import tsx --test src/lib/home/homepage-versions.test.ts`
Expected: FAIL because `shouldUseV3Footer` is not exported yet.

- [ ] **Step 3: Implement `shouldUseV3Footer` and update `GlobalShellExclusions` + `V3Footer`**

In `src/lib/home/homepage-versions.ts`, export `shouldUseV3Footer(pathname, activeVersion)` returning `shouldUseV3Shell(pathname, activeVersion) || normalizeRoutePath(pathname) === "/about"`.
In `src/components/global-shell-exclusions.tsx`, switch `isV3FooterOverride` to call `shouldUseV3Footer(pathname, activeHomepageVersion)`.
In `src/components/home/v3/v3-footer.tsx`, accept `{ locale, isHomeRoute = true }: { locale: Locale; isHomeRoute?: boolean }` and resolve `community` (`isHomeRoute ? "#community" : `${ROUTES.HOME}#community``) and `ourStory` (`isHomeRoute ? "#our-story" : `${ROUTES.HOME}#our-story``).

- [ ] **Step 4: Run tests to verify pass**

Run: `node --import tsx --test src/lib/home/homepage-versions.test.ts`
Expected: PASS (all tests green).

---

### Task 2: Bilingual Copy (`en`/`ar`) & About View-Model Registry

**Files:**
- Modify: `src/messages/en/about.json`
- Modify: `src/messages/ar/about.json`
- Create: `src/app/about/about-view-model.ts`
- Create: `src/app/about/about-view-model.test.ts`

**Interfaces:**
- Produces:
  - Types: `AboutSurfaceVariant`, `AboutIconKey`, `AboutPartnerItem`, `AboutBeliefItem`, `AboutEcosystemPillar`, `AboutTimelineMilestone`, `AboutMediaConfig`, `AboutMetricBadge`.
  - Constants: `ABOUT_ICON_REGISTRY`, `ABOUT_PARTNERS`, `ABOUT_BELIEFS`, `ABOUT_ECOSYSTEM_PILLARS`, `ABOUT_TIMELINE_MILESTONES`, `ABOUT_MEDIA`.
  - Function: `getAboutCommunityBadgeMetric(locale: Locale): AboutMetricBadge` (uses `SITE_CONTENT.impactMetrics` `communityContacts` formatted via `Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US")`).

- [ ] **Step 1: Update `src/messages/en/about.json` and `src/messages/ar/about.json` in lockstep**

Update EN & AR `about` namespace keys per spec Section 5 (`hero.titlePrefix`, `hero.titleHighlight`, `ourStory.imageAlt`, `movement.title`, `movement.partners.erasmus`, `movement.partners.youthInstitutions`, `beliefs.title`, `building.title`, `journey.title`, `people.title`, `people.body`, `people.badgeLabel`, `people.imageAlt`, `closing`), adhering strictly to `docs/i18n-glossary.md` (`اسكولار اكس`, `Erasmus+`, `وزارة الخارجية الأمريكية`).

- [ ] **Step 2: Write failing unit test `src/app/about/about-view-model.test.ts`**

Test:
1. `ABOUT_BELIEFS` has 3 items numbered `"01"`, `"02"`, `"03"` with valid keys in `ABOUT_ICON_REGISTRY`.
2. `ABOUT_ECOSYSTEM_PILLARS` has 3 items (`discover`, `prepare`, `achieve`) with valid keys in `ABOUT_ICON_REGISTRY`.
3. `ABOUT_TIMELINE_MILESTONES` has 5 ordered milestones (`m2022`..`today`) with only `today` using `tone: "highlight"`.
4. `ABOUT_PARTNERS` has 5 partner keys matching `about.json`.
5. `getAboutCommunityBadgeMetric("en")` returns `"13,000+"` and `getAboutCommunityBadgeMetric("ar")` returns `"١٣٬٠٠٠+"` (matching `SITE_CONTENT.impactMetrics` `communityContacts`).

- [ ] **Step 3: Run test to verify it fails**

Run: `node --import tsx --test src/app/about/about-view-model.test.ts`
Expected: FAIL (`Cannot find module './about-view-model'`).

- [ ] **Step 4: Implement `src/app/about/about-view-model.ts`**

Create typed interfaces, `ABOUT_ICON_REGISTRY`, immutable `as const` config arrays, `ABOUT_MEDIA`, and `getAboutCommunityBadgeMetric(locale)` pulling from `SITE_CONTENT.impactMetrics`.

- [ ] **Step 5: Run unit test and translation parity check**

Run: `node --import tsx --test src/app/about/about-view-model.test.ts && pnpm i18n:check`
Expected: Both PASS.

---

### Task 3: Composable About UI Primitives

**Files:**
- Create: `src/app/about/components/about-primitives.tsx`

**Interfaces:**
- Consumes: `AboutSurfaceVariant` from `../about-view-model`.
- Produces:
  - `AboutSectionBand({ id, ariaLabelledBy, surface = "white", spacing = "default", className, children })`
  - `AboutSectionHeader({ id, eyebrow, title, description, align = "start", className })`
  - `AboutFeatureCard({ icon, indexLabel, title, body, className })`
  - `AboutStatementCard({ id, eyebrow, body, variant = "light", className })`
  - `AboutTimelineRow({ period, description, tone = "default", isLast = false })`

- [ ] **Step 1: Implement `src/app/about/components/about-primitives.tsx`**

Implement clean, SRP-focused Server Components matching the V3 palette and visual design:
- `AboutSectionBand`: `"white"` (`bg-white`), `"tinted"` (`bg-[#EDF7FD]`), `"navy"` (`bg-[#071A2B] text-white`), wrapping `<div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">`.
- `AboutSectionHeader`: `11px` uppercase `#2596CE` eyebrow, `font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33]`, optional `#4A5D73` description.
- `AboutFeatureCard`: `rounded-2xl border border-slate-200/80 bg-white p-7 shadow-[0_12px_36px_-22px_rgba(11,31,51,0.12)] sx-card-lift`, optional subtle mono step index (`01`/`02`/`03`) above or beside soft-blue `bg-[#E6F4FC] text-[#2596CE]` icon container, bold `h3`, muted body.
- `AboutStatementCard`: `"dark"` variant uses `bg-[linear-gradient(135deg,#071A2B_0%,#0E3554_55%,#145985_100%)] text-white` with `#F5C542` eyebrow; `"light"` variant uses `border border-slate-200/80 bg-white text-[#0B1F33]` with `#2596CE` eyebrow.
- `AboutTimelineRow`: semantic `<li>` with continuous vertical hairline on `start`, circular marker dot (`#2596CE` with ring for `default`, `#F5C542` with halo ring for `highlight`), bold period label, concise muted description.

---

### Task 4: Implement About Page Section Components

**Files:**
- Modify: `src/app/about/components/about-hero-section.tsx`
- Modify: `src/app/about/components/about-story-section.tsx`
- Modify: `src/app/about/components/about-beliefs-section.tsx`
- Modify: `src/app/about/components/about-mission-ecosystem-section.tsx`
- Modify: `src/app/about/components/about-journey-timeline.tsx`
- Modify: `src/app/about/components/about-people-closing-section.tsx`

**Interfaces:**
- Consumes: `about-view-model.ts`, `about-primitives.tsx`, `V3TrackedLink`, `next/image`, `getTranslations({ locale, namespace: "about" })`.
- Produces: Server section components accepting `{ locale: Locale }`.

- [ ] **Step 1: Implement `AboutHeroSection({ locale })`**

Full-width rounded-bottom dark maritime banner (`rounded-b-[2rem] lg:rounded-b-[2.75rem]`, `bg-[linear-gradient(126deg,#071A2B_0%,#0B2B42_42%,#145985_82%,#1F7FB0_100%)]`), ambient glow orbs, start-aligned `max-w-3xl` editorial column with translucent pill eyebrow (`#F5C542` dot), `h1` (`titlePrefix` + `#F5C542` SVG brush-underlined `titleHighlight`), `lead` + `description`, `sx-hero-enter` staggered delays.

- [ ] **Step 2: Implement `AboutStorySection({ locale })`**

Renders two bands:
1. `#our-story` (`surface="white"`): 12-col split (`lg:col-span-5` framed portrait `/about/founder-1.png` with `sx-photo-frame`, `sx-photo-zoom`, `object-cover object-top`; `lg:col-span-7` eyebrow, title, 2 paragraphs).
2. `#movement` (`surface="tinted"`): start-aligned `max-w-4xl` block with eyebrow, title, 2 paragraphs, and crisp white partner pill list from `ABOUT_PARTNERS`.

- [ ] **Step 3: Implement `AboutBeliefsSection({ locale })`**

Renders `#what-we-believe` (`surface="white"`): `AboutSectionHeader`, 3-column `AboutFeatureCard` grid mapped from `ABOUT_BELIEFS` (`01`, `02`, `03`), followed by `mt-12 lg:mt-14` 2-column `AboutStatementCard` grid (`variant="dark"` Mission + `variant="light"` Vision).

- [ ] **Step 4: Implement `AboutMissionEcosystemSection({ locale })`**

Renders `#what-we-are-building` (`surface="tinted"`): `AboutSectionHeader` + 3-column `AboutFeatureCard` grid mapped from `ABOUT_ECOSYSTEM_PILLARS` (`discover`, `prepare`, `achieve`).

- [ ] **Step 5: Implement `AboutJourneyTimeline({ locale })`**

Renders `#our-journey` (`surface="white"`): `AboutSectionHeader` + vertical single-column `<ol>` of `AboutTimelineRow`s mapped from `ABOUT_TIMELINE_MILESTONES`.

- [ ] **Step 6: Implement `AboutPeopleClosingSection({ locale })`**

Renders two blocks:
1. `#our-people` (`surface="white"`): 12-col split (`lg:col-span-6` `/about/img-2.png` framed photo + floating bottom-end white badge showing `getAboutCommunityBadgeMetric(locale)` and `people.badgeLabel` with `Users` icon; `lg:col-span-6` eyebrow, title, `people.body`).
2. `#journey-continues`: `max-w-6xl` rounded-`[2rem]` ocean-blue gradient card (`linear-gradient(108deg,#115887_0%,#2481B8_52%,#69BBE2_100%)`), subtle bottom-start `X` SVG watermark, centered eyebrow, title, subtitle, and white pill `V3TrackedLink` button (`ROUTES.OPPORTUNITIES`).

---

### Task 5: Wire `AboutPageView`, Route Entrypoints, and Remove Legacy Files

**Files:**
- Create: `src/app/about/components/about-page-view.tsx`
- Modify: `src/app/about/page.tsx`
- Modify: `src/app/[locale]/about/page.tsx`
- Delete: `src/app/about/about-animations.module.css`
- Delete: `src/app/about/constants.ts`

**Interfaces:**
- Produces: `AboutPageView({ locale }: { locale: Locale })` rendering `<div data-sx-v3-page="true" className="sx-v3-typography ...">` containing all 6 section components + `<V3Footer locale={locale} isHomeRoute={false} />`.

- [ ] **Step 1: Create `src/app/about/components/about-page-view.tsx`**

Compose the 6 sections and `<V3Footer locale={locale} isHomeRoute={false} />` inside `<div data-sx-v3-page="true" className="sx-v3-typography relative flex w-full flex-col overflow-x-clip bg-white text-[#0B1F33]">`.

- [ ] **Step 2: Update `src/app/about/page.tsx` and `src/app/[locale]/about/page.tsx`**

`src/app/about/page.tsx` resolves `locale` via `getLocale()` and renders `<AboutPageView locale={locale} />`.
`src/app/[locale]/about/page.tsx` resolves `locale` from `params`, calls `setRequestLocale(locale)`, and renders `<AboutPageView locale={locale} />`.

- [ ] **Step 3: Remove obsolete `src/app/about/about-animations.module.css` and `src/app/about/constants.ts`**

Confirm zero remaining imports first, then remove both unused files.

---

### Task 6: Verification & Visual Audit

**Files:**
- Verify all modified/created files and live rendered `/about` & `/ar/about` pages.

- [ ] **Step 1: Run static, type, i18n, and unit checks**

Run: `pnpm typecheck && pnpm lint && pnpm i18n:check && pnpm i18n:validate-routes && node --import tsx --test src/lib/home/homepage-versions.test.ts src/app/about/about-view-model.test.ts`
Expected: Zero errors, all checks pass.

- [ ] **Step 2: Run production build check**

Run: `npx next build` (or `pnpm validate:env && npx next build` if DB migration is unnecessary locally; verify `/about`, `/en/about`, `/ar/about` compile cleanly).
Expected: Build completes cleanly without errors on `/about` or `/[locale]/about`.

- [ ] **Step 3: Visual & Responsive Playwright Verification**

Start the Next.js server temporarily, run Playwright checks on `/about` and `/ar/about` at `1440x900`, `768x1024`, and `390x844` (checking HTTP 200, 1 `<h1>`, `dir` attribute, zero horizontal overflow, zero console/page errors, all images `naturalWidth > 0`, global footer hidden, `V3Footer` present, and `#community` footer link pointing to `/#community` or `/ar#community`), and capture full-page screenshots to inspect visually with `read_file`.

---

## Self-Review Check

- **Spec coverage:** Every section (Hero, Story, Movement + Partners, Beliefs + Mission/Vision, Ecosystem Building, Vertical Journey Timeline, People + `13,000+` badge, Closing CTA Banner, `V3Footer`), SOLID module separation, EN/AR schema changes, and `shouldUseV3Footer` constraint are mapped to Tasks 1–6.
- **Type consistency:** `shouldUseV3Footer`, `isHomeRoute`, `ABOUT_ICON_REGISTRY`, `ABOUT_PARTNERS`, `ABOUT_BELIEFS`, `ABOUT_ECOSYSTEM_PILLARS`, `ABOUT_TIMELINE_MILESTONES`, `ABOUT_MEDIA`, `getAboutCommunityBadgeMetric`, `AboutPageView` match across tasks.
- **Review focus coverage:** All 5 failure modes have concrete checks in Tasks 1, 2, 4, and 6.
