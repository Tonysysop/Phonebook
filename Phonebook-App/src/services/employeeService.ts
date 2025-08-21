import {
	collection,
	doc,
	getDocs,
	addDoc,
	updateDoc,
	deleteDoc,
	onSnapshot,
	query,
	orderBy,
	Timestamp,
	setDoc,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import type { Employee } from "../types/Employee";

// Firestore collection reference
const EMPLOYEES_COLLECTION = "employees";

// Firestore document interface (includes Firestore-specific fields)
export interface FirestoreEmployee extends Omit<Employee, "id"> {
	createdAt?: Timestamp;
	updatedAt?: Timestamp;
}

// Employee service class
export class EmployeeService {
	// Get all employees
	static async getAllEmployees(): Promise<Employee[]> {
		try {
			const employeesRef = collection(db, EMPLOYEES_COLLECTION);
			const q = query(employeesRef, orderBy("name"));
			const querySnapshot = await getDocs(q);

			const employees: Employee[] = [];
			querySnapshot.forEach((doc) => {
				const data = doc.data() as FirestoreEmployee;
				employees.push({
					id: doc.id,
					name: data.name,
					title: data.title,
					floor: data.floor,
					extension: data.extension,
					department: data.department,
					email: data.email,
				});
			});

			return employees;
		} catch (error) {
			console.error("Error fetching employees:", error);
			throw new Error("Failed to fetch employees");
		}
	}

	// Add new employee
	static async addEmployee(
		employeeData: Omit<Employee, "id">
	): Promise<Employee> {
		try {
			const firestoreEmployee: FirestoreEmployee = {
				...employeeData,
				createdAt: Timestamp.now(),
				updatedAt: Timestamp.now(),
			};

			const docRef = await addDoc(
				collection(db, EMPLOYEES_COLLECTION),
				firestoreEmployee
			);

			return {
				id: docRef.id,
				...employeeData,
			};
		} catch (error) {
			console.error("Error adding employee:", error);
			throw new Error("Failed to add employee");
		}
	}

	// Update employee
	static async updateEmployee(employeeData: Employee): Promise<void> {
		try {
			const { id, ...updateData } = employeeData;
			const firestoreEmployee: FirestoreEmployee = {
				...updateData,
				updatedAt: Timestamp.now(),
			};

			const docRef = doc(db, EMPLOYEES_COLLECTION, id);
			await setDoc(docRef, firestoreEmployee, { merge: true });
		} catch (error) {
			console.error("Error updating employee:", error);
			throw new Error("Failed to update employee");
		}
	}

	// Delete employee
	static async deleteEmployee(employeeId: string): Promise<void> {
		try {
			const docRef = doc(db, EMPLOYEES_COLLECTION, employeeId);
			await deleteDoc(docRef);
		} catch (error) {
			console.error("Error deleting employee:", error);
			throw new Error("Failed to delete employee");
		}
	}

	// Real-time listener for employees
	static subscribeToEmployees(
		callback: (employees: Employee[]) => void
	): () => void {
		const employeesRef = collection(db, EMPLOYEES_COLLECTION);
		const q = query(employeesRef, orderBy("name"));

		return onSnapshot(
			q,
			(querySnapshot) => {
				const employees: Employee[] = [];
				querySnapshot.forEach((doc) => {
					const data = doc.data() as FirestoreEmployee;
					employees.push({
						id: doc.id,
						name: data.name,
						title: data.title,
						floor: data.floor,
						extension: data.extension,
						department: data.department,
						email: data.email,
					});
				});
				callback(employees);
			},
			(error) => {
				console.error("Error listening to employees:", error);
			}
		);
	}

	// Bulk import employees using extension as unique identifier
	static async bulkImportEmployees(employees: Omit<Employee, "id">[]): Promise<{
		added: string[];
		updated: string[];
		unchanged: string[];
		failures: { employee: Omit<Employee, "id">; error: string }[];
	}> {
		const added: string[] = [];
		const updated: string[] = [];
		const unchanged: string[] = [];
		const failures: { employee: Omit<Employee, "id">; error: string }[] = [];

		// Get all existing employees once
		const existingEmployees = await this.getAllEmployees();

		// Build a map keyed by extension
		const existingMap = new Map<string, Employee>();
		existingEmployees.forEach((emp) => {
			if (emp.extension) {
				existingMap.set(emp.extension, emp);
			}
		});

		for (const employeeData of employees) {
			try {
				if (!employeeData.extension) {
					failures.push({
						employee: employeeData,
						error: "Missing extension (required as unique identifier)",
					});
					continue;
				}

				const existing = existingMap.get(employeeData.extension);

				if (existing) {
					// Compare fields → update only if something changed
					const hasChanges =
						existing.name !== employeeData.name ||
						existing.title !== employeeData.title ||
						existing.floor !== employeeData.floor ||
						existing.department !== employeeData.department ||
						(existing.email || "").toLowerCase() !==
							(employeeData.email || "").toLowerCase();

					if (hasChanges) {
						await this.updateEmployee({ id: existing.id, ...employeeData });
						updated.push(existing.id);
					} else {
						unchanged.push(existing.id);
					}
				} else {
					// No existing employee → add new
					const newEmployee = await this.addEmployee(employeeData);
					added.push(newEmployee.id);
				}
			} catch (error) {
				failures.push({
					employee: employeeData,
					error:
						error instanceof Error ? error.message : "Unknown error occurred",
				});
			}
		}

		return { added, updated, unchanged, failures };
	}

	// Initialize database without seeding sample data
	static async initializeWithSampleData(): Promise<void> {
		try {
			// Simple connectivity/read check
			await this.getAllEmployees();
			console.log("database initialized successfully (no sample data seeded)");
		} catch (error) {
			console.error("database initialization failed:", error);
		}
	}
}
