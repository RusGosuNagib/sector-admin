# Sector UI — Sector Admin

**Live demo:** <https://rusgosunagib.github.io/sector-admin/>

Индустриальный киберпанк-шаблон админки на **vanilla HTML / CSS / JS** — без React/Vue/Svelte, без CSS-фреймворков, без сборщика и без runtime-зависимостей. Вдохновлён классическими admin-шаблонами, но с собственной визуальной системой: жёлтый сигнальный акцент на почти чёрном фоне, срезанные углы, hazard-полосы, сетка, сканлайны, HUD-элементы и моноширинные подписи.

**Zero-build рантайм.** Браузер открывает `.html` напрямую: нет `import`, `type="module"`, транспиляции и обязательной сборки. `npm run build` — опциональная упаковка `dist/` для хостинга. Все `devDependencies` (Playwright, axe, ESLint, Stylelint, html-validate) нужны только для тестов и линтеров.

**Без внешних запросов.** Шрифты, иконки и изображения лежат в репозитории; CDN и Google Fonts не используются. Страницы не обращаются в сеть, пока вы сами не включите API или realtime.

## Скриншоты

<p align="center">
  <img src="docs/screenshots/dashboard.jpg" width="49%" alt="Sector Admin dashboard">
  <img src="docs/screenshots/tables.jpg" width="49%" alt="Data registry table">
</p>
<p align="center">
  <img src="docs/screenshots/charts.jpg" width="49%" alt="Signal analytics charts">
  <img src="docs/screenshots/forms.jpg" width="49%" alt="Operator intake form">
</p>
<p align="center">
  <img src="docs/screenshots/activity.jpg" width="49%" alt="Activity feed">
  <img src="docs/screenshots/users.jpg" width="49%" alt="Users and roles">
</p>
<p align="center">
  <img src="docs/screenshots/billing.jpg" width="49%" alt="Billing and invoices">
  <img src="docs/screenshots/calendar.jpg" width="49%" alt="Operations calendar">
</p>
<p align="center">
  <img src="docs/screenshots/mail.jpg" width="49%" alt="Secure mail">
  <img src="docs/screenshots/board.jpg" width="49%" alt="Task board">
</p>
<p align="center">
  <img src="docs/screenshots/files.jpg" width="49%" alt="File storage">
  <img src="docs/screenshots/visual-kit.jpg" width="49%" alt="Visual Kit">
</p>
<p align="center">
  <img src="docs/screenshots/components-2.jpg" width="49%" alt="Components 2 advanced lab">
  <img src="docs/screenshots/components-3.jpg" width="49%" alt="Components 3 course layer">
</p>
<p align="center">
  <img src="docs/screenshots/page-index.jpg" width="49%" alt="Page index">
  <img src="docs/screenshots/settings-light.jpg" width="49%" alt="Light theme settings">
</p>
<p align="center">
  <img src="docs/screenshots/dashboard-mobile.jpg" width="24%" alt="Mobile dashboard">
</p>

## Нейминг

- UI-kit — **Sector UI**
- Шаблон — **Sector Admin**
- npm-пакет — `sector-ui`
- CSS-префикс — `sector-` или `sc-`
- Слоган — *Industrial cyberpunk admin interface*

---

## Библиотека компонентов — Sector UI

Этот шаблон — источник не только для статических страниц, но и для компонентной библиотеки **Sector UI**: та же разметка и CSS обёрнуты в адаптеры для React, Vue и Svelte. Шаблон остаётся источником истины визуальной идентичности; адаптеры не добавляют компонентов сверх тех, что есть в шаблоне.

Корень репозитория — pnpm-workspace; пакеты лежат в `packages/*`. Для библиотеки добавлены корневые скрипты `lib:build` и `lib:test`.

| Пакет | Назначение |
| --- | --- |
| `sector-ui-react` | React-адаптер (эталонная реализация) |
| `sector-ui-vue` | Vue 3-адаптер (Composition API, `v-model`) |
| `sector-ui-svelte` | Svelte 5-адаптер (runes, snippets) |
| `@sector-ui/tokens` | Дизайн-токены (CSS-переменные) |
| `@sector-ui/styles` | Бандл стилей шаблона |
| `@sector-ui/icons` | Инлайн SVG-иконки |
| `@sector-ui/core` | Общие типы и утилиты |

Все три адаптера экспортируют один набор из **39 компонентов**, поддерживают покомпонентный импорт (tree-shaking), ESM + декларации типов и SSR-safe. Стили подключаются атрибутами `data-theme` / `data-accent` на `<html>`; подробности — в README каждого пакета.

```bash
pnpm install          # из корня репозитория
pnpm add sector-ui-react   # или sector-ui-vue / sector-ui-svelte
pnpm add @sector-ui/styles # стили шаблона

pnpm lib:test         # прогнать тесты всех пакетов библиотеки
pnpm lib:build        # собрать все пакеты
```

> Статус: адаптеры готовы (Phase 3). Документация, локализация, white-label и примеры — поздние фазы (см. раздел «Планы» и [BACKLOG.md](BACKLOG.md)).

## Страницы

| Файл | Назначение |
| --- | --- |
| `index.html` | Dashboard: KPI, throughput-график, сектора, питание, матрица узлов, лента инцидентов |
| `tables.html` | Реестр данных: поиск, фильтр, сортировка, пагинация, массовый выбор |
| `charts.html` | Графики: line, bar, donut, gauges, sparklines, heatmap |
| `forms.html` | Формы: валидация по blur, маски, dropzone, счётчик bio, async-submit |
| `components.html` | UI-kit: кнопки, чипы, алерты, прогресс, табы, аккордеон, модалки, тосты |
| `components-2.html` | Advanced lab: combobox, tags, date range, wizard, tree, overlays, virtual list, filter builder, map |
| `components-3.html` | Course layer: reading progress, article/prose, code blocks, quiz, course progress, lesson nav, module card |
| `elements.html` | Visual Kit: 20 систем — HUD, брутализм, alert, глифы, баннеры, news/palette/brand/platform/welcome-модули, control deck и campaign |
| `profile.html` | Профиль оператора: таймлайн, скиллы, сессии, danger zone |
| `users.html` | Пользователи: поиск, роли, статусы, приглашения |
| `user.html` | Карточка пользователя: роль, сессии, активность, деактивация |
| `invoices.html` | Биллинг: счета, статусы, итоги, CSV |
| `invoice.html` | Печатный счёт: позиции, статус, print |
| `calendar.html` | Календарь: месяц, события, upcoming, создание |
| `mail.html` | Почта: inbox/sent, поиск, тред, compose |
| `board.html` | Kanban: задачи, приоритеты, drag/drop |
| `files.html` | Файлы: поиск, загрузка, удаление |
| `settings.html` | Настройки: профиль, безопасность, API-токены, уведомления, тема и язык |
| `activity.html` | Журнал аудита: фильтры, таблица, timeline и CSV |
| `notifications.html` | Центр уведомлений: группы, unread/read фильтры, mark-all и удаление |
| `login.html` | Экран авторизации (демо-вход → dashboard) |
| `404.html` | Страница ошибки с glitch-эффектом |
| `register.html` / `forgot.html` / `reset.html` / `lock.html` | Auth pack |
| `500.html` / `blank.html` | Error/blank starter |
| `offline.html` | PWA offline fallback |
| `pages.html` | Индекс всех страниц шаблона |

## Структура

```
.
├── index.html                  # dashboard
├── tables.html  charts.html  forms.html  components.html  components-2.html  components-3.html  elements.html
├── profile.html  users.html  user.html
├── invoices.html  invoice.html  calendar.html  mail.html  board.html  files.html
├── settings.html  activity.html  notifications.html
├── login.html  register.html  forgot.html  reset.html  lock.html
├── 404.html  500.html  blank.html  offline.html  pages.html
├── sw.js                       # service worker (PWA)
├── manifest.webmanifest  robots.txt  sitemap.xml
├── brand.json                  # white-label: имя, домен, цвета, иконки
├── budgets.json                # лимиты CSS/JS/страниц
├── _headers  vercel.json       # CSP и security headers для Netlify/Vercel
├── .nojekyll                   # GitHub Pages без Jekyll
├── .well-known/security.txt
├── package.json  package-lock.json
├── playwright.config.js  eslint.config.js  stylelint.config.js
├── .htmlvalidate.json  jsconfig.json  .editorconfig  .nvmrc
├── LICENSE  THIRD_PARTY_NOTICES.md  BACKLOG.md  CHANGELOG.md
├── docs/
│   ├── screenshots/            # JPG для README
│   ├── api.md  auth.md  auth-pages.md  tables.md  forms.md  lifecycle.md
│   ├── i18n.md  theming.md  search.md  users.md  billing.md  calendar.md
│   ├── mail.md  board-files.md  realtime.md  pwa.md  observability.md
│   ├── distribution.md  integrations.md  qa.md  security.md  a11y.md
│   ├── performance.md  github-pages.md  releases.md  npm.md  components-2.md  course.md
├── examples/api/               # mock JSON: dashboard, tables, charts, activity, notifications, operators
├── tests/                      # 49 Playwright-спецификаций + helpers.js
├── scripts/
│   ├── serve.mjs               # dev-сервер с gzip и security headers
│   ├── build.mjs               # dist/ + build.json
│   ├── brand.mjs               # генерация OG/иконок/manifest
│   ├── check-content.mjs       # content-lint
│   ├── check-budgets.mjs       # perf:check
│   ├── check-version.mjs       # release:check
│   └── security-check.mjs      # CSP/inline/security.txt
├── .github/workflows/ci.yml    # lint + tests, без деплоя
└── assets/
    ├── css/
    │   ├── base.css            # токены, reset, утилиты, z-index
    │   ├── layout.css          # каркас: sidebar, topbar, settings, auth
    │   ├── buttons.css         # кнопки, чипы, алерты, аватары, статы
    │   ├── data-display.css    # панели, прогресс, табы, timeline, terminal
    │   ├── tables.css          # таблицы, тулбары, пагинация
    │   ├── forms.css           # поля, селекты, switch, dropzone
    │   ├── overlays.css        # модалки, тосты, tooltips
    │   ├── pages.css           # стили конкретных страниц
    │   ├── themes.css          # light theme и white-label surfaces
    │   ├── print.css           # печать и @page
    │   ├── visual.css          # Visual Kit foundations
    │   ├── visual-modules.css  # Visual Kit batch 02–03
    │   └── visual-hardware.css # Visual Kit batch 04
    ├── js/
    │   ├── prefs.js            # раннее применение темы (без мигания)
    │   ├── icons.js            # инлайн SVG-иконки
    │   ├── dom.js              # DOM/focus/scroll-утилиты
    │   ├── config.js           # валюта, локаль, API/realtime/observability
    │   ├── api.js              # fetch-клиент, envelope, retry/abort
    │   ├── auth.js             # сессии, роли, guard, CSRF
    │   ├── realtime.js         # SSE/WebSocket/poll транспорт
    │   ├── observability.js    # ошибки, breadcrumbs, sampling
    │   ├── i18n.js             # Intl-форматирование и словарь EN/RU
    │   ├── data.js             # демо-данные и CRUD-адаптеры
    │   ├── shell.js            # общий app shell
    │   ├── app.js              # таблицы, формы, поиск, темы
    │   ├── pages.js            # settings / activity / notifications
    │   ├── components.js       # optional <sector-chart> / <sector-table>
    │   ├── visual.js           # replay-анимации Visual Kit
    │   └── charts.js           # canvas-графики без библиотек
    ├── img/
    │   ├── favicon.svg
    │   ├── og-cover.png
    │   ├── icon-192.png  icon-512.png  icon-maskable-512.png
    │   └── apple-touch-icon.png
    └── fonts/
        ├── chakra-petch-400.woff2  …  -700.woff2
        ├── share-tech-mono-400.woff2
        └── OFL-ChakraPetch.txt  OFL-ShareTechMono.txt
```

## Быстрый старт

Просто откройте `index.html` в браузере: страницы, JS, CSS и данные работают по `file://` без интернета. Один нюанс: Chromium блокирует загрузку локальных WOFF2 по CORS, поэтому на `file://` используется системный шрифт-фолбэк. Для оригинальной типографики и корректного service worker нужен локальный сервер.

Либо запустите локальный сервер:

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## Разработка и тесты

```bash
npm install
npm run build      # dist/ + build.json
npm run serve      # http://127.0.0.1:4173
PW_PORT=4180 npm test  # тесты на другом порту, если 4173 занят
npm test           # 267 Playwright-тестов
npm run test:a11y  # axe-аудит + проверки contrast/forced-colors/reduced-transparency
npm run lint       # HTML + CSS + JS + content-lint
npm run security:check # CSP, headers, security.txt
npm run perf:check     # CSS/JS/page budgets
npm run release:check  # version sync
npm run pack:check     # npm tarball preview
```

CI находится в `.github/workflows/ci.yml`: install → lint → Playwright Chromium → tests. Публикация — через ветку `gh-pages` (см. `docs/github-pages.md`), без deploy Actions. Dev-сервер отдаёт gzip и security headers; Lighthouse на dashboard/login: Performance 98/99, Accessibility 100.

## Что уже работает

- **Адаптивность**: off-canvas sidebar до 1180px, мобильные сетки и тулбары.
- **Появление**: 4 акцента (жёлтый / циан / красный / зелёный), сканлайны, фоновая сетка, отключение анимаций. Настройки сохраняются в `localStorage` (`sector.prefs`).
- **Данные**: единый `assets/js/data.js` для реестра, dashboard-лент, сессий и графиков; есть `load(url)`-адаптер для будущего API.
- **Таблицы**: client и server mode, URL/localStorage-состояние, debounce+abort, сортировка, page size, saved views, column visibility, CSV, empty/skeleton, bulk delete и undo.
- **Формы**: валидация, маски, dropzone, autosave-черновики, ID/key, 422-маппинг, multipart upload с progress/cancel и Retry.
- **Оверлеи**: модалки, тосты, dropdown-меню, tooltips, кастомные checkbox / radio / switch.
- **Графики**: собственный canvas-рендер с tooltip/crosshair, клавиатурой, скрытой data-таблицей, переключением серий из легенды, экспортом PNG/CSV и ленивым рендером через `IntersectionObserver`. Данные — в `assets/js/data.js` (`charts`).
- **Поиск и уведомления**: локальный + серверный поиск с debounce/abort, recent/pinned, RBAC-фильтрацией, error/offline fallback; непрочитанные уведомления с badge и counter.
- **Локализация**: EN/RU словари, `data-i18n`/`data-i18n-auto`, plurals, timezone, RTL-заготовка и переключатель в настройках.
- **Доступность**: контраст WCAG AA, видимый focus-visible, `forced-colors`, `prefers-contrast: more`, `prefers-reduced-transparency`; axe проходит с включённым `color-contrast` на основных страницах, Lighthouse Accessibility 100.
- **Шрифты**: 5 локальных WOFF2-сабсетов (~47 KB), `font-display: swap`, preload регулярных начертаний, OFL-лицензии; Google Fonts не используется.
- **Навигация**: сворачиваемый desktop-sidebar (icon rail), compact density, command palette (`⌘K`) с операторами и транзакциями.
- **Страницы**: settings, activity, notifications, users и user detail с локальным сохранением, CSV и общим состоянием badge.
- **API-слой**: `Sector.api` с envelope `{data,meta,requestId}`, retry/backoff, timeout/abort, auth-token и событиями 401/403/429; `SectorData.connect()` для ресурсных endpoint’ов.
- **Auth/RBAC**: опциональные сессии, роли admin/supervisor/operator/viewer, page guard, скрытие действий, CSRF и session expiry; по умолчанию выключено для демо.
- **Real-time demo**: обновление KPI и throughput series, pause/resume, остановка при скрытой вкладке.
- **Печать и PWA**: print.css, OG/Twitter, manifest, иконки, robots.txt, sitemap, service worker и offline fallback.
- **Темы**: system/dark/light, white-label `brand.json`, token API, генерация OG/иконок/manifest и проверка light-контраста.
- **Components 2**: отдельная лаборатория продвинутых элементов — searchable combobox, tags, date picker/range, stepper, OTP, password strength, rating, rich text, signature pad, image cropper, tree view, wizard, carousel, popover, context menu, bottom sheet, lightbox, tree table, virtual/infinite lists, inline edit, column resize, row grouping, filter builder, split panes, tour, cookie consent, chat, comment thread, map и canvas-плеер.
- **Course layer**: опциональные компоненты для курса — reading progress, article/prose, большие code blocks с копированием, quiz со состояниями, локальный прогресс, lesson nav и module card. Подключаются отдельными `course.css` / `course.js`.
- **Эксперименты**: view transitions, container queries, optional data Web Components и кастомный accent с проверкой контраста.
- **Иконки**: SVG-спрайт в `assets/js/icons.js`, без иконочных шрифтов и CDN.
- **Visual Kit**: `elements.html` — 20 систем: HUD-рамки и шкалы, брутализм, breach-alert, глифы, баннеры, slanted-hero, info/media/platform-модули, news & details, palette, brand split, welcome-терминал, control deck, warning system и start page. Всё на CSS/SVG.

## Кастомизация

### Цвета и токены

Все основные переменные — в начале `assets/css/base.css`:

```css
:root {
  --bg: #070809;
  --panel: #0f1013;
  --ink: #f2efe3;
  --accent: #ffc400;
  --accent-2: #ffe066;
  --ok: #c6f55a;
  --info: #59d6ff;
  --warn: #ff9f0a;
  --danger: #ff4438;
}
```

Пресеты акцента переопределяют `--accent*` через `[data-accent="cyan|red|green"]`. Чтобы добавить свой, продублируйте блок и добавьте кнопку в разметку drawer'а:

```html
<button class="swatch" style="--sw:#b26bff" data-accent-set="violet"></button>
```

и CSS:

```css
[data-accent="violet"] {
  --accent: #b26bff;
  --accent-2: #d9b8ff;
  --accent-soft: rgba(178, 107, 255, .12);
  --accent-line: rgba(178, 107, 255, .34);
  --accent-ink: #0a0a0a;
}
```

### Бренд

Логотип — инлайн-SVG в `.brand` на каждой странице. Название и подпись:

```html
<span class="brand__text"><strong>SECTOR</strong><small>ADMIN SYSTEM</small></span>
```

### Новая страница

Скопируйте любой внутренний файл, замените `<main class="content">…</main>`, обновите `title`, активный пункт меню (`is-active` + `aria-current="page"`) и добавьте ссылку в sidebar на всех страницах.

### Шрифты

Шрифты лежат локально в `assets/fonts/` и подключены через `@font-face` в `base.css`:

- `Chakra Petch` 400/500/600/700 — интерфейс и заголовки;
- `Share Tech Mono` 400 — метки, цифры, технические подписи.

Используется latin-сабсет, `font-display: swap` и `preload` только для регулярных начертаний. Лицензии OFL лежат рядом со шрифтами.

## JS API

Все модули собраны в единый namespace `window.Sector`:

```js
Sector.icons.render(root?)              // inline SVG
Sector.charts.render(canvas, animate?)  // canvas-график; tooltip, таблица и экспорт создаются автоматически
Sector.data.renderAll()                 // реестр, ленты, сессии
Sector.data.load("/api/dashboard")      // адаптер данных
Sector.dom.$ / $$ / on / debounce
Sector.dom.formatMoney / formatDate
Sector.dom.lockScroll / trapFocus
Sector.ui.openModal / closeModal
Sector.ui.openSettings / closeSettings
Sector.toast(...)                       // ok | danger | warn | accent
Sector.prefs.get()
Sector.shell.nav
Sector.shell.renderNotifications()    // перерисовать колокольчик и счётчик
Sector.i18n.locale / currency
Sector.i18n.t("key", vars)
Sector.i18n.formatMoney / formatDate / formatClock / formatRelativeTime
Sector.i18n.apply(root?)                // применить data-i18n
Sector.api.get/post/patch/configure        // API-клиент
Sector.auth.login / logout / can / guard  // сессии и RBAC
Sector.mount / unmount                    // динамические блоки
Sector.charts.init / destroy              // графики
Sector.realtime.connect / pause / resume  // SSE/WS/poll
Sector.observe.capture / breadcrumb        // error reporting
SectorData.connect("/api")               // ресурсная загрузка
SectorData.load("/api/dashboard")        // единый payload/envelope
Sector.live.tick / start / stop         // demo telemetry
Sector.components                      // <sector-chart> / <sector-table>
```

Старые алиасы `SectorIcons`, `SectorCharts`, `SectorData` и `sectorToast` сохранены для совместимости.

Разметка графика:

```html
<canvas data-chart="line" data-set="throughput-24h" aria-label="Throughput chart"></canvas>
<canvas data-chart="bar"  data-set="load-bar"></canvas>
<canvas data-chart="donut" data-set="mix"></canvas>
<canvas data-chart="spark" data-values="10,14,12,18,17,22"></canvas>
<canvas data-chart="heat"  data-set="heat"></canvas>
```

## Security headers

Строгий CSP уже применяется dev-сервером и лежит готовым конфигом для хостингов:

- `_headers` — Netlify / Cloudflare Pages;
- `vercel.json` — Vercel;
- `scripts/serve.mjs` — локальный preview.

Политика не использует `unsafe-inline`:

```text
default-src 'self'; script-src 'self'; style-src 'self';
img-src 'self' data:; font-src 'self'; connect-src 'self';
manifest-src 'self'; base-uri 'self'; form-action 'self';
frame-ancestors 'none'; object-src 'none'
```

Дополнительно отдаются `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `X-Frame-Options: DENY` и `Cross-Origin-Opener-Policy: same-origin`.

Для nginx:

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
add_header X-Frame-Options "DENY" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
```

Инлайновые `style`-атрибуты заменены на `data-var`, значения применяются из `app.js`; инлайновых скриптов и `<style>` нет.

**Формы демонстрационные.** Submit в `forms.html` и `login.html` имитируется таймером в `app.js`; данные никуда не отправляются. Перед подключением к реальному API добавьте серверную валидацию, CSRF-защиту, rate limiting и хранение секретов вне клиента.

## Заметки

- Шаблон не использует фреймворки и сборщики — удобно натягивать на любой бэкенд (Laravel, Django, Rails, Express, статический хостинг).
- Все данные демонстрационные. Подключение API — `Sector.data.load(url)` и замена данных в `assets/js/data.js`.
- Демо-названия и локации (Neon District, Corporate Zone, Industrial Zone, Orbital Relay) вымышлены и не связаны с существующими брендами.
- Иконки — stroke-SVG 24×24, текущий цвет через `currentColor`.
- Поддерживаются актуальные Chrome / Edge / Firefox / Safari. `:has()` используется для radio-карточек и требует современный браузер.

## Лицензии

- Код шаблона — [MIT](LICENSE).
- Шрифты — SIL Open Font License 1.1 (Chakra Petch, Share Tech Mono), файлы и OFL-лицензии лежат в `assets/fonts/`.
- Иконки — визуальный язык Feather (MIT) и Lucide (ISC).

Полные тексты лицензий и copyright-уведомления — в [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Планы

Технический бэклог, известный техдолг и порядок работ (строго по нумерации) — в [BACKLOG.md](BACKLOG.md). Production parity — секции P4–P6, пункты 34–58.

## Референсы

Визуальное направление собрано по собственному мудборду (HUD-панели, industrial caution, красный неон, монохромный брутализм). Исходные изображения в шаблон не входят.

---

Лицензия кода — MIT. Шрифты распространяются по лицензии SIL Open Font License.
