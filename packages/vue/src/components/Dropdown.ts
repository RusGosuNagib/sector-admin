import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  inject,
  provide,
  ref,
  watch,
  type ComputedRef,
  type InjectionKey,
} from "vue";
import type { IconName } from "@sector-ui/icons";
import type { PropType } from "vue";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

interface DropdownContextValue {
  open: ComputedRef<boolean>;
  close: () => void;
}

export const DROPDOWN_KEY: InjectionKey<DropdownContextValue> = Symbol(
  "sector-ui:dropdown"
);

/**
 * Dropdown menu (`.dropdown` + always-mounted `.dropdown__panel` that the
 * stylesheet reveals via `.is-open`). The trigger is provided via the
 * `trigger` slot (click + `aria-haspopup`/`aria-expanded` are merged onto
 * it). Closes on outside click and Escape; items close it automatically.
 *
 * `v-model:open` binds the open state; uncontrolled usage starts from
 * `defaultOpen`.
 */
export const Dropdown = defineComponent({
  name: "SectorDropdown",
  props: {
    /** Controlled open state (`v-model:open`). */
    open: { type: Boolean, default: undefined },
    /** Initial open state for uncontrolled usage. */
    defaultOpen: { type: Boolean, default: false },
    /** Narrow panel preset (`.dropdown__panel--sm`). */
    small: { type: Boolean, default: false },
  },
  emits: ["update:open"],
  setup(props, { emit, slots }) {
    const rootRef = ref<HTMLElement | null>(null);
    const internal = ref(props.defaultOpen);
    const isOpen = computed(() =>
      props.open !== undefined ? props.open : internal.value
    );

    function setOpen(next: boolean) {
      if (props.open === undefined) internal.value = next;
      emit("update:open", next);
    }

    watch(isOpen, (open, _prev, onCleanup) => {
      if (!open) return;
      const root = rootRef.value;

      function onPointerDown(event: Event) {
        if (root && !root.contains(event.target as Node)) setOpen(false);
      }
      function onKeyDown(event: KeyboardEvent) {
        if (event.key !== "Escape") return;
        setOpen(false);
        const toggle = root?.querySelector<HTMLElement>("[aria-haspopup]");
        toggle?.focus();
      }

      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      onCleanup(() => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      });
    });

    provide(DROPDOWN_KEY, { open: isOpen, close: () => setOpen(false) });

    return () => {
      // Clone the trigger vnode and merge the toggle handler + ARIA popup
      // props onto it (existing onClick handlers are preserved and run
      // first, mirroring the React adapter).
      const triggerVNode = slots.trigger?.()[0];
      const trigger = triggerVNode
        ? cloneVNode(triggerVNode, {
            onClick: () => setOpen(!isOpen.value),
            "aria-haspopup": "true",
            "aria-expanded": isOpen.value,
          })
        : null;

      return h(
        "div",
        {
          ref: rootRef,
          class: classNames("dropdown", isOpen.value && "is-open"),
        },
        [
          trigger,
          h(
            "div",
            {
              class: classNames(
                "dropdown__panel",
                props.small && "dropdown__panel--sm"
              ),
            },
            slots.default?.()
          ),
        ]
      );
    };
  },
});

/** Dropdown menu action (`.dropdown__item`); closes the menu on click. */
export const DropdownItem = defineComponent({
  name: "SectorDropdownItem",
  props: {
    icon: { type: String as PropType<IconName> },
    danger: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const ctx = inject(DROPDOWN_KEY, null);
    return () =>
      h(
        "button",
        {
          type: "button",
          class: classNames(
            "dropdown__item",
            props.danger && "dropdown__item--danger"
          ),
          onClick: () => ctx?.close(),
        },
        [
          props.icon ? h(Icon, { name: props.icon }) : null,
          slots.default?.(),
        ]
      );
  },
});

/** Dropdown navigation link (`.dropdown__item` on an `<a>`). */
export const DropdownLink = defineComponent({
  name: "SectorDropdownLink",
  props: {
    icon: { type: String as PropType<IconName> },
    danger: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const ctx = inject(DROPDOWN_KEY, null);
    return () =>
      h(
        "a",
        {
          class: classNames(
            "dropdown__item",
            props.danger && "dropdown__item--danger"
          ),
          onClick: () => ctx?.close(),
        },
        [props.icon ? h(Icon, { name: props.icon }) : null, slots.default?.()]
      );
  },
});

/** Visual separator inside a dropdown panel (`.dropdown__sep`). */
export const DropdownSeparator = defineComponent({
  name: "SectorDropdownSeparator",
  setup() {
    return () => h("div", { class: "dropdown__sep" });
  },
});

/** Grouping label inside a dropdown panel (`.dropdown__head`). */
export const DropdownHead = defineComponent({
  name: "SectorDropdownHead",
  setup(_props, { slots }) {
    return () => h("div", { class: "dropdown__head" }, slots.default?.());
  },
});