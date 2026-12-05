# Table component

There are two modes:

- **client** (default) — rows are in the HTML and filtering/paging happens in the browser;
- **server** — rows come from an API with pagination, sorting and filters.

## Server mode

```html
<div data-table-wrap>
  <input data-table-search>
  <select data-table-filter>…</select>
  <select data-table-size>…</select>
  <div data-table-views></div>
  <input data-table-view-name>
  <button type="button" data-table-view-save>Save view</button>
  <div data-table-columns></div>

  <div data-table-loading hidden>…skeleton…</div>
  <div class="table-wrap">
    <table
      id="registryTable"
      data-table
      data-table-mode="server"
      data-endpoint="/api/transactions"
      data-page-size="8">
      <thead>
        <tr>
          <th data-sort="id">ID</th>
          <th data-sort="operator">Operator</th>
          <th data-sort="amount">Amount</th>
          <th data-sort="status">Status</th>
          <th data-sort="date">Timestamp</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>
  <div data-table-empty hidden>No records</div>
  <div data-table-count></div>
  <div data-table-pager></div>
  <div data-bulk>
    <span data-bulk-count>0</span>
    <button type="button" data-bulk-clear>Clear</button>
    <button type="button" data-bulk-delete>Delete</button>
  </div>
</div>
```

The endpoint must return the envelope from `docs/api.md`:

```json
{
  "data": [{ "id": "TRX-1", "operator": "K. VOSS", "sector": "NEON DISTRICT", "amount": 1200, "status": "complete", "date": "2026-12-05T15:02" }],
  "meta": { "page": 1, "pageSize": 8, "total": 1284, "totalPages": 161 }
}
```

## Behaviour

- search is debounced (`180 ms`), stale requests are aborted;
- sorting uses `data-sort` fields and `aria-sort`;
- URL state: `q`, `status`, `sort`, `dir`, `page`, `size`;
- localStorage keeps the last view and saved views per table;
- saved views store page size, sort, query and status; applying a view resets to page 1;
- column visibility is stored per table and applied after every server render;
- bulk delete sends `DELETE <endpoint>/<id>` for each selected row;
- export writes the current page to CSV with BOM;
- loading, empty and error states are rendered without layout jumps;
- server mode keeps the DOM small: only the current page is rendered, so 10k+ datasets are handled by pagination instead of a giant table.

## Client mode

Omit `data-table-mode`. Rows stay in the table and are filtered/sorted/paginated locally. See `tables.html` for the demo.

## Column order

Column order is defined by the order of `<th>` cells in the markup (or by server-side rendering). Visibility is toggled by the generated checkboxes in `[data-table-columns]`.
