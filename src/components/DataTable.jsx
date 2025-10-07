import { useCallback, useMemo, useState, useDeferredValue } from "react";

export function DataTable({
  data,
  columns,
  title = "Table",
  quickFilterPlaceholder = "Quick search…",
  initialSort,
  pageSizeOptions = [5, 10, 20, 50],
  defaultPageSize = 10,
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(
    initialSort ? { id: initialSort.id, desc: !!initialSort.desc } : null
  );
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [page, setPage] = useState(0);
  const [showColumnsPanel, setShowColumnsPanel] = useState(false);
  const [visible, setVisible] = useState(() =>
    columns.reduce((acc, c) => {
      acc[c.id] = true;
      return acc;
    }, {})
  );

  const displayedColumns = useMemo(
    () => columns.filter((c) => visible[c.id]),
    [columns, visible]
  );

  const toggleColumn = useCallback((id) => {
    setVisible((v) => ({ ...v, [id]: !v[id] }));
  }, []);

  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    if (!deferredQuery.trim()) return data;
    const q = deferredQuery.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        try {
          const val = col.accessor(row);
          if (val == null) return false;
          if (Array.isArray(val))
            return val.join(" ").toLowerCase().includes(q);
          return String(val).toLowerCase().includes(q);
        } catch {
          return false;
        }
      })
    );
  }, [data, columns, deferredQuery]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const col = columns.find((c) => c.id === sort.id);
    if (!col) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      const va = col.accessor(a);
      const vb = col.accessor(b);
      if (typeof va === "number" && typeof vb === "number") {
        return sort.desc ? vb - va : va - vb;
      }
      const da = new Date(va).valueOf();
      const db = new Date(vb).valueOf();
      const bothDates = !isNaN(da) && !isNaN(db);
      if (bothDates) return sort.desc ? db - da : da - db;
      const sa = String(va ?? "");
      const sb = String(vb ?? "");
      return sort.desc ? sb.localeCompare(sa) : sa.localeCompare(sb);
    });
    return arr;
  }, [filtered, columns, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const paged = useMemo(() => {
    const start = currentPage * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  const onHeaderClick = useCallback((c) => {
    if (!c.sortable) return;
    setPage(0);
    setSort((prev) => {
      if (!prev || prev.id !== c.id) return { id: c.id, desc: false };
      if (prev.desc === false) return { id: c.id, desc: true };
      return null;
    });
  }, []);

  const onQueryChange = useCallback((e) => {
    setPage(0);
    setQuery(e.target.value);
  }, []);

  const onPageSizeChange = useCallback((e) => {
    setPage(0);
    setPageSize(Number(e.target.value));
  }, []);

  const goPrev = useCallback(() => setPage((p) => Math.max(0, p - 1)), []);
  const goNext = useCallback(
    () => setPage((p) => Math.min(totalPages - 1, p + 1)),
    [totalPages]
  );

  const exportCsv = useCallback(() => {
    const headers = displayedColumns.map((c) => c.header);
    const rowsCsv = sorted.map((row) =>
      displayedColumns
        .map((c) => {
          const v = c.accessor(row);
          if (Array.isArray(v)) return `"${v.join(" | ").replace(/"/g, '""')}"`;
          const str = v == null ? "" : String(v);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(",")
    );
    const csv = [headers.join(","), ...rowsCsv].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [displayedColumns, sorted, title]);

  const resetAll = useCallback(() => {
    setQuery("");
    setSort(null);
    setPageSize(defaultPageSize);
    setPage(0);
    setVisible(columns.reduce((acc, c) => ((acc[c.id] = true), acc), {}));
  }, [columns, defaultPageSize]);

  return (
    <section className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-lg shadow-black/5">
      <div className="flex flex-col gap-4 border-b border-border/50 bg-gradient-to-r from-muted/30 to-muted/10 p-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">
            Client-side sort, filter, columns, and pagination
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
          <div className="relative w-full md:w-64">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              aria-label="Quick search"
              placeholder={quickFilterPlaceholder}
              value={query}
              onChange={onQueryChange}
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground shadow-sm transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowColumnsPanel((v) => !v)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-background px-4 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-expanded={showColumnsPanel}
            aria-controls="columns-panel"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
              />
            </svg>
            Columns
          </button>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <span className="hidden sm:inline">Rows:</span>
            <select
              value={pageSize}
              onChange={onPageSizeChange}
              aria-label="Rows per page"
              className="h-10 rounded-lg border border-input bg-background px-3 pr-8 text-sm text-foreground shadow-sm transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:outline-none"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            aria-label="Export visible data as CSV"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
              />
            </svg>
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            type="button"
            onClick={resetAll}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-background px-4 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            aria-label="Reset filters, sort, and columns"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Reset
          </button>
        </div>
      </div>

      {showColumnsPanel && (
        <div
          id="columns-panel"
          className="border-b border-border/50 bg-muted/20 p-4"
        >
          <div className="flex flex-wrap gap-3">
            {columns.map((c) => (
              <label
                key={c.id}
                className="inline-flex items-center gap-2.5 rounded-lg bg-background px-3 py-2 text-sm font-medium transition-all hover:bg-accent cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={!!visible[c.id]}
                  onChange={() => toggleColumn(c.id)}
                  className="h-4 w-4 rounded border-input text-primary transition-all focus:ring-2 focus:ring-primary/20"
                  style={{ accentColor: "var(--color-primary)" }}
                  aria-checked={!!visible[c.id]}
                />
                <span className="text-foreground">{c.header}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50 bg-muted/40">
              {displayedColumns.map((c) => {
                const isSorted = sort && sort.id === c.id;
                const textAlign =
                  c.align === "right"
                    ? "text-right"
                    : c.align === "center"
                    ? "text-center"
                    : "text-left";

                return (
                  <th
                    key={c.id}
                    scope="col"
                    onClick={() => onHeaderClick(c)}
                    aria-sort={
                      isSorted
                        ? sort.desc
                          ? "descending"
                          : "ascending"
                        : "none"
                    }
                    className={`sticky top-0 z-10 whitespace-nowrap border-b border-border/50 bg-muted/60 px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur ${
                      c.sortable
                        ? "cursor-pointer select-none transition-colors hover:bg-muted/80 hover:text-foreground"
                        : ""
                    } ${textAlign}`}
                  >
                    <div
                      className={`inline-flex items-center gap-2 ${
                        textAlign === "text-right" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <span>{c.header}</span>
                      {c.sortable && (
                        <span
                          className={`flex flex-col transition-opacity ${
                            isSorted ? "opacity-100" : "opacity-30"
                          }`}
                        >
                          <svg
                            className={`h-3 w-3 ${
                              isSorted && !sort.desc ? "text-primary" : ""
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 3l5 7H5l5-7z" />
                          </svg>
                          <svg
                            className={`-mt-1 h-3 w-3 ${
                              isSorted && sort.desc ? "text-primary" : ""
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 17l-5-7h10l-5 7z" />
                          </svg>
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30 bg-background">
            {paged.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="group transition-colors hover:bg-accent/50"
              >
                {displayedColumns.map((c) => {
                  const value = c.accessor(row);
                  const textAlign =
                    c.align === "right"
                      ? "text-right"
                      : c.align === "center"
                      ? "text-center"
                      : "text-left";

                  return (
                    <td
                      key={c.id}
                      className={`whitespace-nowrap px-4 py-3.5 text-sm text-foreground ${textAlign}`}
                    >
                      <div className="transition-all group-hover:translate-x-0.5">
                        {c.cell ? c.cell(value, row) : String(value ?? "")}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                  colSpan={displayedColumns.length}
                >
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      className="h-12 w-12 text-muted-foreground/40"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="font-medium">No results found</p>
                    <p className="text-xs">
                      Try adjusting your search or filters
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-border/50 bg-muted/20 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            Page {currentPage + 1}
          </span>{" "}
          of <span className="font-medium text-foreground">{totalPages}</span> •{" "}
          <span className="font-medium text-foreground">{sorted.length}</span>{" "}
          total rows
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentPage === 0}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-input bg-background px-4 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Previous
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={currentPage >= totalPages - 1}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            Next
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
