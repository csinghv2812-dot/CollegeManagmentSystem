import React, { useMemo, useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { TableSkeleton } from "./Skeleton";
import EmptyState from "./EmptyState";
import Pagination from "./Pagination";
import { matchesSearch } from "../../utils/formatters";

/**
 * Reusable data table with client-side search, sort, and pagination.
 *
 * @param {Array} columns - [{ key, header, sortable?, render?(row), className? }]
 * @param {Array} data - full array of records (backend returns full arrays, no server pagination)
 * @param {boolean} loading
 * @param {string} searchTerm - controlled search value (debounced upstream if desired)
 * @param {Array} searchFields - dot-path fields to match against searchTerm
 * @param {number} pageSize
 * @param {string} emptyTitle / emptyMessage
 * @param {Function} rowKey - (row) => unique key, defaults to row.id ?? index
 */
const Table = ({
  columns,
  data = [],
  loading = false,
  searchTerm = "",
  searchFields = [],
  pageSize = 10,
  emptyTitle = "No records found",
  emptyMessage = "There's nothing to show here yet.",
  rowKey,
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    if (!searchTerm || searchFields.length === 0) return data;
    return data.filter((row) => matchesSearch(row, searchTerm, searchFields));
  }, [data, searchTerm, searchFields]);

  const sorted = useMemo(() => {
    if (!sortConfig.key) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const aVal = sortConfig.key.split(".").reduce((obj, k) => obj?.[k], a);
      const bVal = sortConfig.key.split(".").reduce((obj, k) => obj?.[k], b);
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortConfig.direction === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
    return copy;
  }, [filtered, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key) => {
    setCurrentPage(1);
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-card overflow-hidden">
        <TableSkeleton rows={6} columns={columns.length} />
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-card">
        <EmptyState title={emptyTitle} message={emptyMessage} />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${col.className || ""}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-slate-700"
                    >
                      {col.header}
                      {sortConfig.key === col.key ? (
                        sortConfig.direction === "asc" ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5 text-slate-300" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((row, index) => (
              <tr
                key={rowKey ? rowKey(row) : row.id ?? index}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70 transition-colors"
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 text-sm text-slate-700 ${col.className || ""}`}>
                    {col.render ? col.render(row) : (col.key.split(".").reduce((obj, k) => obj?.[k], row) ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={sorted.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default Table;
