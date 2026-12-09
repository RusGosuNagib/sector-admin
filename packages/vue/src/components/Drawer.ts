import { defineComponent, h, onScopeDispose, ref, Teleport, watch } from "vue";
import { classNames, createId, isBrowser } from "@sector-ui/core";
import { CONTENT_TYPES } from "../types.js";
import { useFocusTrap } from "../composables/useFocusTrap.js";
import { IconButton } from "./IconButton.js";

const EXIT_MS = 260;

/**
 * Right-side settings drawer (`.settings` + `.settings-backdrop`),
 * mirroring the template's appearance panel. Teleported after mount,
 * Escape + focus trap + focus restoration, and toggles `body.settings-open`
 * (which the stylesheet uses to reveal the backdrop).
 *
 * `v-model:open` binds the open state. `eyebrow`, `title` and `head`
 * accept slots or props; a `head` replaces the default head entirely.
 */
export const Drawer = defineComponent({
  name: "SectorDrawer",
  // Teleport root: no automatic attr fallthrough (parity with the React
  // adapter); `className` targets the aside.
  inheritAttrs: false,
  props: {
    /** Controlled open state (`v-model:open`). */
    open: { type: Boolean, default: false },
    /** Accent eyebrow above the title (`.eyebrow--accent`). */
    eyebrow: { type: CONTENT_TYPES },
    /** Heading rendered as `h2` inside `.settings__head`. */
    title: { type: CONTENT_TYPES },
    /** Replaces the default head entirely (eyebrow/title/close ignored). */
    head: { type: CONTENT_TYPES },
    /** Show the close button (default true; ignored when `head` is set). */
    closable: { type: Boolean, default: true },
    /** Override the auto-generated `aria-labelledby` target. */
    labelledBy: { type: String },
    /** Extra classes on the aside. */
    className: { type: String },
  },
  emits: ["update:open"],
  setup(props, { emit, slots }) {
    const baseId = createId("drawer");
    const titleId = props.labelledBy ?? `${baseId}-title`;
    const asideRef = ref<HTMLElement | null>(null);
    const mounted = ref(props.open);
    const visible = ref(false);

    let rafId = 0;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;

    watch(
      () => props.open,
      (open) => {
        if (!isBrowser()) return;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (exitTimer) {
          clearTimeout(exitTimer);
          exitTimer = undefined;
        }
        if (open) {
          mounted.value = true;
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            visible.value = true;
          });
        } else {
          visible.value = false;
          exitTimer = setTimeout(() => {
            exitTimer = undefined;
            mounted.value = false;
          }, EXIT_MS);
        }
      },
      { immediate: true }
    );

    // The stylesheet reveals the backdrop via `body.settings-open`.
    watch(
      mounted,
      (isMounted) => {
        if (isBrowser()) {
          document.body.classList.toggle("settings-open", isMounted);
        }
      },
      { immediate: true }
    );
    onScopeDispose(() => {
      if (rafId) cancelAnimationFrame(rafId);
      if (exitTimer) clearTimeout(exitTimer);
      if (isBrowser()) document.body.classList.remove("settings-open");
    });

    useFocusTrap(asideRef, {
      active: mounted,
      onClose: () => emit("update:open", false),
    });

    return () => {
      if (!mounted.value || !isBrowser()) return null;

      const head = slots.head?.() ?? props.head;
      const eyebrow = slots.eyebrow?.() ?? props.eyebrow;
      const title = slots.title?.() ?? props.title;

      return h(Teleport, { to: "body" }, [
        h("div", {
          class: "settings-backdrop",
          onClick: () => emit("update:open", false),
          "aria-hidden": "true",
        }),
        h(
          "aside",
          {
            ref: asideRef,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": titleId,
            "aria-hidden": visible.value ? undefined : "true",
            class: classNames(
              "settings",
              visible.value && "is-open",
              props.className
            ),
          },
          [
            head != null
              ? head
              : h("div", { class: "settings__head" }, [
                  h("div", {}, [
                    eyebrow != null
                      ? h("p", { class: "eyebrow eyebrow--accent" }, eyebrow)
                      : null,
                    title != null ? h("h2", { id: titleId }, title) : null,
                  ]),
                  props.closable
                    ? h(IconButton, {
                        icon: "close",
                        label: "Close settings",
                        onClick: () => emit("update:open", false),
                      })
                    : null,
                ]),
            h("div", { class: "settings__body" }, slots.default?.()),
          ]
        ),
      ]);
    };
  },
});