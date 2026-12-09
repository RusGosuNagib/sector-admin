import { computed, defineComponent, h, ref } from "vue";
import type { ItemDescriptor } from "@sector-ui/core";
import type { PropType } from "vue";
import { classNames } from "@sector-ui/core";

/**
 * Segmented control (`.segmented > button.is-active`), as used for chart
 * ranges and filters. `v-model` binds the active segment value;
 * uncontrolled usage starts from `defaultValue` (or the first enabled
 * item). The group carries `role="group"` + `aria-label`.
 */
export const Segmented = defineComponent({
  name: "SectorSegmented",
  props: {
    /** Segment definitions (order = visual order). */
    items: { type: Array as unknown as PropType<ItemDescriptor[]>, required: true },
    /** Controlled active value (`v-model`). */
    modelValue: { type: String, default: undefined },
    /** Initial value for uncontrolled usage. */
    defaultValue: { type: String },
    /** Full-width preset (`.segmented--full`). */
    full: { type: Boolean, default: false },
    /** Accessible name for the group. */
    ariaLabel: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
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

    return () =>
      h(
        "div",
        {
          role: "group",
          "aria-label": props.ariaLabel,
          class: classNames("segmented", props.full && "segmented--full"),
        },
        props.items.map((item) => {
          const isActive = item.value === active.value;
          return h(
            "button",
            {
              type: "button",
              class: classNames(isActive && "is-active"),
              "aria-pressed": isActive ? "true" : "false",
              disabled: item.disabled,
              onClick: () => select(item.value),
            },
            item.label
          );
        })
      );
  },
});