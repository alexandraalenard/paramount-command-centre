"use client";

// ===========================================================================
// DataTable — one reusable component for every list module (Quotes, Jobs,
// Technicians, Customers). Handles search, column sort, a filter dropdown,
// pagination and CSV export. Reuse over duplication (Bible rule).
// ===========================================================================

import { useMemo, useState, type ReactNode } from "react";
import { useAsync } from "@/hooks/useAsync";
import { useToast } from "@/components/ui/Toast";
import Skeleton from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";

export interface Column<T> {
  key: Extract<keyof T, string>;
  head: string;
  num?: boolean;
  render?: (value: T[keyof T], row: T) => ReactNode;
}

export interface FilterDef<T> {
  key: Extract<keyof T, string>;
  label: string;
  values: string[];
}

interface DataTableProps<T> {
  title: string;
  fetcher: () => Promise<T[]>;
  columns: Column<T>[];
  filter?: FilterDef<T>;
  perPage?: number;
}

export default function DataTable<T extends object>({
  title, fetcher, columns, filter, perPage = 8,
}: DataTableProps<T>) {
  const { data, error, loading } = useAsync(fetcher);
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [page, setPage] = useState(1);

  const rows = useMemo<T[]>(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    let out = rows.filter((row) => {
      const matchesQuery =
        !q || columns.some((c) => String(row[c.key]).toLowerCase().includes(q));
      const matchesFilter =
        !filter || !filterValue || String(row[filter.key]) === filterValue;
      return matchesQuery && matchesFilter;
    });

    if (sortKey) {
      out = [...out].sort((a, b) => {
        const x = a[sortKey as keyof T];
        const y = b[sortKey as keyof T];
        if (typeof x === "number" && typeof y === "number") return (x - y) * sortDir;
        return String(x).localeCompare(String(y)) * sortDir;
      });
    }
    return out;
  }, [rows, query, filterValue, filter, columns, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, pages);
  const pageRows = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => (d === 1 ? -1 : 1));
    else { setSortKey(key); setSortDir(1); }
    setPage(1);
  }

  function exportCsv() {
    const head = columns.map((c) => c.head).join(",");
    const body = filtered
      .map((r) => columns.map((c) => `"${String(r[c.key]).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([head + "\n" + body], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = title.replace(/\s+/g, "-").toLowerCase() + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`Exported ${filtered.length} rows to CSV`);
  }

  return (
    <div className="card">
      <div className="table-tools">
        <input
          className="input"
          style={{ flex: 1, minWidth: 180 }}
          placeholder={`Search ${title.toLowerCase()}…`}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
        />
        {filter && (
          <select
            className="select"
            value={filterValue}
            onChange={(e) => { setFilterValue(e.target.value); setPage(1); }}
          >
            <option value="">All {filter.label}</option>
            {filter.values.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        )}
        <button className="btn ghost" onClick={exportCsv} disabled={loading || !!error}>Export</button>
      </div>

      {loading && <Skeleton height={260} />}
      {error && <EmptyState title="Couldn't load this" message={error} />}

      {data && filtered.length === 0 && (
        <EmptyState title="No results" message="Nothing matches your search or filter. Clear them to see everything." />
      )}

      {data && filtered.length > 0 && (
        <>
          <table className="data">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c.key} onClick={() => toggleSort(c.key)}>
                    {c.head} {sortKey === c.key ? (sortDir === 1 ? "▲" : "▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.num ? "num" : undefined}>
                      {c.render ? c.render(row[c.key], row) : String(row[c.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pager">
            <span>
              Showing {(safePage - 1) * perPage + 1}–{Math.min(safePage * perPage, filtered.length)} of {filtered.length}
            </span>
            <span className="btns">
              <button className="btn ghost sm" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <button className="btn ghost sm" disabled={safePage >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </span>
          </div>
        </>
      )}
    </div>
  );
}
