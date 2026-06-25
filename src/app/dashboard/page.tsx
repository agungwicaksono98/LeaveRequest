"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { EmployeeStorageService } from "@/services/employee-storage";
import { useLeaveRequests } from "@/hooks/useLeaveRequests";
import { DashboardStats } from "@/types";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { Users, Clock, CheckCircle2, XCircle, CalendarHeart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const router = useRouter();
  const { role, employeeId, department } = useAuth();
  const { getStatusCounts } = useLeaveRequests();
  
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    pendingLeaves: 0,
    approvedLeaves: 0,
    rejectedLeaves: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!AuthStorageService.isAuthenticated()) {
      router.push("/login");
      return;
    }

    if (role === null) return; // Wait for auth to initialize role

    let employeesCount = 0;
    let balance = undefined;

    if (role === "ADMIN") {
      employeesCount = EmployeeStorageService.getAll().length;
    } else if (role === "EMPLOYEE") {
      const employee = EmployeeStorageService.getById(employeeId!);
      balance = employee?.leaveBalance;
    } else {
      // Approvers: DEPARTMENT_HEAD, MANAGER, TEAM_LEADER
      employeesCount = EmployeeStorageService.getByApproverId(employeeId!).length;
    }

    const statusCounts = getStatusCounts();

    setStats({
      totalEmployees: employeesCount,
      pendingLeaves: statusCounts.PENDING,
      approvedLeaves: statusCounts.APPROVED,
      rejectedLeaves: statusCounts.REJECTED,
      leaveBalance: balance,
    });
    
    setIsLoading(false);
  }, [router, role, department, employeeId, getStatusCounts]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const getDashboardTitle = () => {
    if (role === "ADMIN") return "Admin Dashboard";
    if (role === "EMPLOYEE") return "My Dashboard";
    return `${role?.replace("_", " ")} Dashboard`;
  };

  const getDashboardDesc = () => {
    if (role === "ADMIN") return "Overview of all employees and company leave requests";
    if (role === "EMPLOYEE") return "Overview of your personal leave balance and requests";
    return "Overview of your direct reports and their leave requests";
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={getDashboardTitle()}
        description={getDashboardDesc()}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {role !== "EMPLOYEE" ? (
          <StatsCard
            title="Total Employees"
            value={stats.totalEmployees}
            icon={Users}
            gradient="bg-violet-500"
            iconColor="text-violet-400"
          />
        ) : (
          <StatsCard
            title="Leave Balance (Days)"
            value={stats.leaveBalance || 0}
            icon={CalendarHeart}
            gradient="bg-violet-500"
            iconColor="text-violet-400"
          />
        )}
        <StatsCard
          title={role === "EMPLOYEE" ? "My Pending" : "Pending Requests"}
          value={stats.pendingLeaves}
          icon={Clock}
          gradient="bg-amber-500"
          iconColor="text-amber-400"
        />
        <StatsCard
          title={role === "EMPLOYEE" ? "My Approved" : "Approved Requests"}
          value={stats.approvedLeaves}
          icon={CheckCircle2}
          gradient="bg-emerald-500"
          iconColor="text-emerald-400"
        />
        <StatsCard
          title={role === "EMPLOYEE" ? "My Rejected" : "Rejected Requests"}
          value={stats.rejectedLeaves}
          icon={XCircle}
          gradient="bg-red-500"
          iconColor="text-red-400"
        />
      </div>
    </div>
  );
}
