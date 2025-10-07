export function ActivePill({ active }) {
  const label = active ? "Active" : "Inactive";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all ${
        active
          ? "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20"
          : "bg-slate-500/10 text-slate-700 ring-1 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-400 dark:ring-slate-500/20"
      }`}
      aria-label={label}
    >
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
        }`}
        aria-hidden
      />
      {label}
    </span>
  );
}
