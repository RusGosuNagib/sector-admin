import { defineComponent, h } from "vue";

/**
 * Text input (`.input`). Supports `v-model`; every other attribute
 * (placeholder, type, disabled, …) falls through to the native element.
 */
export const Input = defineComponent({
  name: "SectorInput",
  props: {
    modelValue: { type: [String, Number], default: "" },
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    return () =>
      h("input", {
        class: "input",
        value: props.modelValue,
        onInput: (event: Event) =>
          emit(
            "update:modelValue",
            (event.target as HTMLInputElement).value
          ),
      });
  },
});