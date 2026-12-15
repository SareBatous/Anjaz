"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCheck, ListChecks, Plus, Search, Trash2, X } from "lucide-react";
import { useStore } from "@/src/lib/store";
import type { Priority, Task } from "@/src/lib/types";
import { PRIORITIES, addDays, cn, priorityRank, relDay, todayStr } from "@/src/lib/utils";
import { EmptyState, PageHeader } from "@/src/components/ui";
import { TaskItem } from "@/src/components/TaskItem";
import { TaskModal } from "@/src/components/TaskModal";
import { useFeedback } from "@/src/components/Feedback";

type When = "all" | "today" | "week" | "overdue";
type Status = "all" | "pending" | "done";

const WHEN: { v: When; l: string }[] = [
  { v: "all", l: "الكل" },
  { v: "today", l: "اليوم" },
  { v: "week", l: "هذا الأسبوع" },
  { v: "overdue", l: "المتأخرة" },
];
const STATUS: { v: Status; l: string }[] = [
  { v: "all", l: "الكل" },
  { v: "pending", l: "قيد التنفيذ" },
  { v: "done", l: "المنجزة" },
];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition",
        active
          ? "bg-indigo-600 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      )}
    >
      {children}
    </button>
  );
}

export default function TasksPage() {
  const { tasks, plans, deleteTasks, restoreTasks, completeTasks } = useStore();
  const { confirm, toast } = useFeedback();
  const [modal, setModal] = useState<{ open: boolean; task?: Task | null }>({ open: false });
  const [q, setQ] = useState("");
  const [when, setWhen] = useState<When>("all");
  const [status, setStatus] = useState<Status>("all");
  const [planId, setPlanId] = useState("");
  const [priority, setPriority] = useState<"" | Priority>("");

  // وضع التحديد المتعدد
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const today = todayStr();

  const groups = useMemo(() => {
    const weekEnd = addDays(today, 6);
    const list = tasks.filter((t) => {
      if (q && !`${t.title} ${t.notes}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (status === "pending" && t.done) return false;
      if (status === "done" && !t.done) return false;
      if (planId && t.planId !== planId) return false;
      if (priority && t.priority !== priority) return false;
      if (when === "today" && t.date !== today) return false;
      if (when === "week" && (t.date < today || t.date > weekEnd)) return false;
      if (when === "overdue" && (t.done || t.date >= today)) return false;
      return true;
    });
    const map = new Map<string, Task[]>();
    for (const t of list) map.set(t.date, [...(map.get(t.date) ?? []), t]);
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(
        ([date, items]) =>
          [
            date,
            items.sort(
              (a, b) =>
                Number(a.done) - Number(b.done) ||
                priorityRank[a.priority] - priorityRank[b.priority]
            ),
          ] as const
      );
  }, [tasks, q, status, planId, priority, when, today]);

  const total = groups.reduce((s, [, i]) => s + i.length, 0);

  // التحديد الفعّال = المحدّد والظاهر حالياً فقط (حتى لا يُحذف شي مخفي بالفلاتر)
  const visibleTasks = useMemo(() => groups.flatMap(([, items]) => items), [groups]);
  const effective = useMemo(
    () => visibleTasks.filter((t) => selected.has(t.id)),
    [visibleTasks, selected]
  );
  const allSelected = total > 0 && effective.length === total;

  const exitSelect = () => {
    setSelectMode(false);
    setSelected(new Set());
  };

  useEffect(() => {
    if (!selectMode) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && exitSelect();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectMode]);

  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleMany = (ids: string[], on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  const bulkDelete = async () => {
    const victims = effective;
    if (!victims.length) return;
    const ok = await confirm({
      title: `حذف المهام المحددة (${victims.length})؟`,
      message: "سيتم حذف المهام المحددة نهائياً، ويمكنك التراجع مباشرة بعد الحذف.",
      confirmText: "حذف المحدد",
      danger: true,
    });
    if (!ok) return;
    deleteTasks(victims.map((t) => t.id));
    exitSelect();
    toast(`تم حذف ${victims.length} مهمة`, "success", {
      label: "تراجع",
      onClick: () => restoreTasks(victims),
    });
  };

  const bulkComplete = () => {
    const ids = effective.filter((t) => !t.done).map((t) => t.id);
    if (!ids.length) {
      toast("كل المهام المحددة منجزة أصلاً", "info");
      return;
    }
    completeTasks(ids);
    exitSelect();
    toast(`تم إنجاز ${ids.length} مهمة`);
  };

  return (
    <>
      <PageHeader
        title="المهام"
        subtitle={`${total} مهمة ضمن الفلاتر الحالية`}
        actions={
          <>
            {total > 0 && (
              <button
                className={cn("btn", selectMode ? "btn-primary" : "btn-outline")}
                onClick={() => (selectMode ? exitSelect() : setSelectMode(true))}
              >
                <ListChecks size={16} /> {selectMode ? "إنهاء التحديد" : "تحديد"}
              </button>
            )}
            <button className="btn btn-primary" onClick={() => setModal({ open: true })}>
              <Plus size={16} /> مهمة جديدة
            </button>
          </>
        }
      />

      {/* الفلاتر */}
      <div className="card mb-6 space-y-3 p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input ps-9"
            placeholder="ابحث في المهام…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <div className="flex flex-wrap gap-1.5">
            {WHEN.map((w) => (
              <Chip key={w.v} active={when === w.v} onClick={() => setWhen(w.v)}>
                {w.l}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATUS.map((s) => (
              <Chip key={s.v} active={status === s.v} onClick={() => setStatus(s.v)}>
                {s.l}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <select className="input" value={planId} onChange={(e) => setPlanId(e.target.value)}>
            <option value="">كل الخطط</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={priority}
            onChange={(e) => setPriority(e.target.value as "" | Priority)}
          >
            <option value="">كل الأولويات</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                أولوية {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {groups.length ? (
        <div className={cn("space-y-5", selectMode && "pb-24")}>
          {groups.map(([date, items]) => {
            const ids = items.map((i) => i.id);
            const dayAll = ids.every((id) => selected.has(id));
            return (
              <section key={date} className="card p-3 sm:p-4">
                <div className="mb-2 flex items-center justify-between px-2">
                  <h2
                    className={cn(
                      "text-sm font-bold",
                      date === today && "text-indigo-600 dark:text-indigo-400",
                      date < today && "text-slate-500"
                    )}
                  >
                    {relDay(date, today)}
                    <span className="ms-2 text-xs font-normal text-slate-400">
                      {items.filter((i) => i.done).length}/{items.length}
                    </span>
                  </h2>
                  {selectMode && (
                    <button
                      onClick={() => toggleMany(ids, !dayAll)}
                      className="cursor-pointer text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {dayAll ? "إلغاء تحديد اليوم" : "تحديد اليوم"}
                    </button>
                  )}
                </div>
                <div className="space-y-0.5">
                  {items.map((t) => (
                    <TaskItem
                      key={t.id}
                      task={t}
                      onEdit={(task) => setModal({ open: true, task })}
                      selectMode={selectMode}
                      selected={selected.has(t.id)}
                      onToggleSelect={toggleOne}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="ما في مهام مطابقة"
          text="غيّر الفلاتر أو أضف مهمة جديدة."
          action={
            <button className="btn btn-primary" onClick={() => setModal({ open: true })}>
              <Plus size={16} /> مهمة جديدة
            </button>
          }
        />
      )}

      {/* شريط الإجراءات الجماعية */}
      {selectMode && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 md:bottom-6 md:ps-64">
          <div className="animate-pop card pointer-events-auto flex w-full max-w-2xl flex-wrap items-center gap-2 p-3 shadow-xl">
            <span className="px-2 text-sm font-bold">
              {effective.length ? `${effective.length} محدّدة` : "اختر مهام"}
            </span>
            <button
              className="btn btn-ghost px-3 py-1.5 text-xs"
              onClick={() => toggleMany(visibleTasks.map((t) => t.id), !allSelected)}
            >
              {allSelected ? "إلغاء تحديد الكل" : "تحديد الكل"}
            </button>
            <span className="flex-1" />
            <button
              className="btn btn-outline px-3 py-1.5 text-xs"
              disabled={!effective.length}
              onClick={bulkComplete}
            >
              <CheckCheck size={15} /> إنجاز
            </button>
            <button
              className="btn bg-rose-600 px-3 py-1.5 text-xs text-white hover:bg-rose-500"
              disabled={!effective.length}
              onClick={bulkDelete}
            >
              <Trash2 size={15} /> حذف
            </button>
            <button className="icon-btn" onClick={exitSelect} aria-label="إنهاء التحديد">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <TaskModal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        task={modal.task}
      />
    </>
  );
}
