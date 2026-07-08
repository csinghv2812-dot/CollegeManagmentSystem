// Formats an ISO/date string as "12 Jul 2026"
export const formatDate = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Formats a number as Indian Rupees, e.g. 12500 -> "₹12,500.00"
export const formatCurrency = (amount) => {
  const value = Number(amount);
  if (Number.isNaN(value)) return "₹0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(value);
};

// Formats a 0-100 number as a percentage string with 2 decimals, e.g. "82.50%"
export const formatPercentage = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return "0%";
  return `${num.toFixed(2)}%`;
};

// Returns initials from a full name, e.g. "John Doe" -> "JD"
export const getInitials = (fullName) => {
  if (!fullName) return "?";
  const parts = fullName.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || "");
  return initials.join("") || "?";
};

// Maps a role/status string to a stable, muted Tailwind color pairing
// used by the Badge component. Kept deliberately low-contrast/simple.
export const getStatusBadgeClasses = (status) => {
  const map = {
    Present: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    Absent: "bg-rose-50 text-rose-700 ring-rose-600/20",
    Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
    Leave: "bg-amber-50 text-amber-700 ring-amber-600/20",
    Inactive: "bg-slate-100 text-slate-600 ring-slate-500/20",
  };
  return map[status] || "bg-slate-100 text-slate-600 ring-slate-500/20";
};

// Simple case-insensitive multi-field search matcher used by the Table component
export const matchesSearch = (record, searchTerm, fields) => {
  if (!searchTerm) return true;
  const term = searchTerm.toLowerCase();
  return fields.some((field) => {
    const value = field.split(".").reduce((obj, key) => obj?.[key], record);
    return String(value ?? "").toLowerCase().includes(term);
  });
};
