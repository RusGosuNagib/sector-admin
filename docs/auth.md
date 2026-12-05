# Authentication and RBAC

`assets/js/auth.js` provides a framework-agnostic auth layer. It is **disabled by default** so the demo pages stay directly accessible. Enable it in `assets/js/config.js`:

```js
window.SECTOR_CONFIG = {
  auth: {
    enabled: true,
    loginUrl: "/api/auth/login",
    refreshUrl: "/api/auth/refresh",
    logoutUrl: "/api/auth/logout",
    ttl: 30 * 60 * 1000,
    persist: false // false = sessionStorage, true = localStorage
  }
};
```

If `loginUrl` is empty, the bundled demo adapter accepts any non-empty operator ID and passphrase after a short delay.

## Session shape

```js
{
  token: "…",
  user: { name: "K. VOSS", initials: "KV", role: "supervisor" },
  role: "supervisor",
  expiresAt: 1796512000000
}
```

The client normalizes `accessToken`, `expiresIn` and nested `user.role` when a backend uses a different response.

## Roles

| Role | Pages | Permissions |
| --- | --- | --- |
| `admin` | all | `*` |
| `supervisor` | dashboard, tables, charts, activity, forms, components, visual, profile, settings, notifications | read/write/delete records, settings, notifications |
| `operator` | dashboard, tables, charts, activity, forms, profile, notifications, components, visual | read/write records, notifications |
| `viewer` | dashboard, tables, charts, profile, components, visual | read records |

Override the role map with `Sector.auth.configure({ roles })` if needed.

## Page guard

Every page with `<body data-page="…">` is checked before the shell initializes:

- unauthenticated → `login.html?next=<current-path>`;
- role without page access → `index.html` plus `sector:auth-forbidden`;
- login page with a valid session → `next` or `index.html`.

`next` is restricted to same-origin relative paths without `//`.

## Markup hooks

```html
<a href="forms.html" data-requires-role="admin supervisor">Forms</a>
<button data-requires-permission="records:delete">Purge</button>
<span data-auth-name>K. VOSS</span>
<span data-auth-role>ADMIN</span>
<a href="login.html" data-logout>Log out</a>
```

`Sector.auth.applyVisibility(root)` also hides navigation links that the current role cannot open. It runs after shell rendering and can be called after partial updates.

## API

```js
await Sector.auth.login({ operator: "OP-0001", passphrase: "…" });
await Sector.auth.refresh();
await Sector.auth.logout();

Sector.auth.isAuthenticated();
Sector.auth.session();
Sector.auth.role();
Sector.auth.can("records:write");
Sector.auth.canPage("settings");
Sector.auth.csrfToken();
```

## Events

| Event | When |
| --- | --- |
| `sector:auth-changed` | login/logout succeeded |
| `sector:auth-expired` | session expired |
| `sector:auth-forbidden` | role cannot open the page |

The topbar and sidebar user labels update from `data-auth-name` / `data-auth-role`.

## CSRF

For cookie-based sessions, inject a token into:

```html
<meta name="csrf-token" content="…">
```

or set a `csrf_token` cookie. `Sector.api` automatically adds `X-CSRF-Token` to POST/PUT/PATCH/DELETE requests.

## Storage and security

- Token is kept in memory and mirrored to `sessionStorage` by default.
- `persist: true` switches to `localStorage`; use it only for low-risk internal tools.
- Prefer HttpOnly/SameSite cookies for production and keep the bearer token in memory.
- Never put long-lived secrets in client storage.
- Server must enforce roles independently; UI hiding is not authorization.
- Session expiry is checked every 30 seconds and on load.

## Backend contract

The login endpoint should return `{ token, user, expiresIn }` or the same shape inside a `{ data }` envelope. Refresh returns a new session. Logout may return `204`.

See `docs/api.md` for envelopes, retries and error handling.
