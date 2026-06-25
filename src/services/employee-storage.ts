import { STORAGE_KEYS, ADMIN_CREDENTIALS } from "@/constants";
import { Employee, UserRole } from "@/types";
import { v4 as uuidv4 } from "uuid";

const getStoredEmployees = (): Employee[] => {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
  if (!data) return [];
  try {
    return JSON.parse(data) as Employee[];
  } catch {
    return [];
  }
};

const saveEmployees = (employees: Employee[]): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }
};

const generateDummyEmployees = (): Employee[] => {
  const firstNames = ["Budi", "Siti", "Agus", "Ayu", "Joko", "Sri", "Eko", "Dewi", "Rudi", "Nina", "Bambang", "Rina", "Arief", "Wati", "Hendra", "Sari", "Dedi", "Maya", "Dwi", "Lestari", "Adi", "Ika", "Heri", "Rini", "Faisal", "Nadia", "Iwan", "Tika", "Toni", "Dina"];
  const lastNames = ["Santoso", "Wijaya", "Kusuma", "Hidayat", "Saputra", "Wahyudi", "Pratama", "Siregar", "Setiawan", "Lestari", "Nugroho", "Sari", "Gunawan", "Susanti", "Wibowo", "Putri", "Mahendra", "Purnama", "Kurniawan", "Suryono"];
  const departments = ["ADV", "APS", "STA", "System"];
  
  const generateName = () => {
    const f = firstNames[Math.floor(Math.random() * firstNames.length)];
    const l = lastNames[Math.floor(Math.random() * lastNames.length)];
    return `${f} ${l}`;
  };

  const generateUsername = (name: string, index: number) => {
    return name.toLowerCase().replace(/\s+/g, ".") + index;
  };

  const dummies: Employee[] = [];
  
  // 1 Admin
  dummies.push({
    id: "admin-id",
    name: "Administrator",
    department: "System",
    position: "System Administrator",
    role: "ADMIN",
    username: ADMIN_CREDENTIALS.USERNAME,
    password: ADMIN_CREDENTIALS.PASSWORD,
    leaveBalance: 365,
  });

  let counter = 1;

  // Helper for adding employees
  const addEmployees = (count: number, role: UserRole, position: string, baseManagerId?: string) => {
    const ids: string[] = [];
    for (let i = 0; i < count; i++) {
      const name = generateName();
      const id = uuidv4();
      ids.push(id);
      dummies.push({
        id,
        name,
        department: departments[Math.floor(Math.random() * departments.length)],
        position,
        role,
        username: generateUsername(name, counter++),
        password: "password123", // default password
        leaveBalance: 12,
        approverId: baseManagerId, // Just a simple assignment
      });
    }
    return ids;
  };

  // 3 Department Heads
  const deptHeadIds = addEmployees(3, "DEPARTMENT_HEAD", "Head of Department", "admin-id");
  
  // 6 Managers (2 under each dept head)
  const managerIds: string[] = [];
  deptHeadIds.forEach(headId => {
    managerIds.push(...addEmployees(2, "MANAGER", "Project Manager", headId));
  });

  // 15 Team Leaders
  const leaderIds: string[] = [];
  managerIds.forEach(mgrId => {
    leaderIds.push(...addEmployees(Math.floor(15 / 6) + (Math.random() > 0.5 ? 1 : 0), "TEAM_LEADER", "Team Leader", mgrId));
  });

  // Pad to exactly 15 if needed, or if overflow slice it.
  // Actually, we need 75 Employees to make it exactly 100 total.
  // We have 1 + 3 + 6 + leaders + employees.
  const currentCount = dummies.length;
  const remaining = 100 - currentCount;
  
  for(let i = 0; i < remaining; i++) {
    const leaderId = leaderIds[Math.floor(Math.random() * leaderIds.length)] || managerIds[0];
    const name = generateName();
    dummies.push({
      id: uuidv4(),
      name,
      department: departments[Math.floor(Math.random() * departments.length)],
      position: "Staff",
      role: "EMPLOYEE",
      username: generateUsername(name, counter++),
      password: "password123",
      leaveBalance: 12,
      approverId: leaderId,
    });
  }

  return dummies.slice(0, 100);
};

const bootstrapInitialData = (): void => {
  const employees = getStoredEmployees();
  
  // Force seed if "seeded_100" flag is missing
  if (typeof window !== "undefined" && !localStorage.getItem("seeded_100")) {
    const dummyData = generateDummyEmployees();
    saveEmployees(dummyData);
    localStorage.setItem("seeded_100", "true");
  } else {
    // Fallback just in case someone deleted the admin
    const hasAdmin = employees.some((emp) => emp.username === ADMIN_CREDENTIALS.USERNAME);
    if (!hasAdmin) {
      const admin: Employee = {
        id: "admin-id",
        name: "Administrator",
        department: "System",
        position: "Admin",
        role: "ADMIN",
        username: ADMIN_CREDENTIALS.USERNAME,
        password: ADMIN_CREDENTIALS.PASSWORD,
        leaveBalance: 365,
      };
      employees.push(admin);
      saveEmployees(employees);
    }
  }
};

export const EmployeeStorageService = {
  init(): void {
    if (typeof window !== "undefined") {
      bootstrapInitialData();
    }
  },

  getAll(): Employee[] {
    return getStoredEmployees();
  },

  getById(id: string): Employee | undefined {
    const employees = getStoredEmployees();
    return employees.find((emp) => emp.id === id);
  },

  getByUsername(username: string): Employee | undefined {
    const employees = getStoredEmployees();
    return employees.find((emp) => emp.username === username);
  },

  getByApproverId(approverId: string): Employee[] {
    const employees = getStoredEmployees();
    return employees.filter((emp) => emp.approverId === approverId);
  },

  create(data: Omit<Employee, "id">): Employee {
    const employees = getStoredEmployees();
    
    // Check for duplicate username
    if (data.username) {
      const exists = employees.some((emp) => emp.username === data.username);
      if (exists) {
        throw new Error(`Username ${data.username} is already taken`);
      }
    }

    const newEmployee: Employee = {
      id: uuidv4(),
      ...data,
    };
    employees.push(newEmployee);
    saveEmployees(employees);
    return newEmployee;
  },

  update(id: string, data: Partial<Omit<Employee, "id">>): Employee {
    const employees = getStoredEmployees();
    const index = employees.findIndex((emp) => emp.id === id);
    if (index === -1) {
      throw new Error(`Employee with id ${id} not found`);
    }

    // Check for duplicate username if changed
    if (data.username && data.username !== employees[index].username) {
      const exists = employees.some((emp) => emp.username === data.username);
      if (exists) {
        throw new Error(`Username ${data.username} is already taken`);
      }
    }

    employees[index] = { ...employees[index], ...data };
    saveEmployees(employees);
    return employees[index];
  },

  delete(id: string): void {
    // 1. Remove the employee
    const employees = getStoredEmployees();
    const filtered = employees.filter((emp) => emp.id !== id);

    // 2. Clear approverId from any employee who referenced the deleted employee
    const updatedEmployees = filtered.map((emp) =>
      emp.approverId === id ? { ...emp, approverId: undefined } : emp
    );
    saveEmployees(updatedEmployees);

    // 3. Delete all leave requests belonging to this employee
    //    Done via direct localStorage to avoid circular dependency with leave-storage
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("leaveRequests");
      if (raw) {
        try {
          const allLeaves = JSON.parse(raw) as { employeeId: string }[];
          const remaining = allLeaves.filter((req) => req.employeeId !== id);
          localStorage.setItem("leaveRequests", JSON.stringify(remaining));
        } catch {
          // If parsing fails, leave the data as-is to avoid data corruption
        }
      }
    }
  },

  search(query: string, departmentScope?: string): Employee[] {
    let employees = getStoredEmployees();
    
    // If scope is provided (for Manager), filter by department
    if (departmentScope) {
      employees = employees.filter((emp) => emp.department === departmentScope);
    }

    if (!query.trim()) return employees;
    const lowerQuery = query.toLowerCase();
    return employees.filter((emp) =>
      emp.name.toLowerCase().includes(lowerQuery)
    );
  },
};
