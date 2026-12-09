import { createRawSnippet, type Snippet } from "svelte";

/**
 * Test-only helpers (plain functions are NOT valid snippets for
 * `{@render}` — Svelte calls snippets with a DOM anchor).
 */

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Build a children snippet that renders the given text. */
export function textSnippet(text: string): Snippet {
  return createRawSnippet(() => ({
    render: () => `<span>${escapeHtml(text)}</span>`,
  }));
}