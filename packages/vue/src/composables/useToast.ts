import { inject, type InjectionKey } from "vue";
import type { SlotContent } from "../types.js";

export type ToastTone = "default" | "ok" | "warn" | "danger";

export interface ToastOptions {
  /** Bold lead-in; defaults to "System notice" (template behavior). */
  title?: SlotContent;
  message?: SlotContent;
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

/** Injection key shared by `ToastProvider` and `useToast()`. */
export const TOAST_KEY: InjectionKey<ToastApi> = Symbol("sector-ui:toast");

/** Access the toast API inside a `<ToastProvider>`. */
export function useToast(): ToastApi {
  const api = inject(TOAST_KEY);
  if (!api) {
    throw new Error("useToast() must be used within a <ToastProvider>");
  }
  return api;
}