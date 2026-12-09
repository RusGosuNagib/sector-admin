<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { AvatarProps, AvatarSize } from "../types.js";
  import Content from "./Content.svelte";

  let {
    initials,
    name,
    size = "md",
    round = false,
    class: cls,
    children,
    ...rest
  }: AvatarProps = $props();

  const SIZE_CLASS: Record<
    Exclude<AvatarSize, "md">,
    string
  > = {
    sm: "avatar--sm",
    lg: "avatar--lg",
    xl: "avatar--xl",
  };

  function deriveInitials(fullName: string): string {
    return fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]!.toUpperCase())
      .join("");
  }

  // initials prop > derived from name > snippet fallback.
  const content = $derived.by(() => {
    if (initials != null) return initials;
    if (name != null) return deriveInitials(name);
    return children;
  });
</script>

<!-- Initials avatar (`.avatar`), as used in tables and the user menu. -->
<span
  class={classNames(
    "avatar",
    size !== "md" && SIZE_CLASS[size],
    round && "avatar--round",
    cls
  )}
  {...rest}
>
  <Content value={content} />
</span>