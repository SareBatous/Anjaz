"use client";

import Link from "next/link";
import { GraduationCap, Plus } from "lucide-react";
import { useStore } from "@/src/lib/store";
import { daysUntil, fmtDateLong, todayStr } from "@/src/lib/utils";
import { Countdown } from "./Countdown";

/** ودجت لوحة التحكم: أقرب 3 امتحانات قادمة */
export function ExamsWidget() {
  const { exams } = useStore();
  const today = todayStr();
  const upcoming = exams
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  if (!upcoming.length) {
    return (
      <Link
        href="/exams"
        className="card mt-6 flex items-center gap-3 border-dashed p-4 transition hover:border-brand-300 hover:bg-brand-50/50 dark:hover:border-brand-800 dark:hover:bg-brand-950/20"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-300">
          <GraduationCap size={20} />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-bold">أضف موعد امتحانك</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            ابدأ العدّاد التنازلي لتنظّم مراجعتك قبل الموعد
          </span>
        </span>
        <Plus size={18} className="text-slate-400" />
      </Link>
    );
  }

  return (
    <section className="card mt-6 p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <GraduationCap size={18} className="text-brand-600 dark:text-brand-400" />
          الامتحانات القادمة
        </h2>
        <Link href="/exams" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
          كل الامتحانات
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {upcoming.map((e) => (
          <div
            key={e.id}
            className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
          >
            <Countdown days={daysUntil(e.date, today)} className="size-16" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold">{e.title}</div>
              <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {fmtDateLong(e.date)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
