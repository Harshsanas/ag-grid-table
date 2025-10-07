import React, { useMemo } from "react";
import useSWR from "swr";
import { DataTable } from "./DataTable";
import { RatingBar } from "./RatingBar";
import { ActivePill } from "./ActivePill";

export default function EmployeeDashboard() {
  const { data, error, isLoading } = useSWR("/data/employees.json", (url) =>
    fetch(url).then((r) => r.json())
  );

  console.log(data, "data");
  const rows = useMemo(() => {
    if (!data?.employees) return [];
    return data.employees.map((e) => ({
      ...e,
      salary: Number(e.salary),
      performanceRating: Number(e.performanceRating),
      projectsCompleted: Number(e.projectsCompleted),
      isActive: Boolean(e.isActive),
    }));
  }, [data]);

  const cols = useMemo(() => {
    const toName = (e) => `${e.firstName} ${e.lastName}`.trim();
    return [
      {
        id: "id",
        header: "ID",
        accessor: (e) => e.id,
        sortable: true,
        align: "right",
      },
      {
        id: "name",
        header: "Name",
        accessor: (e) => toName(e),
        sortable: true,
        cell: (v) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/10 text-xs font-semibold text-primary">
              {v
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </div>
            <span className="font-medium">{v}</span>
          </div>
        ),
      },
      {
        id: "email",
        header: "Email",
        accessor: (e) => e.email,
        sortable: true,
        cell: (v) => (
          <a
            href={`mailto:${v}`}
            className="text-primary hover:underline transition-colors"
          >
            {v}
          </a>
        ),
      },
      {
        id: "department",
        header: "Department",
        accessor: (e) => e.department,
        sortable: true,
        cell: (v) => (
          <span className="inline-flex items-center rounded-md bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/30">
            {v}
          </span>
        ),
      },
      {
        id: "position",
        header: "Position",
        accessor: (e) => e.position,
        sortable: true,
        cell: (v) => <span className="text-sm font-medium">{v}</span>,
      },
      {
        id: "salary",
        header: "Salary",
        accessor: (e) => e.salary,
        sortable: true,
        align: "right",
        cell: (v) => (
          <span className="font-semibold tabular-nums">
            {typeof v === "number" ? `$${v.toLocaleString()}` : ""}
          </span>
        ),
      },
      {
        id: "hireDate",
        header: "Hired",
        accessor: (e) => e.hireDate,
        sortable: true,
        cell: (v) => (
          <span className="text-sm tabular-nums">
            {v ? new Date(v).toLocaleDateString() : ""}
          </span>
        ),
      },
      {
        id: "age",
        header: "Age",
        accessor: (e) => e.age,
        sortable: true,
        align: "right",
        cell: (v) => <span className="tabular-nums">{v}</span>,
      },
      {
        id: "location",
        header: "Location",
        accessor: (e) => e.location,
        sortable: true,
        cell: (v) => (
          <div className="flex items-center gap-1.5">
            <svg
              className="h-3.5 w-3.5 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="text-sm">{v}</span>
          </div>
        ),
      },
      {
        id: "performanceRating",
        header: "Performance",
        accessor: (e) => e.performanceRating,
        sortable: true,
        cell: (_, row) => <RatingBar value={row.performanceRating} />,
      },
      {
        id: "projectsCompleted",
        header: "Projects",
        accessor: (e) => e.projectsCompleted,
        sortable: true,
        align: "right",
        cell: (v) => (
          <div className="inline-flex items-center gap-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {v}
            </span>
          </div>
        ),
      },
      {
        id: "isActive",
        header: "Status",
        accessor: (e) => e.isActive,
        sortable: true,
        cell: (_, row) => <ActivePill active={row.isActive} />,
      },
      {
        id: "skills",
        header: "Skills",
        accessor: (e) => e.skills,
        cell: (v) =>
          Array.isArray(v) ? (
            <div className="flex flex-wrap gap-1.5">
              {v.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center rounded-md bg-purple-500/10 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-purple-500/20 dark:bg-purple-500/10 dark:text-purple-400 dark:ring-purple-500/30"
                >
                  {s}
                </span>
              ))}
              {v.length > 3 && (
                <span className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                  +{v.length - 3}
                </span>
              )}
            </div>
          ) : (
            ""
          ),
      },
      {
        id: "manager",
        header: "Manager",
        accessor: (e) => e.manager ?? "",
        cell: (v) => (
          <span className="text-sm text-muted-foreground">{v || "—"}</span>
        ),
      },
    ];
  }, []);

  const kpis = useMemo(() => {
    const total = rows.length;
    const active = rows.filter((e) => e.isActive).length;
    const avgPerf =
      rows.length > 0
        ? (
            rows.reduce((sum, e) => sum + Number(e.performanceRating || 0), 0) /
            rows.length
          ).toFixed(1)
        : "0.0";
    const deptCount = new Set(rows.map((e) => e.department)).size;
    return { total, active, avgPerf, deptCount };
  }, [rows]);

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
            <svg
              className="h-5 w-5 text-destructive"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-destructive">
              Failed to load data
            </h3>
            <p className="text-sm text-destructive/80">
              Please try refreshing the page
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl border border-border/50 bg-card p-5 shadow-sm"
            >
              <div className="h-3 w-20 rounded bg-muted" />
              <div className="mt-2 h-8 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>

        <div className="animate-pulse rounded-xl border border-border/50 bg-card p-6 shadow-sm">
          <div className="mb-4 h-6 w-48 rounded bg-muted" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 rounded bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-5 shadow-lg shadow-black/5 transition-all hover:shadow-xl hover:shadow-black/10">
          <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-blue-500/10 transition-transform group-hover:scale-110" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                Total Employees
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <svg
                  className="h-5 w-5 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              {kpis.total}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across all departments
            </p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-5 shadow-lg shadow-black/5 transition-all hover:shadow-xl hover:shadow-black/10">
          <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-emerald-500/10 transition-transform group-hover:scale-110" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                Active Staff
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <svg
                  className="h-5 w-5 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              {kpis.active}
            </p>
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
              {((kpis.active / kpis.total) * 100).toFixed(0)}% of workforce
            </p>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-5 shadow-lg shadow-black/5 transition-all hover:shadow-xl hover:shadow-black/10">
          <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-amber-500/10 transition-transform group-hover:scale-110" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                Avg Performance
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <svg
                  className="h-5 w-5 text-amber-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              {kpis.avgPerf}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Out of 5.0 rating
            </p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-5 shadow-lg shadow-black/5 transition-all hover:shadow-xl hover:shadow-black/10">
          <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-purple-500/10 transition-transform group-hover:scale-110" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                Departments
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                <svg
                  className="h-5 w-5 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              {kpis.deptCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Active divisions
            </p>
          </div>
        </div>
      </div>

      <DataTable
        data={rows}
        columns={cols}
        title="Employee Directory"
        quickFilterPlaceholder="Search by name, email, department…"
        initialSort={{ id: "name", desc: false }}
        defaultPageSize={10}
        pageSizeOptions={[5, 10, 20, 50]}
      />
    </div>
  );
}
