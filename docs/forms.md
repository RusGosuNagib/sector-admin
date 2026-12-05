# Production forms

`forms.html` demonstrates client validation and the optional API submit pipeline.

## Submit to an API

```html
<form
  id="operatorForm"
  data-validate
  data-draft="true"
  data-endpoint="/api/operators"
  data-method="POST"
  novalidate>
```

On submit the client:

1. validates required/email/pattern fields;
2. builds a JSON payload (or `FormData` when a file is attached);
3. sends `Idempotency-Key`, `X-Request-Id` and `X-CSRF-Token`;
4. shows the loading state and upload progress;
5. maps `422` details back to fields;
6. shows retry for network/5xx failures;
7. clears the draft and dirty state on success.

A successful response can be empty, a resource or the standard envelope from
`docs/api.md`.

## 422 contract

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Some fields are invalid.",
    "details": {
      "fMail": ["Email is already registered"],
      "fCall": ["Callsign is taken"]
    }
  }
}
```

Keys are matched against `form.elements` (name or id). The client adds
`is-invalid`, `aria-invalid`, an error node and `aria-describedby`.

## Drafts and guards

- `data-draft="true"` stores non-password, non-file fields in localStorage after
  800 ms of inactivity.
- Drafts are restored after reload with a toast.
- Reset/discard/successful submit remove the draft.
- `beforeunload` warns while a form is dirty and not submitting.
- The existing discard modal protects in-page navigation.

## Uploads and cancellation

`Sector.api.upload(path, formData, { signal, idempotencyKey, onProgress })`
uses XMLHttpRequest so upload progress and abort work. Add `[data-upload-progress]`
markup to show a bar and `[data-upload-cancel]` to abort.

## Demo mode

Without `data-endpoint`, submit stays simulated in `app.js`: no network request
is made. This keeps the static template safe to use as a demo.
