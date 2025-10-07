export function RatingBar({ value = 0, max = 5 }) {
  const v = Math.max(0, Math.min(max, Number(value ?? 0)));
  const pct = (v / max) * 100;

  const getColorClass = () => {
    if (v >= 4.5) return "bg-gradient-to-r from-emerald-500 to-emerald-600";
    if (v >= 3.5) return "bg-gradient-to-r from-blue-500 to-blue-600";
    if (v >= 2.5) return "bg-gradient-to-r from-amber-500 to-amber-600";
    return "bg-gradient-to-r from-red-500 to-red-600";
  };

  return (
    <div
      className="flex w-full items-center gap-2"
      role="group"
      aria-roledescription="rating"
    >
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full transition-all duration-500 ease-out ${getColorClass()}`}
          style={{ width: `${pct}%` }}
          role="img"
          aria-label={`Performance rating ${v.toFixed(1)} out of ${max}`}
        />
      </div>
      <span className="text-xs font-medium text-muted-foreground tabular-nums">
        {v.toFixed(1)}
      </span>
    </div>
  );
}
