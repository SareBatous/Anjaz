"use client";

import { useRef, type ReactNode } from "react";
import { Database, Download, FlaskConical, Palette, RotateCcw, Upload } from "lucide-react";
import { useStore } from "@/src/lib/store";
import { PageHeader } from "@/src/components/ui";
import { ThemeToggle } from "@/src/components/ThemeToggle";
import { useFeedback } from "@/src/components/Feedback";

function Row({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="text-sm font-bold">{title}</div>
        <p className="mt-0.5 text-xs leading-6 text-slate-500 dark:text-slate-400">{text}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { tasks, plans, exams, exportJSON, importJSON, resetAll, loadSample } = useStore();
  const { confirm, toast } = useFeedback();
  const fileRef = useRef<HTMLInputElement>(null);
  const isEmpty = tasks.length === 0 && plans.length === 0 && exams.length === 0;

  const onExport = () => {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("تم تنزيل النسخة الاحتياطية");
  };

  const onImport = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = ""; // للسماح باختيار نفس الملف مرة ثانية
    if (!file) return;
    const ok = await confirm({
      title: "استيراد نسخة احتياطية؟",
      message: "سيتم استبدال كل خططك ومهامك الحالية بمحتوى الملف.",
      confirmText: "نعم، استورد",
      danger: !isEmpty,
    });
    if (!ok) return;
    if (importJSON(await file.text())) toast("تم استيراد البيانات بنجاح");
    else toast("الملف غير صالح أو تالف", "error");
  };

  const onReset = async () => {
    const ok = await confirm({
      title: "مسح كل البيانات؟",
      message: "سيتم حذف كل الخطط والمهام نهائياً ولا يمكن التراجع. ننصحك بأخذ نسخة احتياطية أولاً.",
      confirmText: "نعم، امسح الكل",
      danger: true,
    });
    if (!ok) return;
    resetAll();
    toast("تم مسح كل البيانات", "info");
  };

  const onSample = async () => {
    if (!isEmpty) {
      const ok = await confirm({
        title: "تحميل بيانات تجريبية؟",
        message: "سيتم استبدال بياناتك الحالية ببيانات للتجربة.",
        confirmText: "نعم، حمّلها",
        danger: true,
      });
      if (!ok) return;
    }
    loadSample();
    toast("تم تحميل البيانات التجريبية", "info");
  };

  return (
    <>
      <PageHeader title="الإعدادات" subtitle="المظهر وإدارة بياناتك" />

      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-bold">
            <Palette size={18} className="text-brand-600 dark:text-brand-400" /> المظهر
          </h2>
          <Row title="الوضع الليلي" text="بدّل بين المظهر الفاتح والداكن حسب راحة عينك.">
            <ThemeToggle withLabel />
          </Row>
        </section>

        <section className="card space-y-5 p-6">
          <div>
            <h2 className="flex items-center gap-2 font-bold">
              <Database size={18} className="text-brand-600 dark:text-brand-400" /> بياناتك
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              لديك {plans.length} خطة و{tasks.length} مهمة و{exams.length} امتحان، محفوظة على هذا الجهاز فقط.
            </p>
          </div>

          <Row
            title="نسخة احتياطية"
            text="نزّل ملف JSON بكل خططك ومهامك. احتفظ به لتنقل بياناتك بين الأجهزة أو لاسترجاعها."
          >
            <button className="btn btn-primary w-full sm:w-auto" onClick={onExport} disabled={isEmpty}>
              <Download size={16} /> تنزيل النسخة
            </button>
          </Row>

          <hr className="border-slate-100 dark:border-slate-800" />

          <Row
            title="استيراد نسخة"
            text="ارفع ملف نسخة احتياطية سبق أن نزّلته. سيحلّ محل بياناتك الحالية."
          >
            <button
              className="btn btn-outline w-full sm:w-auto"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={16} /> اختيار ملف
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => onImport(e.target)}
            />
          </Row>
        </section>

        <section className="card space-y-5 border-rose-200 p-6 dark:border-rose-900/50">
          <h2 className="font-bold text-rose-600 dark:text-rose-400">منطقة الخطر</h2>

          <Row
            title="بيانات تجريبية"
            text="حمّل خططاً ومهاماً جاهزة لتجرّب الرسوم البيانية. تستبدل بياناتك الحالية."
          >
            <button className="btn btn-outline w-full sm:w-auto" onClick={onSample}>
              <FlaskConical size={16} /> تحميل
            </button>
          </Row>

          <hr className="border-slate-100 dark:border-slate-800" />

          <Row
            title="مسح كل البيانات"
            text="يحذف كل الخطط والمهام نهائياً من هذا الجهاز. لا يمكن التراجع."
          >
            <button
              className="btn w-full bg-rose-600 text-white hover:bg-rose-500 sm:w-auto"
              onClick={onReset}
              disabled={isEmpty}
            >
              <RotateCcw size={16} /> مسح الكل
            </button>
          </Row>
        </section>
      </div>
    </>
  );
}
