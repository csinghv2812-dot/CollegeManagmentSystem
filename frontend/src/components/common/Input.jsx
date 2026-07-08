import React from "react";

const Input = React.forwardRef(
  ({ label, error, hint, required = false, className = "", id, ...rest }, ref) => {
    const inputId = id || rest.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400
            focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-colors
            ${error ? "border-rose-400" : "border-slate-300"} ${className}`}
          {...rest}
        />
        {hint && !error && <span className="text-xs text-slate-500">{hint}</span>}
        {error && <span className="text-xs text-rose-600">{error}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
