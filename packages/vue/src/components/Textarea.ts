import { defineComponent, h } from "vue";

/**
 * Multi-line text input (`.textarea`). Supports `v-model`; other
 * attributes fall through to the native element.
 */
export const Textarea = defineComponent({
  name: "SectorTextarea",
  props: {
    modelValue: { type: [String, Number], default: "" },
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    return () =>
      h("textarea", {
        class: "textarea",
        value: props.modelValue,
        onInput: (event: Event) =>
          emit(
            "update:modelValue",
            (event.target as HTMLTextAreaElement).value
          ),
      });
  },
});