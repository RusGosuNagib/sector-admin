import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import type { IconName } from "@sector-ui/icons";
import { callHandler, classNames, createId, isBrowser } from "@sector-ui/core";
import { Icon } from "./Icon.js";

export type ToastTone = "default" | "ok" | "warn" | "danger";

export interface ToastOptions {
  /** Bold lead-in; defaults to "System notice" (template behavior). */
  title?: ReactNode;
  message?: ReactNode;
  tone?: ToastTone;
  /** Auto-dismiss delay in ms; `0` keeps the toast until dismissed. Default 4600. */
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ToastApi {
  /** Show a toast; returns its id (accepts a shorthand string message). */
  toast: (options: ToastOptions | string) => string;
  /** Dismiss a toast by id (plays the leave animation). */
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE_ICON: Record<ToastTone, IconName> = {
  default: "info",
  ok: "check",
  warn: "alert-triangle",
  danger: "alert-circle",
};

const EXIT_MS = 220;

interface ToastRecord {
  id: string;
  options: ToastOptions;
  leaving: boolean;
}

/**
 * Provides the toast stack (`.toast-stack`) and the `useToast()` API.
 * Wrap your app (or a subtree) once; toasts portal into `document.body`.
 */
export function ToastProvider({ children }: { children?: ReactNode }) {
  const [records, setRecords] = useState<ToastRecord[]>([]);
  const [mounted, setMounted] = useState(false);
  const timersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    setMounted(true);
    const timers = timersRef.current;
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, []);

  const removeNow = useCallback((id: string) => {
    setRecords((prev) => prev.filter((record) => record.id !== id));
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      const autoKey = `${id}:auto`;
      const auto = timersRef.current.get(autoKey);
      if (auto) {
        clearTimeout(auto);
        timersRef.current.delete(autoKey);
      }
      setRecords((prev) =>
        prev.map((record) =>
          record.id === id ? { ...record, leaving: true } : record
        )
      );
      timersRef.current.set(
        `${id}:exit`,
        setTimeout(() => removeNow(id), EXIT_MS)
      );
    },
    [removeNow]
  );

  const api = useMemo<ToastApi>(
    () => ({
      toast: (input: ToastOptions | string) => {
        const options = typeof input === "string" ? { message: input } : input;
        const id = createId("toast");
        setRecords((prev) => [...prev, { id, options, leaving: false }]);
        const duration = options.duration ?? 4600;
        if (duration > 0) {
          timersRef.current.set(
            `${id}:auto`,
            setTimeout(() => dismiss(id), duration)
          );
        }
        return id;
      },
      dismiss,
    }),
    [dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        isBrowser() &&
        records.length > 0 &&
        createPortal(
          <div
            className="toast-stack"
            role="status"
            aria-live="polite"
            aria-atomic="false"
          >
            {records.map((record) => (
              <ToastElement
                key={record.id}
                record={record}
                onDismiss={dismiss}
              />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

function ToastElement({
  record,
  onDismiss,
}: {
  record: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  const { id, options, leaving } = record;
  const tone = options.tone ?? "default";

  return (
    <div
      className={classNames(
        "toast",
        tone !== "default" && `toast--${tone}`,
        leaving && "is-leaving"
      )}
      role={tone === "danger" ? "alert" : undefined}
    >
      <Icon name={TONE_ICON[tone]} />
      <div>
        <strong>{options.title ?? "System notice"}</strong>
        <p>{options.message}</p>
        {options.actionLabel != null && (
          <button
            type="button"
            className="toast__action"
            onClick={() => {
              callHandler(options.onAction);
              onDismiss(id);
            }}
          >
            {options.actionLabel}
          </button>
        )}
      </div>
      <button
        type="button"
        className="toast__close"
        aria-label="Dismiss"
        onClick={() => onDismiss(id)}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}

/** Access the toast API inside a `<ToastProvider>`. */
export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast() must be used within a <ToastProvider>");
  }
  return context;
}
