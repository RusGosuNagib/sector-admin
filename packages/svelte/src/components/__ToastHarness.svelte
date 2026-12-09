<script lang="ts">
  // Test-only harness: ToastProvider wrapping a single fire button.
  import ToastProvider from "./ToastProvider.svelte";
  import ToastFire from "./__ToastFire.svelte";
  import type { ToastOptions } from "../contexts.js";

  let {
    options = { message: "hello" },
    label = "fire",
  }: {
    options?: ToastOptions;
    label?: string;
  } = $props();
</script>

<ToastProvider>
  <ToastFire {options} {label} />
</ToastProvider>
