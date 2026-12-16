import type { PlanType, Priority } from "./types";

export const cn = (...c: (string | false | null | undefined)[]) =>
  c.filter(Boolean).join(" ");

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

/* ---------- التواريخ (نصوص YYYY-MM-DD بالتوقيت المحلي) ---------- */

export const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

export const parseDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const todayStr = () => toDateStr(new Date());

export const addDays = (s: string, n: number) => {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
};

export const addMonths = (s: string, n: number) => {
  const d = parseDate(s);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toDateStr(d);
};

export const diffDays = (a: string, b: string) =>
  Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000);

export function planEndDate(start: string, type: PlanType): string {
  switch (type) {
    case "week":
      return addDays(start, 6);
    case "month":
      return addDays(addMonths(start, 1), -1);
    case "quarter":
      return addDays(addMonths(start, 3), -1);
    case "half":
      return addDays(addMonths(start, 6), -1);
  }
}

const LOCALE = "ar-u-nu-latn";

export const fmtDate = (s: string) =>
  parseDate(s).toLocaleDateString(LOCALE, { day: "numeric", month: "long" });

export const fmtDateLong = (s: string) =>
  parseDate(s).toLocaleDateString(LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

export const fmtWeekday = (s: string) =>
  parseDate(s).toLocaleDateString(LOCALE, { weekday: "short" });

export function relDay(s: string, today = todayStr()): string {
  const d = diffDays(today, s);
  if (d === 0) return "اليوم";
  if (d === 1) return "غداً";
  if (d === -1) return "أمس";
  return fmtDateLong(s);
}

/* ---------- ثوابت العرض ---------- */

export const PLAN_TYPES: { value: PlanType; label: string; hint: string }[] = [
  { value: "week", label: "أسبوع", hint: "7 أيام" },
  { value: "month", label: "شهر", hint: "شهر كامل" },
  { value: "quarter", label: "3 أشهر", hint: "ربع سنة" },
  { value: "half", label: "6 أشهر", hint: "نصف سنة" },
];

export const planTypeLabel = (t: PlanType) =>
  PLAN_TYPES.find((p) => p.value === t)?.label ?? t;

export const PRIORITIES: {
  value: Priority;
  label: string;
  badge: string;
  dot: string;
}[] = [
  {
    value: "high",
    label: "عالية",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    dot: "bg-rose-500",
  },
  {
    value: "medium",
    label: "متوسطة",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  {
    value: "low",
    label: "منخفضة",
    badge: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    dot: "bg-slate-400",
  },
];

export const priorityMeta = (p: Priority) =>
  PRIORITIES.find((x) => x.value === p) ?? PRIORITIES[1];

export const priorityRank: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const PLAN_COLORS = [
  "#2563eb",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
];

/* ---------- الامتحانات ---------- */

/** عدد الأيام المتبقية حتى تاريخ معيّن (سالب إن كان قد مضى) */
export const daysUntil = (date: string, today = todayStr()) => diffDays(today, date);

/** ألوان العدّاد حسب قرب الموعد: أحمر (≤3)، برتقالي (≤7)، أزرق، رمادي للمنتهي */
export function examTone(days: number) {
  if (days < 0)
    return "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
  if (days <= 3)
    return "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300";
  if (days <= 7)
    return "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300";
  return "bg-brand-100 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300";
}

/** نص العدّاد: الرقم الكبير والوحدة تحته */
export function countdownParts(days: number): { big: string; unit: string } {
  if (days === 0) return { big: "اليوم", unit: "" };
  if (days === 1) return { big: "غداً", unit: "" };
  if (days === 2) return { big: "2", unit: "يومان" };
  if (days < 0) return { big: String(Math.abs(days)), unit: "يوم مضى" };
  return { big: String(days), unit: days <= 10 ? "أيام" : "يوماً" };
}
