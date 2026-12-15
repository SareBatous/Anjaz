import type { Plan, Task } from "./types";
import { addDays, diffDays, parseDate, todayStr } from "./utils";

export const pct = (done: number, total: number) =>
  total ? Math.round((done / total) * 100) : 0;

export function dayStats(tasks: Task[], date: string) {
  const t = tasks.filter((x) => x.date === date);
  return { total: t.length, done: t.filter((x) => x.done).length };
}

/** آخر n يوم (تنتهي عند endDate) مع عدد المهام والمنجز في كل يوم */
export function lastDays(tasks: Task[], n: number, endDate = todayStr()) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(endDate, i - (n - 1));
    return { date, ...dayStats(tasks, date) };
  });
}

/** عدد المهام المنجزة في كل يوم (حسب تاريخ الإنجاز الفعلي) */
export function completionCounts(tasks: Task[]) {
  const map: Record<string, number> = {};
  for (const t of tasks) {
    if (t.done && t.completedDate) {
      map[t.completedDate] = (map[t.completedDate] ?? 0) + 1;
    }
  }
  return map;
}

/** عدد الأيام المتتالية التي أُنجزت فيها مهمة واحدة على الأقل */
export function streak(tasks: Task[], today = todayStr()) {
  const counts = completionCounts(tasks);
  let day = counts[today] ? today : addDays(today, -1);
  let n = 0;
  while (counts[day]) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function planProgress(plan: Plan, tasks: Task[], today = todayStr()) {
  const t = tasks.filter((x) => x.planId === plan.id);
  const done = t.filter((x) => x.done).length;
  const totalDays = diffDays(plan.startDate, plan.endDate) + 1;
  const elapsed = Math.min(
    totalDays,
    Math.max(0, diffDays(plan.startDate, today) + 1)
  );
  const status: "upcoming" | "active" | "ended" =
    today < plan.startDate ? "upcoming" : today > plan.endDate ? "ended" : "active";
  return {
    total: t.length,
    done,
    percent: pct(done, t.length),
    totalDays,
    elapsedPercent: pct(elapsed, totalDays),
    daysLeft: Math.max(0, diffDays(today, plan.endDate)),
    daysToStart: Math.max(0, diffDays(today, plan.startDate)),
    status,
  };
}

/** ترتيب أيام الأسبوع: السبت = 0 */
export const weekdayIndex = (date: string) => (parseDate(date).getDay() + 1) % 7;
