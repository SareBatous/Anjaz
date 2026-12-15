"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AppData,
  Plan,
  PlanInput,
  Priority,
  Task,
  TaskInput,
} from "./types";
import { addDays, planEndDate, todayStr, uid } from "./utils";

const KEY = "flow-planner-v1";
const EMPTY: AppData = { plans: [], tasks: [], focus: {} };

interface Store extends AppData {
  ready: boolean;
  addPlan: (input: PlanInput) => Plan;
  updatePlan: (id: string, input: PlanInput) => void;
  deletePlan: (id: string) => void;
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, input: TaskInput) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  addFocusSession: () => void;
  exportJSON: () => string;
  importJSON: (raw: string) => boolean;
  loadSample: () => void;
  resetAll: () => void;
}

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
}

function isValid(d: unknown): d is AppData {
  if (!d || typeof d !== "object") return false;
  const x = d as Partial<AppData>;
  return Array.isArray(x.plans) && Array.isArray(x.tasks);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);

  // تحميل من localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValid(parsed)) setData({ ...EMPTY, ...parsed });
      }
    } catch {
      /* بيانات تالفة: نبدأ من الصفر */
    }
    setReady(true);
  }, []);

  // حفظ تلقائي
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* مساحة التخزين ممتلئة */
    }
  }, [data, ready]);

  const addPlan = useCallback((input: PlanInput) => {
    const plan: Plan = {
      ...input,
      id: uid(),
      endDate: planEndDate(input.startDate, input.type),
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, plans: [plan, ...d.plans] }));
    return plan;
  }, []);

  const updatePlan = useCallback((id: string, input: PlanInput) => {
    setData((d) => ({
      ...d,
      plans: d.plans.map((p) =>
        p.id === id
          ? { ...p, ...input, endDate: planEndDate(input.startDate, input.type) }
          : p
      ),
    }));
  }, []);

  const deletePlan = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      plans: d.plans.filter((p) => p.id !== id),
      tasks: d.tasks.map((t) => (t.planId === id ? { ...t, planId: null } : t)),
    }));
  }, []);

  const addTask = useCallback((input: TaskInput) => {
    const task: Task = {
      ...input,
      id: uid(),
      done: false,
      completedDate: null,
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({ ...d, tasks: [task, ...d.tasks] }));
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...input } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              done: !t.done,
              completedDate: !t.done ? todayStr() : null,
            }
          : t
      ),
    }));
  }, []);

  const addFocusSession = useCallback(() => {
    const day = todayStr();
    setData((d) => ({
      ...d,
      focus: { ...d.focus, [day]: (d.focus[day] ?? 0) + 1 },
    }));
  }, []);

  const exportJSON = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const importJSON = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      if (!isValid(parsed)) return false;
      setData({ ...EMPTY, ...parsed });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAll = useCallback(() => setData(EMPTY), []);

  const loadSample = useCallback(() => {
    const today = todayStr();
    const now = new Date().toISOString();
    const weekPlan: Plan = {
      id: uid(),
      title: "أسبوع التركيز على المشروع",
      description: "إنهاء الواجهة الأمامية وكتابة الاختبارات",
      type: "week",
      startDate: addDays(today, -3),
      endDate: planEndDate(addDays(today, -3), "week"),
      color: "#6366f1",
      createdAt: now,
    };
    const monthPlan: Plan = {
      id: uid(),
      title: "خطة تعلّم Payload CMS",
      description: "بناء 5 مواقع تدريبية خلال شهر",
      type: "month",
      startDate: addDays(today, -14),
      endDate: planEndDate(addDays(today, -14), "month"),
      color: "#10b981",
      createdAt: now,
    };
    const titles = [
      "مراجعة الدروس",
      "كتابة كود المكوّنات",
      "حل تمارين تطبيقية",
      "تصميم الواجهة في Figma",
      "قراءة التوثيق",
      "إصلاح الأخطاء",
      "تمرين رياضي",
    ];
    const prios: Priority[] = ["high", "medium", "low"];
    const tasks: Task[] = [];
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = -13; i <= 3; i++) {
      const date = addDays(today, i);
      const count = 2 + Math.floor(rnd() * 3);
      for (let k = 0; k < count; k++) {
        const past = date < today;
        const done = past ? rnd() > 0.3 : date === today && k === 0;
        tasks.push({
          id: uid(),
          title: titles[Math.floor(rnd() * titles.length)],
          notes: "",
          date,
          planId: rnd() > 0.5 ? weekPlan.id : monthPlan.id,
          priority: prios[Math.floor(rnd() * 3)],
          estimateMin: [25, 45, 60, null][Math.floor(rnd() * 4)],
          done,
          completedDate: done ? date : null,
          createdAt: now,
        });
      }
    }
    setData({
      plans: [weekPlan, monthPlan],
      tasks,
      focus: { [addDays(today, -1)]: 3, [today]: 1 },
    });
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...data,
      ready,
      addPlan,
      updatePlan,
      deletePlan,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addFocusSession,
      exportJSON,
      importJSON,
      loadSample,
      resetAll,
    }),
    [
      data,
      ready,
      addPlan,
      updatePlan,
      deletePlan,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addFocusSession,
      exportJSON,
      importJSON,
      loadSample,
      resetAll,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
