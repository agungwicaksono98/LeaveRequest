"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leaveRequestSchema, LeaveRequestFormValues, LEAVE_TYPE_OPTIONS } from "@/validators/leave";
import { Employee } from "@/types";
import Link from "next/link";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

interface LeaveRequestFormProps {
  employees: Employee[];
  onSubmit: (data: LeaveRequestFormValues) => void;
}

export function LeaveRequestForm({ employees, onSubmit }: LeaveRequestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { role, employeeId } = useAuth();

  const isEmployeeRole = role === "EMPLOYEE";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      employeeId: isEmployeeRole && employeeId ? employeeId : "",
    }
  });

  // Ensure employeeId is set for EMPLOYEE role if it wasn't caught in defaultValues
  useEffect(() => {
    if (isEmployeeRole && employeeId) {
      setValue("employeeId", employeeId);
    }
  }, [isEmployeeRole, employeeId, setValue]);

  const selectedEmployeeId = watch("employeeId");
  const selectedEmployee = employees.find(e => e.id === selectedEmployeeId);

  const handleFormSubmit = async (data: LeaveRequestFormValues) => {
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

      {/* Employee Select */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label htmlFor="employeeId" className="block text-sm font-medium text-gray-300">
            Employee <span className="text-red-400">*</span>
          </label>
          {selectedEmployee && (
            <span className="text-xs font-medium text-violet-400">
              Leave Balance: {selectedEmployee.leaveBalance} days
            </span>
          )}
        </div>
        
        {isEmployeeRole ? (
          // If Employee role, show read-only field
          <div className="w-full rounded-lg border border-white/5 bg-white/5 px-4 py-2.5 text-sm text-gray-400">
            {selectedEmployee ? `${selectedEmployee.name} — ${selectedEmployee.department}` : "Loading..."}
          </div>
        ) : (
          <select
            id="employeeId"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 ${
              errors.employeeId
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("employeeId")}
          >
            <option value="" className="bg-gray-900">
              Select an employee
            </option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id} className="bg-gray-900">
                {emp.name} — {emp.department} (Bal: {emp.leaveBalance})
              </option>
            ))}
          </select>
        )}
        {errors.employeeId && !isEmployeeRole && (
          <p className="text-xs text-red-400">{errors.employeeId.message}</p>
        )}
      </div>

      {/* Leave Type */}
      <div className="space-y-2">
        <label htmlFor="leaveType" className="block text-sm font-medium text-gray-300">
          Leave Type <span className="text-red-400">*</span>
        </label>
        <select
          id="leaveType"
          className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 ${
            errors.leaveType
              ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
              : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
          }`}
          {...register("leaveType")}
        >
          <option value="" className="bg-gray-900">Select leave type</option>
          {LEAVE_TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-gray-900">
              {opt.label}
            </option>
          ))}
        </select>
        {errors.leaveType && (
          <p className="text-xs text-red-400">{errors.leaveType.message}</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Start Date */}
        <div className="space-y-2">
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-300">
            Start Date <span className="text-red-400">*</span>
          </label>
          <input
            id="startDate"
            type="date"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 [color-scheme:dark] ${
              errors.startDate
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("startDate")}
          />
          {errors.startDate && (
            <p className="text-xs text-red-400">{errors.startDate.message}</p>
          )}
        </div>

        {/* End Date */}
        <div className="space-y-2">
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-300">
            End Date <span className="text-red-400">*</span>
          </label>
          <input
            id="endDate"
            type="date"
            className={`w-full rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:ring-2 [color-scheme:dark] ${
              errors.endDate
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
            }`}
            {...register("endDate")}
          />
          {errors.endDate && (
            <p className="text-xs text-red-400">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      {/* Reason */}
      <div className="space-y-2">
        <label htmlFor="reason" className="block text-sm font-medium text-gray-300">
          Reason <span className="text-red-400">*</span>
        </label>
        <textarea
          id="reason"
          rows={4}
          placeholder="Describe the reason for leave..."
          className={`w-full resize-none rounded-lg border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:ring-2 ${
            errors.reason
              ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
              : "border-white/10 focus:border-violet-500 focus:ring-violet-500/20"
          }`}
          {...register("reason")}
        />
        {errors.reason && (
          <p className="text-xs text-red-400">{errors.reason.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        <Link
          href="/leave"
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || (selectedEmployee && selectedEmployee.leaveBalance <= 0)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit Request
        </button>
      </div>
    </form>
  );
}
