import { computed, defineComponent, h, ref } from "vue";
import { classNames } from "@sector-ui/core";

/**
 * Toggle switch (`.switch > input + .switch__track`).
 * Use `SwitchRow` for labeled settings rows.
 *
 * `v-model` binds the checked state; uncontrolled usage starts from
 * `defaultChecked`. `label` provides the accessible name (the
 * template's switch has no visible text). Class/style attrs land on
 * the wrapper, all other attrs fall through to the native input.
 */
export const Switch = defineComponent({
  name: "SectorSwitch",
  props: {
    modelValue: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    /** Accessible name (the template's switch has no visible text). */
    label: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, attrs }) {
    const internal = ref(props.defaultChecked);
    const checked = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value
    );

    return () => {
      const { class: cls, style, ...restAttrs } = attrs;
      return h(
        "span",
        { class: classNames("switch", cls as string | undefined), style },
        [
          h("input", {
            ...restAttrs,
            type: "checkbox",
            role: "switch",
            "aria-checked": checked.value ? "true" : "false",
            "aria-label": props.label,
            checked: checked.value,
            onChange: (event: Event) => {
              const next = (event.target as HTMLInputElement).checked;
              if (props.modelValue === undefined) internal.value = next;
              emit("update:modelValue", next);
            },
          }),
          h("span", { class: "switch__track" }),
        ]
      );
    };
  },
});