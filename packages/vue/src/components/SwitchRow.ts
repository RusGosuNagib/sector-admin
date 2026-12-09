import { computed, defineComponent, h, ref } from "vue";
import { createId } from "@sector-ui/core";
import { CONTENT_TYPES, type SlotContent } from "../types.js";

/**
 * Settings row: label text on the left, toggle on the right
 * (`.switch-row`), exactly like the template's settings page.
 * `v-model` binds the checked state; uncontrolled usage starts from
 * `defaultChecked`. Extra attrs fall through to the label, mirroring
 * the React reference.
 */
export const SwitchRow = defineComponent({
  name: "SectorSwitchRow",
  props: {
    /** Bold line (`<strong>`). */
    title: { type: CONTENT_TYPES },
    /** Muted description (`<small>`). */
    description: { type: CONTENT_TYPES },
    modelValue: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, slots }) {
    const internal = ref(props.defaultChecked);
    const autoId = createId("sector-row");
    const inputId = computed(() => props.id ?? autoId);
    const checked = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value
    );

    return () =>
      h("label", { class: "switch-row", for: inputId.value }, [
        h("span", { class: "switch-row__text" }, [
          h("strong", {}, slots.title?.() ?? (props.title as SlotContent)),
          (slots.description?.() ?? props.description) != null
            ? h(
                "small",
                {},
                slots.description?.() ?? (props.description as SlotContent)
              )
            : null,
        ]),
        h("span", { class: "switch" }, [
          h("input", {
            id: inputId.value,
            type: "checkbox",
            role: "switch",
            "aria-checked": checked.value ? "true" : "false",
            disabled: props.disabled,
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
          h("span", { class: "switch__track" }),
        ]),
        slots.default?.(),
      ]);
  },
});