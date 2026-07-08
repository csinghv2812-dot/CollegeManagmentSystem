import React from "react";

const Select = React.forwardRef(
  (
    { label, error, hint, required = false, options = [], placeholder = "Select…", className = "", id, ...rest },
    ref
  ) => {
    const selectId = id || rest.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-sm font-medium text-slate-700">
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        )}
        <select
          id={selectId}
          ref={ref}
          className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-800
            focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-colors
            ${error ? "border-rose-400" : "border-slate-300"} ${className}`}
          {...rest}
        >
          <option value="">{placeholder}</option>
          {options.map((option) =>
            typeof option === "object" ? (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ) : (
              <option key={option} value={option}>
                {option}
              </option>
            )
          )}
        </select>
        {hint && !error && <span className="text-xs text-slate-500">{hint}</span>}
        {error && <span className="text-xs text-rose-600">{error}</span>}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
