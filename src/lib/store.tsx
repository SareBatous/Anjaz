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
  Exam,
  ExamInput,
  Plan,
  PlanInput,
  Priority,
  Task,
  TaskInput,
} from "./types";
import { addDays, planEndDate, todayStr, uid } from "./utils";

const KEY = "flow-planner-v1";
// مدى البيانات التجريبية: عدد الأيام الماضية والقادمة (اليوم يُحسب دائماً)
const SAMPLE_PAST_DAYS = 6;
const SAMPLE_FUTURE_DAYS = 0;

const EMPTY: AppData = { plans: [], tasks: [], focus: {}, exams: [] };

interface Store extends AppData {
  ready: boolean;
  addPlan: (input: PlanInput) => Plan;
  updatePlan: (id: string, input: PlanInput) => void;
  deletePlan: (id: string) => void;
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, input: TaskInput) => void;
  deleteTask: (id: string) => void;
  deleteTasks: (ids: string[]) => void;
  restoreTasks: (tasks: Task[]) => void;
  completeTasks: (ids: string[]) => void;
  toggleTask: (id: string) => void;
  addExam: (input: ExamInput) => void;
  updateExam: (id: string, input: ExamInput) => void;
  deleteExam: (id: string) => void;
  restoreExam: (exam: Exam) => void;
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
  return (
    Array.isArray(x.plans) &&
    Array.isArray(x.tasks) &&
    (x.exams === undefined || Array.isArray(x.exams))
  );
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
        // التحميل داخل effect ضروري: القراءة المباشرة وقت العرض تسبب اختلاف hydration
        // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const deleteTasks = useCallback((ids: string[]) => {
    const set = new Set(ids);
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => !set.has(t.id)) }));
  }, []);

  // إرجاع مهام محذوفة (للتراجع)
  const restoreTasks = useCallback((restored: Task[]) => {
    setData((d) => {
      const existing = new Set(d.tasks.map((t) => t.id));
      return { ...d, tasks: [...restored.filter((t) => !existing.has(t.id)), ...d.tasks] };
    });
  }, []);

  const completeTasks = useCallback((ids: string[]) => {
    const set = new Set(ids);
    const day = todayStr();
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) =>
        set.has(t.id) && !t.done ? { ...t, done: true, completedDate: day } : t
      ),
    }));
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

  const addExam = useCallback((input: ExamInput) => {
    const exam: Exam = { ...input, id: uid(), createdAt: new Date().toISOString() };
    setData((d) => ({ ...d, exams: [exam, ...d.exams] }));
  }, []);

  const updateExam = useCallback((id: string, input: ExamInput) => {
    setData((d) => ({
      ...d,
      exams: d.exams.map((e) => (e.id === id ? { ...e, ...input } : e)),
    }));
  }, []);

  const deleteExam = useCallback((id: string) => {
    setData((d) => ({ ...d, exams: d.exams.filter((e) => e.id !== id) }));
  }, []);

  // إرجاع امتحان محذوف (للتراجع)
  const restoreExam = useCallback((exam: Exam) => {
    setData((d) =>
      d.exams.some((e) => e.id === exam.id) ? d : { ...d, exams: [exam, ...d.exams] }
    );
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
      title: "أسبوع الالتزام",
      description: "الحفاظ على الرياضة والدراسة يومياً",
      type: "week",
      startDate: addDays(today, -3),
      endDate: planEndDate(addDays(today, -3), "week"),
      color: "#10b981",
      createdAt: now,
    };
    const monthPlan: Plan = {
      id: uid(),
      title: "خطة الدراسة الشهرية",
      description: "تطوير مهارات البرمجة ومراجعة الفيزياء",
      type: "month",
      startDate: addDays(today, -14),
      endDate: planEndDate(addDays(today, -14), "month"),
      color: "#2563eb",
      createdAt: now,
    };

    // ثلاث مهام ثابتة كل يوم
    const daily: {
      title: string;
      planId: string;
      priority: Priority;
      estimateMin: number;
    }[] = [
      { title: "ممارسة الرياضة", planId: weekPlan.id, priority: "medium", estimateMin: 45 },
      { title: "دراسة برمجة", planId: monthPlan.id, priority: "high", estimateMin: 90 },
      { title: "دراسة ومراجعة فيزياء", planId: monthPlan.id, priority: "high", estimateMin: 60 },
    ];

    let seed = 11;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    const tasks: Task[] = [];
    for (let i = -SAMPLE_PAST_DAYS; i <= SAMPLE_FUTURE_DAYS; i++) {
      const date = addDays(today, i);
      daily.forEach((item, k) => {
        const done = date < today ? rnd() > 0.28 : date === today && k === 0;
        tasks.push({
          id: uid(),
          title: item.title,
          notes: "",
          date,
          planId: item.planId,
          priority: item.priority,
          estimateMin: item.estimateMin,
          done,
          completedDate: done ? date : null,
          createdAt: now,
        });
      });
    }

    setData({
      plans: [weekPlan, monthPlan],
      tasks,
      focus: { [addDays(today, -2)]: 2, [addDays(today, -1)]: 3, [today]: 1 },
      exams: [
        { id: uid(), title: "امتحان الفيزياء", date: addDays(today, 9), notes: "الفصول 3 إلى 6", createdAt: now },
        { id: uid(), title: "امتحان البرمجة", date: addDays(today, 24), notes: "", createdAt: now },
      ],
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
      deleteTasks,
      restoreTasks,
      completeTasks,
      toggleTask,
      addExam,
      updateExam,
      deleteExam,
      restoreExam,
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
      deleteTasks,
      restoreTasks,
      completeTasks,
      toggleTask,
      addExam,
      updateExam,
      deleteExam,
      restoreExam,
      addFocusSession,
      exportJSON,
      importJSON,
      loadSample,
      resetAll,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
