"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarRange,
  CheckCircle2,
  Flame,
  Plus,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { useStore } from "@/src/lib/store";
import type { Task } from "@/src/lib/types";
import {
  cn,
  fmtDateLong,
  planTypeLabel,
  priorityRank,
  todayStr,
} from "@/src/lib/utils";
import {
  completionCounts,
  dayStats,
  lastDays,
  pct,
  planProgress,
  streak,
} from "@/src/lib/stats";
import { BarChart, Heatmap, ProgressBar, ProgressRing } from "@/src/components/charts";
import { EmptyState, PageHeader, StatCard } from "@/src/components/ui";
import { TaskItem } from "@/src/components/TaskItem";
import { TaskModal } from "@/src/components/TaskModal";
import { PlanModal } from "@/src/components/PlanModal";
import { ExamsWidget } from "@/src/components/ExamsWidget";

export default function DashboardPage() {
  const { tasks, plans, focus, loadSample } = useStore();
  const [taskModal, setTaskModal] = useState<{ open: boolean; task?: Task | null }>({
    open: false,
  });
  const [planModal, setPlanModal] = useState(false);
  const [range, setRange] = useState<7 | 14 | 30>(7);

  const today = todayStr();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "صباح الخير" : hour < 18 ? "نهارك سعيد" : "مساء الخير";

  const todayTasks = tasks
    .filter((t) => t.date === today)
    .sort((a, b) => Number(a.done) - Number(b.done) || priorityRank[a.priority] - priorityRank[b.priority]);
  const todayStat = dayStats(tasks, today);
  const week = lastDays(tasks, 7);
  const weekDone = week.reduce((s, d) => s + d.done, 0);
  const weekTotal = week.reduce((s, d) => s + d.total, 0);
  const overdue = tasks
    .filter((t) => !t.done && t.date < today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const activePlans = plans.filter((p) => p.startDate <= today && p.endDate >= today);
  const chartData = lastDays(tasks, range);
  const focusToday = focus[today] ?? 0;

  if (!tasks.length && !plans.length) {
    return (
      <>
        <PageHeader title={greeting} subtitle={fmtDateLong(today)} />
        <EmptyState
          title="ابدأ رحلتك في تنظيم الوقت"
          text="أنشئ خطة أسبوعية أو شهرية وأضف مهامك اليومية، أو جرّب النظام ببيانات تجريبية لتشاهد الرسوم البيانية."
          action={
            <>
              <button className="btn btn-primary" onClick={() => setPlanModal(true)}>
                <Plus size={16} /> إنشاء خطة
              </button>
              <button className="btn btn-outline" onClick={() => setTaskModal({ open: true })}>
                <Plus size={16} /> إضافة مهمة
              </button>
              <button className="btn btn-ghost" onClick={loadSample}>
                <Sparkles size={16} /> بيانات تجريبية
              </button>
            </>
          }
        />
        <PlanModal open={planModal} onClose={() => setPlanModal(false)} />
        <TaskModal
          open={taskModal.open}
          onClose={() => setTaskModal({ open: false })}
          task={taskModal.task}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={greeting}
        subtitle={fmtDateLong(today)}
        actions={
          <button className="btn btn-primary" onClick={() => setTaskModal({ open: true })}>
            <Plus size={16} /> مهمة جديدة
          </button>
        }
      />

      {/* بطاقات الإحصاء */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="مهام اليوم"
          value={`${todayStat.done}/${todayStat.total}`}
          hint={todayStat.total ? `${pct(todayStat.done, todayStat.total)}% منجز` : "لا توجد مهام"}
          icon={<CheckCircle2 size={22} />}
          tone="brand"
        />
        <StatCard
          label="إنجاز آخر 7 أيام"
          value={`${pct(weekDone, weekTotal)}%`}
          hint={`${weekDone} من ${weekTotal} مهمة`}
          icon={<Target size={22} />}
          tone="emerald"
        />
        <StatCard
          label="أيام متتالية"
          value={streak(tasks)}
          hint="يوم فيه إنجاز واحد على الأقل"
          icon={<Flame size={22} />}
          tone="amber"
        />
        <StatCard
          label="جلسات التركيز اليوم"
          value={focusToday}
          hint="بطريقة بومودورو"
          icon={<Timer size={22} />}
          tone="sky"
        />
      </div>

      <ExamsWidget />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* مهام اليوم */}
        <section className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">مهام اليوم</h2>
            <Link href="/tasks" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
              كل المهام
            </Link>
          </div>
          {todayTasks.length ? (
            <div className="-mx-2 space-y-0.5">
              {todayTasks.map((t) => (
                <TaskItem key={t.id} task={t} onEdit={(task) => setTaskModal({ open: true, task })} />
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              ما في مهام لليوم. أضف مهمة وابدأ.
            </p>
          )}
        </section>

        {/* حلقة التقدم */}
        <section className="card grid place-items-center gap-3 p-5">
          <h2 className="self-start font-bold">تقدّم اليوم</h2>
          <ProgressRing
            value={pct(todayStat.done, todayStat.total)}
            sub={`${todayStat.done} من ${todayStat.total}`}
          />
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {todayStat.total && todayStat.done === todayStat.total
              ? "ممتاز! أنهيت كل مهام اليوم 🎉"
              : "كل مهمة بتخليك أقرب لهدفك"}
          </p>
        </section>
      </div>

      {/* المخطط البياني */}
      <section className="card mt-6 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">الإنجاز اليومي</h2>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {([7, 14, 30] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition",
                  range === r
                    ? "bg-white shadow-sm dark:bg-slate-950"
                    : "text-slate-500 dark:text-slate-400"
                )}
              >
                {r} يوم
              </button>
            ))}
          </div>
        </div>
        <BarChart data={chartData} />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* الخطط النشطة */}
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">الخطط النشطة</h2>
            <Link href="/plans" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
              كل الخطط
            </Link>
          </div>
          {activePlans.length ? (
            <div className="space-y-4">
              {activePlans.map((p) => {
                const pr = planProgress(p, tasks);
                return (
                  <div key={p.id}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <span className="size-2.5 rounded-full" style={{ background: p.color }} />
                        {p.title}
                        <span className="text-xs font-normal text-slate-400">
                          · {planTypeLabel(p.type)}
                        </span>
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {pr.percent}% · باقي {pr.daysLeft} يوم
                      </span>
                    </div>
                    <ProgressBar value={pr.percent} color={p.color} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid place-items-center gap-3 py-6 text-center">
              <CalendarRange className="text-slate-300 dark:text-slate-600" size={32} />
              <p className="text-sm text-slate-500 dark:text-slate-400">ما في خطة نشطة حالياً.</p>
              <button className="btn btn-outline" onClick={() => setPlanModal(true)}>
                <Plus size={16} /> إنشاء خطة
              </button>
            </div>
          )}
        </section>

        {/* المتأخرة */}
        <section className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-bold">
            <AlertTriangle size={18} className="text-amber-500" />
            مهام متأخرة
            {overdue.length > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                {overdue.length}
              </span>
            )}
          </h2>
          {overdue.length ? (
            <div className="-mx-2 max-h-72 space-y-0.5 overflow-y-auto">
              {overdue.slice(0, 8).map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  showDate
                  onEdit={(task) => setTaskModal({ open: true, task })}
                />
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              ما في شي متأخر، شغل ممتاز 👏
            </p>
          )}
        </section>
      </div>

      {/* الخريطة الحرارية */}
      <section className="card mt-6 p-5">
        <h2 className="mb-4 font-bold">نشاطك خلال آخر 12 أسبوع</h2>
        <Heatmap counts={completionCounts(tasks)} />
      </section>

      <TaskModal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false })}
        task={taskModal.task}
      />
      <PlanModal open={planModal} onClose={() => setPlanModal(false)} />
    </>
  );
}
