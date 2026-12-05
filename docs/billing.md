# Billing and invoices

Pages:

- `invoices.html` — register, status filters, totals, CSV, create draft.
- `invoice.html?id=…` — printable document, line items, status update.

## Demo model

`SectorData.invoices` entries:

```js
{
  id: "INV-2402",
  client: "NEON DISTRICT",
  email: "accounts@neon-district.example",
  status: "pending", // draft | pending | paid | overdue
  issuedAt: "2026-12-05T…",
  dueAt: "2026-12-12T…",
  currency: "USD",
  items: [{ description: "Telemetry archive", qty: 1, unit: 5200 }]
}
```

Totals are `sum(qty * unit)`. The demo persists invoices in `sector.invoices`
localStorage.

## API mapping

| Action | Suggested endpoint |
| --- | --- |
| List | `GET /invoices?q=&status=&page=&pageSize=` |
| Detail | `GET /invoices/:id` |
| Create draft | `POST /invoices` + `Idempotency-Key` |
| Update status | `PATCH /invoices/:id { status }` |
| Export | `GET /invoices/export.csv` |

Production notes:

- store money in minor units (integer cents) and format with `Intl`;
- calculate taxes and totals on the server;
- enforce status transitions (draft → pending → paid; overdue via policy);
- audit every status change;
- never trust client-calculated totals.

## Print

`invoice.html` already uses `assets/css/print.css`: shell, actions and toasts are
hidden, tables repeat headers and the document is white. `Print` calls
`window.print()`. A server-side PDF endpoint can replace it later.

## Demo creation

`New invoice` asks for a client name and creates a zero-line draft in the
browser, then opens the detail page. This is intentionally a demo flow.
