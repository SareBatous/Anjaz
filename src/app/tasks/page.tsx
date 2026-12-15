"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useStore } from "@/src/lib/store";
import type { Priority, Task } from "@/src/lib/types";
import { PRIORITIES, addDays, cn, priorityRank, relDay, todayStr } from "@/src/lib/utils";
import { EmptyState, PageHeader } from "@/src/components/ui";
import { TaskItem } from "@/src/components/TaskItem";
import { TaskModal } from "@/src/components/TaskModal";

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
  const { tasks, plans } = useStore();
  const [modal, setModal] = useState<{ open: boolean; task?: Task | null }>({ open: false });
  const [q, setQ] = useState("");
  const [when, setWhen] = useState<When>("all");
  const [status, setStatus] = useState<Status>("all");
  const [planId, setPlanId] = useState("");
  const [priority, setPriority] = useState<"" | Priority>("");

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

  return (
    <>
      <PageHeader
        title="المهام"
        subtitle={`${total} مهمة ضمن الفلاتر الحالية`}
        actions={
          <button className="btn btn-primary" onClick={() => setModal({ open: true })}>
            <Plus size={16} /> مهمة جديدة
          </button>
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
        <div className="space-y-5">
          {groups.map(([date, items]) => (
            <section key={date} className="card p-3 sm:p-4">
              <h2
                className={cn(
                  "mb-2 px-2 text-sm font-bold",
                  date === today && "text-indigo-600 dark:text-indigo-400",
                  date < today && "text-slate-500"
                )}
              >
                {relDay(date, today)}
                <span className="ms-2 text-xs font-normal text-slate-400">
                  {items.filter((i) => i.done).length}/{items.length}
                </span>
              </h2>
              <div className="space-y-0.5">
                {items.map((t) => (
                  <TaskItem key={t.id} task={t} onEdit={(task) => setModal({ open: true, task })} />
                ))}
              </div>
            </section>
          ))}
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

      <TaskModal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        task={modal.task}
      />
    </>
  );
}
