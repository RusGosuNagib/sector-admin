# Course layer — Components 3

`components-3.html` is an optional showcase for course UI. It is not part of the
admin core and does not introduce new colors or dependencies.

```
assets/css/course.css   # @layer components
assets/js/course.js     # reading progress, TOC, copy, quizzes, progress
components-3.html       # working component gallery
```

All styles use the existing tokens: `--accent`, `--accent-soft`, `--panel`,
`--panel-2`, `--line`, `--ink`, `--muted`, `--ok`, `--danger`, `--font-ui`,
`--font-mono`, `--cut`.

## Components

| Component | Classes | Behaviour |
| --- | --- | --- |
| Reading progress | `.readbar`, `.readbar__fill`, `.readbar--bottom`, `.is-complete` | fixed 2px bar; rAF scroll math; `aria-valuenow`; reduced motion disables the transition |
| Article / prose | `.article`, `.article__head`, `.article__layout`, `.article__toc`, `.prose` | 68–76ch column, sticky TOC, mobile `<details>`, `scroll-margin-top` on headings |
| Code block | `.code-block`, `--lines`, `--scroll`, `.code-block__copy` | language label, copy + fallback, line numbers via CSS counters, inner scroll |
| Quiz | `.quiz`, `.quiz__option`, `.quiz__mark`, `.quiz__result`, `.quiz__explanation` | single radio, multiple checkbox, result + explanation, `aria-live`, localStorage |
| Quiz states | `.is-selected`, `.is-correct`, `.is-wrong`, `.is-revealed` | icon + text, not color only; wrong inputs get `aria-invalid` |
| Course progress | `[data-course-progress]`, `.bar`, `[data-course-complete]` | localStorage, `course:progress` event, reset with confirm, module sync |
| Lesson nav | `.lesson-nav`, `.lesson-link`, `.lesson-link__num/__text/__state` | two-line clamp, active/done/locked states, mobile `<details>` |
| Module card | `.module-card`, `.lesson-list`, `.panel__foot` | nested lesson list, module bar/count, project link |

## JavaScript API

```js
Sector.course.init();        // idempotent bootstrap for the page

document.addEventListener("course:progress", (event) => {
  console.log(event.detail); // { done, total, percent }
});

document.addEventListener("course:quiz", (event) => {
  console.log(event.detail); // { id, selected, correct }
});
```

Custom properties set by JS: `--v` on `.readbar__fill` and `.bar__fill`.

## Storage

| Key | Value |
| --- | --- |
| `sector.course.progress` | array of completed lesson ids |
| `sector.course.quiz.<id>` | `{ selected: number[], ok: boolean }` |

Storage failures are swallowed: the page keeps working without persistence.

## Accessibility

- one `h1` on the page; demo article uses `h2` + `h3`;
- `role="progressbar"` with text counts next to bars;
- fieldset/legend, native radios/checkboxes, visible focus;
- code pre receives `tabindex="0"` when scrollable;
- result and copy status use `aria-live="polite"`;
- icons are paired with text (Верно / Неверно / Правильный ответ).

## Print

TOC, copy buttons, readbar and progress actions are hidden; article and code
blocks expand to the full width.

## Testing

```bash
PW_PORT=4180 npx playwright test tests/components3.spec.js
```

The page is also covered by smoke, overflow and axe audits in both themes.
