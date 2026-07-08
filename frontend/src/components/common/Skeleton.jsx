import React from "react";

export const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="w-full">
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div
        key={rowIndex}
        className="flex items-center gap-4 border-b border-slate-100 px-4 py-3.5 last:border-0"
      >
        {Array.from({ length: columns }).map((__, colIndex) => (
          <Skeleton key={colIndex} className="h-4 flex-1" />
        ))}
      </div>
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
    <Skeleton className="h-4 w-24 mb-3" />
    <Skeleton className="h-7 w-16" />
  </div>
);

export const Spinner = ({ className = "h-5 w-5" }) => (
  <svg className={`animate-spin text-brand-600 ${className}`} viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
  </svg>
);

export const PageLoader = () => (
  <div className="flex h-full min-h-[240px] w-full items-center justify-center">
    <Spinner className="h-8 w-8" />
  </div>
);
