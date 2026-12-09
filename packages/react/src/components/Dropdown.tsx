import {
  createContext,
  cloneElement,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactElement, ReactNode } from "react";
import type { IconName } from "@sector-ui/icons";
import { callHandler, classNames, resolveControlled } from "@sector-ui/core";
import { Icon } from "./Icon.js";

interface DropdownContextValue {
  open: boolean;
  close: () => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

export interface DropdownProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Trigger element; `onClick` and ARIA popup props are merged in. */
  trigger: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Narrow panel preset (`.dropdown__panel--sm`). */
  small?: boolean;
  className?: string;
  /** `Dropdown.Item` / `Dropdown.Link` / `Dropdown.Separator` / `Dropdown.Head`. */
  children?: ReactNode;
}

/**
 * Dropdown menu (`.dropdown` + always-mounted `.dropdown__panel` that the
 * stylesheet reveals via `.is-open`). Closes on outside click and Escape;
 * items close it automatically.
 */
const DropdownBase = forwardRef<HTMLDivElement, DropdownProps>(
  function Dropdown(
    {
      trigger,
      open,
      defaultOpen = false,
      onOpenChange,
      small = false,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [internal, setInternal] = useState(defaultOpen);
    const { controlled, value: isOpen } = resolveControlled(open, internal);

    function setOpen(next: boolean) {
      if (!controlled) setInternal(next);
      callHandler(onOpenChange, next);
    }
    const setOpenRef = useRef(setOpen);
    setOpenRef.current = setOpen;

    useEffect(() => {
      if (!isOpen) return;
      const root = rootRef.current;

      function onPointerDown(event: PointerEvent) {
        if (root && !root.contains(event.target as Node)) setOpenRef.current(false);
      }
      function onKeyDown(event: KeyboardEvent) {
        if (event.key !== "Escape") return;
        setOpenRef.current(false);
        const toggle = root?.querySelector<HTMLElement>("[aria-haspopup]");
        toggle?.focus();
      }

      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [isOpen]);

    function mergeRefs(
      node: HTMLDivElement | null
    ) {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }

    const triggerElement = cloneElement(trigger as ReactElement<Record<string, unknown>>, {
      onClick: (event: React.MouseEvent) => {
        (trigger.props as { onClick?: (e: React.MouseEvent) => void }).onClick?.(event);
        setOpen(!isOpen);
      },
      "aria-haspopup": "true",
      "aria-expanded": isOpen,
    });

    return (
      <div
        ref={mergeRefs}
        className={classNames("dropdown", isOpen && "is-open", className)}
        {...rest}
      >
        {triggerElement}
        <div className={classNames("dropdown__panel", small && "dropdown__panel--sm")}>
          <DropdownContext.Provider value={{ open: isOpen, close: () => setOpen(false) }}>
            {children}
          </DropdownContext.Provider>
        </div>
      </div>
    );
  }
);

export interface DropdownItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  icon?: IconName;
  danger?: boolean;
  className?: string;
}

const DropdownItem = forwardRef<HTMLButtonElement, DropdownItemProps>(
  function DropdownItem({ icon, danger = false, className, onClick, children, ...rest }, ref) {
    const ctx = useContext(DropdownContext);
    return (
      <button
        ref={ref}
        type="button"
        className={classNames("dropdown__item", danger && "dropdown__item--danger", className)}
        onClick={(event) => {
          onClick?.(event);
          ctx?.close();
        }}
        {...rest}
      >
        {icon && <Icon name={icon} />}
        {children}
      </button>
    );
  }
);

export interface DropdownLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className"> {
  icon?: IconName;
  danger?: boolean;
  className?: string;
}

const DropdownLink = forwardRef<HTMLAnchorElement, DropdownLinkProps>(
  function DropdownLink({ icon, danger = false, className, onClick, children, ...rest }, ref) {
    const ctx = useContext(DropdownContext);
    return (
      <a
        ref={ref}
        className={classNames("dropdown__item", danger && "dropdown__item--danger", className)}
        onClick={(event) => {
          onClick?.(event);
          ctx?.close();
        }}
        {...rest}
      >
        {icon && <Icon name={icon} />}
        {children}
      </a>
    );
  }
);

export interface DropdownSeparatorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const DropdownSeparator = forwardRef<HTMLDivElement, DropdownSeparatorProps>(
  function DropdownSeparator({ className, ...rest }, ref) {
    return <div ref={ref} className={classNames("dropdown__sep", className)} {...rest} />;
  }
);

export interface DropdownHeadProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const DropdownHead = forwardRef<HTMLDivElement, DropdownHeadProps>(
  function DropdownHead({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={classNames("dropdown__head", className)} {...rest}>
        {children}
      </div>
    );
  }
);

export const Dropdown = Object.assign(DropdownBase, {
  Item: DropdownItem,
  Link: DropdownLink,
  Separator: DropdownSeparator,
  Head: DropdownHead,
});
