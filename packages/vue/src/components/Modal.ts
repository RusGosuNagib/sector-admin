import { defineComponent, h, onScopeDispose, ref, Teleport, watch } from "vue";
import { classNames, createId, isBrowser } from "@sector-ui/core";
import { CONTENT_TYPES } from "../types.js";
import { useFocusTrap } from "../composables/useFocusTrap.js";
import { IconButton } from "./IconButton.js";

const EXIT_MS = 220;

/**
 * Modal dialog (`.modal > .modal__box`), teleported into `document.body`
 * after mount (SSR-safe). Escape + focus trap + focus restoration included;
 * the open/close CSS transition is preserved via a two-phase mount.
 *
 * `v-model:open` binds the open state (`update:open` carries the next
 * value). `title`, `description` and `footer` accept slots or props.
 */
export const Modal = defineComponent({
  name: "SectorModal",
  // Teleport root: no automatic attr fallthrough (the React adapter's
  // Modal takes no DOM attrs either); `className` targets the box.
  inheritAttrs: false,
  props: {
    /** Controlled open state (`v-model:open`). */
    open: { type: Boolean, default: false },
    /** Heading rendered as `h2` inside `.modal__head`. */
    title: { type: CONTENT_TYPES },
    /** Muted description under the heading. */
    description: { type: CONTENT_TYPES },
    /** Actions row (`.modal__foot`), e.g. Cancel/Confirm buttons. */
    footer: { type: CONTENT_TYPES },
    /** Wider box preset (`.modal--wide`). */
    wide: { type: Boolean, default: false },
    /** Close when the backdrop is clicked (default true). */
    closeOnBackdrop: { type: Boolean, default: true },
    /** Show the close button in the head (default true). */
    closable: { type: Boolean, default: true },
    /** Override the auto-generated `aria-labelledby` target. */
    labelledBy: { type: String },
    /** Extra classes on `.modal__box`. */
    className: { type: String },
  },
  emits: ["update:open"],
  setup(props, { emit, slots }) {
    const baseId = createId("modal");
    const titleId = props.labelledBy ?? `${baseId}-title`;
    const boxRef = ref<HTMLElement | null>(null);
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

    onScopeDispose(() => {
      if (rafId) cancelAnimationFrame(rafId);
      if (exitTimer) clearTimeout(exitTimer);
    });

    useFocusTrap(boxRef, {
      active: mounted,
      onClose: () => emit("update:open", false),
    });

    return () => {
      if (!mounted.value || !isBrowser()) return null;

      const title = slots.title?.() ?? props.title;
      const description = slots.description?.() ?? props.description;
      const footer = slots.footer?.() ?? props.footer;
      const showHead = title != null || description != null || props.closable;

      return h(Teleport, { to: "body" }, [
        h(
          "div",
          {
            class: classNames(
              "modal",
              props.wide && "modal--wide",
              visible.value && "is-open"
            ),
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": titleId,
            onClick: (event: MouseEvent) => {
              if (
                props.closeOnBackdrop &&
                event.target === event.currentTarget
              ) {
                emit("update:open", false);
              }
            },
          },
          [
            h(
              "div",
              { ref: boxRef, class: classNames("modal__box", props.className) },
              [
                showHead
                  ? h("div", { class: "modal__head" }, [
                      h("div", {}, [
                        title != null ? h("h2", { id: titleId }, title) : null,
                        description != null ? h("p", {}, description) : null,
                      ]),
                      props.closable
                        ? h(IconButton, {
                            icon: "close",
                            label: "Close",
                            onClick: () => emit("update:open", false),
                          })
                        : null,
                    ])
                  : null,
                h("div", { class: "modal__body" }, slots.default?.()),
                footer != null
                  ? h("div", { class: "modal__foot" }, footer)
                  : null,
              ]
            ),
          ]
        ),
      ]);
    };
  },
});