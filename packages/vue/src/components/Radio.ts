import { computed, defineComponent, h, ref } from "vue";
import { classNames, createId } from "@sector-ui/core";

/**
 * Single radio option (`.radio`): hidden native input + `.radio__box`.
 * Group options by sharing `name` (optionally inside `.radio-group`).
 *
 * `v-model` binds the checked state; uncontrolled usage starts from
 * `defaultChecked`. Class/style attrs land on the label, all other
 * attrs (name, value, disabled, …) fall through to the native input.
 */
export const Radio = defineComponent({
  name: "SectorRadio",
  props: {
    modelValue: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    id: { type: String },
  },
  emits: ["update:modelValue"],
  setup(props, { emit, slots, attrs }) {
    const internal = ref(props.defaultChecked);
    const autoId = createId("sector-radio");
    const inputId = computed(() => props.id ?? autoId);
    const checked = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value
    );

    return () => {
      const { class: cls, style, ...restAttrs } = attrs;
      return h(
        "label",
        { class: classNames("radio", cls as string | undefined), style, for: inputId.value },
        [
          h("input", {
            ...restAttrs,
            id: inputId.value,
            type: "radio",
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
          h("span", { class: "radio__box" }),
          slots.default?.(),
        ]
      );
    };
  },
});