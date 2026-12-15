"use client";

import { Check, Clock, Pencil, Trash2 } from "lucide-react";
import { useStore } from "@/src/lib/store";
import type { Task } from "@/src/lib/types";
import { cn, priorityMeta } from "@/src/lib/utils";
import { useFeedback } from "./Feedback";

interface Props {
  task: Task;
  onEdit: (t: Task) => void;
  showDate?: boolean;
  /** وضع التحديد المتعدد: الضغط على الصف يحدّده بدل التعديل */
  selectMode?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function TaskItem({
  task,
  onEdit,
  showDate = false,
  selectMode = false,
  selected = false,
  onToggleSelect,
}: Props) {
  const { plans, toggleTask, deleteTask, restoreTasks } = useStore();
  const { confirm, toast } = useFeedback();
  const plan = plans.find((p) => p.id === task.planId);
  const pr = priorityMeta(task.priority);

  const onDelete = async () => {
    const ok = await confirm({
      title: "حذف المهمة؟",
      message: `سيتم حذف «${task.title}» نهائياً.`,
      confirmText: "حذف",
      danger: true,
    });
    if (!ok) return;
    deleteTask(task.id);
    toast("تم حذف المهمة", "success", {
      label: "تراجع",
      onClick: () => restoreTasks([task]),
    });
  };

  const select = () => onToggleSelect?.(task.id);

  return (
    <div
      onClick={selectMode ? select : undefined}
      onKeyDown={
        selectMode
          ? (e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                select();
              }
            }
          : undefined
      }
      role={selectMode ? "checkbox" : undefined}
      aria-checked={selectMode ? selected : undefined}
      tabIndex={selectMode ? 0 : undefined}
      className={cn(
        "flex items-start gap-3 rounded-xl border border-transparent px-3 py-2.5 transition",
        selectMode
          ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
          : "hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/40",
        selected && "border-indigo-300! bg-indigo-50/70 dark:border-indigo-800! dark:bg-indigo-950/30",
        task.done && !selectMode && "opacity-60"
      )}
    >
      {selectMode ? (
        <span
          aria-hidden
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition",
            selected
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 dark:border-slate-600"
          )}
        >
          {selected && <Check size={13} strokeWidth={3} />}
        </span>
      ) : (
        <button
          onClick={() => toggleTask(task.id)}
          aria-label={task.done ? "إلغاء الإنجاز" : "تحديد كمنجزة"}
          aria-pressed={task.done}
          className={cn(
            "mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border-2 transition",
            task.done
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 hover:border-indigo-500 dark:border-slate-600"
          )}
        >
          {task.done && <Check size={14} strokeWidth={3} />}
        </button>
      )}

      <div className="min-w-0 flex-1">
        <div className={cn("text-sm font-medium", task.done && "text-slate-400 line-through")}>
          {task.title}
        </div>
        {task.notes && (
          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
            {task.notes}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className={cn("rounded-md px-1.5 py-0.5 font-medium", pr.badge)}>
            {pr.label}
          </span>
          {plan && (
            <span className="flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <span className="size-1.5 rounded-full" style={{ background: plan.color }} />
              {plan.title}
            </span>
          )}
          {task.estimateMin && (
            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Clock size={12} /> {task.estimateMin} د
            </span>
          )}
          {showDate && <span className="text-slate-400">{task.date}</span>}
        </div>
      </div>

      {/* أزرار التعديل والحذف ظاهرة دائماً (بدون الحاجة لـ hover) */}
      {!selectMode && (
        <div className="flex shrink-0 gap-0.5">
          <button onClick={() => onEdit(task)} className="icon-btn" aria-label="تعديل">
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            className="icon-btn hover:bg-rose-50! hover:text-rose-600! dark:hover:bg-rose-950/40! dark:hover:text-rose-400!"
            aria-label="حذف"
          >
            <Trash2 size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
