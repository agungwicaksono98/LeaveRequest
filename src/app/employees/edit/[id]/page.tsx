"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { EmployeeStorageService } from "@/services/employee-storage";
import { EmployeeForm } from "@/components/employee/EmployeeForm";
import { PageHeader } from "@/components/shared/PageHeader";
import { Employee } from "@/types";
import { EmployeeFormValues } from "@/validators/employee";
import { useAuth } from "@/hooks/useAuth";

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams();
  const { role, isLoading: isAuthLoading } = useAuth();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!AuthStorageService.isAuthenticated()) {
      router.push("/login");
      return;
    }
  }, [router]);

  // Protect route
  useEffect(() => {
    if (!isAuthLoading && role !== "ADMIN") {
      router.replace("/dashboard");
      return;
    }

    if (role === "ADMIN") {
      const id = params.id as string;
      const found = EmployeeStorageService.getById(id);

      if (!found) {
        router.push("/employees");
        return;
      }

      setEmployee(found);
      setIsLoading(false);
    }
  }, [role, isAuthLoading, params.id, router]);

  const handleSubmit = (data: EmployeeFormValues) => {
    if (employee) {
      EmployeeStorageService.update(employee.id, data);
      router.push("/employees");
    }
  };

  if (role !== "ADMIN" || isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Employee"
        description={`Updating ${employee.name}'s information`}
      />

      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-white/10 bg-gray-900/50 p-6">
          <EmployeeForm
            defaultValues={employee}
            onSubmit={handleSubmit}
            isEdit
          />
        </div>
      </div>
    </div>
  );
}
