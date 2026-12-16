export type PlanType = "week" | "month" | "quarter" | "half";
export type Priority = "low" | "medium" | "high";

export interface Plan {
  id: string;
  title: string;
  description: string;
  type: PlanType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (يُحسب تلقائياً من النوع)
  color: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  date: string; // YYYY-MM-DD
  planId: string | null;
  priority: Priority;
  estimateMin: number | null;
  done: boolean;
  completedDate: string | null; // YYYY-MM-DD
  createdAt: string;
}

export interface Exam {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
}

export type ExamInput = Omit<Exam, "id" | "createdAt">;

export type PlanInput = Omit<Plan, "id" | "createdAt" | "endDate">;
export type TaskInput = Omit<Task, "id" | "done" | "completedDate" | "createdAt">;

export interface AppData {
  plans: Plan[];
  tasks: Task[];
  focus: Record<string, number>; // عدد جلسات التركيز لكل يوم
  exams: Exam[];
}
