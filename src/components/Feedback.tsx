"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn, uid } from "@/src/lib/utils";

/* ---------- الأنواع ---------- */

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  /** عملية خطرة (حذف): زر أحمر والتركيز يبدأ على "إلغاء" */
  danger?: boolean;
}

type ToastType = "success" | "error" | "info";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  action?: ToastAction;
}

interface FeedbackApi {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** action: زر داخل الإشعار (مثل "تراجع") */
  toast: (message: string, type?: ToastType, action?: ToastAction) => void;
}

const Ctx = createContext<FeedbackApi | null>(null);

export function useFeedback() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFeedback must be used inside <FeedbackProvider>");
  return v;
}

/* ---------- المزوّد ---------- */

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<{
    options: ConfirmOptions;
    resolve: (v: boolean) => void;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setDialog({ options, resolve })),
    []
  );

  const close = useCallback(
    (result: boolean) => {
      dialog?.resolve(result);
      setDialog(null);
    },
    [dialog]
  );

  const dismiss = useCallback(
    (id: string) => setToasts((t) => t.filter((x) => x.id !== id)),
    []
  );

  const toast = useCallback(
    (message: string, type: ToastType = "success", action?: ToastAction) => {
      const id = uid();
      setToasts((t) => [...t.slice(-3), { id, message, type, action }]);
      setTimeout(() => dismiss(id), action ? 7000 : type === "error" ? 5000 : 3000);
    },
    [dismiss]
  );

  const api = useMemo(() => ({ confirm, toast }), [confirm, toast]);

  return (
    <Ctx.Provider value={api}>
      {children}
      {dialog && <ConfirmDialog options={dialog.options} onClose={close} />}
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </Ctx.Provider>
  );
}

/* ---------- نافذة التأكيد ---------- */

function ConfirmDialog({
  options,
  onClose,
}: {
  options: ConfirmOptions;
  onClose: (result: boolean) => void;
}) {
  const { title, message, confirmText = "تأكيد", cancelText = "إلغاء", danger } = options;
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    (danger ? cancelRef : confirmRef).current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [danger, onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={message ? "confirm-message" : undefined}
        className="animate-pop card w-full max-w-sm p-6 text-center"
      >
        <div
          className={cn(
            "mx-auto mb-4 grid size-12 place-items-center rounded-full",
            danger
              ? "bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
              : "bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
          )}
        >
          {danger ? <AlertTriangle size={24} /> : <Info size={24} />}
        </div>
        <h2 id="confirm-title" className="text-lg font-bold">
          {title}
        </h2>
        {message && (
          <p id="confirm-message" className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {message}
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button ref={cancelRef} className="btn btn-outline" onClick={() => onClose(false)}>
            {cancelText}
          </button>
          <button
            ref={confirmRef}
            className={cn(
              "btn text-white shadow-sm",
              danger
                ? "bg-rose-600 hover:bg-rose-500 active:bg-rose-700"
                : "bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700"
            )}
            onClick={() => onClose(true)}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- الإشعارات ---------- */

const TOAST_STYLE: Record<ToastType, { icon: ReactNode; cls: string }> = {
  success: {
    icon: <CheckCircle2 size={18} />,
    cls: "text-emerald-600 dark:text-emerald-400",
  },
  error: {
    icon: <XCircle size={18} />,
    cls: "text-rose-600 dark:text-rose-400",
  },
  info: {
    icon: <Info size={18} />,
    cls: "text-sky-600 dark:text-sky-400",
  },
};

function Toasts({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-36 z-[70] flex flex-col items-center gap-2 px-4 md:bottom-24"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="animate-pop card pointer-events-auto flex w-full max-w-sm items-center gap-3 px-4 py-3 shadow-lg"
        >
          <span className={TOAST_STYLE[t.type].cls}>{TOAST_STYLE[t.type].icon}</span>
          <span className="flex-1 text-sm font-medium">{t.message}</span>
          {t.action && (
            <button
              onClick={() => {
                t.action?.onClick();
                onDismiss(t.id);
              }}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
            >
              {t.action.label}
            </button>
          )}
          <button
            onClick={() => onDismiss(t.id)}
            className="icon-btn size-6"
            aria-label="إغلاق الإشعار"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
