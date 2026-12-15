"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/src/lib/store";
import type { Plan, PlanType } from "@/src/lib/types";
import {
  PLAN_COLORS,
  PLAN_TYPES,
  cn,
  fmtDate,
  planEndDate,
  todayStr,
} from "@/src/lib/utils";
import { Modal } from "./ui";
import { useFeedback } from "./Feedback";

interface Props {
  open: boolean;
  onClose: () => void;
  plan?: Plan | null;
}

export function PlanModal({ open, onClose, plan }: Props) {
  return (
    <Modal open={open} onClose={onClose} title={plan ? "تعديل الخطة" : "خطة جديدة"}>
      <PlanForm key={plan?.id ?? "new"} plan={plan} onClose={onClose} />
    </Modal>
  );
}

function PlanForm({ plan, onClose }: { plan?: Plan | null; onClose: () => void }) {
  const { addPlan, updatePlan, plans } = useStore();
  const { toast } = useFeedback();
  const [title, setTitle] = useState(plan?.title ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [type, setType] = useState<PlanType>(plan?.type ?? "week");
  const [startDate, setStartDate] = useState(plan?.startDate ?? todayStr());
  const [color, setColor] = useState(
    plan?.color ?? PLAN_COLORS[plans.length % PLAN_COLORS.length]
  );

  const end = planEndDate(startDate, type);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const input = {
      title: title.trim(),
      description: description.trim(),
      type,
      startDate,
      color,
    };
    if (plan) updatePlan(plan.id, input);
    else addPlan(input);
    toast(plan ? "تم حفظ التعديلات" : "تم إنشاء الخطة");
    onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="p-title">اسم الخطة</label>
        <input
          id="p-title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثال: خطة إنهاء مشروع التخرج"
          autoFocus
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="p-desc">الهدف (اختياري)</label>
        <textarea
          id="p-desc"
          className="input min-h-20 resize-y"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <span className="label">مدة الخطة</span>
        <div className="grid grid-cols-4 gap-2">
          {PLAN_TYPES.map((t) => (
            <button
              type="button"
              key={t.value}
              onClick={() => setType(t.value)}
              className={cn(
                "cursor-pointer rounded-xl border px-2 py-2.5 text-center text-sm transition",
                type === t.value
                  ? "border-indigo-500 bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                  : "border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="p-start">تاريخ البداية</label>
        <input
          id="p-start"
          type="date"
          className="input"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          تنتهي الخطة في: <b>{fmtDate(end)}</b>
        </p>
      </div>

      <div>
        <span className="label">اللون</span>
        <div className="flex flex-wrap gap-2">
          {PLAN_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              aria-label={`لون ${c}`}
              className={cn(
                "size-8 cursor-pointer rounded-full transition",
                color === c && "ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900"
              )}
              style={{ background: c }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn btn-ghost">
          إلغاء
        </button>
        <button type="submit" className="btn btn-primary">
          {plan ? "حفظ التعديلات" : "إنشاء الخطة"}
        </button>
      </div>
    </form>
  );
}
