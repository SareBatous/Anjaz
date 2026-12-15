import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Home, ListChecks } from "lucide-react";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="animate-pop mx-auto max-w-md text-center">
        <div className="relative mx-auto mb-6 grid size-28 place-items-center">
          <span className="absolute inset-0 rounded-full bg-indigo-100 dark:bg-indigo-950/60" />
          <span className="absolute inset-3 rounded-full bg-indigo-200/70 dark:bg-indigo-900/40" />
          <Compass size={44} className="relative text-indigo-600 dark:text-indigo-300" />
        </div>

        <p
          className="bg-linear-to-l from-indigo-600 to-sky-500 bg-clip-text text-7xl font-bold text-transparent"
          dir="ltr"
        >
          404
        </p>
        <h1 className="mt-3 text-2xl font-bold">ضيّعت الطريق؟</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          الصفحة اللي عم تدوّر عليها مو موجودة، يمكن انحذفت أو الرابط فيه غلط.
          <br />
          لا تقلق، مهامك وخططك محفوظة وما تأثرت.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            <Home size={16} /> الرئيسية
          </Link>
          <Link href="/tasks" className="btn btn-outline">
            <ListChecks size={16} /> مهامي
          </Link>
        </div>
      </div>
    </div>
  );
}
