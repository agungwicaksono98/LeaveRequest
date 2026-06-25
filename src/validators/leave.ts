import { z } from "zod";

export const LEAVE_TYPE_OPTIONS = [
  { value: "ANNUAL", label: "Annual Leave" },
  { value: "SICK", label: "Sick Leave" },
  { value: "EMERGENCY", label: "Emergency Leave" },
  { value: "MATERNITY_PATERNITY", label: "Maternity / Paternity Leave" },
  { value: "OTHER", label: "Other" },
] as const;

export const leaveRequestSchema = z
  .object({
    employeeId: z.string().min(1, "Employee is required"),
    leaveType: z.enum(
      ["ANNUAL", "SICK", "EMERGENCY", "MATERNITY_PATERNITY", "OTHER"],
      { message: "Please select a leave type" }
    ),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().min(1, "Reason is required"),
    approverNote: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        // >= allows same-day leave (1 day off)
        return new Date(data.endDate) >= new Date(data.startDate);
      }
      return true;
    },
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    }
  );

export type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>;

