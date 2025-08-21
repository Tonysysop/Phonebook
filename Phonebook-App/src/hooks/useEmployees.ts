import { useState, useEffect, useCallback } from "react";
import { EmployeeService } from "../services/employeeService";
import type { Employee } from "../types/Employee";

export interface UseEmployeesReturn {
	employees: Employee[];
	loading: boolean;
	error: string | null;
	addEmployee: (employeeData: Omit<Employee, "id">) => Promise<void>;
	updateEmployee: (employeeData: Employee) => Promise<void>;
	deleteEmployee: (employeeId: string) => Promise<void>;
	bulkImportEmployees: (employees: Omit<Employee, "id">[]) => Promise<{
		successes: string[];
		failures: { employee: Omit<Employee, "id">; error: string }[];
	}>;
	refreshEmployees: () => Promise<void>;
}

export const useEmployees = (
	useRealTime: boolean = true
): UseEmployeesReturn => {
	const [employees, setEmployees] = useState<Employee[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Function to fetch employees (used for initial load and refresh)
	const fetchEmployees = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const fetchedEmployees = await EmployeeService.getAllEmployees();
			setEmployees(fetchedEmployees);
		} catch (err) {
			console.error("Error fetching employees:", err);
			setError(
				err instanceof Error ? err.message : "Failed to fetch employees"
			);
		} finally {
			setLoading(false);
		}
	}, []);

	// Initialize data and set up real-time listener if needed
	useEffect(() => {
		if (useRealTime) {
			// Set up real-time listener
			setLoading(true);
			const unsubscribe = EmployeeService.subscribeToEmployees(
				(updatedEmployees) => {
					setEmployees(updatedEmployees);
					setError(null);
					setLoading(false);
				}
			);

			// Sales database initiated (no sample data seeding)
			console.log("sales database initiated");

			// Clean up listener on component unmount
			return unsubscribe;
		} else {
			// Fetch employees once without real-time updates
			fetchEmployees();
		}
	}, [useRealTime, fetchEmployees]);

	// Add new employee
	const addEmployee = useCallback(
		async (employeeData: Omit<Employee, "id">) => {
			try {
				setError(null);
				await EmployeeService.addEmployee(employeeData);
				// If not using real-time updates, refresh the list
				if (!useRealTime) {
					await fetchEmployees();
				}
			} catch (err) {
				console.error("Error adding employee:", err);
				const errorMessage =
					err instanceof Error ? err.message : "Failed to add employee";
				setError(errorMessage);
				throw new Error(errorMessage);
			}
		},
		[useRealTime, fetchEmployees]
	);

	// Update employee
	const updateEmployee = useCallback(
		async (employeeData: Employee) => {
			try {
				setError(null);
				await EmployeeService.updateEmployee(employeeData);
				// If not using real-time updates, refresh the list
				if (!useRealTime) {
					await fetchEmployees();
				}
			} catch (err) {
				console.error("Error updating employee:", err);
				const errorMessage =
					err instanceof Error ? err.message : "Failed to update employee";
				setError(errorMessage);
				throw new Error(errorMessage);
			}
		},
		[useRealTime, fetchEmployees]
	);

	// Delete employee
	const deleteEmployee = useCallback(
		async (employeeId: string) => {
			try {
				setError(null);
				await EmployeeService.deleteEmployee(employeeId);
				// If not using real-time updates, refresh the list
				if (!useRealTime) {
					await fetchEmployees();
				}
			} catch (err) {
				console.error("Error deleting employee:", err);
				const errorMessage =
					err instanceof Error ? err.message : "Failed to delete employee";
				setError(errorMessage);
				throw new Error(errorMessage);
			}
		},
		[useRealTime, fetchEmployees]
	);

	// Bulk import employees
	const bulkImportEmployees = useCallback(
		async (employeesToImport: Omit<Employee, "id">[]) => {
			try {
				setError(null);
				const result = await EmployeeService.bulkImportEmployees(employeesToImport);
				// If not using real-time updates, refresh the list
				if (!useRealTime) {
					await fetchEmployees();
				}
				return result;
			} catch (err) {
				console.error("Error bulk importing employees:", err);
				const errorMessage =
					err instanceof Error ? err.message : "Failed to import employees";
				setError(errorMessage);
				throw new Error(errorMessage);
			}
		},
		[useRealTime, fetchEmployees]
	);

	// Refresh employees manually
	const refreshEmployees = useCallback(async () => {
		await fetchEmployees();
	}, [fetchEmployees]);

	return {
		employees,
		loading,
		error,
		addEmployee,
		updateEmployee,
		deleteEmployee,
		bulkImportEmployees,
		refreshEmployees,
	};
};
