import React from "react";
import { getStatusBadgeClasses } from "../../utils/formatters";

const Badge = ({ children, status, className = "" }) => {
  const colorClasses = status ? getStatusBadgeClasses(status) : "bg-slate-100 text-slate-600 ring-slate-500/20";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colorClasses} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
