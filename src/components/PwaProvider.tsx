"use client";

import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * يسجّل الـ Service Worker (للعمل بدون إنترنت) في نسخة الإنتاج فقط،
 * ويعرض شريطاً صغيراً عند انقطاع الاتصال.
 */
export function PwaProvider() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // مرة كل جلسة: نحدّث نسخة الصفحات المحفوظة للعمل بدون نت
        try {
          if (!sessionStorage.getItem("sw-warm")) {
            sessionStorage.setItem("sw-warm", "1");
            reg.active?.postMessage("warm");
          }
        } catch {
          /* تجاهل */
        }
      })
      .catch(() => {});
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[80] flex items-center justify-center gap-2 bg-slate-900 px-4 py-2 text-xs font-medium text-white dark:bg-slate-100 dark:text-slate-900"
    >
      <WifiOff size={14} />
      أنت غير متصل بالإنترنت — التطبيق يعمل وبياناتك محفوظة على جهازك
    </div>
  );
}
