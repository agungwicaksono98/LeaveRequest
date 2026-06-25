"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { EmployeeStorageService } from "@/services/employee-storage";
import { LeaveStorageService } from "@/services/leave-storage";
import { LeaveRequestForm } from "@/components/leave/LeaveRequestForm";
import { PageHeader } from "@/components/shared/PageHeader";
import { Employee } from "@/types";
import { LeaveRequestFormValues } from "@/validators/leave";

export default function NewLeavePage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    if (!AuthStorageService.isAuthenticated()) {
      router.push("/login");
      return;
    }
    setEmployees(EmployeeStorageService.getAll());
  }, [router]);

  const handleSubmit = (data: LeaveRequestFormValues) => {
    LeaveStorageService.create({
      employeeId: data.employeeId,
      leaveType: data.leaveType,
      startDate: data.startDate,
      endDate: data.endDate,
      reason: data.reason,
    });
    router.push("/leave");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Leave Request"
        description="Submit a new leave request for an employee"
      />

      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-white/10 bg-gray-900/50 p-6">
          <LeaveRequestForm employees={employees} onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
}
