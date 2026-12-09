import { computed, defineComponent, h, ref } from "vue";
import { classNames, createId } from "@sector-ui/core";
import { CONTENT_TYPES, type SlotContent } from "../types.js";

/**
 * Selectable card radio (`.radio-card`), as used for clearance tiers.
 * Wrap several in a `.radio-cards` container. `title` is the bold line
 * (`<strong>`), `description` the muted line (`<small>`); both accept
 * slots too. `v-model` binds the checked state.
 */
export const RadioCard = defineComponent({
  name: "SectorRadioCard",
  props: {
    /** Radio group name (required for mutual exclusion). */
    name: { type: String, required: true },
    value: { type: String, required: true },
    modelValue: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    title: { type: CONTENT_TYPES },
    description: { type: CONTENT_TYPES },
    id: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, slots, attrs }) {
    const internal = ref(props.defaultChecked);
    const autoId = createId("sector-card");
    const inputId = computed(() => props.id ?? autoId);
    const checked = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value
    );

    return () => {
      const { class: cls, style, ...restAttrs } = attrs;
      return h(
        "label",
        {
          class: classNames("radio-card", cls as string | undefined),
          style,
          for: inputId.value,
        },
        [
          h("input", {
            ...restAttrs,
            id: inputId.value,
            type: "radio",
            name: props.name,
            value: props.value,
            checked: checked.value,
            onChange: (event: Event) => {
              const target = event.target as HTMLInputElement;
              const next = target.checked;
              if (props.modelValue === undefined) {
                internal.value = next;
              } else {
                // Controlled: keep the DOM in sync with the prop even if
                // the parent ignores the update (React does the same).
                target.checked = props.modelValue;
              }
              emit("update:modelValue", next);
            },
          }),
          h("strong", {}, slots.title?.() ?? (props.title as SlotContent)),
          (slots.description?.() ?? props.description) != null
            ? h("small", {}, slots.description?.() ?? (props.description as SlotContent))
            : null,
        ]
      );
    };
  },
});