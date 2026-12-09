import { defineComponent, h, type PropType } from "vue";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { CONTENT_TYPES, type SlotContent } from "../types.js";
import { IconGlyph } from "./Icon.js";

export interface StatDelta {
  direction?: "up" | "down" | "flat";
  /** Main delta text, e.g. "12.4%". */
  text: SlotContent;
  /** Trailing comparison label, e.g. "VS LAST CYCLE". */
  compare?: SlotContent;
}

const DELTA_ICON: Record<"up" | "down", IconName> = {
  up: "arrow-up",
  down: "arrow-down",
};

/**
 * KPI statistic card (`.stat`), as used on the dashboard. `label`,
 * `value` and `spark` accept slots or plain content; `delta` is an
 * object prop.
 */
export const Stat = defineComponent({
  name: "SectorStat",
  props: {
    label: { type: CONTENT_TYPES },
    value: { type: CONTENT_TYPES },
    icon: { type: String as PropType<IconName> },
    delta: { type: Object as PropType<StatDelta> },
    /** Inverted "solid" treatment (`.stat--solid`). */
    solid: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () => {
      const delta = props.delta;
      const dir = delta?.direction;
      const hasDirection = dir === "up" || dir === "down";
      const deltaIcon = hasDirection ? DELTA_ICON[dir] : undefined;
      const label = slots.label?.() ?? props.label;
      const value = slots.value?.() ?? props.value;
      const spark = slots.spark?.();

      return h(
        "article",
        { class: classNames("stat", props.solid && "stat--solid") },
        [
          h("div", { class: "stat__top" }, [
            h("span", { class: "stat__label" }, label),
            props.icon
              ? h("span", { class: "stat__icon" }, [
                  h(IconGlyph, { name: props.icon }),
                ])
              : null,
          ]),
          h("p", { class: "stat__value" }, value),
          delta
            ? h(
                "p",
                {
                  class: classNames(
                    "stat__delta",
                    hasDirection && dir
                  ),
                },
                [
                  deltaIcon
                    ? h("span", { class: "ico" }, [
                        h(IconGlyph, { name: deltaIcon }),
                      ])
                    : null,
                  " ",
                  delta.text as SlotContent,
                  " ",
                  delta.compare != null
                    ? h("span", { class: "stat__cmp" }, delta.compare)
                    : null,
                ]
              )
            : null,
          spark ? h("div", { class: "stat__spark" }, spark) : null,
        ]
      );
    };
  },
});