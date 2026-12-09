import {
  computed,
  defineComponent,
  h,
  inject,
  provide,
  ref,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from "vue";
import type { ItemDescriptor } from "@sector-ui/core";
import { classNames, createId } from "@sector-ui/core";

interface TabsContextValue {
  value: ComputedRef<string>;
  select: (value: string) => void;
  baseId: string;
}

export const TABS_KEY: InjectionKey<TabsContextValue> = Symbol("sector-ui:tabs");

/**
 * Tab list (`.tabs[role=tablist] > button.tab[role=tab]`).
 *
 * `v-model` binds the active tab value; uncontrolled usage starts from
 * `defaultValue` (or the first enabled item). Render `TabsPanel` children
 * in the default slot — they hide/show with the active tab. Arrow keys,
 * Home/End navigate the tablist (disabled tabs are skipped).
 */
export const Tabs = defineComponent({
  name: "SectorTabs",
  // Fragment root (tablist + panels): attrs are applied to the tablist
  // manually, mirroring the React adapter's `{...rest}`.
  inheritAttrs: false,
  props: {
    /** Tab definitions (order = visual order). */
    items: { type: Array as unknown as PropType<ItemDescriptor[]>, required: true },
    /** Controlled active value (`v-model`). */
    modelValue: { type: String, default: undefined },
    /** Initial value for uncontrolled usage. */
    defaultValue: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, slots, attrs }) {
    const baseId = createId("tabs");
    const firstEnabled =
      props.items.find((item) => !item.disabled)?.value ??
      props.items[0]?.value ??
      "";
    const internal = ref(props.defaultValue ?? firstEnabled);
    const active = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value
    );

    function select(next: string) {
      if (props.modelValue === undefined) internal.value = next;
      emit("update:modelValue", next);
    }

    provide(TABS_KEY, { value: active, select, baseId });

    function onKeyDown(event: KeyboardEvent) {
      const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
      if (!keys.includes(event.key)) return;
      event.preventDefault();

      const enabled = props.items.filter((item) => !item.disabled);
      if (enabled.length === 0) return;
      const index = enabled.findIndex((item) => item.value === active.value);
      let nextIndex: number;
      if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = enabled.length - 1;
      else if (event.key === "ArrowRight") nextIndex = (index + 1) % enabled.length;
      else nextIndex = (index - 1 + enabled.length) % enabled.length;

      const next = enabled[nextIndex]!;
      select(next.value);
      // Avoid CSS.escape (not available in every DOM env); match by id instead.
      const nextId = `${baseId}-tab-${next.value}`;
      const root = event.currentTarget as HTMLElement;
      const button = Array.from(
        root.querySelectorAll<HTMLButtonElement>("button[role='tab']")
      ).find((el) => el.id === nextId);
      button?.focus();
    }

    return () => {
      const { class: cls, style, ...restAttrs } = attrs;
      const tablist = h(
        "div",
        {
          ...restAttrs,
          class: classNames("tabs", cls as string | undefined),
          style,
          role: "tablist",
          onKeydown: onKeyDown,
        },
        props.items.map((item) => {
          const isActive = item.value === active.value;
          return h(
            "button",
            {
              id: `${baseId}-tab-${item.value}`,
              type: "button",
              role: "tab",
              class: classNames("tab", isActive && "is-active"),
              "aria-selected": isActive ? "true" : "false",
              "aria-controls": `${baseId}-panel-${item.value}`,
              tabindex: isActive ? 0 : -1,
              disabled: item.disabled,
              onClick: () => select(item.value),
            },
            item.label
          );
        })
      );
      return [tablist, slots.default?.()];
    };
  },
});

/**
 * Panel paired with a tab item via `value` (the item's `value`). Must be
 * rendered inside `<Tabs>`; outside of Tabs it renders as a visible
 * `.tab-panel` without generated ids.
 */
export const TabsPanel = defineComponent({
  name: "SectorTabsPanel",
  props: {
    /** Matches the `value` of the corresponding tab item. */
    value: { type: String, required: true },
  },
  setup(props, { slots }) {
    const ctx = inject(TABS_KEY, null);

    return () => {
      const isActive = ctx == null || ctx.value.value === props.value;
      return h(
        "div",
        {
          id: ctx ? `${ctx.baseId}-panel-${props.value}` : undefined,
          role: "tabpanel",
          "aria-labelledby": ctx ? `${ctx.baseId}-tab-${props.value}` : undefined,
          hidden: !isActive,
          class: "tab-panel",
        },
        slots.default?.()
      );
    };
  },
});