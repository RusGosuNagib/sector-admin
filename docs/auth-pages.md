# Auth and error page pack

Additional pages:

- `register.html` — account request form;
- `forgot.html` — recovery link request;
- `reset.html` — new passphrase form;
- `lock.html` — unlock a locked session;
- `500.html` — safe internal error page;
- `blank.html` — starter screen.

All auth pages share `.auth-simple`, the brand mark and the same form styles.
They are public pages for the auth guard (`register/forgot/reset/lock/500/blank`).

Forms use `data-auth-demo` and `data-auth-redirect`; submit validates, shows a
toast and redirects. Replace this with `Sector.auth`/API calls in production.

`500.html` intentionally exposes no stack trace or internal path. `blank.html`
is a minimal starting point for new screens.
