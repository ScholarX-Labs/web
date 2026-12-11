# ScholarX Bilingual Terminology Glossary (`en` / `ar`)

This glossary is the single source of truth for consistent English and Arabic copy across `scholar-x.org`. All translators, engineers, and reviewers should follow these conventions when editing `src/messages/en/*.json` and `src/messages/ar/*.json`.

---

## 1. Brand & Core Tagline

| English | Arabic | Rule |
| :--- | :--- | :--- |
| **ScholarX** | **اسكولار اكس** | Use `اسكولار اكس` in Arabic prose; keep `ScholarX` in URLs and technical identifiers. |
| **Discover. Prepare. Achieve.** | **اكتشف. استعد. أنجز.** | Exact three-word brand tagline across Hero, Footer, About, and Contact. |
| **ScholarX Opportunities** | **فرص اسكولار اكس** | Name of the curated opportunity database. |
| **ScholarX AI Search** | **البحث الذكي من اسكولار اكس** | Short nav label: `البحث الذكي`. |
| **Scholarship Bootcamp** | **معسكر المنح الدراسية** | Short nav label: `المعسكر`. |
| **ScholarX Summit** | **قمة اسكولار اكس** | Short nav label: `القمة`. |

---

## 2. Opportunity & Program Terminology

| English | Arabic | Notes |
| :--- | :--- | :--- |
| Opportunity / Opportunities | فرصة / الفرص | Always use `فرصة` / `الفرص` consistently (avoid mixing with `منحة` when referring to the broader landscape). |
| Scholarship / Scholarships | منحة دراسية / المنح الدراسية | Academic funding opportunities. |
| Fellowship / Fellowships | زمالة / الزمالات | Leadership, research, or professional fellowships. |
| Exchange / Exchanges | برنامج تبادل / برامج التبادل | Cultural and academic exchange programs. |
| **Erasmus+** | **Erasmus+** | **Keep in Latin script** in Arabic copy as an international brand name. |
| European Solidarity Corps (ESC) | فيلق التضامن الأوروبي | Translate full name in Arabic. |
| Fully Funded | ممولة بالكامل | Standard funding badge copy. |
| Partially Funded | ممولة جزئياً | Standard funding badge copy. |
| Motivation Letter | خطاب الدافع | Consistent across Bootcamp and Opportunities. |
| Personal Statement | البيان الشخصي | Consistent across Bootcamp curriculum. |
| CV | السيرة الذاتية (CV) | Include `(CV)` on first reference for clarity. |

---

## 3. Partner Names Kept in Latin Script

The following external organization names remain in Latin script in Arabic copy unless an official Arabic name is universally standard:
- `Microsoft`
- `Ashoka`
- `Erasmus+`
- `U.S. Department of State` → `وزارة الخارجية الأمريكية` (official Arabic name)

---

## 4. Technical i18n & RTL Rules

- **Dates**: Never hardcode translated dates in JSON. Store ISO `YYYY-MM-DD` dates in `src/config/site-content.ts` and format via `next-intl`'s `getFormatter().dateTime(...)` (e.g., `20 July 2027` / `٢٠ يوليو ٢٠٢٧`).
- **Numbers**: Format metrics via `Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US")`.
- **Logical CSS**: Use Tailwind logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) and `rtl:rotate-180` on directional arrows/chevrons.
- **Locale Preservation**: Always import `Link` from `@/lib/i18n/navigation` in public components (enforced by ESLint `no-restricted-imports`).
- **Key Parity**: Run `pnpm i18n:check` and `pnpm i18n:validate-routes` before every merge.
