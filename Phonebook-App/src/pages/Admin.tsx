import React, { useState, useMemo } from "react";
import {
	Search,
	Plus,
	Users,
	Trash2,
	Edit,
	UserPlus,
	LogOut,
	AlertCircle,
	RefreshCw,
	Upload,
} from "lucide-react";
import type { Employee } from "../types/Employee";
import { EmployeeForm } from "../components/EmployeeForm";
import { CSVImportModal } from "../components/CSVImportModal";
import { useTheme } from "../hooks/useTheme";
import { useEmployees } from "../hooks/useEmployees";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export const Admin: React.FC = () => {
	const { isDarkMode } = useTheme();
	const {
		employees,
		loading,
		error,
		addEmployee,
		updateEmployee,
		deleteEmployee,
		refreshEmployees,
		bulkImportEmployees,
	} = useEmployees();
	const [searchQuery, setSearchQuery] = useState("");
	const [showForm, setShowForm] = useState(false);
	const [editingEmployee, setEditingEmployee] = useState<
		Employee | undefined
	>();
	const [operationLoading, setOperationLoading] = useState(false);
	const [showImportModal, setShowImportModal] = useState(false);
	const navigate = useNavigate();

	const handleLogout = async () => {
		await signOut(auth);
		navigate("/login");
	};

	const filteredEmployees = useMemo(() => {
		return employees.filter(
			(employee) =>
				employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				employee.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
				employee.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
				employee.extension.includes(searchQuery)
		);
	}, [employees, searchQuery]);

	const handleAddEmployee = async (employeeData: Omit<Employee, "id">) => {
		try {
			setOperationLoading(true);
			await addEmployee(employeeData);
			setShowForm(false);
		} catch (err) {
			console.error("Failed to add employee:", err);
			// Error is already handled by the hook
		} finally {
			setOperationLoading(false);
		}
	};

	const handleEditEmployee = async (employeeData: Employee) => {
		try {
			setOperationLoading(true);
			await updateEmployee(employeeData);
			setShowForm(false);
			setEditingEmployee(undefined);
		} catch (err) {
			console.error("Failed to update employee:", err);
			// Error is already handled by the hook
		} finally {
			setOperationLoading(false);
		}
	};

	const handleDeleteEmployee = async (id: string) => {
		if (window.confirm("Are you sure you want to delete this employee?")) {
			try {
				setOperationLoading(true);
				await deleteEmployee(id);
			} catch (err) {
				console.error("Failed to delete employee:", err);
				// Error is already handled by the hook
			} finally {
				setOperationLoading(false);
			}
		}
	};

	const openEditForm = (employee: Employee) => {
		setEditingEmployee(employee);
		setShowForm(true);
	};

	const openAddForm = () => {
		setEditingEmployee(undefined);
		setShowForm(true);
	};

	const closeForm = () => {
		setShowForm(false);
		setEditingEmployee(undefined);
	};

	const handleSave = async (employeeData: Employee | Omit<Employee, "id">) => {
		if ("id" in employeeData) {
			await handleEditEmployee(employeeData as Employee);
		} else {
			await handleAddEmployee(employeeData as Omit<Employee, "id">);
		}
	};

	const handleRefresh = async () => {
		try {
			setOperationLoading(true);
			await refreshEmployees();
		} catch (err) {
			console.error("Failed to refresh employees:", err);
		} finally {
			setOperationLoading(false);
		}
	};

	const handleCSVImport = async (validEmployees: Omit<Employee, "id">[]) => {
		try {
			setOperationLoading(true);
			const result = await bulkImportEmployees(validEmployees);
			
			// Show success/failure summary
			const successCount = result.successes.length;
			const failureCount = result.failures.length;
			
			if (successCount > 0) {
				console.log(`Successfully imported ${successCount} employees`);
			}
			
			if (failureCount > 0) {
				console.warn(`Failed to import ${failureCount} employees:`, result.failures);
			}
			
			// Close the modal
			setShowImportModal(false);
		} catch (error) {
			console.error("CSV import failed:", error);
		} finally {
			setOperationLoading(false);
		}
	};

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			{/* Admin Controls */}
			<div className="mb-8">
				<div
					className={`rounded-lg p-6 ${
						isDarkMode
							? "bg-gray-800 border border-gray-700"
							: "bg-white border border-gray-200"
					}`}
				>
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
						<div>
							<h2
								className={`text-xl font-semibold ${
									isDarkMode ? "text-white" : "text-gray-900"
								}`}
							>
								Employee Management
							</h2>
							<p
								className={`mt-1 ${
									isDarkMode ? "text-gray-300" : "text-gray-600"
								}`}
							>
								Add, edit, or remove employees from the directory
							</p>
						</div>
						<div className="flex items-center space-x-4">
							<button
								onClick={handleRefresh}
								disabled={operationLoading}
								className="bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors flex items-center space-x-2 font-medium cursor-pointer"
							>
								<RefreshCw
									className={`w-4 h-4 ${
										operationLoading ? "animate-spin" : ""
									}`}
								/>
								<span>Refresh</span>
							</button>
							<button
								onClick={openAddForm}
								disabled={loading || operationLoading}
								className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2 font-medium cursor-pointer"
							>
								<UserPlus className="w-5 h-5" />
								<span>Add New Employee</span>
							</button>
							<button
								onClick={() => setShowImportModal(true)}
								disabled={loading || operationLoading}
								className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center space-x-2 font-medium cursor-pointer"
							>
								<Upload className="w-5 h-5" />
								<span>Import CSV</span>
							</button>
							<button
								onClick={handleLogout}
								className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 font-medium cursor-pointer"
							>
								<LogOut className="w-5 h-5" />
								<span>Logout</span>
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* Error Message */}
			{error && (
				<div
					className={`mb-6 p-4 rounded-lg border ${
						isDarkMode
							? "bg-red-900 border-red-700 text-red-200"
							: "bg-red-50 border-red-200 text-red-700"
					}`}
				>
					<div className="flex items-center space-x-2">
						<AlertCircle className="w-4 h-4" />
						<span className="font-medium">Error: {error}</span>
					</div>
				</div>
			)}

			{/* Loading Spinner */}
			{loading && (
				<div className="flex justify-center items-center py-12">
					<RefreshCw
						className={`w-8 h-8 animate-spin ${
							isDarkMode ? "text-blue-400" : "text-blue-600"
						}`}
					/>
					<span
						className={`ml-3 text-lg ${
							isDarkMode ? "text-white" : "text-gray-900"
						}`}
					>
						Loading employees...
					</span>
				</div>
			)}

			{/* Search and Stats */}
			{!loading && (
				<div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
					<div className="relative">
						<Search
							className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 ${
								isDarkMode ? "text-gray-400" : "text-gray-400"
							}`}
						/>
						<input
							type="text"
							placeholder="Search employees..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className={`pl-10 pr-4 py-2 w-64 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
								isDarkMode
									? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
									: "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
							}`}
						/>
					</div>

					<div
						className={`flex items-center space-x-2 ${
							isDarkMode ? "text-gray-300" : "text-gray-600"
						}`}
					>
						<Users className="w-4 h-4" />
						<span>
							{filteredEmployees.length} of {employees.length} employees
						</span>
					</div>
				</div>
			)}

			{/* Employee Table */}
			{!loading && (
				<div
					className={`rounded-lg shadow-sm border overflow-hidden ${
						isDarkMode
							? "bg-gray-800 border-gray-700"
							: "bg-white border-gray-200"
					}`}
				>
					<div className="overflow-x-auto">
						<table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
							<thead className={isDarkMode ? "bg-gray-700" : "bg-gray-50"}>
								<tr>
									<th
										className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
											isDarkMode ? "text-gray-300" : "text-gray-500"
										}`}
									>
										Employee
									</th>
									<th
										className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
											isDarkMode ? "text-gray-300" : "text-gray-500"
										}`}
									>
										Department
									</th>
									<th
										className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
											isDarkMode ? "text-gray-300" : "text-gray-500"
										}`}
									>
										Contact
									</th>
									<th
										className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
											isDarkMode ? "text-gray-300" : "text-gray-500"
										}`}
									>
										Location
									</th>
									<th
										className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${
											isDarkMode ? "text-gray-300" : "text-gray-500"
										}`}
									>
										Actions
									</th>
								</tr>
							</thead>
							<tbody
								className={`divide-y ${
									isDarkMode ? "divide-gray-700" : "divide-gray-200"
								}`}
							>
								{filteredEmployees.map((employee) => (
									<tr
										key={employee.id}
										className={`hover:${
											isDarkMode ? "bg-gray-700" : "bg-gray-50"
										} transition-colors`}
									>
										<td className="px-6 py-4 whitespace-nowrap">
											<div className="flex items-center">
												<div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
													{employee.name
														.split(" ")
														.map((n) => n[0])
														.join("")}
												</div>
												<div className="ml-4">
													<div
														className={`text-sm font-medium ${
															isDarkMode ? "text-white" : "text-gray-900"
														}`}
													>
														{employee.name}
													</div>
													<div
														className={`text-sm ${
															isDarkMode ? "text-gray-300" : "text-gray-500"
														}`}
													>
														{employee.title}
													</div>
												</div>
											</div>
										</td>
										<td className="px-6 py-4 whitespace-nowrap">
											<span
												className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
													isDarkMode
														? "bg-gray-700 text-gray-300"
														: "bg-gray-100 text-gray-800"
												}`}
											>
												{employee.department}
											</span>
										</td>
										<td className="px-6 py-4 whitespace-nowrap">
											<div
												className={`text-sm ${
													isDarkMode ? "text-gray-300" : "text-gray-900"
												}`}
											>
												Ext. {employee.extension}
											</div>
											<div
												className={`text-sm ${
													isDarkMode ? "text-gray-400" : "text-gray-500"
												}`}
											>
												{employee.email}
											</div>
										</td>
										<td className="px-6 py-4 whitespace-nowrap">
											<div
												className={`text-sm ${
													isDarkMode ? "text-gray-300" : "text-gray-900"
												}`}
											>
												{employee.floor}
											</div>
										</td>
										<td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
											<div className="flex items-center justify-end space-x-2">
												<button
													onClick={() => openEditForm(employee)}
													className={`p-2 rounded-lg transition-colors ${
														isDarkMode
															? "text-blue-400 hover:bg-gray-700"
															: "text-blue-600 hover:bg-blue-50"
													}`}
												>
													<Edit className="w-4 h-4" />
												</button>
												<button
													onClick={() => handleDeleteEmployee(employee.id)}
													className={`p-2 rounded-lg transition-colors ${
														isDarkMode
															? "text-red-400 hover:bg-gray-700"
															: "text-red-600 hover:bg-red-50"
													}`}
												>
													<Trash2 className="w-4 h-4" />
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					{filteredEmployees.length === 0 && (
						<div className="text-center py-12">
							<div
								className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${
									isDarkMode ? "bg-gray-700" : "bg-gray-100"
								}`}
							>
								<Users
									className={`w-12 h-12 ${
										isDarkMode ? "text-gray-400" : "text-gray-400"
									}`}
								/>
							</div>
							<h3
								className={`text-lg font-medium mb-2 ${
									isDarkMode ? "text-white" : "text-gray-900"
								}`}
							>
								No employees found
							</h3>
							<p className={isDarkMode ? "text-gray-300" : "text-gray-600"}>
								{searchQuery
									? "Try adjusting your search criteria or clearing the search field."
									: "Get started by adding your first employee to the directory."}
							</p>
							{!searchQuery && (
								<button
									onClick={openAddForm}
									className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
								>
									<Plus className="w-4 h-4" />
									<span>Add First Employee</span>
								</button>
							)}
						</div>
					)}
				</div>
			)}

			{/* Employee Form Modal */}
			<EmployeeForm
				employee={editingEmployee}
				isOpen={showForm}
				onSave={handleSave}
				onCancel={closeForm}
				isSaving={operationLoading}
			/>

			{/* CSV Import Modal */}
			<CSVImportModal
				isOpen={showImportModal}
				onClose={() => setShowImportModal(false)}
				onImport={handleCSVImport}
			/>
		</div>
	);
};
