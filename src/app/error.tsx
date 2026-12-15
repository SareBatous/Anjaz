"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="animate-pop mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <TriangleAlert size={36} />
        </div>
        <h1 className="text-2xl font-bold">صار خطأ غير متوقع</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          حصلت مشكلة أثناء عرض الصفحة. جرّب إعادة المحاولة، وإذا استمرت المشكلة
          ارجع للرئيسية.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="btn btn-primary">
            <RotateCcw size={16} /> إعادة المحاولة
          </button>
          <Link href="/" className="btn btn-outline">
            <Home size={16} /> الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
