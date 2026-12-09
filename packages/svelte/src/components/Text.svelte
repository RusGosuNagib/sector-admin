<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { TextProps, TextTone } from "../types.js";

  let {
    as: Element = "p",
    tone = "default",
    size,
    mono = false,
    eyebrow = false,
    strong = false,
    nowrap = false,
    class: cls,
    children,
    ...rest
  }: TextProps = $props();

  const TONE_CLASS: Record<
    Exclude<TextTone, "default">,
    string
  > = {
    muted: "muted",
    dim: "dim",
    accent: "accent",
    ok: "ok",
    info: "info",
    warn: "warn",
    danger: "danger",
  };

  const composed = $derived(
    classNames(
      eyebrow ? "eyebrow" : undefined,
      tone !== "default" && TONE_CLASS[tone],
      size != null && `fs-${size}`,
      mono && "mono",
      strong && "strong",
      nowrap && "nowrap",
      cls
    )
  );
</script>

<!-- Typography primitive built from the template's utility classes
     (`.muted`, `.fs-12`, `.mono`, `.eyebrow`, …) — no new styles.
     `as` selects the rendered element (default `p`). -->
<svelte:element this={Element} class={composed} {...rest}>
  {@render children?.()}
</svelte:element>