"use client";

import { cn, fmtWeekday, parseDate, todayStr, addDays } from "@/src/lib/utils";
import { pct, weekdayIndex } from "@/src/lib/stats";

/* ---------- حلقة التقدّم ---------- */
export function ProgressRing({
  value,
  size = 140,
  stroke = 12,
  label,
  sub,
}: {
  value: number; // 0..100
  size?: number;
  stroke?: number;
  label?: string;
  sub?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * v) / 100}
          className="stroke-indigo-600 transition-[stroke-dashoffset] duration-700 dark:stroke-indigo-400"
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-3xl font-bold">{label ?? `${Math.round(v)}%`}</div>
        {sub && <div className="text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
      </div>
    </div>
  );
}

/* ---------- شريط تقدّم ---------- */
export function ProgressBar({
  value,
  color = "#6366f1",
  className,
}: {
  value: number;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800", className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }}
      />
    </div>
  );
}

/* ---------- مخطط أعمدة: المهام المنجزة مقابل الكل ---------- */
export function BarChart({
  data,
}: {
  data: { date: string; done: number; total: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.total));
  const today = todayStr();
  const dense = data.length > 10;

  return (
    <div>
      <div className="flex h-44 items-end gap-1 sm:gap-2" dir="rtl">
        {data.map((d) => {
          const totalH = (d.total / max) * 100;
          const doneH = d.total ? (d.done / d.total) * 100 : 0;
          return (
            <div
              key={d.date}
              className="group relative flex h-full flex-1 flex-col justify-end"
              title={`${d.date}: ${d.done} من ${d.total} (${pct(d.done, d.total)}%)`}
            >
              <div
                className={cn(
                  "relative w-full overflow-hidden rounded-t-md bg-slate-200 transition-all dark:bg-slate-800",
                  d.date === today && "ring-2 ring-indigo-400/60"
                )}
                style={{ height: `${Math.max(totalH, d.total ? 6 : 2)}%` }}
              >
                <div
                  className="absolute inset-x-0 bottom-0 bg-indigo-600 transition-all duration-700 dark:bg-indigo-500"
                  style={{ height: `${doneH}%` }}
                />
              </div>
              <div className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white group-hover:block dark:bg-slate-100 dark:text-slate-900">
                {d.done}/{d.total}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1 sm:gap-2" dir="rtl">
        {data.map((d, i) => (
          <div
            key={d.date}
            className={cn(
              "flex-1 text-center text-[10px] text-slate-500 dark:text-slate-400 sm:text-xs",
              d.date === today && "font-bold text-indigo-600 dark:text-indigo-400"
            )}
          >
            {dense
              ? i % 3 === 0 || d.date === today
                ? parseDate(d.date).getDate()
                : ""
              : fmtWeekday(d.date)}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-indigo-600" /> منجز
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-slate-300 dark:bg-slate-700" /> إجمالي المهام
        </span>
      </div>
    </div>
  );
}

/* ---------- خريطة حرارية للنشاط (آخر 12 أسبوع) ---------- */
export function Heatmap({ counts, weeks = 12 }: { counts: Record<string, number>; weeks?: number }) {
  const today = todayStr();
  const start = addDays(today, -(weeks * 7 - 1));
  const pad = weekdayIndex(start);
  const cells: (string | null)[] = [
    ...Array.from({ length: pad }, () => null),
    ...Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i)),
  ];

  const level = (n: number) =>
    n === 0
      ? "bg-slate-100 dark:bg-slate-800"
      : n === 1
        ? "bg-indigo-200 dark:bg-indigo-900"
        : n === 2
          ? "bg-indigo-400 dark:bg-indigo-700"
          : "bg-indigo-600 dark:bg-indigo-500";

  return (
    <div className="overflow-x-auto pb-1" dir="ltr">
      <div className="inline-grid grid-flow-col grid-rows-7 gap-1">
        {cells.map((d, i) =>
          d === null ? (
            <span key={`p${i}`} className="size-3.5" />
          ) : (
            <span
              key={d}
              title={`${d}: ${counts[d] ?? 0} مهمة منجزة`}
              className={cn("size-3.5 rounded-[4px]", level(counts[d] ?? 0), d > today && "opacity-0")}
            />
          )
        )}
      </div>
    </div>
  );
}
