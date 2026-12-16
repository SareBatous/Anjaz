"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/src/lib/store";
import type { Exam } from "@/src/lib/types";
import { cn, daysUntil, fmtDateLong, todayStr } from "@/src/lib/utils";
import { EmptyState, PageHeader } from "@/src/components/ui";
import { Countdown } from "@/src/components/Countdown";
import { ExamModal } from "@/src/components/ExamModal";
import { useFeedback } from "@/src/components/Feedback";

function ExamCard({
  exam,
  today,
  onEdit,
  onDelete,
}: {
  exam: Exam;
  today: string;
  onEdit: (e: Exam) => void;
  onDelete: (e: Exam) => void;
}) {
  const days = daysUntil(exam.date, today);
  return (
    <article className={cn("card flex items-center gap-4 p-4", days < 0 && "opacity-70")}>
      <Countdown days={days} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-bold">{exam.title}</h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {fmtDateLong(exam.date)}
        </p>
        {exam.notes && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
            {exam.notes}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-0.5 sm:flex-row">
        <button onClick={() => onEdit(exam)} className="icon-btn" aria-label="تعديل">
          <Pencil size={15} />
        </button>
        <button
          onClick={() => onDelete(exam)}
          className="icon-btn hover:bg-rose-50! hover:text-rose-600! dark:hover:bg-rose-950/40! dark:hover:text-rose-400!"
          aria-label="حذف"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}

export default function ExamsPage() {
  const { exams, deleteExam, restoreExam } = useStore();
  const { confirm, toast } = useFeedback();
  const [modal, setModal] = useState<{ open: boolean; exam?: Exam | null }>({ open: false });
  const today = todayStr();

  const upcoming = exams
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = exams
    .filter((e) => e.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  const onDelete = async (exam: Exam) => {
    const ok = await confirm({
      title: "حذف الامتحان؟",
      message: `سيتم حذف «${exam.title}» نهائياً.`,
      confirmText: "حذف",
      danger: true,
    });
    if (!ok) return;
    deleteExam(exam.id);
    toast("تم حذف الامتحان", "success", {
      label: "تراجع",
      onClick: () => restoreExam(exam),
    });
  };

  return (
    <>
      <PageHeader
        title="الامتحانات"
        subtitle="عدّاد تنازلي لمواعيد امتحاناتك"
        actions={
          <button className="btn btn-primary" onClick={() => setModal({ open: true })}>
            <Plus size={16} /> امتحان جديد
          </button>
        }
      />

      {exams.length === 0 ? (
        <EmptyState
          title="ما أضفت أي امتحان بعد"
          text="أضف تاريخ امتحانك وراح يظهر لك عدّاد تنازلي بلوحة التحكم، فتنظّم مراجعتك قبل الموعد."
          action={
            <button className="btn btn-primary" onClick={() => setModal({ open: true })}>
              <Plus size={16} /> إضافة أول امتحان
            </button>
          }
        />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-sm font-bold text-slate-500 dark:text-slate-400">
              القادمة ({upcoming.length})
            </h2>
            {upcoming.length ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {upcoming.map((e) => (
                  <ExamCard
                    key={e.id}
                    exam={e}
                    today={today}
                    onEdit={(exam) => setModal({ open: true, exam })}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            ) : (
              <p className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                ما في امتحانات قادمة. أضف موعداً جديداً.
              </p>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-bold text-slate-500 dark:text-slate-400">
                المنتهية ({past.length})
              </h2>
              <div className="grid gap-3 lg:grid-cols-2">
                {past.map((e) => (
                  <ExamCard
                    key={e.id}
                    exam={e}
                    today={today}
                    onEdit={(exam) => setModal({ open: true, exam })}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ExamModal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        exam={modal.exam}
      />
    </>
  );
}
