"use client";

import { LeaveRequest, LeaveStatus, LeaveType, Employee } from "@/types";
import { EmptyState } from "@/components/shared/EmptyState";
import { Check, X, CalendarDays, Ban } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

interface LeaveRequestTableProps {
  leaveRequests: LeaveRequest[];
  employees: Employee[];
  statusFilter: LeaveStatus | "ALL";
  onFilterChange: (status: LeaveStatus | "ALL") => void;
  onUpdateStatus: (id: string, status: LeaveStatus, note?: string) => void;
  onCancelLeave?: (id: string) => void;
}

const STATUS_STYLES: Record<LeaveStatus, { bg: string; text: string; label: string }> = {
  PENDING: { bg: "bg-amber-500/10", text: "text-amber-400", label: "Pending" },
  APPROVED: { bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Approved" },
  REJECTED: { bg: "bg-red-500/10", text: "text-red-400", label: "Rejected" },
};

const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  ANNUAL: "Annual",
  SICK: "Sick",
  EMERGENCY: "Emergency",
  MATERNITY_PATERNITY: "Maternity/Paternity",
  OTHER: "Other",
};

const FILTER_OPTIONS: { value: LeaveStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All Requests" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

export function LeaveRequestTable({
  leaveRequests,
  employees,
  statusFilter,
  onFilterChange,
  onUpdateStatus,
  onCancelLeave,
}: LeaveRequestTableProps) {
  const { role, employeeId } = useAuth();
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [pendingRejectId, setPendingRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const isEmployeeRole = role === "EMPLOYEE";

  const getEmployeeName = (employeeId: string): string => {
    const employee = employees.find((emp) => emp.id === employeeId);
    return employee?.name ?? "Unknown Employee";
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleApprove = (id: string) => {
    try {
      setErrorMsg("");
      onUpdateStatus(id, "APPROVED");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to approve request.");
    }
  };

  const openRejectModal = (id: string) => {
    setErrorMsg("");
    setPendingRejectId(id);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (pendingRejectId) {
      try {
        setErrorMsg("");
        onUpdateStatus(pendingRejectId, "REJECTED", rejectReason);
        setRejectModalOpen(false);
        setPendingRejectId(null);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to reject request.");
      }
    }
  };

  const openCancelModal = (id: string) => {
    setErrorMsg("");
    setPendingCancelId(id);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (pendingCancelId && onCancelLeave) {
      try {
        setErrorMsg("");
        onCancelLeave(pendingCancelId);
        setCancelModalOpen(false);
        setPendingCancelId(null);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to cancel request.");
      }
    }
  };

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => onFilterChange(option.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
              statusFilter === option.value
                ? "bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30"
                : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {leaveRequests.length === 0 ? (
        <EmptyState
          title="No leave requests found"
          description={
            statusFilter !== "ALL"
              ? `No ${statusFilter.toLowerCase()} leave requests`
              : "No leave requests have been submitted yet"
          }
          icon={<CalendarDays className="h-7 w-7" />}
          action={
            statusFilter === "ALL" ? (
              <Link
                href="/leave/new"
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
              >
                New Leave Request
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
                    Employee
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Leave Type
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Dates
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Reason
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leaveRequests.map((request) => {
                  const statusStyle = STATUS_STYLES[request.status];
                  return (
                    <tr
                      key={request.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                        {getEmployeeName(request.employeeId)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-300">
                          {request.leaveType ? LEAVE_TYPE_LABELS[request.leaveType] : "—"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                        {formatDate(request.startDate)} - {formatDate(request.endDate)}
                      </td>
                      <td className="max-w-[200px] px-6 py-4">
                        <div className="text-sm text-gray-300 truncate">{request.reason}</div>
                        {request.approverNote && (
                          <div className="mt-1 text-xs text-amber-400/80 italic">
                            Note: {request.approverNote}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}
                        >
                          {statusStyle.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        {/* Approver actions: Approve or Reject */}
                        {!isEmployeeRole && request.status === "PENDING" ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleApprove(request.id)}
                              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-emerald-500/10 hover:text-emerald-400"
                              title="Approve"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => openRejectModal(request.id)}
                              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                              title="Reject"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : null}

                        {/* Employee cancel: only for own PENDING requests */}
                        {isEmployeeRole && request.status === "PENDING" && request.employeeId === employeeId ? (
                          <button
                            onClick={() => openCancelModal(request.id)}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                            title="Cancel Request"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        ) : null}

                        {/* No actions available */}
                        {(isEmployeeRole && request.status !== "PENDING") ||
                        (!isEmployeeRole && request.status !== "PENDING") ? (
                          <span className="text-xs text-gray-600"></span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setRejectModalOpen(false)} />
          <div className="relative z-10 mx-4 w-full max-w-md animate-in fade-in zoom-in-95 rounded-xl border border-white/10 bg-gray-900 p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-white">Reject Leave Request</h2>
            <p className="mt-2 text-sm text-gray-400">Please provide a reason for rejecting this leave request (optional).</p>
            
            <textarea
              className="mt-4 w-full resize-none rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
              rows={3}
              placeholder="E.g., Ongoing critical project..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Request Confirm Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCancelModalOpen(false)} />
          <div className="relative z-10 mx-4 w-full max-w-md animate-in fade-in zoom-in-95 rounded-xl border border-white/10 bg-gray-900 p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
              <Ban className="h-6 w-6 text-red-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Cancel Leave Request</h2>
            <p className="mt-2 text-sm text-gray-400">
              Are you sure you want to cancel this leave request? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/10"
              >
                Keep Request
              </button>
              <button
                onClick={handleConfirmCancel}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                <Ban className="h-4 w-4" />
                Yes, Cancel It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
