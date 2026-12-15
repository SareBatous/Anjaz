"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/src/lib/store";
import type { Priority, Task } from "@/src/lib/types";
import { PRIORITIES, cn, todayStr } from "@/src/lib/utils";
import { Modal } from "./ui";
import { useFeedback } from "./Feedback";

interface Props {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultDate?: string;
  defaultPlanId?: string | null;
}

export function TaskModal({ open, onClose, task, ...rest }: Props) {
  // المفتاح يعيد تهيئة النموذج عند كل فتح/تبديل مهمة
  return (
    <Modal open={open} onClose={onClose} title={task ? "تعديل المهمة" : "مهمة جديدة"}>
      <TaskForm key={task?.id ?? "new"} task={task} onClose={onClose} {...rest} />
    </Modal>
  );
}

function TaskForm({
  task,
  onClose,
  defaultDate,
  defaultPlanId,
}: Omit<Props, "open">) {
  const { plans, addTask, updateTask } = useStore();
  const { toast } = useFeedback();
  const [title, setTitle] = useState(task?.title ?? "");
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [date, setDate] = useState(task?.date ?? defaultDate ?? todayStr());
  const [planId, setPlanId] = useState<string>(task?.planId ?? defaultPlanId ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [estimate, setEstimate] = useState<string>(
    task?.estimateMin ? String(task.estimateMin) : ""
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const input = {
      title: title.trim(),
      notes: notes.trim(),
      date,
      planId: planId || null,
      priority,
      estimateMin: estimate ? Math.max(1, Number(estimate)) : null,
    };
    if (task) updateTask(task.id, input);
    else addTask(input);
    toast(task ? "تم حفظ التعديلات" : "تمت إضافة المهمة");
    onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="t-title">عنوان المهمة</label>
        <input
          id="t-title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثال: مراجعة دروس React"
          autoFocus
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="t-notes">ملاحظات (اختياري)</label>
        <textarea
          id="t-notes"
          className="input min-h-20 resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="t-date">التاريخ</label>
          <input
            id="t-date"
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="t-est">المدة المتوقعة (دقيقة)</label>
          <input
            id="t-est"
            type="number"
            min={1}
            className="input"
            value={estimate}
            onChange={(e) => setEstimate(e.target.value)}
            placeholder="45"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="t-plan">الخطة</label>
        <select
          id="t-plan"
          className="input"
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
        >
          <option value="">بدون خطة</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="label">الأولوية</span>
        <div className="grid grid-cols-3 gap-2">
          {PRIORITIES.map((p) => (
            <button
              type="button"
              key={p.value}
              onClick={() => setPriority(p.value)}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm transition",
                priority === p.value
                  ? "border-indigo-500 bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                  : "border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              <span className={cn("size-2 rounded-full", p.dot)} />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn btn-ghost">
          إلغاء
        </button>
        <button type="submit" className="btn btn-primary">
          {task ? "حفظ التعديلات" : "إضافة المهمة"}
        </button>
      </div>
    </form>
  );
}
