import React from "react";
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useToast } from "../../context/ToastContext";

const TYPE_CONFIG = {
  success: { icon: CheckCircle2, classes: "bg-white border-emerald-200 text-slate-800", iconColor: "text-emerald-500" },
  error: { icon: XCircle, classes: "bg-white border-rose-200 text-slate-800", iconColor: "text-rose-500" },
  warning: { icon: AlertTriangle, classes: "bg-white border-amber-200 text-slate-800", iconColor: "text-amber-500" },
  info: { icon: Info, classes: "bg-white border-slate-200 text-slate-800", iconColor: "text-brand-500" },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const config = TYPE_CONFIG[toast.type] || TYPE_CONFIG.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg animate-[fadeIn_0.15s_ease-out] ${config.classes}`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${config.iconColor}`} />
            <p className="flex-1 text-sm">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
