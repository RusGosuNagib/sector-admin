# Changelog

All notable changes to Sector UI / Sector Admin are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Visual Kit page with 20 original motif systems.
- Collapsible desktop sidebar and comfortable/compact density modes.
- Full command palette with pages, actions, operators and transactions.
- Settings, activity-log and notification-center pages with local persistence.
- EN/RU shell dictionary, runtime language switch and custom accent color picker.
- Live dashboard telemetry with pause/resume and reduced-motion support.
- Print stylesheet, Open Graph/Twitter metadata, web manifest, icons, robots.txt and sitemap.xml.
- Cross-document view transitions, container queries and optional `<sector-chart>` / `<sector-table>` prototypes.
- Versioned API client with envelope unwrapping, retries, abort/timeout, auth and error events; `SectorData.connect()` and contract fixtures.
- Optional auth/RBAC layer with session expiry, page guards, role-based visibility and CSRF support.
- Server-mode table with API pagination/sort/filter, abortable searches, saved views, column visibility and bulk delete.
- Production form pipeline with JSON/multipart submit, idempotency, 422 mapping, upload progress and autosaved drafts.
- Public mount/unmount lifecycle for dynamic tables, forms and charts, with idempotent initialization.
- Complete EN/RU admin translations, plural rules, timezone support and translation audit.
- Light theme, white-label brand config and a Playwright-based brand asset generator.
- Server-side command palette with abortable search, RBAC filtering, recent/pinned queries and offline fallback.
- User directory and detail pages with invitations, role editing, deactivation and last-admin protection.
- Billing register and printable invoice detail with status updates, totals and CSV.
- Operations calendar with month navigation, event creation, day list and print.
- Secure mail inbox with folders, search, threads, compose and local persistence.
- Kanban board with drag/keyboard moves and a demo file manager.
- Register/forgot/reset/lock, 500 and blank starter pages.
- Realtime SSE/WebSocket/poll transport with reconnect, dedupe and visibility pause.
- Service worker with offline page, versioned cache and stale-while-revalidate assets.
- Sanitized observability hooks with breadcrumbs, sampling and optional collector endpoint.
- Zero-dependency production build with dist packaging, hashes and build metadata.
- Backend integration recipes for Express, Laravel, Django, Rails and Supabase.
- Optional Firefox/WebKit Playwright matrix and QA release gates.
- security.txt, security-check script and production security documentation.
- WCAG 2.2 audit notes, performance budgets and release documentation.
- Release version check, npm package preparation, provenance and CDN docs.
- Human-readable page index and link coverage test for every shipped page.
- Components 2 lab: combobox, tags, date range, wizard, trees, overlays, data tools, map and canvas player.
- Components 3 course layer: reading progress, article/prose, code blocks, quiz states, local progress, lesson nav and module cards.
- Light theme preset accents (cyan/red/green) now override the default tokens and keep AA contrast.
- Fix empty color-token swatches on the components page and constrain sparkline canvases.
- Highlight Components 2/3 in the sidebar by matching page ids.
- Shared web-component app shell (sidebar, topbar, settings, footer).
- Single demo data layer for transactions, operators, incidents, sessions, notifications and chart datasets.
- Unified `window.Sector` namespace with shared DOM, focus, scroll and formatting utilities.
- Layered, split CSS architecture with z-index and status-color tokens.
- Component styles split into buttons, data-display, tables, forms and overlays.
- Visual Kit styles split into foundations, modules and hardware.
- JSDoc public API and `jsconfig.json` for editor support.
- Playwright smoke, interaction, shell, data, table, form, chart, search, i18n, performance, security, print, PWA, component and accessibility tests, including WCAG contrast checks.
- Table URL state, debounced search, CSV export, page sizes, empty/loading states and undoable bulk delete.
- Form masks, blur validation, dropzone with MIME/size checks, live bio counter, async submit with retry and discard confirmation.
- Chart tooltips, keyboard navigation, legend toggles, PNG/CSV export, hidden data tables and viewport-aware rendering.
- Command-palette search across pages and actions, unread notification model with mark-all/individual read and a live badge/counter.
- Locale-aware dates, clocks, numbers, currency and relative times with system-locale detection, `?lang=` override and an EN/RU message dictionary.
- WCAG AA contrast tokens, `forced-colors`, `prefers-contrast: more`, `prefers-reduced-transparency` and unclipped focus-visible outlines.
- Self-hosted latin WOFF2 subsets for Chakra Petch and Share Tech Mono, removing the Google Fonts dependency and enabling offline use.
- Strict CSP without inline styles, security hardening headers, Netlify/Vercel configs and nginx documentation.
- Content lint for third-party brands and non-`.example` demo domains, wired into the lint pipeline and CI.
- HTML, CSS and JavaScript linting.
- GitHub Actions CI workflow.

### Changed

- Project branding moved from the working title to **Sector UI / Sector Admin**.
- Demo names, locations and companies replaced with neutral fictional content.
- Overlay handling centralized with focus traps, inert background and scroll lock.

### Fixed

- Modal and settings drawer focus management.
- Toast live regions and error announcements.
- Form error associations, table `aria-sort` and keyboard tabs.
- Clipboard copy fallback when the Clipboard API is unavailable.

## [1.0.7] — 2026-12-05

### Added

- Initial static admin template: dashboard, tables, charts, forms, components, profile, login and 404.
- Canvas charts without external chart libraries.
- Appearance drawer with four accent presets and visual-effect toggles.
- Responsive shell with off-canvas sidebar.

### Security

- Removed third-party franchise references from demo content.
- Added third-party notices for fonts and icon geometry.
