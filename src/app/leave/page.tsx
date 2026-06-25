"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { useLeaveRequests } from "@/hooks/useLeaveRequests";
import { EmployeeStorageService } from "@/services/employee-storage";
import { LeaveRequestTable } from "@/components/leave/LeaveRequestTable";
import { PageHeader } from "@/components/shared/PageHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Employee } from "@/types";

export default function LeavePage() {
  const router = useRouter();
  const { leaveRequests, statusFilter, filterByStatus, updateStatus, cancelLeave } =
    useLeaveRequests();
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    if (!AuthStorageService.isAuthenticated()) {
      router.push("/login");
      return;
    }
    setEmployees(EmployeeStorageService.getAll());
  }, [router]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Requests"
        description="Manage employee leave requests"
        action={
          <Link
            href="/leave/new"
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/40"
          >
            <Plus className="h-4 w-4" />
            New Request
          </Link>
        }
      />

      <LeaveRequestTable
        leaveRequests={leaveRequests}
        employees={employees}
        statusFilter={statusFilter}
        onFilterChange={filterByStatus}
        onUpdateStatus={updateStatus}
        onCancelLeave={cancelLeave}
      />
    </div>
  );
}
