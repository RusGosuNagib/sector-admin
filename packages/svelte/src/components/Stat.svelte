<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { IconName } from "@sector-ui/icons";
  import type { StatProps } from "../types.js";
  import Content from "./Content.svelte";
  import IconGlyph from "./IconGlyph.svelte";

  let {
    label,
    value,
    icon,
    delta,
    solid = false,
    spark,
    class: cls,
    ...rest
  }: StatProps = $props();

  const DELTA_ICON: Record<"up" | "down", IconName> = {
    up: "arrow-up",
    down: "arrow-down",
  };

  // "flat" (or missing) direction gets neither a class nor an icon.
  const dirClass = $derived.by(() => {
    const dir = delta?.direction;
    return dir === "up" || dir === "down" ? dir : undefined;
  });
  const deltaIcon = $derived(
    dirClass != null ? DELTA_ICON[dirClass] : undefined
  );
</script>

<!-- KPI statistic card (`.stat`), as used on the dashboard. -->
<article class={classNames("stat", solid && "stat--solid", cls)} {...rest}>
  <div class="stat__top">
    <span class="stat__label"><Content value={label} /></span>
    {#if icon}
      <span class="stat__icon"><IconGlyph name={icon} /></span>
    {/if}
  </div>
  <p class="stat__value"><Content value={value} /></p>
  {#if delta}
    <p class={classNames("stat__delta", dirClass)}>
      {#if deltaIcon}
        <span class="ico"><IconGlyph name={deltaIcon} /></span>
      {/if}{" "}
      <Content value={delta.text} />{" "}
      {#if delta.compare != null}
        <span class="stat__cmp"><Content value={delta.compare} /></span>
      {/if}
    </p>
  {/if}
  {#if spark}
    <div class="stat__spark">{@render spark()}</div>
  {/if}
</article>