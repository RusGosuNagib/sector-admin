import { defineComponent, h } from "vue";
import { classNames } from "@sector-ui/core";
import { CONTENT_TYPES } from "../types.js";

/**
 * Form field wrapper (`.field`) with label, hint and error slots.
 * `label` renders as `<label class="field__label">` when `htmlFor` is
 * given, otherwise as `<p class="field__label">` (the template's pattern
 * for non-input groups). All three text slots also accept plain props.
 */
export const FormField = defineComponent({
  name: "SectorFormField",
  props: {
    label: { type: CONTENT_TYPES },
    htmlFor: { type: String },
    /** Append the required marker (`<span class="req">*</span>`). */
    required: { type: Boolean, default: false },
    /** Hint line (`.field__hint`). */
    hint: { type: CONTENT_TYPES },
    /** Error line (`.field__error`); shown when `invalid` is set. */
    error: { type: CONTENT_TYPES },
    /** Adds `.field.is-invalid` (danger label + visible error). */
    invalid: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const renderLabel = () => {
      const content = slots.label?.() ?? props.label;
      if (content == null) return null;
      const children = [
        content,
        " ",
        props.required ? h("span", { class: "req" }, "*") : null,
      ];
      return props.htmlFor
        ? h("label", { class: "field__label", for: props.htmlFor }, children)
        : h("p", { class: "field__label" }, children);
    };

    return () =>
      h("div", { class: classNames("field", props.invalid && "is-invalid") }, [
        renderLabel(),
        slots.default?.(),
        (slots.hint?.() ?? props.hint) != null
          ? h("span", { class: "field__hint" }, slots.hint?.() ?? props.hint)
          : null,
        (slots.error?.() ?? props.error) != null
          ? h("span", { class: "field__error" }, slots.error?.() ?? props.error)
          : null,
      ]);
  },
});