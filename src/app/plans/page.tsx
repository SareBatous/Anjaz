"use client";

import { useState } from "react";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/src/lib/store";
import type { Plan, Task } from "@/src/lib/types";
import { cn, fmtDate, planTypeLabel, priorityRank } from "@/src/lib/utils";
import { planProgress } from "@/src/lib/stats";
import { ProgressBar } from "@/src/components/charts";
import { EmptyState, PageHeader } from "@/src/components/ui";
import { PlanModal } from "@/src/components/PlanModal";
import { TaskModal } from "@/src/components/TaskModal";
import { TaskItem } from "@/src/components/TaskItem";
import { useFeedback } from "@/src/components/Feedback";

const STATUS_LABEL = {
  active: { text: "نشطة", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" },
  upcoming: { text: "قادمة", cls: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300" },
  ended: { text: "منتهية", cls: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
};

export default function PlansPage() {
  const { plans, tasks, deletePlan } = useStore();
  const { confirm, toast } = useFeedback();

  const onDeletePlan = async (plan: Plan) => {
    const ok = await confirm({
      title: "حذف الخطة؟",
      message: `سيتم حذف «${plan.title}». مهامها ستبقى لكن بدون خطة.`,
      confirmText: "حذف الخطة",
      danger: true,
    });
    if (!ok) return;
    deletePlan(plan.id);
    toast("تم حذف الخطة");
  };
  const [planModal, setPlanModal] = useState<{ open: boolean; plan?: Plan | null }>({ open: false });
  const [taskModal, setTaskModal] = useState<{ open: boolean; task?: Task | null; planId?: string }>({
    open: false,
  });
  const [openId, setOpenId] = useState<string | null>(null);

  const sorted = [...plans].sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <>
      <PageHeader
        title="الخطط"
        subtitle="خطط أسبوعية، شهرية، ربع سنوية أو نصف سنوية"
        actions={
          <button className="btn btn-primary" onClick={() => setPlanModal({ open: true })}>
            <Plus size={16} /> خطة جديدة
          </button>
        }
      />

      {sorted.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {sorted.map((plan) => {
            const pr = planProgress(plan, tasks);
            const st = STATUS_LABEL[pr.status];
            const planTasks = tasks
              .filter((t) => t.planId === plan.id)
              .sort(
                (a, b) =>
                  a.date.localeCompare(b.date) ||
                  priorityRank[a.priority] - priorityRank[b.priority]
              );
            const open = openId === plan.id;

            return (
              <article key={plan.id} className="card overflow-hidden">
                <div className="h-1.5" style={{ background: plan.color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-lg font-bold">{plan.title}</h2>
                        <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium", st.cls)}>
                          {st.text}
                        </span>
                      </div>
                      {plan.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                          {plan.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0">
                      <button
                        className="icon-btn"
                        aria-label="تعديل"
                        onClick={() => setPlanModal({ open: true, plan })}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-btn hover:text-rose-600! dark:hover:text-rose-400!"
                        aria-label="حذف"
                        onClick={() => onDeletePlan(plan)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {planTypeLabel(plan.type)}
                    </span>
                    <span>
                      {fmtDate(plan.startDate)} ← {fmtDate(plan.endDate)}
                    </span>
                    {pr.status === "active" && <span>باقي {pr.daysLeft} يوم</span>}
                    {pr.status === "upcoming" && <span>تبدأ بعد {pr.daysToStart} يوم</span>}
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span>إنجاز المهام</span>
                        <span className="font-medium">
                          {pr.done}/{pr.total} · {pr.percent}%
                        </span>
                      </div>
                      <ProgressBar value={pr.percent} color={plan.color} />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>الوقت المنقضي</span>
                        <span>{pr.elapsedPercent}%</span>
                      </div>
                      <ProgressBar
                        value={pr.elapsedPercent}
                        color="#94a3b8"
                        className="h-1.5"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      className="btn btn-ghost -ms-3 px-3 py-1.5 text-xs"
                      onClick={() => setOpenId(open ? null : plan.id)}
                      aria-expanded={open}
                    >
                      <ChevronDown
                        size={16}
                        className={cn("transition", open && "rotate-180")}
                      />
                      {open ? "إخفاء المهام" : `عرض المهام (${planTasks.length})`}
                    </button>
                    <button
                      className="btn btn-outline px-3 py-1.5 text-xs"
                      onClick={() => setTaskModal({ open: true, planId: plan.id })}
                    >
                      <Plus size={14} /> مهمة
                    </button>
                  </div>

                  {open && (
                    <div className="-mx-2 mt-3 max-h-80 space-y-0.5 overflow-y-auto border-t border-slate-100 pt-3 dark:border-slate-800">
                      {planTasks.length ? (
                        planTasks.map((t) => (
                          <TaskItem
                            key={t.id}
                            task={t}
                            showDate
                            onEdit={(task) => setTaskModal({ open: true, task })}
                          />
                        ))
                      ) : (
                        <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">
                          ما في مهام بهالخطة لسا.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="ما عندك خطط بعد"
          text="الخطة بتجمع مهامك ضمن هدف وفترة زمنية محددة، وبتشوف تقدمك فيها بشكل واضح."
          action={
            <button className="btn btn-primary" onClick={() => setPlanModal({ open: true })}>
              <Plus size={16} /> إنشاء أول خطة
            </button>
          }
        />
      )}

      <PlanModal
        open={planModal.open}
        onClose={() => setPlanModal({ open: false })}
        plan={planModal.plan}
      />
      <TaskModal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false })}
        task={taskModal.task}
        defaultPlanId={taskModal.planId}
      />
    </>
  );
}
