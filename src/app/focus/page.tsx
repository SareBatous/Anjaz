"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useStore } from "@/src/lib/store";
import { cn, todayStr } from "@/src/lib/utils";
import { SITE } from "@/src/lib/site";
import { PageHeader } from "@/src/components/ui";
import { ProgressRing } from "@/src/components/charts";
import { TaskItem } from "@/src/components/TaskItem";
import { TaskModal } from "@/src/components/TaskModal";
import type { Task } from "@/src/lib/types";

type Mode = "focus" | "short" | "long";

const MODES: Record<Mode, { label: string; minutes: number }> = {
  focus: { label: "تركيز", minutes: 25 },
  short: { label: "استراحة قصيرة", minutes: 5 },
  long: { label: "استراحة طويلة", minutes: 15 },
};

const fmt = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

// نغمة قصيرة عند انتهاء الجلسة (بدون ملفات صوت)
function beep() {
  try {
    const AC = window.AudioContext;
    const ctx = new AC();
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.25 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.25);
      osc.stop(ctx.currentTime + i * 0.25 + 0.25);
    });
  } catch {
    /* تجاهل */
  }
}

export default function FocusPage() {
  const { tasks, focus, addFocusSession } = useStore();
  const [mode, setMode] = useState<Mode>("focus");
  const [remaining, setRemaining] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const endRef = useRef<number>(0);
  const modeRef = useRef<Mode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const total = MODES[mode].minutes * 60;
  const today = todayStr();
  const todayPending = tasks.filter((t) => t.date === today && !t.done);

  // المؤقت يعتمد على وقت النهاية (دقيق حتى لو تأخرت التبويبة في الخلفية)
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        if (modeRef.current === "focus") addFocusSession();
        beep();
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, addFocusSession]);

  // عنوان التبويبة
  useEffect(() => {
    document.title = running ? `${fmt(remaining)} — ${SITE.name}` : SITE.title;
    return () => {
      document.title = SITE.title;
    };
  }, [running, remaining]);

  const start = () => {
    if (remaining === 0) setRemaining(total);
    endRef.current = Date.now() + (remaining === 0 ? total : remaining) * 1000;
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setRemaining(total);
  };
  const switchMode = (m: Mode) => {
    setMode(m);
    setRunning(false);
    setRemaining(MODES[m].minutes * 60);
  };

  return (
    <>
      <PageHeader
        title="وضع التركيز"
        subtitle="اشتغل على مهمة وحدة بتركيز كامل (طريقة بومودورو)"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card grid place-items-center gap-6 p-8">
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  mode === m ? "bg-white shadow-sm dark:bg-slate-950" : "text-slate-500 dark:text-slate-400"
                )}
              >
                {MODES[m].label}
              </button>
            ))}
          </div>

          <div dir="ltr">
            <ProgressRing
              size={220}
              stroke={14}
              value={((total - remaining) / total) * 100}
              label={fmt(remaining)}
              sub={MODES[mode].label}
            />
          </div>

          <div className="flex gap-3">
            {running ? (
              <button className="btn btn-primary px-6" onClick={pause}>
                <Pause size={18} /> إيقاف مؤقت
              </button>
            ) : (
              <button className="btn btn-primary px-6" onClick={start}>
                <Play size={18} /> {remaining < total && remaining > 0 ? "متابعة" : "ابدأ"}
              </button>
            )}
            <button className="btn btn-outline" onClick={reset} aria-label="إعادة ضبط">
              <RotateCcw size={18} />
            </button>
          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            جلسات اليوم المكتملة: <b className="text-slate-900 dark:text-slate-100">{focus[today] ?? 0}</b>
          </p>
          <p className="text-center text-xs text-slate-400">
            ملاحظة: المؤقت يتوقف إذا غادرت هذه الصفحة.
          </p>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 font-bold">مهام اليوم المتبقية</h2>
          {todayPending.length ? (
            <div className="-mx-2 space-y-0.5">
              {todayPending.map((t) => (
                <TaskItem key={t.id} task={t} onEdit={setEditing} />
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              خلّصت كل مهام اليوم أو ما أضفت شي لسا.
            </p>
          )}
        </section>
      </div>

      <TaskModal open={!!editing} onClose={() => setEditing(null)} task={editing} />
    </>
  );
}
