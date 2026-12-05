# Task board and file storage

## Board

`board.html` renders three kanban columns: Backlog, In progress, Done.

- `SectorData.tasks` entries: `{ id, title, status, priority, assignee, due }`.
- Drag-and-drop between columns, plus keyboard move buttons on each card.
- `New task` modal adds to Backlog.
- Changes persist in `sector.tasks`.

API mapping:

| Action | Endpoint |
| --- | --- |
| List | `GET /tasks?status=&assignee=` |
| Create | `POST /tasks` |
| Move/update | `PATCH /tasks/:id { status }` |
| Delete | `DELETE /tasks/:id` |

## Files

`files.html` is a demo file manager.

- `SectorData.files`: `{ id, name, type, size, owner, at }`.
- Search by name/owner/type, upload metadata, delete.
- Metadata persists in `sector.files`; actual bytes are not uploaded.
- Upload input accepts any file in the demo; production should validate MIME and size and use the authenticated upload endpoint.

API mapping:

| Action | Endpoint |
| --- | --- |
| List | `GET /files?q=&type=` |
| Upload | `POST /files` (multipart, progress) |
| Delete | `DELETE /files/:id` |
| Download | `GET /files/:id/content` |

Production requirements: virus scanning, MIME allow-list, size limits, signed URLs, per-tenant access checks and audit logging.
