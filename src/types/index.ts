// User Roles
export type UserRole = "ADMIN" | "DEPARTMENT_HEAD" | "MANAGER" | "TEAM_LEADER" | "EMPLOYEE";

// Leave type
export type LeaveType = "ANNUAL" | "SICK" | "EMERGENCY" | "MATERNITY_PATERNITY" | "OTHER";

// Employee type
export type Employee = {
  id: string;
  name: string;
  department: string;
  position: string;
  role: UserRole;
  username?: string;
  password?: string;
  leaveBalance: number; // Default 12
  approverId?: string; // ID of the employee's direct manager
};

// Leave request status
export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED";

// Leave request type
export type LeaveRequest = {
  id: string;
  employeeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  approverNote?: string;
};

// Auth session type
export type AuthSession = {
  isLoggedIn: boolean;
  username: string;
  employeeId: string;
  role: UserRole;
  department: string;
};

// Dashboard stats type
export type DashboardStats = {
  totalEmployees: number;
  pendingLeaves: number;
  approvedLeaves: number;
  rejectedLeaves: number;
  leaveBalance?: number; // Added for EMPLOYEE view
};
