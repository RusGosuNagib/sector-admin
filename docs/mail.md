# Secure mail

`mail.html` is an internal demo inbox with folders, search, threads and compose.

## Model

```js
{
  id: "MSG-01",
  folder: "inbox", // inbox | sent
  from: "N. HAYASHI",
  subject: "Relay maintenance window",
  preview: "…",
  body: "…",
  at: "2026-12-06T…",
  unread: true,
  starred: false
}
```

Demo messages persist in `sector.mail` localStorage. Opening an unread thread
marks it read; star and delete update the same store.

## API mapping

| Action | Suggested endpoint |
| --- | --- |
| Inbox | `GET /mail?folder=inbox&q=` |
| Thread | `GET /mail/:id` |
| Send | `POST /mail` + `Idempotency-Key` |
| Read/star | `PATCH /mail/:id` |
| Delete | `DELETE /mail/:id` |

Server should enforce participant permissions, attachments MIME limits, audit
logging and per-user folders.

## UI

- folders with unread/sent counters;
- search across sender, subject, preview and body;
- thread panel with Star/Delete;
- compose modal adds to Sent;
- responsive 3-column → 2-column → stacked layout.

## Accessibility

Messages are native buttons; thread actions are labelled buttons; modal uses the
shared focus trap. Search is a labelled input.
