// Local Storage keys
export const STORAGE_KEYS = {
  EMPLOYEES: "employees",
  LEAVE_REQUESTS: "leaveRequests",
  AUTH_SESSION: "authSession",
} as const;

// Admin credentials (hardcoded for demo/workshop)
export const ADMIN_CREDENTIALS = {
  USERNAME: "admin",
  PASSWORD: "admin123",
} as const;

// Leave status values
export const LEAVE_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;

// Navigation menu items
export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Employees", href: "/employees" },
  { label: "Leave Requests", href: "/leave" },
] as const;
