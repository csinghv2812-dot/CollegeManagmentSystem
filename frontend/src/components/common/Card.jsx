import React from "react";

export const Card = ({ children, className = "", title, actions }) => (
  <div className={`rounded-xl border border-slate-200 bg-white p-5 shadow-card ${className}`}>
    {(title || actions) && (
      <div className="mb-4 flex items-center justify-between">
        {title && <h3 className="text-sm font-semibold text-slate-700">{title}</h3>}
        {actions}
      </div>
    )}
    {children}
  </div>
);

export const StatCard = ({ label, value, icon: Icon, accent = "brand" }) => {
  const accentClasses = {
    brand: "bg-brand-50 text-brand-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-800">{value}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentClasses[accent]}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
};
