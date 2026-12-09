import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useState,
} from "react";
import type { ItemDescriptor } from "@sector-ui/core";
import { callHandler, classNames, resolveControlled } from "@sector-ui/core";

interface TabsContextValue {
  value: string;
  onSelect: (value: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export interface TabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Tab definitions (order = visual order). */
  items: ItemDescriptor[];
  /** Controlled active value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  /** `Tabs.Panel` elements rendered after the tablist. */
  children?: React.ReactNode;
}

const TabsBase = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, value, defaultValue, onValueChange, className, children, ...rest },
  ref
) {
  const baseId = useId();
  const firstEnabled = items.find((item) => !item.disabled)?.value ?? items[0]?.value ?? "";
  const [internal, setInternal] = useState(defaultValue ?? firstEnabled);
  const { controlled, value: active } = resolveControlled(value, internal);

  function select(next: string) {
    if (!controlled) setInternal(next);
    callHandler(onValueChange, next);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    const enabled = items.filter((item) => !item.disabled);
    if (enabled.length === 0) return;
    const index = enabled.findIndex((item) => item.value === active);
    let nextIndex: number;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = enabled.length - 1;
    else if (event.key === "ArrowRight") nextIndex = (index + 1) % enabled.length;
    else nextIndex = (index - 1 + enabled.length) % enabled.length;

    const next = enabled[nextIndex]!;
    select(next.value);
    // Avoid CSS.escape (not available in every DOM env); match by id instead.
    const nextId = `${baseId}-tab-${next.value}`;
    const button = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button[role='tab']")
    ).find((el) => el.id === nextId);
    button?.focus();
  }

  return (
    <>
      <div
        ref={ref}
        className={classNames("tabs", className)}
        role="tablist"
        onKeyDown={onKeyDown}
        {...rest}
      >
        {items.map((item) => {
          const isActive = item.value === active;
          return (
            <button
              key={item.value}
              id={`${baseId}-tab-${item.value}`}
              type="button"
              role="tab"
              className={classNames("tab", isActive && "is-active")}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={isActive ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <TabsContext.Provider value={{ value: active, onSelect: select, baseId }}>
        {children}
      </TabsContext.Provider>
    </>
  );
});

export interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Matches the `value` of the corresponding tab item. */
  value: string;
}

const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(
  function TabsPanel({ value, className, children, ...rest }, ref) {
    const ctx = useContext(TabsContext);
    const isActive = ctx == null || ctx.value === value;

    return (
      <div
        ref={ref}
        id={ctx ? `${ctx.baseId}-panel-${value}` : undefined}
        role="tabpanel"
        aria-labelledby={ctx ? `${ctx.baseId}-tab-${value}` : undefined}
        hidden={!isActive || undefined}
        className={classNames("tab-panel", className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

export const Tabs = Object.assign(TabsBase, { Panel: TabsPanel });
