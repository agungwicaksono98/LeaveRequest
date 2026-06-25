"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";
import { useEmployees } from "@/hooks/useEmployees";
import { EmployeeTable } from "@/components/employee/EmployeeTable";
import { PageHeader } from "@/components/shared/PageHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function EmployeesPage() {
  const router = useRouter();
  const { role, isLoading: isAuthLoading } = useAuth();
  const { employees, searchQuery, searchEmployees, deleteEmployee } = useEmployees(false);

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
    }
  }, [role, isAuthLoading, router]);

  if (role !== "ADMIN") return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description="Manage your employee directory"
        action={
          <Link
            href="/employees/new"
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/40"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </Link>
        }
      />

      <EmployeeTable
        employees={employees}
        searchQuery={searchQuery}
        onSearch={searchEmployees}
        onDelete={deleteEmployee}
      />
    </div>
  );
}
