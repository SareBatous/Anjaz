import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  BarChart3,
  CalendarRange,
  Download,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  ServerOff,
  ShieldCheck,
  ShieldOff,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { SITE } from "@/src/lib/site";
import { PageHeader } from "@/src/components/ui";

export const metadata: Metadata = {
  title: "حول المشروع",
  description: `تعرّف على فكرة ${SITE.name}، التقنيات المستخدمة، وكيف نحمي خصوصيتك. من تطوير ${SITE.author.name}.`,
};

function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="card p-6">
      <h2 className="mb-4 flex items-center gap-3 text-lg font-bold">
        <span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const FEATURES = [
  { icon: <CalendarRange size={18} />, title: "خطط واضحة", text: "أسبوعية، شهرية، أو لمدة 3 و6 أشهر." },
  { icon: <ListChecks size={18} />, title: "مهام يومية", text: "قسّم هدفك إلى خطوات صغيرة قابلة للإنجاز." },
  { icon: <BarChart3 size={18} />, title: "متابعة التقدّم", text: "رسوم بيانية تُظهر التزامك وإنجازك." },
  { icon: <Timer size={18} />, title: "وضع التركيز", text: "مؤقّت بطريقة بومودورو لجلسات دراسة منتجة." },
];

const STACK = [
  { name: "Next.js", role: "إطار العمل (App Router)" },
  { name: "React", role: "بناء واجهة المستخدم" },
  { name: "TypeScript", role: "كتابة آمنة وأقل أخطاء" },
  { name: "Tailwind CSS", role: "التصميم والتجاوب ودعم العربية والوضع الليلي" },
  { name: "Lucide Icons", role: "الأيقونات" },
  { name: "Web Storage", role: "حفظ البيانات محلياً في المتصفح" },
];

const PRIVACY = [
  {
    icon: <ServerOff size={18} />,
    title: "بياناتك على جهازك فقط",
    text: "تُحفظ خططك ومهامك في متصفحك ولا تُرسل إلى أي خادم.",
  },
  {
    icon: <ShieldOff size={18} />,
    title: "بلا حسابات ولا تتبّع",
    text: "لا تسجيل دخول، ولا أدوات تحليل أو إعلانات من أي طرف خارجي.",
  },
  {
    icon: <ShieldCheck size={18} />,
    title: "حماية من الحقن",
    text: "تُعرض جميع النصوص بشكل آمن عبر React، ما يمنع تنفيذ شيفرات خبيثة (XSS)، ولا يستخدم التطبيق eval.",
  },
  {
    icon: <Download size={18} />,
    title: "تحكّم كامل",
    text: "صدّر نسخة احتياطية بصيغة JSON أو امسح كل بياناتك في أي وقت.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="حول المشروع" subtitle={`تعرّف على ${SITE.name} ومن يقف وراءه`} />

      <div className="space-y-6">
        {/* بطاقة المطوّر */}
        <section className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -start-16 -top-16 size-56 rounded-full bg-indigo-500/10 blur-2xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
           
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">عن المطوّر</p>
              <h2 className="mt-1 text-2xl font-bold">{SITE.author.name}</h2>
              <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                {SITE.author.role}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">
                أجمع بين تطوير تطبيقات الويب واختبار الاختراق، وأؤمن بأن الأمان جزء أساسي من جودة
                أي برمجية وليس إضافة تأتي في النهاية. بنيتُ {SITE.name} ليكون أداة بسيطة وعملية
                وآمنة، تخدم الطلاب في تنظيم دراستهم ووقتهم.
              </p>
            </div>
            <a
              href={SITE.author.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary shrink-0 self-start sm:self-center"
            >
              <GithubIcon /> GitHub
            </a>
          </div>
        </section>

        {/* فكرة المشروع */}
        <Section icon={<Lightbulb size={18} />} title="فكرة المشروع">
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            {SITE.name} أداة مجانية لتنظيم الوقت، صُمّمت لمساعدة الطلاب على تحويل أهدافهم
            الدراسية إلى خطط واضحة وعادات يومية قابلة للإنجاز. كثيرون يعرفون ما يجب عليهم
            فعله، لكن الوقت يضيع بين الدراسة والالتزامات. الفكرة بسيطة: ضع هدفك في خطة،
            قسّمه إلى مهام يومية صغيرة، وتابع تقدّمك بوضوح لتبقى منتظماً ومتحمّساً.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <span className="mt-0.5 text-indigo-600 dark:text-indigo-400">{f.icon}</span>
                <div>
                  <div className="text-sm font-bold">{f.title}</div>
                  <div className="mt-0.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
                    {f.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* التقنيات */}
        <Section icon={<Layers size={18} />} title="التقنيات المستخدمة">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STACK.map((s) => (
              <div
                key={s.name}
                className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50"
              >
                <div className="text-sm font-bold" dir="ltr">
                  {s.name}
                </div>
                <div className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                  {s.role}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* الأمان والخصوصية */}
        <Section icon={<Lock size={18} />} title="الأمان والخصوصية">
          <p className="mb-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
            خصوصيتك أولوية. صُمّم {SITE.name} بحيث لا يحتاج إلى جمع أي معلومة عنك.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRIVACY.map((p) => (
              <div
                key={p.title}
                className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <span className="mt-0.5 text-emerald-600 dark:text-emerald-400">{p.icon}</span>
                <div>
                  <div className="text-sm font-bold">{p.title}</div>
                  <div className="mt-0.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
                    {p.text}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <TriangleAlert size={18} className="mt-0.5 shrink-0" />
            <p className="text-xs leading-6">
              <b>تنبيه:</b> بيانات المتصفح غير مشفّرة، لذا تجنّب كتابة معلومات حساسة (مثل كلمات
              المرور) داخل المهام، وامسح بياناتك بعد الانتهاء إن استخدمت جهازاً مشتركاً. وتذكّر
              أن مسح بيانات المتصفح يحذف خططك، فاحتفظ بنسخة احتياطية.
            </p>
          </div>
        </Section>
      </div>
    </>
  );
}
