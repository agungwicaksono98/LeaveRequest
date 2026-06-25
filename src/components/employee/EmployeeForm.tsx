"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { employeeSchema, EmployeeFormValues } from "@/validators/employee";
import { Employee } from "@/types";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { EmployeeStorageService } from "@/services/employee-storage";

interface EmployeeFormProps {
  defaultValues?: Employee;
  onSubmit: (data: EmployeeFormValues) => void;
  isEdit?: boolean;
}

export function EmployeeForm({ defaultValues, onSubmit, isEdit = false }: EmployeeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    // Load employees eligible to be approvers (managerial roles only)
    // Also exclude the current employee to prevent self-approval
    const APPROVER_ROLES = ["ADMIN", "DEPARTMENT_HEAD", "MANAGER", "TEAM_LEADER"];
    const employees = EmployeeStorageService.getAll().filter(
      (emp) => APPROVER_ROLES.includes(emp.role)
    );
    if (defaultValues?.id) {
      setAllEmployees(employees.filter(emp => emp.id !== defaultValues.id));
    } else {
      setAllEmployees(employees);
    }
  }, [defaultValues]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: defaultValues
      ? {
          name: defaultValues.name,
          department: defaultValues.department as "System" | "ADV" | "APS" | "STA",
          position: defaultValues.position,
          role: defaultValues.role,
          username: defaultValues.username || "",
          password: defaultValues.password || "",
          leaveBalance: defaultValues.leaveBalance ?? 12,
          approverId: defaultValues.approverId || "",
        }
      : {
          role: "EMPLOYEE",
          leaveBalance: 12,
          approverId: "",
        },
  });

  const handleFormSubmit = async (data: EmployeeFormValues) => {
    setIsSubmitting(true);
    setErrorMsg("");
    try {
      onSubmit(data);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {errorMsg && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Name Field */}
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-medium text-gray-300">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            id="name"
            type="text"
            placeholder="Enter employee name"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:ring-2 ${
              errors.name
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("name")}
          />
          {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
        </div>

        {/* Role Field */}
        <div className="space-y-2">
          <label htmlFor="role" className="block text-sm font-medium text-gray-300">
            Role <span className="text-red-400">*</span>
          </label>
          <select
            id="role"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 ${
              errors.role
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("role")}
          >
            <option value="EMPLOYEE" className="bg-gray-900">Employee</option>
            <option value="TEAM_LEADER" className="bg-gray-900">Team Leader</option>
            <option value="MANAGER" className="bg-gray-900">Manager</option>
            <option value="DEPARTMENT_HEAD" className="bg-gray-900">Department Head</option>
            <option value="ADMIN" className="bg-gray-900">Admin</option>
          </select>
          {errors.role && <p className="text-xs text-red-400">{errors.role.message}</p>}
        </div>

        {/* Approver Field */}
        <div className="space-y-2">
          <label htmlFor="approverId" className="block text-sm font-medium text-gray-300">
            Direct Manager / Approver <span className="text-xs text-gray-500">(Optional)</span>
          </label>
          <select
            id="approverId"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 ${
              errors.approverId
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("approverId")}
          >
            <option value="" className="bg-gray-900">No Approver (Admin only)</option>
            {allEmployees.map((emp) => (
              <option key={emp.id} value={emp.id} className="bg-gray-900">
                {emp.name} ({emp.role})
              </option>
            ))}
          </select>
          {errors.approverId && <p className="text-xs text-red-400">{errors.approverId.message}</p>}
        </div>

        {/* Department Field */}
        <div className="space-y-2">
          <label htmlFor="department" className="block text-sm font-medium text-gray-300">
            Department <span className="text-red-400">*</span>
          </label>
          <select
            id="department"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 ${
              errors.department
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("department")}
          >
            <option value="" className="bg-gray-900">Select department</option>
            <option value="ADV" className="bg-gray-900">ADV</option>
            <option value="APS" className="bg-gray-900">APS</option>
            <option value="STA" className="bg-gray-900">STA</option>
            {defaultValues?.department === "System" && (
              <option value="System" className="bg-gray-900">System</option>
            )}
          </select>
          {errors.department && <p className="text-xs text-red-400">{errors.department.message}</p>}
        </div>

        {/* Position Field */}
        <div className="space-y-2">
          <label htmlFor="position" className="block text-sm font-medium text-gray-300">
            Position <span className="text-red-400">*</span>
          </label>
          <input
            id="position"
            type="text"
            placeholder="Enter position"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:ring-2 ${
              errors.position
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("position")}
          />
          {errors.position && <p className="text-xs text-red-400">{errors.position.message}</p>}
        </div>

        {/* Leave Balance Field */}
        <div className="space-y-2">
          <label htmlFor="leaveBalance" className="block text-sm font-medium text-gray-300">
            Leave Balance (Days) <span className="text-red-400">*</span>
          </label>
          <input
            id="leaveBalance"
            type="number"
            min="0"
            max="365"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 ${
              errors.leaveBalance
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("leaveBalance", { valueAsNumber: true })}
          />
          {errors.leaveBalance && <p className="text-xs text-red-400">{errors.leaveBalance.message}</p>}
        </div>
      </div>

      <div className="my-6 border-t border-white/10"></div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Username Field */}
        <div className="space-y-2">
          <label htmlFor="username" className="block text-sm font-medium text-gray-300">
            Username <span className="text-xs text-gray-500">(Optional)</span>
          </label>
          <input
            id="username"
            type="text"
            placeholder="For login access"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:ring-2 ${
              errors.username
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("username")}
          />
          {errors.username && <p className="text-xs text-red-400">{errors.username.message}</p>}
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-gray-300">
            Password <span className="text-xs text-gray-500">(Optional)</span>
          </label>
          <input
            id="password"
            type="password"
            placeholder={isEdit ? "Leave blank to keep current" : "For login access"}
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:ring-2 ${
              errors.password
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("password")}
          />
          {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-6">
        <Link
          href="/employees"
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isEdit ? "Update Employee" : "Create Employee"}
        </button>
      </div>
    </form>
  );
}
