<script lang="ts">
  import { onDestroy, setContext } from "svelte";
  import type { Snippet } from "svelte";
  import { classNames, createId } from "@sector-ui/core";
  import type { IconName } from "@sector-ui/icons";
  import {
    TOAST_KEY,
    type ToastApi,
    type ToastOptions,
    type ToastTone,
  } from "../contexts.js";
  import Icon from "./Icon.svelte";

  let { children }: { children?: Snippet } = $props();

  interface ToastRecord {
    id: string;
    options: ToastOptions;
    leaving: boolean;
  }

  const TONE_ICON: Record<ToastTone, IconName> = {
    default: "info",
    ok: "check",
    warn: "alert-triangle",
    danger: "alert-circle",
  };

  const EXIT_MS = 220;
  const DEFAULT_DURATION = 4600;

  let records = $state<ToastRecord[]>([]);
  let stackEl = $state<HTMLElement | null>(null);
  // Timers are imperative bookkeeping, not reactive state.
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  function removeNow(id: string) {
    records = records.filter((record) => record.id !== id);
  }

  function dismiss(id: string) {
    const autoKey = `${id}:auto`;
    const auto = timers.get(autoKey);
    if (auto != null) {
      clearTimeout(auto);
      timers.delete(autoKey);
    }
    records = records.map((record) =>
      record.id === id ? { ...record, leaving: true } : record
    );
    timers.set(
      `${id}:exit`,
      setTimeout(() => removeNow(id), EXIT_MS)
    );
  }

  function toast(input: ToastOptions | string): string {
    const options = typeof input === "string" ? { message: input } : input;
    const id = createId("toast");
    records = [...records, { id, options, leaving: false }];
    const duration = options.duration ?? DEFAULT_DURATION;
    if (duration > 0) {
      timers.set(
        `${id}:auto`,
        setTimeout(() => dismiss(id), duration)
      );
    }
    return id;
  }

  setContext<ToastApi>(TOAST_KEY, { toast, dismiss });

  $effect(() => {
    const pending = timers;
    return () => pending.forEach((timer) => clearTimeout(timer));
  });

  // Portal strategy: render in place, then move the stack into
  // `document.body` (the stylesheet positions `.toast-stack` fixed).
  // Reactive branch closes remove the node cleanly; onDestroy handles the
  // unmount case, which Svelte 5 does not clean up for nodes moved outside
  // the component tree.
  $effect(() => {
    if (stackEl == null) return;
    if (stackEl.parentElement !== document.body) {
      document.body.appendChild(stackEl);
    }
  });

  onDestroy(() => {
    stackEl?.remove();
  });
</script>

<!-- Provides the toast stack (`.toast-stack`) and the `useToast()` API.
     Wrap your app (or a subtree) once; the stack is moved into
     `document.body` after mount (SSR-safe). -->
{@render children?.()}
{#if records.length > 0}
  <div
    bind:this={stackEl}
    class="toast-stack"
    role="status"
    aria-live="polite"
    aria-atomic="false"
  >
    {#each records as record (record.id)}
      {@const tone = record.options.tone ?? "default"}
      <div
        class={classNames(
          "toast",
          tone !== "default" && `toast--${tone}`,
          record.leaving && "is-leaving"
        )}
        role={tone === "danger" ? "alert" : undefined}
      >
        <Icon name={TONE_ICON[tone]} />
        <div>
          <strong>{record.options.title ?? "System notice"}</strong>
          <p>{record.options.message}</p>
          {#if record.options.actionLabel != null}
            <button
              type="button"
              class="toast__action"
              onclick={() => {
                record.options.onAction?.();
                dismiss(record.id);
              }}
            >
              {record.options.actionLabel}
            </button>
          {/if}
        </div>
        <button
          type="button"
          class="toast__close"
          aria-label="Dismiss"
          onclick={() => dismiss(record.id)}
        >
          <Icon name="close" />
        </button>
      </div>
    {/each}
  </div>
{/if}