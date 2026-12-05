# Global search / command palette

The topbar search is the same component used by `⌘K` / `Ctrl+K`.

## Configuration

```js
window.SECTOR_CONFIG = {
  search: {
    enabled: true,
    endpoint: "/api/search",
    debounce: 180,
    minLength: 2,
    limit: 8
  }
};
```

With `enabled: false` the palette searches local pages, actions, operators and
transactions only.

## Remote contract

`GET /api/search?q=settings&limit=8` returns either a grouped object or an array:

```json
{
  "data": {
    "pages": [{ "title": "Settings", "page": "settings", "meta": "Account" }],
    "operators": [{ "name": "K. VOSS", "code": "OP-0001" }],
    "transactions": [{ "id": "TRX-8432", "operator": "N. HAYASHI", "sector": "ORBITAL RELAY" }]
  },
  "meta": { "total": 3 }
}
```

Array items can use `type: "page" | "operator" | "transaction"` and normal
`title/meta/url` fields.

## Behaviour

- local results render immediately; remote results merge after debounce;
- stale requests are aborted with `AbortController`;
- page results are filtered by `Sector.auth.canPage`;
- operators/transactions require `records:read`;
- per-group limit and an overall error/offline hint;
- recent searches and recent pages are stored in localStorage;
- `Alt+Enter` pins the current query; pinned searches appear when the input is empty;
- running a result records the query and, for pages, the recent page;
- actions may define `confirm` and `run`; API actions should use `Idempotency-Key`;
- keyboard: arrows, Home/End, Enter, Escape, Alt+Enter.

## Accessibility

Input is a `combobox` with `aria-expanded`, `aria-controls`,
`aria-activedescendant`; results are `listbox`/`option`; groups use
`role="presentation"`; error/offline text is rendered inside the panel and
announced through the normal result flow.

## Storage keys

- `sector.search.recent` — up to 5 queries
- `sector.search.pinned` — up to 8 pinned queries
- `sector.search.pages` — up to 5 recent pages
