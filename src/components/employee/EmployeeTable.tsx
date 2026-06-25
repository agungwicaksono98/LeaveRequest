"use client";

import { Employee } from "@/types";
import Link from "next/link";
import { Pencil, Trash2, Search, Shield, User, Briefcase } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog, useConfirmDialog } from "@/components/shared/ConfirmDialog";

interface EmployeeTableProps {
  employees: Employee[];
  searchQuery: string;
  onSearch: (query: string) => void;
  onDelete: (id: string) => void;
}

export function EmployeeTable({
  employees,
  searchQuery,
  onSearch,
  onDelete,
}: EmployeeTableProps) {
  const { isOpen, pendingId, openDialog, closeDialog } = useConfirmDialog();

  const handleConfirmDelete = () => {
    if (pendingId) {
      onDelete(pendingId);
    }
    closeDialog();
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Shield className="h-3 w-3 mr-1 text-rose-400" />;
      case "DEPARTMENT_HEAD":
        return <Briefcase className="h-3 w-3 mr-1 text-orange-400" />;
      case "MANAGER":
        return <Briefcase className="h-3 w-3 mr-1 text-blue-400" />;
      case "TEAM_LEADER":
        return <User className="h-3 w-3 mr-1 text-cyan-400" />;
      default:
        return <User className="h-3 w-3 mr-1 text-emerald-400" />;
    }
  };

  const getRoleStyle = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "DEPARTMENT_HEAD":
        return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "MANAGER":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "TEAM_LEADER":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search employees by name..."
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
        />
      </div>

      {/* Table */}
      {employees.length === 0 ? (
        <EmptyState
          title="No employees found"
          description={
            searchQuery
              ? `No employees matching "${searchQuery}"`
              : "Get started by adding your first employee"
          }
          action={
            !searchQuery ? (
              <Link
                href="/employees/new"
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
              >
                Add Employee
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03]">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Name
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Role
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Department
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Position
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Approver
                  </th>
                  <th className="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Leave Balance
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {employees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                      {employee.name}
                      {employee.username && (
                        <div className="text-xs text-gray-500 font-normal">@{employee.username}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`inline-flex items-center rounded-full border px-2 py-1 text-[10px] font-medium uppercase tracking-wider ${getRoleStyle(employee.role)}`}>
                        {getRoleIcon(employee.role)}
                        {employee.role}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                      {employee.department}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                      {employee.position}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                      {employee.approverId 
                        ? employees.find(e => e.id === employee.approverId)?.name || "Unknown"
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-center text-gray-300 font-medium">
                      {employee.leaveBalance} days
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/employees/edit/${employee.id}`}
                          className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-violet-400"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => openDialog(employee.id)}
                          className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={isOpen}
        title="Delete Employee"
        description="Are you sure you want to delete this employee? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={closeDialog}
      />
    </div>
  );
}
