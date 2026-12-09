<script lang="ts">
  import { onDestroy } from "svelte";
  import { classNames, createId } from "@sector-ui/core";
  import { createFocusTrap } from "../focusTrap.js";
  import type { ModalProps } from "../types.js";
  import Content from "./Content.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    open = $bindable(false),
    onOpenChange,
    title,
    description,
    footer,
    wide = false,
    closeOnBackdrop = true,
    closable = true,
    labelledBy,
    class: cls,
    children,
  }: ModalProps = $props();

  const EXIT_MS = 220;
  const autoId = createId("modal");
  const titleId = $derived(labelledBy ?? `${autoId}-title`);

  let modalEl = $state<HTMLElement | null>(null);
  let boxEl = $state<HTMLElement | null>(null);
  // Two-phase mount: the content appears without `.is-open`, then the class
  // is added on the next frame so the CSS open transition plays. `mounted`
  // starts false, so the server render and the hydration pass stay empty.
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

  // Portal strategy: render in place, then move the node into
  // `document.body` (the stylesheet positions `.modal` fixed, so the move
  // is layout-neutral). Reactive branch closes remove the node cleanly;
  // onDestroy handles the unmount case, which Svelte 5 does not clean up
  // for nodes moved outside the component tree.
  $effect(() => {
    if (!mounted) return;
    const el = modalEl;
    if (el != null && el.parentElement !== document.body) {
      document.body.appendChild(el);
    }
  });

  onDestroy(() => {
    modalEl?.remove();
  });

  $effect(() => {
    if (!mounted) return;
    const box = boxEl;
    if (box == null) return;
    return createFocusTrap(box, { onClose: () => setOpen(false) });
  });
</script>

<!-- Modal dialog (`.modal > .modal__box`), moved into `document.body`
     after mount (SSR-safe). Escape + focus trap + focus restoration
     included; the open/close CSS transition is preserved via the two-phase
     mount. `bind:open` wires the state two-way. -->
{#if mounted}
  <!-- Escape is handled by the focus trap (document-level keydown), so the
       backdrop click has a keyboard path even though the backdrop itself is
       a plain div; tabindex="-1" lets the trap focus the dialog when it
       contains no focusable children. -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div
    bind:this={modalEl}
    tabindex="-1"
    class={classNames("modal", wide && "modal--wide", visible && "is-open")}
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    onclick={(event) => {
      if (closeOnBackdrop && event.target === event.currentTarget) {
        setOpen(false);
      }
    }}
  >
    <div bind:this={boxEl} class={classNames("modal__box", cls)}>
      {#if title != null || description != null || closable}
        <div class="modal__head">
          <div>
            {#if title != null}
              <h2 id={titleId}><Content value={title} /></h2>
            {/if}
            {#if description != null}
              <p><Content value={description} /></p>
            {/if}
          </div>
          {#if closable}
            <IconButton
              icon="close"
              label="Close"
              onclick={() => setOpen(false)}
            />
          {/if}
        </div>
      {/if}
      <div class="modal__body">{@render children?.()}</div>
      {#if footer != null}
        <div class="modal__foot"><Content value={footer} /></div>
      {/if}
    </div>
  </div>
{/if}