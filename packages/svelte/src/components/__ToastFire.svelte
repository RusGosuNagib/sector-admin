<script lang="ts">
  // Test-only harness: a button that fires a toast through useToast().
  // Rendered WITHOUT a provider by the "throws outside provider" test.
  import { useToast } from "../useToast.js";
  import type { ToastOptions } from "../contexts.js";

  let {
    options = { message: "hello" },
    label = "fire",
  }: {
    options?: ToastOptions;
    label?: string;
  } = $props();

  const { toast } = useToast();
</script>

<button type="button" onclick={() => toast(options)}>{label}</button>
