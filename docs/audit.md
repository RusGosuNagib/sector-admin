# Phase 0 — Audit: Sector Admin → Sector UI

**Дата:** 2026-12-09
**Ветка:** `rebuild`
**Основание:** техническая спецификация `sector-ui-spec.md` (раздел 12, Phase 0)

Настоящий документ фиксирует фактический состав репозитория, лицензионные
ограничения, карту соответствия «исходный элемент → компонент» и план миграции.
Все данные получены инвентаризацией репозитория, а не из целевой спецификации.

---

## 1. Обзор репозитория

| Параметр | Значение |
|---|---|
| Продукт | Sector Admin — standalone HTML-шаблон (админ-панель) |
| Версия | 1.0.7 (`package.json`, `brand.json`) |
| Лицензия | MIT (`LICENSE`, © 2026 Sector UI contributors) |
| Runtime-зависимости | **отсутствуют** (no-dependencies шаблон) |
| Dev-зависимости | playwright, @axe-core/playwright, eslint, stylelint, html-validate |
| Сборка | `scripts/build.mjs` (упаковка dist), `scripts/serve.mjs` |
| Тесты шаблона | Playwright (30+ spec-файлов в `tests/`), axe-core a11y |
| Линтеры | ESLint, Stylelint, html-validate, content/security/budget checks |
| Node | >= 20.19.0 (`.nvmrc`: 22) |
| Деплой | GitHub Pages + Vercel (`vercel.json`, `_headers`, PWA `sw.js`) |

Вывод: шаблон production-ready, лицензионно чист (MIT), не имеет runtime-
зависимостей — перенос в компонентную библиотеку не наследует сторонний код.

## 2. Инвентаризация HTML-страниц (30)

### Core / навигация
| Страница | Назначение |
|---|---|
| `index.html` | Dashboard (KPI, графики, лента, статусные панели) |
| `pages.html` | Каталог страниц |
| `blank.html` | Пустой layout |
| `404.html`, `500.html`, `offline.html` | Состояния ошибок / offline |

### Data
| Страница | Назначение |
|---|---|
| `tables.html` | Таблицы, сортировка, пагинация |
| `charts.html` | Графики (canvas renderer) |
| `activity.html` | Activity log / timeline |
| `files.html` | File manager |
| `mail.html` | Mail (inbox, просмотр, compose) |
| `calendar.html` | Календарь |
| `board.html` | Kanban board |

### People / billing
| Страница | Назначение |
|---|---|
| `users.html`, `user.html` | User management, профиль пользователя |
| `profile.html` | Профиль текущего оператора |
| `invoices.html`, `invoice.html` | Billing: список и карточка счёта |
| `notifications.html` | Notifications center |

### Формы / авторизация
| Страница | Назначение |
|---|---|
| `forms.html` | Библиотека форм |
| `login.html`, `register.html` | Auth |
| `forgot.html`, `reset.html`, `lock.html` | Auth flow |

### Компоненты / стиль
| Страница | Назначение |
|---|---|
| `elements.html` | Базовые элементы (кнопки, бейджи, алерты, аватары…) |
| `components.html` | Компонентный слой 1 (панели, вкладки, модалки…) |
| `components-2.html` | Advanced lab (combobox, tree, virtual list, RTE…) |
| `components-3.html` | Course component layer |
| `settings.html` | Настройки (профиль, безопасность, интерфейс) |

Повторяющиеся блоки на всех страницах: app shell (`<sector-sidebar>`,
`<sector-topbar>`), page-head (crumbs + title + actions), панельная сетка,
footer. Это подтверждает целевые layout-компоненты спеки (`AppShell`,
`PageHeader`, …).

## 3. Инвентаризация CSS (16 файлов, ~13 600 строк)

| Файл | Строки | Роль | Пакет-получатель |
|---|---|---|---|
| `base.css` | 613 | **design tokens** (`:root`), reset, типографика, FX (glitch, hazard, led), utilities, reduced-motion/forced-colors | `tokens` (токены) + `styles` (остальное) |
| `layout.css` | 1609 | app shell, sidebar, topbar, dropdown, icon-btn, settings drawer, search | `styles` (shell-часть → phase 6) |
| `buttons.css` | 486 | `.btn`, `.icon-btn`, `.segmented`, `.btn-row` | `styles` |
| `forms.css` | 547 | `.field`, `.input`, `.select`, `.textarea`, `.check`, `.radio`, `.switch`, `.input-group`, `.dropzone` | `styles` |
| `overlays.css` | 212 | `.modal`, `.toast`, `[data-tip]` tooltip | `styles` |
| `data-display.css` | 716 | `.panel`, `.stat`, `.badge`, `.chip`, `.avatar`, `.table`, `.meter`, `.ring`, `.tabs`, `.skeleton`, `.empty-state`, `.feed`, `.kbd` | `styles` |
| `tables.css` | 240 | табличные расширения | `styles` |
| `themes.css` | 245 | light theme tokens + component overrides | `tokens` (токены) + `styles` (overrides) |
| `pages.css` | 1747 | page-specific (dashboard, mail, board…) | phase 6 (compositions) |
| `course.css` | 906 | course layer | вне scope библиотеки |
| `visual.css` | 1374 | Sector visual kit | phase 5 |
| `visual-hardware.css` | 1057 | hardware panels | phase 5 |
| `visual-modules.css` | 2161 | industrial modules | phase 5 |
| `components-2.css` | 1751 | advanced lab | phase 4 |
| `print.css` | 191 | print styles | `styles` (позже) |

Стилизация: нативный CSS + `@layer` + CSS custom properties, без
CSS-фреймворков — соответствует требованию 8.4 спеки. Префиксов
конфликтов нет: классы уникальны (`btn`, `panel`, …), для библиотеки
сохраняем те же классы (визуальная идентичность = источник истины).

## 4. Инвентаризация JS (17 модулей, ~13 000 строк)

| Модуль | Строки | Ответственность | Действие при миграции (16.2 спеки) |
|---|---|---|---|
| `app.js` | 3087 | монолит: sidebar, dropdowns, tabs, modals, toasts, tables, forms, search, settings, theme switch | **разделить**: поведение → компоненты адаптеров; не переносить как есть |
| `pages.js` | 1708 | page-specific demo logic | phase 6 (templates), не в ядро |
| `components-2.js` | 2281 | advanced lab | phase 4 |
| `data.js` | 969 | demo data + renderers | examples, не в библиотеку |
| `charts.js` | 1387 | canvas charts (line/bar/donut/gauge/spark/heatmap) | пакет `charts` (phase 4/7) |
| `i18n.js` | 689 | locale en/ru, форматирование дат/чисел/валют | `core` (контракты) + integrations |
| `api.js` | 337 | API client (bearer, retry, abort…) | пакет `integrations` (опционально) |
| `auth.js` | 392 | demo auth, sessions, RBAC (admin/supervisor/operator/viewer) | пакет `integrations` (опционально) |
| `realtime.js` | 175 | WebSocket/SSE/polling transport | пакет `integrations` (опционально) |
| `shell.js` | 322 | `<sector-sidebar>`, `<sector-topbar>` custom elements | phase 6 (AdminLayout) |
| `icons.js` | 131 | sprite, 71 иконок (Feather/Lucide geometry) | пакет `icons` (генерация из этого файла) |
| `dom.js` | 211 | DOM/format utilities | `core` (чистые утилиты) |
| `config.js` | 45 | SECTOR_CONFIG | `core` (типы конфигурации) |
| `observability.js` | 123 | hooks/metrics | integrations (позже) |
| `prefs.js` | 25 | pre-paint theme prefs | theme provider (phase 5/6) |
| `course.js` | 518 | course layer | вне scope |
| `visual.js` | 81 | visual kit demo | phase 5 |

Ключевой риск: `app.js` — god-модуль. Миграция только через извлечение
поведения в компоненты (controlled/uncontrolled API), без прямого переноса.

## 5. Design tokens (фактические, из `base.css`/`themes.css`)

Централизация подтверждена: все параметры уже собраны в CSS-переменных.

- **Surfaces:** `--bg #070809`, `--bg-2`, `--panel #0f1013`, `--panel-2`, `--panel-3`, `--ink #f2efe3`, `--muted`, `--dim`, `--dim-decor`
- **Strokes:** `--line #2e3036`, `--line-2`
- **Signal:** `--accent #ffc400`, `--accent-2 #ffe066` (+ soft/faint/line/wash/ink производные)
- **Статусы:** `--ok #c6f55a`, `--info #59d6ff`, `--warn #ff9f0a`, `--danger #ff4438` (каждый с soft/line/wash)
- **Type:** `--font-ui` (Chakra Petch), `--font-mono` (Share Tech Mono)
- **Layout:** `--sidebar-w 264px`, `--topbar-h 64px`, `--shadow`, `--cut 14px` (срезанные углы)
- **Z-index:** полная шкала `--z-local … --z-fx 999`
- **FX:** `--bg-grid`, scanlines (`body::after`), hazard-полосы (`.hazard`), glitch (`.glitch`), led (`.led`)

Тёмизация: `html[data-theme="light"]` + акцент-пресеты
`html[data-accent="cyan"|"red"|"green"]` (по умолчанию `yellow`).
`custom` акцент — через переопределение `--accent*` пользователем.
White-label: `brand.json` (name, subtitle, accent, version).

Расхождения со спекой (стартовые значения 6.2) — фактические токены
богатее (produced-варианты, z-шкала); используем фактические.

## 6. Сторонние ресурсы и лицензии

| Ресурс | Лицензия | Статус |
|---|---|---|
| Chakra Petch (400/500/600/700 woff2) | SIL OFL 1.1 | Bundled, `assets/fonts/`, тексты OFL рядом |
| Share Tech Mono (400 woff2) | SIL OFL 1.1 | Bundled |
| Icon geometry (71 иконок) | Feather MIT / Lucide (ISC-совместимо) | Требуется сохранение notice в `icons`-пакете |
| Остальной код | MIT | Проект |

Ограничений, блокирующих публикацию `sector-ui-*` пакетов, нет.
Обязательные действия: перенести `THIRD_PARTY_NOTICES.md`-совместимые
notice-файлы в `packages/icons` и `packages/styles` (шрифты).

## 7. Интерактивные сценарии (подтверждают функциональность для переноса)

- data-атрибутный API: `data-modal-open/close`, `data-toast-*`, `data-icon`,
  `data-i18n-auto`, `data-tabs`, `data-chart`, `data-live-kpi`, `data-dismiss`
- Custom elements: `<sector-sidebar>`, `<sector-topbar>` (shell.js)
- Theme/accent switcher + settings drawer + persist в `localStorage` (`sector.prefs`)
- Command palette (search) с группами и recent/pinned
- Таблицы: сортировка, пагинация, bulk-бар; realtime-транспорт; PWA (sw.js)
- A11y: focus-visible стили, reduced-motion, forced-colors, sr-only, axe-тесты

## 8. Карта соответствия «исходный элемент → компонент»

### 8.1 Base (P0) — подтверждены в шаблоне
| Элемент шаблона | Класс(ы) | Компонент |
|---|---|---|
| Кнопки | `.btn`, `.btn--primary/--ghost/--danger/--ok/--sm/--lg/--block/--loading/--icon` | `Button` |
| Icon-кнопки | `.icon-btn`, `.icon-btn--sm` | `IconButton` |
| Иконки | `.ico` + `data-icon` (71 шт.) | `Icon` + пакет `icons` |
| Бейджи | `.badge`, `.badge--danger/--muted` | `Badge` |
| Чипы | `.chip`, `.chip--accent/--ok/--warn/--danger/--info/--muted` | `Chip` |
| Аватары | `.avatar--sm/--lg/--xl/--round`, `.avatar-group` | `Avatar` |
| Разделители | `hr`, `.rule` | `Divider` |
| Загрузка | `.c2-spinner` (components-2) | `Spinner` (нужен свой стиль из styles) |
| Skeleton | `.skeleton` | `Skeleton` |
| Прогресс | `.meter`, `.meter__fill` (`--v`) | `Progress` |
| Круговой прогресс | `.ring` (`--v`, `--size`, `--ok/--info/--warn/--danger`) | `CircularProgress` |
| Tooltip | `[data-tip]` | `Tooltip` |
| Текст | `.mono/.dim/.muted/.accent/...`, `.eyebrow` | `Text` (+ utilities) |
| Панели | `.panel--bracket/--accent/--plain/--danger`, `.panel__head/__body/__foot` | `Panel` |
| KPI | `.stat`, `.stat--solid`, `.stat__*` | `Stat` |

### 8.2 Feedback (P0)
| Элемент | Компонент |
|---|---|
| `.alert--ok/--warn/--danger/--info` + `.alert__close` | `Alert` |
| `.toast-stack`, `.toast--ok/--warn/--danger`, `.toast__close/__action` | `Toast` + `ToastProvider`/`useToast` |
| `.empty-state` | `EmptyState` |
| `.modal*` | `Modal` |
| `.settings` (drawer) | `Drawer` |
| ErrorState/LoadingState/ConfirmDialog | композициям место в phase 2+ |

### 8.3 Forms (P0)
| Элемент | Компонент |
|---|---|
| `.field`, `.field__label/__hint/__error`, `.is-invalid` | `FormField` |
| `.input`, `.textarea`, `.select` | `Input`, `Textarea`, `Select` |
| `.input-group`, `.input-group__addon` | `InputGroup` |
| `.check`, `.check__box` | `Checkbox` |
| `.radio`, `.radio__box`, `.radio-card` | `Radio`, `RadioCard` |
| `.switch`, `.switch__track`, `.switch-row` | `Switch` |
| `.dropzone` | `Dropzone` (phase 4) |
| `.segmented` | `Segmented` |
| OTP/rating/date/color (components-2: `.c2-otp`, `.c2-rating`, `.c2-cal*`) | phase 4 |

### 8.4 Data display (P0/P1)
| Элемент | Компонент |
|---|---|
| `.table-wrap`, `.table`, сортировка/пагинация (tables.html, app.js) | `Table`/`DataTable` (phase 4) |
| `.feed` | `ActivityFeed` (phase 4) |
| `.tabs`, `.tab`, `.tab-panel` | `Tabs` |
| `.code-inline`, `.kbd`, `.term` | `CodeBlock`/`Terminal` (phase 4) |

### 8.5 Navigation (P1)
| Элемент | Компонент |
|---|---|
| sidebar/topbar (shell.js) | `Sidebar`, `Topbar`, `AppShell` (phase 6) |
| `.crumbs` | `Breadcrumbs` (phase 6) |
| `.dropdown*` | `Dropdown` |
| command palette (app.js, `.search*`) | `CommandPalette` (phase 4) |

### 8.6 Sector visual (P1) — phase 5
`visual.css`, `visual-hardware.css`, `visual-modules.css` (hud, hazard,
breach, brutal, terminal, control deck и т.д.) → категория «Sector
Visual Components» спеки 3.10. Инвентаризированы как классы
`.hud*`, `.breach*`, `.brutal*`, `.term*` и пр.

### 8.7 Чего в шаблоне НЕТ (не создавать без аудита — принцип 14.10)
`RichTextEditor` частично есть в components-2 (`.c2-rte`); `Map`,
`SignaturePad`, `ImageCropper`, `Carousel`, `Tour`, `Lightbox`,
`InfiniteScroll`, `VirtualList`, `SplitPane`, `CommentThread`, `Chat`
присутствуют только в components-2 lab — подтверждать отдельно при
переносе phase 4.

## 9. План миграции (зафиксированный)

| Phase | Содержание | Статус |
|---|---|---|
| 0 | Audit (этот документ) | ✅ выполнен |
| 1 | Monorepo: pnpm workspaces, `tokens`, `styles`, `icons`, `core`, сборка (tsup), CI | 🔄 в работе |
| 2 | Core components в `sector-ui-react` (эталонный адаптер, 16.1): Button, Badge, Chip, Avatar, Panel, Stat, Alert, Spinner, Skeleton, Progress, CircularProgress, Input, Textarea, Select, Checkbox, Radio, Switch, FormField, InputGroup, Tabs, Segmented, Dropdown, Tooltip, Modal, Drawer, Toast, Divider, Text, Icon | 🔄 в работе |
| 3 | Адаптеры Vue 3 / Svelte (parity Button → остальные), SSR-проверка | старт: scaffolds + Button |
| 4 | DataTable, DatePicker, Combobox, TreeView, Wizard, VirtualList, FilterBuilder, charts-пакет | plan |
| 5 | Sector visual kit (HUD/industrial), themes runtime, white-label | plan |
| 6 | Compositions/templates: Dashboard, User Management, Billing, Calendar, Kanban, Mail, File Manager, Settings, Auth | plan |
| 7 | Docs site, playground, visual regression, a11y audit, npm release | plan |

### Решения, зафиксированные аудитом
1. **Стandalone-шаблон не трогаем** (принцип 8): корень репозитория остаётся
   HTML-шаблоном; библиотека живёт в `packages/*` (pnpm workspaces).
   `npm pack` в корне не включает `packages/` (явный `files`).
2. **Единый источник классов:** React/Vue/Svelte рендерят ту же разметку и
   те же классы, что и шаблон → визуальная идентичность гарантирована (14.1).
3. **CSS-пакеты** (`tokens`, `styles`) распространяются как есть (без
   бандлера); JS-пакеты собираются tsup (ESM + CJS + d.ts, tree-shaking).
4. **Иконки** генерируются из `assets/js/icons.js` скриптом
   `scripts/extract-icons.mjs` (единый источник geometry).
5. **Дубли CSS** (шаблон ↔ packages/styles) временный: цель — phase 6+,
   когда build шаблона будет потреблять CSS из `@sector-ui/styles`.
6. **app.js не переносится** целиком; поведение извлекается в компоненты.

## 10. Риски

| Риск | Митигация |
|---|---|
| God-модуль `app.js` (3087 строк) | извлекать поведение по компонентам, покрыть тестами |
| Расхождение visual между адаптерами | общий CSS-пакет + visual regression (phase 7) |
| Дубли CSS шаблон/библиотека | sync-стратегия в phase 6 |
| SSR hydration (модалки, тултипы, порталы) | рендер порталов только после mount, тесты SSR |
| Лицензии шрифтов/иконок | notice-файлы в пакетах при публикации |