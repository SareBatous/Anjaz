"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarRange,
  Check,
  Download,
  Info,
  LayoutDashboard,
  ListChecks,
  RotateCcw,
  Timer,
  Upload,
} from "lucide-react";
import { useStore } from "@/src/lib/store";
import { cn } from "@/src/lib/utils";
import { SITE } from "@/src/lib/site";
import { useFeedback } from "./Feedback";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/plans", label: "الخطط", icon: CalendarRange },
  { href: "/tasks", label: "المهام", icon: ListChecks },
  { href: "/focus", label: "التركيز", icon: Timer },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { ready, exportJSON, importJSON, resetAll } = useStore();
  const { confirm, toast } = useFeedback();
  const fileRef = useRef<HTMLInputElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const onExport = () => {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `flow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("تم تنزيل النسخة الاحتياطية");
  };

  const onImport = async (file?: File) => {
    if (!file) return;
    const ok = importJSON(await file.text());
    if (ok) toast("تم استيراد البيانات بنجاح");
    else toast("الملف غير صالح أو تالف", "error");
    if (fileRef.current) fileRef.current.value = "";
  };

  const onReset = async () => {
    const ok = await confirm({
      title: "مسح كل البيانات؟",
      message: "سيتم حذف كل الخطط والمهام نهائياً ولا يمكن التراجع. ننصحك بأخذ نسخة احتياطية أولاً.",
      confirmText: "نعم، امسح الكل",
      danger: true,
    });
    if (!ok) return;
    resetAll();
    toast("تم مسح كل البيانات", "info");
  };

  return (
    <>
      {/* الشريط الجانبي (شاشات كبيرة) */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e border-slate-200 bg-white p-4 md:flex dark:border-slate-800 dark:bg-slate-900">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2 pt-2">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-white">
            <Check size={22} strokeWidth={3} />
          </span>
          <span>
            <span className="block text-lg font-bold leading-tight">{SITE.name}</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {SITE.tagline}
            </span>
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive(href)
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="space-y-1 border-t border-slate-200 pt-3 dark:border-slate-800">
          <Link
            href="/about"
            className={cn(
              "btn w-full justify-start",
              isActive("/about")
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                : "btn-ghost"
            )}
          >
            <Info size={18} /> حول المشروع
          </Link>
          <ThemeToggle withLabel />
          <button onClick={onExport} className="btn btn-ghost w-full justify-start">
            <Download size={18} /> نسخة احتياطية
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn btn-ghost w-full justify-start"
          >
            <Upload size={18} /> استيراد
          </button>
          <button onClick={onReset} className="btn btn-danger w-full justify-start">
            <RotateCcw size={18} /> مسح كل البيانات
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => onImport(e.target.files?.[0])}
          />
        </div>
      </aside>

      {/* شريط علوي (موبايل) */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-900/90">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white">
            <Check size={18} strokeWidth={3} />
          </span>
          {SITE.name}
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/about" className="icon-btn" aria-label="حول المشروع">
            <Info size={18} />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="px-4 pb-28 pt-6 md:ps-64 md:pb-10">
        <div className="mx-auto max-w-6xl md:px-8">
          {ready ? (
            children
          ) : (
            <div className="grid h-[60vh] place-items-center text-sm text-slate-400">
              جارٍ التحميل…
            </div>
          )}
          <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
            طُوّر بواسطة{" "}
            <a
              href={SITE.author.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              {SITE.author.name}
            </a>
            {" · "}
            <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              حول المشروع
            </Link>
          </footer>
        </div>
      </main>

      {/* تنقّل سفلي (موبايل) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-900/95">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
              isActive(href)
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-slate-500 dark:text-slate-400"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
