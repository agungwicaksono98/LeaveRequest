import { z } from "zod";

export const employeeSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .min(3, "Name must be at least 3 characters"),
  department: z.enum(["ADV", "APS", "STA", "System"], {
    message: "Please select a valid department",
  }),
  position: z
    .string()
    .min(1, "Position is required"),
  role: z.enum(["ADMIN", "DEPARTMENT_HEAD", "MANAGER", "TEAM_LEADER", "EMPLOYEE"]),
  approverId: z.string().optional().or(z.literal("")),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
  leaveBalance: z.number({
    message: "Leave balance must be a valid number",
  })
    .min(0, "Leave balance cannot be negative")
    .max(365, "Leave balance is too high"),
});

export type EmployeeFormValues = z.infer<typeof employeeSchema>;
