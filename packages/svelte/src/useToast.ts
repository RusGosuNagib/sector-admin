import { getContext } from "svelte";
import { TOAST_KEY, type ToastApi } from "./contexts.js";

/**
 * Access the toast API inside a `<ToastProvider>`. Must be called during
 * component initialization (context lookup happens there); the returned
 * functions stay valid for the component's lifetime.
 */
export function useToast(): ToastApi {
  const api = getContext<ToastApi | null>(TOAST_KEY);
  if (!api) {
    throw new Error("useToast() must be used within a <ToastProvider>");
  }
  return api;
}