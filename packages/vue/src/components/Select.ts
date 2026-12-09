import { defineComponent, h } from "vue";

/**
 * Native select (`.select`) inside its positioning wrapper
 * (`.select-wrap`), matching the template markup. Supports `v-model`;
 * options come from the default slot.
 */
export const Select = defineComponent({
  name: "SectorSelect",
  props: {
    modelValue: { type: [String, Number], default: "" },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, slots }) {
    return () =>
      h("div", { class: "select-wrap" }, [
        h(
          "select",
          {
            class: "select",
            value: props.modelValue,
            onChange: (event: Event) =>
              emit(
                "update:modelValue",
                (event.target as HTMLSelectElement).value
              ),
          },
          slots.default?.()
        ),
      ]);
  },
});