<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { DividerProps } from "../types.js";

  let { class: cls, ...rest }: DividerProps = $props();
</script>

<!-- Horizontal rule (`.rule`), the template's section divider. -->
<div class={classNames("rule", cls)} {...rest}></div>