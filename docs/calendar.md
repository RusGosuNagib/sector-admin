# Calendar

`calendar.html` is a month view for maintenance windows, audits and operator events.

## Demo model

`SectorData.calendarEvents`:

```js
{ id: "EVT-02", title: "Quarterly audit", date: "2026-12-11", time: "10:30", type: "audit" }
```

Types: `maintenance`, `audit`, `meeting`. Events are persisted in
`sector.calendar` localStorage.

## UI

- Monday-first month grid, previous/next/today controls;
- today, selected and outside-month states;
- event chips in cells, day list and upcoming timeline;
- `New event` modal with title/date/time/type;
- print hides the shell and actions.

## API mapping

| Action | Suggested endpoint |
| --- | --- |
| List | `GET /calendar?from=&to=&type=` |
| Create | `POST /calendar` |
| Update | `PATCH /calendar/:id` |
| Delete | `DELETE /calendar/:id` |

Production should enforce timezone, conflict detection and role permissions on
the server. The demo uses local browser dates.

## Accessibility

Day cells are native buttons with date/event counts in `aria-label`; the grid is
a labelled `role="grid"` container. Keyboard users can tab through days; arrow
key navigation inside the grid is a future enhancement.
