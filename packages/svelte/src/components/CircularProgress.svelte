<script lang="ts">
  import { clamp, classNames } from "@sector-ui/core";
  import type { CircularProgressProps, RingTone } from "../types.js";
  import Content from "./Content.svelte";

  let {
    value,
    valueLabel,
    label,
    tone = "default",
    large = false,
    size,
    class: cls,
    style: styleAttr,
    ...rest
  }: CircularProgressProps = $props();

  const TONE_CLASS: Record<
    Exclude<RingTone, "default">,
    string
  > = {
    ok: "ring--ok",
    danger: "ring--danger",
    info: "ring--info",
    warn: "ring--warn",
  };

  const v = $derived(clamp(value, 0, 100));
  // `--v` drives the conic gradient; `--size` the diameter. User style
  // is appended last so it wins ties.
  const ringStyle = $derived.by(() => {
    const parts = [`--v: ${v}`];
    if (size != null) parts.push(`--size: ${size}`);
    if (styleAttr) parts.push(styleAttr);
    return parts.join("; ");
  });
</script>

<!-- Conic-gradient progress ring (`.ring > .ring__inner`). -->
<div
  {...rest}
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={v}
  class={classNames(
    "ring",
    tone !== "default" && TONE_CLASS[tone],
    large && "ring--lg",
    cls
  )}
  style={ringStyle}
>
  <div class="ring__inner">
    <strong>
      {#if valueLabel != null}
        <Content value={valueLabel} />
      {:else}
        {v}%
      {/if}
    </strong>
    {#if label != null}
      <small><Content value={label} /></small>
    {/if}
  </div>
</div>