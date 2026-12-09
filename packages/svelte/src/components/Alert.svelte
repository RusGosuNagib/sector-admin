<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { IconName } from "@sector-ui/icons";
  import type { AlertProps, AlertTone } from "../types.js";
  import Content from "./Content.svelte";
  import Icon from "./Icon.svelte";

  let {
    tone = "default",
    title,
    icon,
    dismissible = false,
    onDismiss,
    class: cls,
    children,
    ...rest
  }: AlertProps = $props();

  const TONE_CLASS: Record<
    Exclude<AlertTone, "default">,
    string
  > = {
    ok: "alert--ok",
    warn: "alert--warn",
    danger: "alert--danger",
    info: "alert--info",
  };

  const TONE_ICON: Record<AlertTone, IconName> = {
    default: "info",
    ok: "check",
    warn: "alert-triangle",
    danger: "alert-circle",
    info: "info",
  };
</script>

<!-- Inline alert banner (`.alert`). -->
<div
  class={classNames(
    "alert",
    tone !== "default" && TONE_CLASS[tone],
    cls
  )}
  {...rest}
>
  <Icon name={icon ?? TONE_ICON[tone]} />
  <div>
    {#if title != null}
      <strong><Content value={title} /></strong>
    {/if}
    {@render children?.()}
  </div>
  {#if dismissible}
    <button type="button" class="alert__close" aria-label="Dismiss" onclick={onDismiss}>
      <Icon name="close" />
    </button>
  {/if}
</div>