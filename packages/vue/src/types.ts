import type { PropType, VNode } from "vue";

/**
 * Content accepted by slot-like props: a plain string/number or vnodes
 * (mirrors React's `ReactNode`). Slots always win over the prop when
 * both are provided.
 */
export type SlotContent =
  | string
  | number
  | VNode
  | Array<string | number | VNode>;

/**
 * Runtime prop types matching `SlotContent` (strings, numbers, vnodes
 * and vnode arrays alike). Cast through `unknown` because the plain
 * constructor array is not directly comparable to `PropType<SlotContent>`.
 */
export const CONTENT_TYPES = [String, Number, Array, Object] as unknown as
  PropType<SlotContent>;