# Linear Tickets: ScholarX Website Content Overhaul

> **Project:** Website Content Overhaul ("Discover. Prepare. Achieve.")
> **Team:** ScholarX Web
> **Target:** scholar-x.org: Home, About, Opportunities, AI Search, Bootcamp (new), Summit (new), Contact
> **Source of truth for copy:** the approved brand copy doc (7 pages). Copy goes into `src/messages/{en,ar}/*.json`. Don't hardcode it in components.
> **Author:** Engineering | **Last updated:** 2026-11-17

---

## 0. How to Use This Document

Each ticket below maps 1:1 to a Linear issue. Copy the **Title** into the issue title and the rest of the block into the description. Set the Linear fields (Priority, Estimate, Labels, Milestone, Blocked by) from the ticket header.

### 0.1 Conventions

| Convention | Rule |
|---|---|
| **Title format** | `[Area] Imperative verb + outcome`, e.g. `[Home] Build impact metrics section` |
| **Ticket IDs in this doc** | `WEB-XXX` placeholders. Linear assigns real IDs on creation. Update the "Blocked by" links after import. |
| **Estimates** | Fibonacci points: `1` ≈ ≤2h · `2` ≈ half day · `3` ≈ 1 day · `5` ≈ 2 days · `8` ≈ 3+ days (split it if you can) |
| **Priority** | `Urgent` = blocks release / broken in prod · `High` = on the critical path · `Medium` = in scope for launch · `Low` = polish / post-launch |
| **Branching** | One branch per ticket: `web-xxx-short-slug` (use Linear's "Copy git branch name") |
| **PR rule** | PR title starts with the Linear ID, e.g. `WEB-123: Build impact metrics section`, so Linear auto-links it and moves it to *In Review* / *Done* |
| **Size rule** | A ticket should be reviewable in one sitting (≤ ~400 changed lines, excluding translation JSON). |

### 0.2 Labels

| Group | Labels |
|---|---|
| **Type** | `Feature`, `Improvement`, `Bug`, `Chore`, `Content` |
| **Area** | `area:home`, `area:about`, `area:opportunities`, `area:ai-search`, `area:bootcamp`, `area:summit`, `area:contact`, `area:shell`, `area:i18n`, `area:seo`, `area:platform` |
| **Flags** | `needs-content` (blocked on real copy/assets from the Brand team), `needs-design`, `rtl`, `a11y`, `db-migration` |

### 0.3 Milestones

| Milestone | Scope | Exit criteria |
|---|---|---|
| **M0: Foundations** | Routing, i18n namespaces, shell/nav, platform bugs | `pnpm typecheck`, `pnpm i18n:check` and `pnpm i18n:validate-routes` are green on `main` |
| **M1: Brand Surfaces** | Home + About | Both pages ship with full EN/AR parity behind no flag |
| **M2: Programs** | Bootcamp + Summit (new routes) | Both routes live, indexed, in nav and sitemap |
| **M3: Utility Surfaces** | Opportunities, AI Search, Contact | Copy and new components live, contact routing works end-to-end |
| **M4: Launch Readiness** | RTL, a11y, perf, SEO, QA, release | Definition of Done (§9) met for all 7 pages |

### 0.4 Global Definition of Done (applies to every ticket)

- [ ] All user-facing strings live in `src/messages/en/*.json` **and** `src/messages/ar/*.json`, with key parity (`pnpm i18n:check` passes).
- [ ] Works in `en` (LTR) and `ar` (RTL). Uses logical Tailwind utilities (`ms-/me-/ps-/pe-/start-/end-`). No `left/right` hardcoding.
- [ ] Internal links use `Link` from `@/lib/i18n/navigation` (never `next/link`) so the locale survives navigation.
- [ ] Public pages don't import session guards, auth stores, or server-only modules into Client Components.
- [ ] Server Components by default. `"use client"` only where there's interactivity or animation.
- [ ] `pnpm typecheck` and `pnpm lint` pass. Relevant tests are added or updated.
- [ ] Responsive at 360 / 768 / 1280 / 1536 px. No horizontal overflow.
- [ ] Keyboard navigable, visible focus states, images have meaningful `alt` text.
- [ ] Screenshots (EN + AR, mobile + desktop) attached to the PR.

---

## 1. Epic Overview

| Epic | Milestone | Tickets | Points |
|---|---|---|---|
| E0 · Foundations & Platform Hygiene | M0 | WEB-001 – WEB-009 | 20 |
| E1 · Home Page | M1 | WEB-010 – WEB-020 | 24 |
| E2 · About Us | M1 | WEB-021 – WEB-027 | 18 |
| E3 · Scholarship Bootcamp (new) | M2 | WEB-028 – WEB-037 | 24 |
| E4 · ScholarX Summit (new) | M2 | WEB-038 – WEB-046 | 20 |
| E5 · Opportunities | M3 | WEB-047 – WEB-052 | 15 |
| E6 · AI Search | M3 | WEB-053 – WEB-056 | 9 |
| E7 · Contact | M3 | WEB-057 – WEB-061 | 14 |
| E8 · Launch Readiness | M4 | WEB-062 – WEB-069 | 22 |
| E9 · Content Dependencies (Brand team) | M0–M2 | WEB-070 – WEB-075 | n/a |
| **Total (engineering)** | | **69 tickets** | **166 pts** |

> **Capacity note:** 166 pts at ~5 pts/engineer/day comes to ~33 engineer-days. With 2 engineers working in parallel after M0, that's roughly **4 calendar weeks** including review and QA buffer.

```mermaid
flowchart LR
    M0["M0 Foundations"] --> M1["M1 Home + About"]
    M0 --> M2["M2 Bootcamp + Summit"]
    M0 --> M3["M3 Opportunities, AI Search, Contact"]
    M1 --> M4["M4 Launch Readiness"]
    M2 --> M4
    M3 --> M4
    E9["E9 Content from Brand team"] -.blocks.-> M1
    E9 -.blocks.-> M2
```

---

## E0 · Foundations & Platform Hygiene (M0)

### WEB-001 · [Platform] Fix failing route inventory validation for `/auth/change-password`
**Type:** Bug · **Priority:** Urgent · **Estimate:** 1 · **Labels:** `area:i18n`, `Bug` · **Blocked by:** n/a

**Context**
`pnpm i18n:validate-routes` currently fails on `main`:
```
[FAIL] Unclassified routes: /auth/change-password
```
The route is in `ROUTE_INVENTORY`, but the validator doesn't pick it up as classified. Until this is green we can't use the validator as a CI gate for the new `/bootcamp` and `/summit` routes.

**Acceptance criteria**
- [ ] `pnpm i18n:validate-routes` exits 0 on `main`.
- [ ] Root cause is written up in the PR description (validator bug vs. a missing route file vs. an inventory mismatch).
- [ ] No other routes become unclassified.

---

### WEB-002 · [Platform] Point canonical base URL, metadata and sitemap at scholar-x.org
**Type:** Bug · **Priority:** High · **Estimate:** 2 · **Labels:** `area:seo`, `Bug` · **Blocked by:** n/a

**Context**
`resolveMetadataBase()` in `src/app/layout.tsx` and `getBaseUrl()` in `src/app/sitemap.ts` both read `NEXT_PUBLIC_API_BASE_URL`, and the metadata falls back to `https://scholarx.com`, which is the wrong domain. The sitemap falls back to `""`, which gives relative URLs. Canonical/OG URLs and sitemap entries can end up pointing at the wrong host.

**Acceptance criteria**
- [ ] Add a dedicated `NEXT_PUBLIC_SITE_URL` env var (validated in `scripts/validate-env.mjs`), defaulting to `https://scholar-x.org` in production.
- [ ] `metadataBase`, sitemap URLs and `hreflang` alternates all use it.
- [ ] Add a `robots.ts` (if missing) that references the sitemap.
- [ ] Verified on a preview deploy: `/sitemap.xml` lists absolute `https://scholar-x.org/...` URLs.

---

### WEB-003 · [i18n] Register `bootcamp` and `summit` message namespaces
**Type:** Chore · **Priority:** High · **Estimate:** 2 · **Labels:** `area:i18n` · **Blocked by:** n/a

**Scope**
- Add `bootcamp` and `summit` to `MESSAGE_NAMESPACES` in `src/lib/i18n/messages.ts` and to `MessageNamespaceKey` in `src/lib/i18n/route-inventory.ts`.
- Create `src/messages/{en,ar}/bootcamp.json` and `summit.json` with a `meta` block only (page content comes in later tickets).
- Update `src/types/next-intl.d.ts` if typed messages depend on it.

**Acceptance criteria**
- [ ] `pnpm typecheck` and `pnpm i18n:check` pass.
- [ ] `loadMessages("ar")` logs no `i18n_translation_gap` warnings.

---

### WEB-004 · [Platform] Add `/bootcamp` and `/summit` routes to routing and inventory
**Type:** Chore · **Priority:** High · **Estimate:** 2 · **Labels:** `area:platform`, `area:i18n` · **Blocked by:** WEB-001, WEB-003

**Scope**
- Add `ROUTES.BOOTCAMP = "/bootcamp"` and `ROUTES.SUMMIT = "/summit"` in `src/lib/routes.ts`.
- Add `bootcamp.index` and `summit.index` entries to `ROUTE_INVENTORY` (`status: "localized"`, `authBoundary: "public"`, `metadataRequired: true`).
- Scaffold both route trees to match the existing pattern: `src/app/{bootcamp,summit}/page.tsx` plus `src/app/[locale]/{bootcamp,summit}/page.tsx` with `generateMetadata` via `generateLocalizedMetadata`.
- Pages render a placeholder hero only.

**Acceptance criteria**
- [ ] `/bootcamp`, `/ar/bootcamp`, `/summit` and `/ar/summit` return 200 **for logged-out users** (the proxy treats them as public).
- [ ] Both appear in `/sitemap.xml` with `en`/`ar` alternates.
- [ ] `pnpm i18n:validate-routes` passes.
- [ ] Integration test added to `tests/integration/i18n/middleware-routes.test.ts` asserting that unauthenticated access works.

---

### WEB-005 · [Shell] Update header navigation for the new information architecture
**Type:** Improvement · **Priority:** High · **Estimate:** 3 · **Labels:** `area:shell`, `needs-design`, `rtl` · **Blocked by:** WEB-004

**Context**
`PremiumHeaderClient` has 6 flat items (Home, About, Courses, Opportunities, AI Search, Contact). Adding Bootcamp and Summit makes 8, which overflows the desktop dock at 1280px.

**Scope (pending decision, see WEB-070)**
- Proposed IA: `Opportunities` · `AI Search` · `Bootcamp` · `Summit` · `About` · `Contact`. Courses moves under "Learning" (or the Bootcamp page, via "Explore Learning").
- Update the mobile drawer to match.
- Add `nav.bootcamp` and `nav.summit` to `common.json` (EN + AR).

**Acceptance criteria**
- [ ] No overflow or wrapping at 1024 / 1280 / 1536 px in EN and AR.
- [ ] Active-state indicator works on all new routes, including `/ar/*`.
- [ ] Mobile drawer is keyboard accessible and traps focus while open.

---

### WEB-006 · [Shell] Fix footer dead links and align with the new IA
**Type:** Bug · **Priority:** High · **Estimate:** 2 · **Labels:** `area:shell`, `Bug` · **Blocked by:** WEB-004

**Context**
`Footer.tsx` links to `ROUTES.SERVICES` (`/services`), which has no page, and Help Center, Terms, Privacy and Cookie Policy all point to `#`.

**Acceptance criteria**
- [ ] Remove `/services` or replace it with `/bootcamp`.
- [ ] Add Bootcamp, Summit and AI Search to the footer link groups.
- [ ] Legal links either point to real pages or get hidden behind a config flag until the pages exist (no `#` links in production).
- [ ] Add a WhatsApp Channel link to the socials (URL from WEB-074).
- [ ] Footer tagline reads **"Discover. Prepare. Achieve."** in EN and AR.

---

### WEB-007 · [Platform] Replace `next/link` with the locale-aware `Link` in public components
**Type:** Bug · **Priority:** High · **Estimate:** 1 · **Labels:** `area:i18n`, `Bug`, `rtl` · **Blocked by:** n/a

**Context**
`OpportunitiesHero.tsx` and `home-cta-section.tsx` import `Link` from `next/link`, so clicking them from `/ar/...` drops users back into English.

**Acceptance criteria**
- [ ] Both files use `Link` from `@/lib/i18n/navigation`.
- [ ] Repo-wide grep shows no `next/link` imports under `src/components/**` for internal routes (external links can use `<a>`).
- [ ] Add an ESLint `no-restricted-imports` rule for `next/link` under `src/components` and `src/app` (with an allowlist if needed).

---

### WEB-008 · [Platform] Create shared marketing section primitives
**Type:** Chore · **Priority:** High · **Estimate:** 5 · **Labels:** `area:platform`, `needs-design` · **Blocked by:** n/a

**Context**
All 7 pages repeat the same patterns: eyebrow + headline + body, pillar cards, a CTA row, a stat block, a testimonial card, and an FAQ. Building these once keeps the pages visually consistent and makes every page ticket smaller.

**Scope**, in `src/components/marketing/`:
- `SectionShell` (spacing, max width, background variants, `id` for anchor links)
- `SectionHeading` (eyebrow, title, description, alignment)
- `PillarCard` (icon, title, body, optional CTA)
- `CtaGroup` (primary/secondary, analytics via `useCtaTracking`)
- `StatBlock` (value, label, optional count-up that respects `prefers-reduced-motion`)
- `TestimonialCard` (quote, name, outcome, avatar; renders nothing when there's no content)
- `FaqAccordion` (Radix-based, accessible, emits `FAQPage` JSON-LD when asked)

**Acceptance criteria**
- [ ] Every primitive is a Server Component unless it needs interactivity.
- [ ] Uses design tokens from `src/lib/design-tokens.ts` and existing `--color-hero-*` variables. No new color system.
- [ ] Each primitive has been rendered in both LTR and RTL in a dev preview (screenshots in the PR).

---

### WEB-009 · [Platform] Add a typed content config for business data (dates, metrics, cohort)
**Type:** Chore · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:platform` · **Blocked by:** n/a

**Context**
Values like *20 July 2027*, *20,000+ students*, and cohort start date, price and seats will change. They're facts, not translations, and they shouldn't be duplicated across EN and AR JSON.

**Scope**
- `src/config/site-content.ts`: a typed, `as const` object holding `impactMetrics`, `summit` (edition, ISO date, registration state), `bootcampCohort` (name, start ISO date, duration, format, seats, price, applyUrl, status), and `socialLinks`.
- Dates are formatted per locale with `useFormatter` / `getFormatter` from next-intl, and numbers with `Intl.NumberFormat`.

**Acceptance criteria**
- [ ] Updating a metric or date means changing exactly one line.
- [ ] Unit test that the config parses with a zod schema (catches a malformed date before deploy).

---

## E1 · Home Page (M1)

> All tickets edit `src/app/page.tsx` and `src/components/home/*`. Copy goes in `src/messages/{en,ar}/home.json`. Remove keys that are no longer used in the same PR.

### WEB-010 · [Home] Rewrite home metadata and page composition
**Type:** Improvement · **Priority:** High · **Estimate:** 1 · **Labels:** `area:home`, `area:seo` · **Blocked by:** WEB-003

- Replace the hardcoded `"ScholarX — Premium Learning Platform"` metadata in `src/app/page.tsx` with the localized `home.meta.*` (title: *ScholarX: Discover. Prepare. Achieve.*).
- Lay out the new section order in `page.tsx`: Hero → What is ScholarX → Discover → Prepare → Community → Summit → Impact → Stories → Our Story → Final CTA.
- [ ] OG and Twitter metadata are localized. The page stays `force-static` with `revalidate = 86400`.

### WEB-011 · [Home] Rebuild hero: "Discover. Prepare. Achieve."
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:home`, `rtl` · **Blocked by:** WEB-008

- Headline, subhead ("Your next global opportunity starts here.") and body as specified.
- CTAs: **Explore Opportunities** → `/opportunities` (primary), **Start with AI Search** → `/ai-search` (secondary). Currently they point to Sign Up and Courses.
- [ ] Remove the unverified stats in `hero.studentsCountLabel` / `partnersCountLabel` unless they come from WEB-009.
- [ ] The hero image is the LCP element: `next/image` with `priority` and correct `sizes`.
- [ ] CTA clicks are tracked with existing `useCtaTracking` IDs (`home_hero_explore`, `home_hero_ai_search`).

### WEB-012 · [Home] Build "What is ScholarX?" section with three pillars
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:home` · **Blocked by:** WEB-008

- Headline: *Global opportunities shouldn't depend on where you come from.*, then two body paragraphs, then `PillarCard` × 3 (Discover / Prepare / Achieve).
- Replaces `FeaturesSection` and both `ServicesSection` usages (whyChoose, whoWeHelp).
- [ ] Fix the typo in the source doc ("Discover.7" → "Discover.").

### WEB-013 · [Home] Build "Discover Opportunities" section (Database + AI Search cards)
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:home` · **Blocked by:** WEB-008

- Two cards side by side (stacked on mobile): **ScholarX Opportunities** → `/opportunities`, **ScholarX AI Search** → `/ai-search`.
- [ ] The category list in the body (Scholarships, Fellowships, Exchanges, Erasmus+, ESC) is translated. Keep "Erasmus+" as a brand name in Arabic.

### WEB-014 · [Home] Build "Prepare" section (Bootcamp + Workshops)
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:home` · **Blocked by:** WEB-008, WEB-004

- **Scholarship Bootcamp** → `/bootcamp`. **Workshops & Learning** → `/courses`.

### WEB-015 · [Home] Build Community section
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:home`, `needs-content` · **Blocked by:** WEB-008, WEB-074

- CTA **See Upcoming Sessions**. The destination depends on WEB-074 (WhatsApp channel, an events page, or Instagram).
- [ ] External destinations open in a new tab with `rel="noopener noreferrer"`.

### WEB-016 · [Home] Build Summit teaser section
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:home` · **Blocked by:** WEB-008, WEB-009, WEB-004

- *One day. Thousands of possibilities.*, an edition pill (**ScholarX Summit 2027 · 20 July 2027**, read from `site-content.summit`), and **Learn About the Summit** → `/summit`.
- [ ] The date is formatted per locale (e.g. `٢٠ يوليو ٢٠٢٧` in Arabic).

### WEB-017 · [Home] Rebuild Impact section with verified metrics
**Type:** Improvement · **Priority:** High · **Estimate:** 3 · **Labels:** `area:home`, `a11y` · **Blocked by:** WEB-008, WEB-009, WEB-071

- Four `StatBlock`s: **20,000+** students reached · **120+** ambassadors · **10+** governorates · **13,000+** community/database contacts.
- CTA **Read Our Story** → `/about`.
- [ ] Count-up animation is off under `prefers-reduced-motion`. The final value is in the SSR HTML (good for SEO and screen readers).
- [ ] Metrics are signed off by the Brand team (WEB-071) before merge.

### WEB-018 · [Home] Build Student Stories section
**Type:** Feature · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:home`, `needs-content` · **Blocked by:** WEB-008, WEB-072

- Three `TestimonialCard`s plus **See More Stories**.
- [ ] **The section doesn't render if there are fewer than 3 approved testimonials.** No placeholder quotes in production.
- [ ] We have written consent from each student whose name or photo is shown (tracked in WEB-072).
- [ ] "See More Stories" is hidden until a stories destination exists.

### WEB-019 · [Home] Build "Our Story" teaser section
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:home` · **Blocked by:** WEB-008

- *From Upper Egypt to a platform for students everywhere.*, the belief quote, two paragraphs, and **Read Our Story** → `/about`.

### WEB-020 · [Home] Rebuild final CTA and remove dead home components
**Type:** Chore · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:home` · **Blocked by:** WEB-011 – WEB-019

- Final CTA: *Your next opportunity could be closer than you think.* / *Discover it. Prepare for it. Go for it.* / **Explore Opportunities**.
- [ ] Delete components that are no longer referenced (`features-section`, `services-section` if unused elsewhere) and their message keys in **both** locales.
- [ ] `pnpm i18n:check` and `pnpm lint` pass, with no unused exports.

---

## E2 · About Us (M1)

> Edits `src/app/about/*` and `src/messages/{en,ar}/about.json`. The goal is a brand story in which the founder appears in service of the mission. It shouldn't read as a biography. The existing "rejection to revolution" copy is replaced.

### WEB-021 · [About] Restructure page and add the new hero
**Type:** Improvement · **Priority:** High · **Estimate:** 2 · **Labels:** `area:about` · **Blocked by:** WEB-008

- Hero: *Where you come from should not determine how far you can go.* plus the 2-paragraph intro.
- Update `about.meta.*` to match the new positioning.
- Lay out the section order in `page.tsx`.

### WEB-022 · [About] Build "Our Story" and "From an Idea to a Movement" sections
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:about`, `needs-content` · **Blocked by:** WEB-021, WEB-073

- Founder story (Asaf Nady, Minya, Upper Egypt), then the movement narrative.
- Partner mentions: Microsoft, Ashoka, U.S. Department of State, Erasmus+-related opportunities.
- [ ] **Partner logos are only shown if usage is approved** (WEB-073). Otherwise use text only. This is a trademark and legal risk.

### WEB-023 · [About] Build "What We Believe" section
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:about` · **Blocked by:** WEB-008

- Three belief cards: Access should be broader · Preparation matters · Students can create their own opportunities.

### WEB-024 · [About] Build Mission, Vision and "What We Are Building" sections
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:about` · **Blocked by:** WEB-008

- Mission and vision statements, plus a Discover / Prepare / Achieve ecosystem block (reuses `PillarCard`).

### WEB-025 · [About] Build "Our Journey" timeline
**Type:** Feature · **Priority:** Medium · **Estimate:** 5 · **Labels:** `area:about`, `rtl`, `a11y` · **Blocked by:** WEB-008

- Milestones: 2022 · 2023–2024 · 2024 · 2025–2026 · Today.
- [ ] Semantic markup (`<ol>`). Vertical on mobile, horizontal or alternating on desktop.
- [ ] Timeline direction mirrors in RTL. Animations use `useRTLMotion`.
- [ ] Data comes from a typed array, so adding a milestone doesn't touch the component.

### WEB-026 · [About] Build "Our People" and "The Journey Continues" sections
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:about` · **Blocked by:** WEB-008

- Community description, an optional photo mosaic (reuse the existing `/about/img-*.png`), and a closing sign-off.

### WEB-027 · [About] Remove legacy About sections and message keys
**Type:** Chore · **Priority:** Low · **Estimate:** 2 · **Labels:** `area:about` · **Blocked by:** WEB-021 – WEB-026

- [ ] Remove the `founderIntro`, `founderJourney`, `founderVision` and old `impact` keys and components if they're unused, in **both** locales.
- [ ] Remove orphaned assets from `public/about/` only after confirming nothing else references them.

---

## E3 · Scholarship Bootcamp, New Route (M2)

> The highest-value commercial page. Everything is built around a single conversion goal: **Apply for the Next Cohort**. Lives in `src/components/bootcamp/*` and `src/messages/{en,ar}/bootcamp.json`.

### WEB-028 · [Bootcamp] Decide and implement the application flow
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:bootcamp`, `needs-design` · **Blocked by:** WEB-004, WEB-070

**Decision required (WEB-070):** one of
- **A.** Link to the existing course enrollment / inquiry flow (`009-course-application-form`) using a Bootcamp course slug. *Recommended: reuses the existing pipeline, admin tooling and emails.*
- **B.** An external form URL from `site-content.bootcampCohort.applyUrl`.
- **C.** A new embedded form. *Not recommended for launch.*

**Acceptance criteria**
- [ ] All "Apply" CTAs on the page go through one `BootcampApplyButton` component, so changing the destination means changing one place.
- [ ] When `bootcampCohort.status === "closed"`, CTAs switch to "Join the waitlist" (or are hidden), and nobody can apply to a closed cohort.
- [ ] Analytics: a `bootcamp_apply_click` event that includes the `source_section` property.

### WEB-029 · [Bootcamp] Build hero
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:bootcamp` · **Blocked by:** WEB-008, WEB-028

- *Don't just find scholarships. Learn how to win them.*, the body, and **Apply for the Next Cohort**.

### WEB-030 · [Bootcamp] Build "Who is this for?" section
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:bootcamp` · **Blocked by:** WEB-008

- A six-item qualification checklist. Use a semantic `<ul>` with check icons, and mirror the icons in RTL.

### WEB-031 · [Bootcamp] Build "What you will learn" section
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:bootcamp` · **Blocked by:** WEB-008

- Four outcomes. "Create stronger applications" has a nested list: CV, Motivation Letters, Personal Statements, Application Forms, Interviews, Supporting Documents.

### WEB-032 · [Bootcamp] Build "What's inside?" curriculum grid
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:bootcamp` · **Blocked by:** WEB-008

- Seven modules: Opportunity Discovery · Profile Building · CV Building · Motivation Letters · Application Strategy · Interview Preparation · Real Examples.
- [ ] Module data comes from a typed array. Pick icons from `lucide-react`.

### WEB-033 · [Bootcamp] Build "The ScholarX Approach" section
**Type:** Feature · **Priority:** Medium · **Estimate:** 1 · **Labels:** `area:bootcamp` · **Blocked by:** WEB-008

- *We don't promise a scholarship…* plus the triad: Better information · Better preparation · Better applications.

### WEB-034 · [Bootcamp] Build testimonials section
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:bootcamp`, `needs-content` · **Blocked by:** WEB-008, WEB-072

- Reuses `TestimonialCard`. **Hidden until there are ≥3 approved Bootcamp testimonials.**

### WEB-035 · [Bootcamp] Build "Next Cohort" card
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:bootcamp`, `needs-content` · **Blocked by:** WEB-009, WEB-028, WEB-075

- Shows cohort name, start date, duration, format, seats and **Apply Now**, all read from `site-content.bootcampCohort`.
- [ ] Dates and numbers are locale-formatted.
- [ ] If a field is missing, the row is hidden. Bracket placeholders like `[Date]` never render.
- [ ] Anchor `#next-cohort` so other CTAs can deep-link to it.

### WEB-036 · [Bootcamp] Build FAQ with structured data
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:bootcamp`, `area:seo`, `a11y`, `needs-content` · **Blocked by:** WEB-008, WEB-075

- Six questions. Eligibility, duration, cost and start date answers come from WEB-075 / `site-content`.
- [ ] Use `FaqAccordion`, with `FAQPage` JSON-LD emitted server-side.
- [ ] Questions whose answers aren't confirmed yet are **left out**, not shown with placeholder text.

### WEB-037 · [Bootcamp] Add sticky mobile apply bar and closing CTA
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:bootcamp`, `a11y` · **Blocked by:** WEB-028

- Closing *Ready to take your next step?* section.
- Sticky bottom bar on mobile only. It appears after the hero leaves the viewport (use `IntersectionObserver`, not a scroll listener) and hides when the Next Cohort card is visible.
- [ ] Doesn't cover content (bottom padding accounts for it) and respects safe-area insets.

---

## E4 · ScholarX Summit, New Route (M2)

> An evergreen page: it has to look complete whether or not registration is open. Lives in `src/components/summit/*` and `src/messages/{en,ar}/summit.json`.

### WEB-038 · [Summit] Implement registration state model
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:summit` · **Blocked by:** WEB-009, WEB-004

- `site-content.summit.registration`: `"closed" | "waitlist" | "open"` plus `ticketUrl?`.
- One `SummitCta` component renders **Register / Get Your Ticket** (open), **Join the waitlist** (waitlist), or **Stay updated** (closed).
- [ ] Switching state means changing one config value, with no copy edits.

### WEB-039 · [Summit] Build hero and upcoming edition card
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:summit` · **Blocked by:** WEB-008, WEB-038

- *The annual gathering for students ready to think bigger.*, then the **ScholarX Summit 2027 · 20 July 2027** card with `SummitCta`.
- [ ] Emit `Event` JSON-LD (name, startDate, eventStatus, location once confirmed, organizer).

### WEB-040 · [Summit] Build "What to expect" section
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:summit` · **Blocked by:** WEB-008

- Four pillars: Learn · Connect · Discover · Get Inspired.

### WEB-041 · [Summit] Build "Who is the Summit for?" section
**Type:** Feature · **Priority:** Medium · **Estimate:** 1 · **Labels:** `area:summit` · **Blocked by:** WEB-008

### WEB-042 · [Summit] Build "Last Summit" proof section
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:summit`, `needs-content` · **Blocked by:** WEB-008, WEB-071

- **1,200+ students · 70+ speakers**, plus any extra confirmed metrics. **View Highlights** anchors to the gallery.
- [ ] The edition year (2026) comes from config. Unconfirmed metrics aren't shown.

### WEB-043 · [Summit] Build speakers grid
**Type:** Feature · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:summit`, `needs-content` · **Blocked by:** WEB-008, WEB-073

- Speaker data (name, role, org, photo) comes from a typed array in `src/config/summit-speakers.ts`. Names stay unlocalized and roles are localized.
- [ ] Images: `next/image`, square crop, lazy loading, and `alt` set to the speaker's name.
- [ ] The section is hidden when the array is empty.

### WEB-044 · [Summit] Build partners logo cloud
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:summit`, `needs-content` · **Blocked by:** WEB-008, WEB-073

- [ ] Monochrome by default, color on hover. SVG preferred. Only approved logos.

### WEB-045 · [Summit] Build highlights gallery
**Type:** Feature · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:summit`, `needs-content` · **Blocked by:** WEB-008, WEB-073

- Responsive masonry/grid with an optional lightbox. Video embeds (if any) use a facade, so the iframe only loads on click.
- [ ] No CLS: every image has explicit dimensions and a blur placeholder.
- [ ] Gallery images add up to ≤ 400 KB above the fold.

### WEB-046 · [Summit] Build "Why ScholarX Summit?" and "Stay updated" sections
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:summit` · **Blocked by:** WEB-008, WEB-074

- Editorial manifesto block, then **Join the ScholarX Community / Subscribe** (destination from WEB-074), then the sign-off *Every year. One community. New opportunities.*

---

## E5 · Opportunities (M3)

> A utility page: it should be fast and functional. Edits `src/app/(platform)/opportunities/*`, `src/components/opportunities/*` and `opportunities.json`.

### WEB-047 · [Opportunities] Update hero copy and fix localization gaps
**Type:** Improvement · **Priority:** High · **Estimate:** 2 · **Labels:** `area:opportunities`, `area:i18n` · **Blocked by:** WEB-007

- *Find your next opportunity.* / *Scholarships are just the beginning.* / body / *Search by what matters to you.*
- [ ] Filter labels in `Filters.tsx` are hardcoded English (`"Category"`, `"Type"`, …). Move them to `opportunities.filters.*`.
- [ ] Filter value display names (from enums) get translation keys rather than relying on `formatDisplayName` alone.

### WEB-048 · [Opportunities] Align filter facets with the spec
**Type:** Improvement · **Priority:** High · **Estimate:** 5 · **Labels:** `area:opportunities` · **Blocked by:** WEB-047

**Spec facets:** Opportunity Type · Funding (Fully / Partially) · Country / Region · Degree Level · Field of Study · Deadline · Eligibility.

**Scope**
- Audit which facets the opportunities API (`/api/opportunities`, `lib/opportunities/server.ts`) already supports.
- Add a UI only for facets the backend supports. **For unsupported facets, file follow-up backend tickets. Don't fake client-side filtering on paginated data.**
- Filter state stays in URL search params (shareable, SSR-seeded), consistent with `normalizeOpportunitiesSearchParams`.

**Acceptance criteria**
- [ ] Each supported facet round-trips through the URL and SSR.
- [ ] A "Clear all filters" action is available.
- [ ] Gap list (unsupported facets) documented in the PR, with follow-up tickets linked.

### WEB-049 · [Opportunities] Build category quick-filter grid
**Type:** Feature · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:opportunities` · **Blocked by:** WEB-048

- Six categories: Scholarships · Fellowships · Exchanges · Erasmus+ · European Solidarity Corps · Other Global Opportunities.
- Clicking a category applies the matching filter (or links to it) via URL params.
- [ ] Categories map to real backend enum values (`Categories` / `OpportunityType`). Unmapped ones are flagged.

### WEB-050 · [Opportunities] Build featured opportunities strip
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:opportunities` · **Blocked by:** WEB-048

- Reuses `OpportunityCard`: title, short description, deadline, funding, location and **View Opportunity**.
- [ ] Source: a backend "featured" flag if one exists, otherwise the nearest upcoming deadlines (documented in the PR). The strip is hidden when empty.

### WEB-051 · [Opportunities] Add AI Search callout banner
**Type:** Feature · **Priority:** Medium · **Estimate:** 1 · **Labels:** `area:opportunities` · **Blocked by:** WEB-008

- *Don't know where to start?* → **Try AI Search**, placed after the featured strip and before the results list.

### WEB-052 · [Opportunities] Add "A note before you apply" disclaimer
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:opportunities` · **Blocked by:** WEB-008

- Shown at the bottom of the listing **and** inside `OpportunityModal` near the apply/source link (that's where it matters most).

---

## E6 · AI Search (M3)

> Keep it simple: the product itself is the hero. Edits `src/components/ai-search/*` and `aiSearch.json`.

### WEB-053 · [AI Search] Update hero copy
**Type:** Improvement · **Priority:** High · **Estimate:** 2 · **Labels:** `area:ai-search` · **Blocked by:** n/a

- *Stop searching. Start discovering.* plus the body.
- [ ] Remove the unverified hero stats (`stats.scholarships/countries/funding`) unless they're backed by real data.
- [ ] `src/app/ai-search/page.tsx` is fully `"use client"` and loads the Rubik font inside the client component. Move it to a Server Component shell that exports localized metadata and renders the client search island.

### WEB-054 · [AI Search] Add "How it works" three-step section
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:ai-search` · **Blocked by:** WEB-008

- Shown only in the pre-search state (when `hasSearched === false`), so it doesn't push results down.

### WEB-055 · [AI Search] Replace suggestion chips with the spec's example prompts
**Type:** Improvement · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:ai-search` · **Blocked by:** n/a

- Three prompts (pharmacy student / volunteering in Europe / entrepreneurship summer programs). Clicking one runs the search through the existing `handleSearch` (via the URL `?q=`).
- [ ] Arabic versions are natural Arabic prompts, not literal translations, and they return relevant results (check manually).

### WEB-056 · [AI Search] Add closing CTA and disclaimer
**Type:** Feature · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:ai-search`, `a11y` · **Blocked by:** n/a

- *Your next opportunity may already exist.* → **Start AI Search** (focuses the search input and scrolls to it).
- An "Important" disclaimer near the results.
- [ ] Focus management: the CTA moves focus to the textarea, and screen readers announce it.

---

## E7 · Contact (M3)

### WEB-057 · [Contact] Add `inquiryType` to the contact model
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:contact`, `db-migration` · **Blocked by:** n/a

- Additive Drizzle migration: `inquiry_type` enum (`student_support | partnership | sponsorship | general`), `NOT NULL DEFAULT 'general'`.
- Update `contact.schema.ts` (zod), `/api/contact` and `contactUs` schema.
- [ ] Migration is backward compatible: existing rows get `general`, and the old client payload (without `inquiryType`) still validates.
- [ ] Rate limiting and body-size limits are unchanged.
- [ ] API test covers valid/invalid `inquiryType` and the missing-field default.

### WEB-058 · [Contact] Build inquiry channel cards
**Type:** Feature · **Priority:** High · **Estimate:** 2 · **Labels:** `area:contact` · **Blocked by:** WEB-008

- Four cards: For Students · For Partnerships · For Organizations & Sponsors · General Inquiries.
- Each CTA links to `/contact?type=<inquiryType>#contact-form`.

### WEB-059 · [Contact] Make the form category-aware
**Type:** Feature · **Priority:** High · **Estimate:** 3 · **Labels:** `area:contact`, `a11y` · **Blocked by:** WEB-057, WEB-058

- Add an inquiry type selector (segmented control / radio group), prefilled from `?type=` and validated against the enum. Fall back to `general`.
- [ ] Changing a card scrolls to the form and moves focus to the first field.
- [ ] The success toast copy is per-type where useful.

### WEB-060 · [Contact] Surface inquiry type in the admin inquiries view
**Type:** Improvement · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:contact`, `area:platform` · **Blocked by:** WEB-057

- `src/app/admin/inquiries/*`: show a type column and badge, and add a filter by type.
- [ ] Admin-only boundary unchanged. No new public endpoints.

### WEB-061 · [Contact] Rebuild hero and add "Follow ScholarX" social section
**Type:** Improvement · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:contact` · **Blocked by:** WEB-009, WEB-074

- *Let's create more opportunities together.* plus intro.
- Socials come from `site-content.socialLinks` (one shared source with the footer): Instagram `instagram.com/scholarx.eg`, Facebook `facebook.com/ScholarX.eg`, LinkedIn `linkedin.com/company/scholarx0`, and the WhatsApp Channel (URL from WEB-074).
- [ ] The footer and contact page read the same config (no duplicated URLs).
- [ ] Brand sign-off: *ScholarX · Discover. Prepare. Achieve.*

---

## E8 · Launch Readiness (M4)

### WEB-062 · [i18n] Arabic copy review for all 7 pages
**Type:** Content · **Priority:** High · **Estimate:** 3 · **Labels:** `area:i18n`, `rtl` · **Blocked by:** E1–E7

- A native Arabic reviewer from the Brand team checks tone, terminology consistency (e.g. one Arabic term for "opportunity"), and brand names left in Latin script (ScholarX, Erasmus+).
- [ ] Glossary added to `docs/i18n-glossary.md`.

### WEB-063 · [QA] RTL visual QA pass
**Type:** Chore · **Priority:** High · **Estimate:** 3 · **Labels:** `rtl`, `area:i18n` · **Blocked by:** E1–E7

- [ ] Every page at 360 / 768 / 1280 in `/ar`: no overflow, directional icons (arrows, chevrons) mirrored, Cairo font weights render correctly, numbers and dates formatted.
- [ ] Playwright screenshot tests for each new page in EN + AR (baseline images committed).

### WEB-064 · [QA] Accessibility audit (WCAG 2.2 AA)
**Type:** Chore · **Priority:** High · **Estimate:** 3 · **Labels:** `a11y` · **Blocked by:** E1–E7

- [ ] One `h1` per page and a logical heading order.
- [ ] Contrast ≥ 4.5:1 for body text and ≥ 3:1 for large text and UI.
- [ ] All interactive elements reachable by keyboard, with visible focus.
- [ ] `prefers-reduced-motion` honored across Framer Motion usage.
- [ ] Lighthouse a11y ≥ 95 on all 7 pages.

### WEB-065 · [Perf] Core Web Vitals budget
**Type:** Chore · **Priority:** High · **Estimate:** 3 · **Labels:** `area:platform` · **Blocked by:** E1–E7

**Budgets (mobile, 75th percentile, measured with Vercel Speed Insights + Lighthouse):**
- LCP ≤ 2.5s (target ≤ 1.8s) · INP ≤ 200ms · CLS ≤ 0.1 (target 0.02)
- First-load JS per marketing page ≤ 180 KB gzipped.

**Acceptance criteria**
- [ ] Each page's budget results go in the PR.
- [ ] Below-the-fold images are lazy-loaded, the hero image uses `priority`, and fonts are self-hosted via `next/font` (no layout shift).
- [ ] Heavy client libs (`@tsparticles`, `three`, `gsap`) aren't pulled into marketing pages, or are dynamically imported.

### WEB-066 · [SEO] Metadata, structured data and social cards
**Type:** Chore · **Priority:** High · **Estimate:** 3 · **Labels:** `area:seo` · **Blocked by:** WEB-002, E1–E7

- [ ] Unique localized `title` and `description` for all 7 pages in EN + AR.
- [ ] `Organization` JSON-LD in the root layout, `Event` on Summit, `FAQPage` on Bootcamp (validated with Google's Rich Results Test).
- [ ] OG images per page (static, 1200×630), or a shared `opengraph-image.tsx` template.
- [ ] `hreflang` alternates and `x-default` checked.

### WEB-067 · [Analytics] Instrument conversion funnels
**Type:** Feature · **Priority:** Medium · **Estimate:** 2 · **Labels:** `area:platform` · **Blocked by:** E1–E7

- Events, following the governance in `specs/014-posthog-analytics-governance`: `home_cta_click`, `bootcamp_apply_click`, `summit_cta_click`, `ai_search_example_prompt_click`, `contact_channel_select`, `contact_submit` (with `inquiry_type`).
- [ ] No PII in event properties.
- [ ] PostHog dashboard "Website Overhaul: Conversion" created and linked in the ticket.

### WEB-068 · [QA] End-to-end smoke suite for public pages
**Type:** Chore · **Priority:** Medium · **Estimate:** 3 · **Labels:** `area:platform` · **Blocked by:** E1–E7

- Playwright: for each of the 7 pages × 2 locales, check that it loads logged out, has an `h1`, primary CTA hrefs are correct, and there are no console errors.
- Contact: submit each inquiry type (against a mocked or test DB).
- [ ] Runs in CI on every PR that touches `src/app/**`, `src/components/**` or `src/messages/**`.

### WEB-069 · [Release] Staged rollout and launch checklist
**Type:** Chore · **Priority:** High · **Estimate:** 2 · **Labels:** `area:platform` · **Blocked by:** WEB-062 – WEB-068

- [ ] Contact `inquiry_type` migration applied to production **before** the app deploy (it's additive, so this is safe).
- [ ] Preview deploy signed off by Product and Brand (EN + AR).
- [ ] Redirects: any removed URLs (e.g. `/services`) return 301 to their successors.
- [ ] Sentry release created, error rate watched for 24h after launch.
- [ ] Rollback plan: the previous Vercel deployment is pinned and ready to promote.
- [ ] Search Console: sitemap resubmitted.

---

## E9 · Content Dependencies (Brand team)

> These are **not engineering tickets**. Assign them to the Brand/Content owner. They block the `needs-content` tickets above. Engineering won't ship placeholder text (`[Testimonial quote]`, `[Date]`, `[Insert price]`) to production.

### WEB-070 · [Decision] Confirm navigation IA and Bootcamp application flow
**Owner:** Product · **Priority:** Urgent · **Due:** end of M0 · **Unblocks:** WEB-005, WEB-028
- [ ] Final header nav items and order.
- [ ] Bootcamp apply flow: A (existing course enrollment), B (external form) or C (new form).
- [ ] Where Courses lives in the new IA.

### WEB-071 · [Content] Verify impact and Summit metrics
**Owner:** Brand · **Priority:** High · **Unblocks:** WEB-017, WEB-042
- [ ] 20,000+ students, 120+ ambassadors, 10+ governorates, 13,000+ contacts: confirm each number and how it's defined.
- [ ] Summit 2026: 1,200+ students, 70+ speakers, plus any additional confirmed metrics.

### WEB-072 · [Content] Collect student testimonials with consent
**Owner:** Brand · **Priority:** High · **Unblocks:** WEB-018, WEB-034
- [ ] At least 3 general and 3 Bootcamp testimonials: quote (EN + AR), name, outcome, photo.
- [ ] Signed consent for name/photo use, stored with the Brand team.

### WEB-073 · [Content] Provide approved partner logos, speaker data and Summit media
**Owner:** Brand · **Priority:** Medium · **Unblocks:** WEB-022, WEB-043, WEB-044, WEB-045
- [ ] Partner logos (SVG) **with written usage approval**: Microsoft, Ashoka, U.S. Department of State, and others.
- [ ] Speaker list: name, role, org and headshot (≥ 600×600).
- [ ] 12–24 curated Summit photos (≥ 2000px long edge), plus video links if any.

### WEB-074 · [Content] Confirm community destinations and social links
**Owner:** Brand · **Priority:** High · **Unblocks:** WEB-006, WEB-015, WEB-046, WEB-061
- [ ] WhatsApp Channel URL.
- [ ] "See Upcoming Sessions" destination.
- [ ] "Join the ScholarX Community / Subscribe" destination (newsletter tool vs. WhatsApp).
- [ ] Confirm the existing Instagram, Facebook and LinkedIn URLs are current.

### WEB-075 · [Content] Confirm next Bootcamp cohort details and FAQ answers
**Owner:** Product · **Priority:** High · **Unblocks:** WEB-035, WEB-036
- [ ] Cohort name, start date, duration, format, seats, price, application deadline.
- [ ] FAQ answers: eligibility (university students?), duration, cost, next start date.

---

## Appendix A: Suggested Sprint Plan (2 engineers, 1-week sprints)

| Sprint | Engineer A (Frontend / UX) | Engineer B (Full-stack / Platform) |
|---|---|---|
| **S1** | WEB-008 primitives, WEB-005 nav, WEB-011–013 | WEB-001–004, WEB-006, WEB-007, WEB-009, WEB-057 |
| **S2** | WEB-014–020 (Home), WEB-021–024 (About) | WEB-028 apply flow, WEB-029–033 (Bootcamp), WEB-038 |
| **S3** | WEB-025–027 (About), WEB-039–046 (Summit) | WEB-034–037 (Bootcamp), WEB-047–052 (Opportunities) |
| **S4** | WEB-053–056 (AI Search), WEB-058–061 (Contact UI), WEB-063–064 | WEB-060, WEB-065–068, WEB-062 coordination, WEB-069 release |

## Appendix B: Ticket Description Template (for future tickets)

```markdown
**Context**
Why this matters / what's broken. Link to the spec or copy doc.

**Scope**
- What's in. Files or modules expected to change.

**Out of scope**
- What's explicitly not in this ticket.

**Acceptance criteria**
- [ ] Observable, testable outcomes (EN + AR where applicable).

**Technical notes**
Constraints, risks, edge cases, rollback.
```
