"use client";

import { useState, useEffect, useCallback } from "react";
import { EmployeeStorageService } from "@/services/employee-storage";
import { Employee } from "@/types";
import { AuthStorageService } from "@/services/auth-storage";

export function useEmployees(scopedForDropdown: boolean = false) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadEmployees = useCallback(() => {
    setIsLoading(true);
    let deptScope: string | undefined = undefined;

    // If scoped for dropdown, managers might only see their own department
    // However, only Admin can access full Employee list.
    if (scopedForDropdown) {
      const session = AuthStorageService.getSession();
      if (session?.role === "MANAGER") {
        deptScope = session.department;
      }
    }

    const data = searchQuery
      ? EmployeeStorageService.search(searchQuery, deptScope)
      : (deptScope ? EmployeeStorageService.search("", deptScope) : EmployeeStorageService.getAll());
      
    setEmployees(data);
    setIsLoading(false);
  }, [searchQuery, scopedForDropdown]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const addEmployee = useCallback(
    (data: Omit<Employee, "id">): Employee => {
      const newEmployee = EmployeeStorageService.create(data);
      loadEmployees();
      return newEmployee;
    },
    [loadEmployees]
  );

  const updateEmployee = useCallback(
    (id: string, data: Partial<Omit<Employee, "id">>): Employee => {
      const updated = EmployeeStorageService.update(id, data);
      loadEmployees();
      return updated;
    },
    [loadEmployees]
  );

  const deleteEmployee = useCallback(
    (id: string): void => {
      EmployeeStorageService.delete(id);
      loadEmployees();
    },
    [loadEmployees]
  );

  const searchEmployees = useCallback((query: string): void => {
    setSearchQuery(query);
  }, []);

  return {
    employees,
    isLoading,
    searchQuery,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    searchEmployees,
    refreshEmployees: loadEmployees,
  };
}
