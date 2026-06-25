import { STORAGE_KEYS } from "@/constants";
import { LeaveRequest, LeaveStatus, Employee } from "@/types";
import { EmployeeStorageService } from "./employee-storage";
import { v4 as uuidv4 } from "uuid";

const getStoredLeaveRequests = (): LeaveRequest[] => {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEYS.LEAVE_REQUESTS);
  if (!data) return [];
  try {
    return JSON.parse(data) as LeaveRequest[];
  } catch {
    return [];
  }
};

const saveLeaveRequests = (requests: LeaveRequest[]): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(requests));
  }
};

// Helper to calculate weekdays between dates
const calculateLeaveDays = (startDate: string, endDate: string): number => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let count = 0;
  const current = new Date(start);
  
  while (current <= end) {
    const dayOfWeek = current.getDay();
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
};

export const LeaveStorageService = {
  getAll(): LeaveRequest[] {
    return getStoredLeaveRequests();
  },

  getById(id: string): LeaveRequest | undefined {
    const requests = getStoredLeaveRequests();
    return requests.find((req) => req.id === id);
  },

  create(data: Omit<LeaveRequest, "id" | "status">): LeaveRequest {
    // Validate balance before creating
    const employee = EmployeeStorageService.getById(data.employeeId);
    if (!employee) throw new Error("Employee not found");

    const requestedDays = calculateLeaveDays(data.startDate, data.endDate);
    if (employee.leaveBalance < requestedDays) {
      throw new Error(`Insufficient leave balance. Requested: ${requestedDays}, Balance: ${employee.leaveBalance}`);
    }

    const requests = getStoredLeaveRequests();
    const newRequest: LeaveRequest = {
      id: uuidv4(),
      ...data,
      status: "PENDING",
    };
    requests.push(newRequest);
    saveLeaveRequests(requests);
    return newRequest;
  },

  updateStatus(
    id: string, 
    status: LeaveStatus, 
    approverNote?: string,
    currentUserId?: string,
    currentUserRole?: string
  ): LeaveRequest {
    const requests = getStoredLeaveRequests();
    const index = requests.findIndex((req) => req.id === id);
    if (index === -1) {
      throw new Error(`Leave request with id ${id} not found`);
    }

    const request = requests[index];

    // Security Check
    if (currentUserRole !== "ADMIN") {
      const employee = EmployeeStorageService.getById(request.employeeId);
      if (employee?.approverId !== currentUserId) {
        throw new Error("Unauthorized: You are not the approver for this employee.");
      }
    }
    
    // Deduct leave balance if approved
    if (status === "APPROVED" && request.status !== "APPROVED") {
      const employee = EmployeeStorageService.getById(request.employeeId);
      if (employee) {
        const days = calculateLeaveDays(request.startDate, request.endDate);
        if (employee.leaveBalance < days) {
          throw new Error("Cannot approve: insufficient leave balance.");
        }
        EmployeeStorageService.update(employee.id, {
          leaveBalance: employee.leaveBalance - days,
        });
      }
    }

    // Restore leave balance if status changed from APPROVED to REJECTED/PENDING (optional safeguard)
    if (request.status === "APPROVED" && status !== "APPROVED") {
      const employee = EmployeeStorageService.getById(request.employeeId);
      if (employee) {
        const days = calculateLeaveDays(request.startDate, request.endDate);
        EmployeeStorageService.update(employee.id, {
          leaveBalance: employee.leaveBalance + days,
        });
      }
    }

    requests[index] = { ...request, status, approverNote };
    saveLeaveRequests(requests);
    return requests[index];
  },

  filterByStatus(status: LeaveStatus): LeaveRequest[] {
    const requests = getStoredLeaveRequests();
    return requests.filter((req) => req.status === status);
  },

  getByEmployeeId(employeeId: string): LeaveRequest[] {
    const requests = getStoredLeaveRequests();
    return requests.filter((req) => req.employeeId === employeeId);
  },

  getByApproverId(approverId: string): LeaveRequest[] {
    const requests = getStoredLeaveRequests();
    const directReports = EmployeeStorageService.getByApproverId(approverId).map(e => e.id);
    return requests.filter((req) => directReports.includes(req.employeeId));
  },

  cancelByEmployee(id: string, requestingEmployeeId: string): void {
    const requests = getStoredLeaveRequests();
    const request = requests.find((req) => req.id === id);

    if (!request) {
      throw new Error("Leave request not found.");
    }
    if (request.employeeId !== requestingEmployeeId) {
      throw new Error("Unauthorized: You can only cancel your own leave requests.");
    }
    if (request.status !== "PENDING") {
      throw new Error("Only PENDING requests can be cancelled.");
    }

    const remaining = requests.filter((req) => req.id !== id);
    saveLeaveRequests(remaining);
  },

  getStatusCounts(scope?: { employeeId?: string; approverId?: string }): Record<LeaveStatus, number> {
    let requests = getStoredLeaveRequests();
    
    if (scope?.employeeId) {
      requests = requests.filter((req) => req.employeeId === scope.employeeId);
    } else if (scope?.approverId) {
      const directReports = EmployeeStorageService.getByApproverId(scope.approverId).map(e => e.id);
      requests = requests.filter((req) => directReports.includes(req.employeeId));
    }

    return {
      PENDING: requests.filter((r) => r.status === "PENDING").length,
      APPROVED: requests.filter((r) => r.status === "APPROVED").length,
      REJECTED: requests.filter((r) => r.status === "REJECTED").length,
    };
  },
};
