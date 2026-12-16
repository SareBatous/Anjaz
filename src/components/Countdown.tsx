import { cn, countdownParts, examTone } from "@/src/lib/utils";

/** مربع العدّاد التنازلي: رقم كبير ووحدة صغيرة، ولونه يتغيّر مع اقتراب الموعد */
export function Countdown({ days, className }: { days: number; className?: string }) {
  const { big, unit } = countdownParts(days);
  return (
    <div
      className={cn(
        "grid size-20 shrink-0 place-content-center rounded-2xl text-center",
        examTone(days),
        className
      )}
      aria-label={unit ? `${big} ${unit}` : big}
    >
      <div className="text-2xl font-bold leading-none">{big}</div>
      {unit && <div className="mt-1.5 text-[11px] font-medium">{unit}</div>}
    </div>
  );
}
