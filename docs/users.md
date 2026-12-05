# Users and roles

Pages:

- `users.html` — directory, filters, invite modal, deactivate, CSV export.
- `user.html?id=USR-…` — profile, role editor, sessions, activity, danger zone.

## Demo storage

The demo keeps users in `SectorData.users` and persists changes to
`sector.users` in localStorage. Invite, role change and deactivation survive a
reload. Activity and sessions are demo data.

## API mapping

For production wire the same actions to:

| Action | Suggested endpoint |
| --- | --- |
| List/filter | `GET /users?q=&role=&status=&page=&pageSize=` |
| Detail | `GET /users/:id` |
| Invite | `POST /users/invite` |
| Change role | `PATCH /users/:id { role }` |
| Deactivate | `PATCH /users/:id { status: "inactive" }` |
| Sessions | `GET /users/:id/sessions` |
| Audit | `GET /users/:id/activity` |

Server must enforce:

- only `admin`/authorized roles can invite or change roles;
- the last active administrator cannot be demoted or deactivated;
- invitations are idempotent (`Idempotency-Key`);
- role changes and deactivations are audit-logged;
- deactivation revokes sessions/tokens.

## UI rules

- role filters: admin / supervisor / operator / viewer;
- status filters: active / inactive;
- role chips use accent/info/ok/muted tokens;
- `data-user-deactivate` buttons are hidden for inactive users;
- the detail page redirects to `users.html` when the id is missing.

## Accessibility

The directory is a native table with row links and labelled icon buttons. The
invite dialog uses the shared focus trap, Escape and backdrop close. Role editor
uses the existing radio-card pattern with keyboard support.

## Next steps

When the API layer for users lands, replace the localStorage persistence in
`data.js` with `Sector.api` calls and keep the same events
(`sector:users`) so both pages update without reload.
