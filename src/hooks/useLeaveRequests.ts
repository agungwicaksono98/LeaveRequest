"use client";

import { useState, useEffect, useCallback } from "react";
import { LeaveStorageService } from "@/services/leave-storage";
import { AuthStorageService } from "@/services/auth-storage";
import { LeaveRequest, LeaveStatus } from "@/types";

export function useLeaveRequests() {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | "ALL">("ALL");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadLeaveRequests = useCallback(() => {
    setIsLoading(true);
    const session = AuthStorageService.getSession();
    
    let allData: LeaveRequest[] = [];
    
    // Fetch based on Role scoping
    if (session?.role === "EMPLOYEE") {
      allData = LeaveStorageService.getByEmployeeId(session.employeeId);
    } else if (session?.role === "ADMIN") {
      allData = LeaveStorageService.getAll();
    } else if (session?.employeeId) {
      // MANAGER, TEAM_LEADER, DEPARTMENT_HEAD
      allData = LeaveStorageService.getByApproverId(session.employeeId);
    }

    // Apply status filter
    const data = statusFilter === "ALL" 
      ? allData 
      : allData.filter((req) => req.status === statusFilter);

    setLeaveRequests(data);
    setIsLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    loadLeaveRequests();
  }, [loadLeaveRequests]);

  const createLeave = useCallback(
    (data: Omit<LeaveRequest, "id" | "status">): LeaveRequest => {
      const newRequest = LeaveStorageService.create(data);
      loadLeaveRequests();
      return newRequest;
    },
    [loadLeaveRequests]
  );

  const updateStatus = useCallback(
    (id: string, status: LeaveStatus, approverNote?: string): LeaveRequest => {
      const session = AuthStorageService.getSession();
      const updated = LeaveStorageService.updateStatus(
        id, 
        status, 
        approverNote, 
        session?.employeeId, 
        session?.role
      );
      loadLeaveRequests();
      return updated;
    },
    [loadLeaveRequests]
  );

  const cancelLeave = useCallback(
    (id: string): void => {
      const session = AuthStorageService.getSession();
      if (!session?.employeeId) throw new Error("Not authenticated");
      LeaveStorageService.cancelByEmployee(id, session.employeeId);
      loadLeaveRequests();
    },
    [loadLeaveRequests]
  );

  const filterByStatus = useCallback((status: LeaveStatus | "ALL"): void => {
    setStatusFilter(status);
  }, []);

  const getStatusCounts = useCallback(() => {
    const session = AuthStorageService.getSession();
    const scope = session?.role === "EMPLOYEE" 
      ? { employeeId: session.employeeId }
      : session?.role === "ADMIN"
        ? undefined
        : { approverId: session?.employeeId };

    return LeaveStorageService.getStatusCounts(scope);
  }, []);

  return {
    leaveRequests,
    isLoading,
    statusFilter,
    createLeave,
    updateStatus,
    cancelLeave,
    filterByStatus,
    getStatusCounts,
    refreshLeaveRequests: loadLeaveRequests,
  };
}
