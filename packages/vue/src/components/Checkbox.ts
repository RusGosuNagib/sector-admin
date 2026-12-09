import { computed, defineComponent, h, ref } from "vue";
import { classNames, createId } from "@sector-ui/core";

/**
 * Checkbox (`.check`): label wraps a hidden native input plus the
 * styled `.check__box` span, exactly like the template.
 *
 * `v-model` binds the checked state; uncontrolled usage starts from
 * `defaultChecked`. Class/style attrs land on the label, all other
 * attrs (name, value, disabled, …) fall through to the native input.
 */
export const Checkbox = defineComponent({
  name: "SectorCheckbox",
  props: {
    modelValue: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    id: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, slots, attrs }) {
    const internal = ref(props.defaultChecked);
    const autoId = createId("sector-check");
    const inputId = computed(() => props.id ?? autoId);
    const checked = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value
    );

    return () => {
      const { class: cls, style, ...restAttrs } = attrs;
      return h(
        "label",
        { class: classNames("check", cls as string | undefined), style, for: inputId.value },
        [
          h("input", {
            ...restAttrs,
            id: inputId.value,
            type: "checkbox",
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
          h("span", { class: "check__box" }),
          slots.default?.(),
        ]
      );
    };
  },
});