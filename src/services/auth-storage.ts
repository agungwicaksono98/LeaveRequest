import { STORAGE_KEYS } from "@/constants";
import { AuthSession } from "@/types";
import { EmployeeStorageService } from "./employee-storage";

export const AuthStorageService = {
  login(username: string, passwordInput: string): boolean {
    // Ensure admin exists
    EmployeeStorageService.init();

    const employee = EmployeeStorageService.getByUsername(username);
    
    if (employee && employee.password === passwordInput) {
      const session: AuthSession = {
        isLoggedIn: true,
        username: employee.username || employee.name,
        employeeId: employee.id,
        role: employee.role,
        department: employee.department,
      };
      
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
      }
      return true;
    }
    return false;
  },

  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  },

  getSession(): AuthSession | null {
    if (typeof window === "undefined") return null;
    const data = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (!data) return null;
    try {
      return JSON.parse(data) as AuthSession;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    const session = this.getSession();
    return session?.isLoggedIn === true;
  },
};
