<script lang="ts">
  import { onDestroy } from "svelte";
  import { classNames, createId } from "@sector-ui/core";
  import { createFocusTrap } from "../focusTrap.js";
  import type { DrawerProps } from "../types.js";
  import Content from "./Content.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    open = $bindable(false),
    onOpenChange,
    eyebrow,
    title,
    head,
    closable = true,
    labelledBy,
    class: cls,
    children,
  }: DrawerProps = $props();

  const EXIT_MS = 260;
  const autoId = createId("drawer");
  const titleId = $derived(labelledBy ?? `${autoId}-title`);

  let backdropEl = $state<HTMLElement | null>(null);
  let asideEl = $state<HTMLElement | null>(null);
  // Two-phase mount (see Modal): content appears without `.is-open`, then
  // the class is added on the next frame so the slide-in transition plays.
  let mounted = $state(false);
  let visible = $state(false);

  function setOpen(next: boolean) {
    open = next; // write-through: `bind:open` propagates to the parent
    onOpenChange?.(next);
  }

  $effect(() => {
    if (open) {
      mounted = true;
      const raf = requestAnimationFrame(() => {
        visible = true;
      });
      return () => cancelAnimationFrame(raf);
    }
    visible = false;
    const timer = setTimeout(() => {
      mounted = false;
    }, EXIT_MS);
    return () => clearTimeout(timer);
  });

  // The stylesheet reveals the backdrop via `body.settings-open`.
  $effect(() => {
    if (!mounted) return;
    document.body.classList.add("settings-open");
    return () => document.body.classList.remove("settings-open");
  });

  // Portal strategy: render in place, then move both nodes into
  // `document.body` (backdrop first, so the aside stacks above it).
  // Reactive branch closes remove the nodes cleanly; onDestroy handles the
  // unmount case, which Svelte 5 does not clean up for nodes moved outside
  // the component tree.
  $effect(() => {
    if (!mounted) return;
    if (backdropEl != null && backdropEl.parentElement !== document.body) {
      document.body.appendChild(backdropEl);
    }
    if (asideEl != null && asideEl.parentElement !== document.body) {
      document.body.appendChild(asideEl);
    }
  });

  onDestroy(() => {
    backdropEl?.remove();
    asideEl?.remove();
  });

  $effect(() => {
    if (!mounted) return;
    const aside = asideEl;
    if (aside == null) return;
    return createFocusTrap(aside, { onClose: () => setOpen(false) });
  });
</script>

<!-- Right-side settings drawer (`.settings` + `.settings-backdrop`),
     mirroring the template's appearance panel. Moved into `document.body`
     after mount (SSR-safe), Escape + focus trap + focus restoration, and
     toggles `body.settings-open` (which the stylesheet uses to reveal the
     backdrop). `bind:open` wires the state two-way. -->
{#if mounted}
  <div
    bind:this={backdropEl}
    class="settings-backdrop"
    aria-hidden="true"
    onclick={() => setOpen(false)}
  ></div>
  <!-- The template's appearance panel is `<aside role="dialog">` (see
       shell.js); Escape is handled by the focus trap, so the dialog has a
       keyboard path. -->
  <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
  <aside
    bind:this={asideEl}
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    aria-hidden={visible ? undefined : true}
    class={classNames("settings", visible && "is-open", cls)}
  >
    {#if head != null}
      <Content value={head} />
    {:else}
      <div class="settings__head">
        <div>
          {#if eyebrow != null}
            <p class="eyebrow eyebrow--accent"><Content value={eyebrow} /></p>
          {/if}
          {#if title != null}
            <h2 id={titleId}><Content value={title} /></h2>
          {/if}
        </div>
        {#if closable}
          <IconButton
            icon="close"
            label="Close settings"
            onclick={() => setOpen(false)}
          />
        {/if}
      </div>
    {/if}
    <div class="settings__body">{@render children?.()}</div>
  </aside>
{/if}