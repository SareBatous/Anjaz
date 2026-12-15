"use client";

import { Moon, Sun } from "lucide-react";

// الأيقونة والنص يتبدّلان عبر CSS فقط (dark:) فلا يحدث اختلاف بين السيرفر والمتصفح
export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* تجاهل */
    }
  };

  return (
    <button
      onClick={toggle}
      className={withLabel ? "btn btn-ghost w-full justify-start" : "icon-btn"}
      aria-label="تبديل الوضع الليلي"
    >
      <Moon size={18} className="dark:hidden" />
      <Sun size={18} className="hidden dark:block" />
      {withLabel && (
        <>
          <span className="dark:hidden">الوضع الليلي</span>
          <span className="hidden dark:inline">الوضع الفاتح</span>
        </>
      )}
    </button>
  );
}
