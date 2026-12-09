import { defineComponent, h, onMounted, onUnmounted, provide, ref, Teleport } from "vue";
import type { IconName } from "@sector-ui/icons";
import { classNames, createId, isBrowser } from "@sector-ui/core";
import {
  TOAST_KEY,
  type ToastApi,
  type ToastOptions,
  type ToastTone,
} from "../composables/useToast.js";
import { Icon } from "./Icon.js";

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
 * Wrap your app (or a subtree) once; toasts teleport into `document.body`
 * after mount (SSR-safe).
 *
 * ```vue
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 * ```
 */
export const ToastProvider = defineComponent({
  name: "SectorToastProvider",
  inheritAttrs: false,
  setup(_props, { slots }) {
    const records = ref<ToastRecord[]>([]);
    const mounted = ref(false);
    const timers = new Map<string, ReturnType<typeof setTimeout>>();

    onMounted(() => {
      mounted.value = true;
    });
    onUnmounted(() => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    });

    function removeNow(id: string) {
      records.value = records.value.filter((record) => record.id !== id);
    }

    function dismiss(id: string) {
      const autoKey = `${id}:auto`;
      const auto = timers.get(autoKey);
      if (auto) {
        clearTimeout(auto);
        timers.delete(autoKey);
      }
      records.value = records.value.map((record) =>
        record.id === id ? { ...record, leaving: true } : record
      );
      timers.set(
        `${id}:exit`,
        setTimeout(() => removeNow(id), EXIT_MS)
      );
    }

    const api: ToastApi = {
      toast(input: ToastOptions | string) {
        const options = typeof input === "string" ? { message: input } : input;
        const id = createId("toast");
        records.value = [...records.value, { id, options, leaving: false }];
        const duration = options.duration ?? 4600;
        if (duration > 0) {
          timers.set(`${id}:auto`, setTimeout(() => dismiss(id), duration));
        }
        return id;
      },
      dismiss,
    };

    provide(TOAST_KEY, api);

    return () => {
      const stack =
        mounted.value && isBrowser() && records.value.length > 0
          ? h(
              Teleport,
              { to: "body" },
              h(
                "div",
                {
                  class: "toast-stack",
                  role: "status",
                  "aria-live": "polite",
                  "aria-atomic": "false",
                },
                records.value.map((record) => {
                  const { id, options, leaving } = record;
                  const tone = options.tone ?? "default";
                  return h(
                    "div",
                    {
                      key: id,
                      class: classNames(
                        "toast",
                        tone !== "default" && `toast--${tone}`,
                        leaving && "is-leaving"
                      ),
                      role: tone === "danger" ? "alert" : undefined,
                    },
                    [
                      h(Icon, { name: TONE_ICON[tone] }),
                      h("div", {}, [
                        h("strong", {}, options.title ?? "System notice"),
                        h("p", {}, options.message),
                        options.actionLabel != null
                          ? h(
                              "button",
                              {
                                type: "button",
                                class: "toast__action",
                                onClick: () => {
                                  options.onAction?.();
                                  dismiss(id);
                                },
                              },
                              options.actionLabel
                            )
                          : null,
                      ]),
                      h(
                        "button",
                        {
                          type: "button",
                          class: "toast__close",
                          "aria-label": "Dismiss",
                          onClick: () => dismiss(id),
                        },
                        [h(Icon, { name: "close" })]
                      ),
                    ]
                  );
                })
              )
            )
          : null;

      return [slots.default?.(), stack];
    };
  },
});