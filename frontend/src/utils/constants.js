// Roles — must match the User model ENUM exactly (backend is case-sensitive on storage,
// though RoleMiddleware compares case-insensitively)
export const ROLES = {
  ADMIN: "Admin",
  FACULTY: "Faculty",
  STUDENT: "Student",
};

export const ALL_ROLES = [ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT];

// Student / Faculty gender enum
export const GENDERS = ["Male", "Female", "Other"];

// Attendance status enum
export const ATTENDANCE_STATUSES = ["Present", "Absent", "Leave"];

// Marks exam type enum
export const EXAM_TYPES = ["Mid Semester", "End Semester", "Practical", "Assignment"];

// Fee payment method enum
export const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Net Banking"];

// Fee status enum
export const FEE_STATUSES = ["Paid", "Pending"];

// Semester options (used in dropdowns across Student/Subject forms)
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// Designation options commonly used for Faculty (free text on backend,
// these are just sensible suggestions for the dropdown)
export const DESIGNATIONS = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Lecturer",
  "Head of Department",
];

// localStorage keys
export const STORAGE_KEYS = {
  TOKEN: "token",
  USER: "user",
};
