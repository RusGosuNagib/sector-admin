# Mount lifecycle

The template is multi-page, but partial updates and dynamic widgets still need a
single entry point.

```js
Sector.mount(container);
Sector.unmount(container);
```

## `mount(root)`

- applies `data-var` CSS variables;
- renders icons and i18n in the subtree;
- initializes new tables (`initTables`), forms (`initForms`) and charts
  (`Sector.charts.init`);
- re-applies RBAC visibility;
- dispatches `sector:mounted` (bubbles, `detail.root`).

All initializers are idempotent: tables/forms keep `__cp*Init` guards, charts
keep per-canvas state, so mounting twice does not duplicate listeners, tools or
data tables.

## `unmount(root)`

- clears table/form init guards;
- destroys charts: cancels RAF, disconnects observers, removes tooltip, data
  table, toolbar and live-region nodes;
- dispatches `sector:destroyed` (bubbles, `detail.root`).

Chart interaction listeners stay on the canvas, so re-mounting the same canvas
reuses them; new canvases get fresh listeners.

## Example

```js
const panel = document.createElement("section");
panel.innerHTML = `
  <div class="chart-box"><canvas data-chart="spark" data-values="1,2,3"></canvas></div>
`;
document.querySelector("main").appendChild(panel);

Sector.mount(panel);
panel.addEventListener("sector:mounted", () => console.log("ready"));

// later
Sector.unmount(panel);
panel.remove();
```

## Events

| Event | When |
| --- | --- |
| `sector:mounted` | after a subtree is initialized |
| `sector:destroyed` | after a subtree is released |

## Notes

- `Sector.ui.mount` and `Sector.ui.unmount` are aliases.
- `Sector.charts.init(root)` and `Sector.charts.destroy(canvas)` are public.
- Server tables continue to own their abort/request state; unmounting removes
  the markup and lets the browser dispose it.
- Use `Sector.mount` after AJAX/partial render instead of re-running page init.
