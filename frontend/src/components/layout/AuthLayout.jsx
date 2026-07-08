import React from "react";
import { GraduationCap } from "lucide-react";

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-slate-800">College Management System</h1>
          {title && <p className="mt-4 text-xl font-semibold text-slate-800">{title}</p>}
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
