"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { EmployeeStorageService } from "@/services/employee-storage";
import { EmployeeForm } from "@/components/employee/EmployeeForm";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmployeeFormValues } from "@/validators/employee";
import { useAuth } from "@/hooks/useAuth";

export default function NewEmployeePage() {
  const router = useRouter();
  const { role, isLoading: isAuthLoading } = useAuth();

  useEffect(() => {
    if (!AuthStorageService.isAuthenticated()) {
      router.push("/login");
    }
  }, [router]);

  // Protect route
  useEffect(() => {
    if (!isAuthLoading && role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [role, isAuthLoading, router]);

  const handleSubmit = (data: EmployeeFormValues) => {
    EmployeeStorageService.create(data);
    router.push("/employees");
  };

  if (role !== "ADMIN") return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Employee"
        description="Add a new employee to the directory"
      />

      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-white/10 bg-gray-900/50 p-6">
          <EmployeeForm onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
}
