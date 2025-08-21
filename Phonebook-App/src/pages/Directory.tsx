import React, { useState, useMemo } from "react";
import { Search, Grid3X3, List, Users, RefreshCw, AlertCircle } from "lucide-react";
import { EmployeeCard } from "../components/EmployeeCard";
import { EmployeeListItem } from "../components/EmployeeListItem";
import { useTheme } from "../hooks/useTheme";
import { useEmployees } from "../hooks/useEmployees";

export const Directory: React.FC = () => {
	const { isDarkMode } = useTheme();
	const { employees, loading, error } = useEmployees();
	const [searchQuery, setSearchQuery] = useState("");
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

	const filteredEmployees = useMemo(() => {
		return employees.filter(
			(employee) =>
				employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				employee.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
				employee.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
				employee.extension.includes(searchQuery)
		);
	}, [employees, searchQuery]);

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			{/* Search and View Controls */}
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
					className={`flex rounded-lg p-1 ${
						isDarkMode ? "bg-gray-700" : "bg-gray-100"
					}`}
				>
					<button
						onClick={() => setViewMode("grid")}
						className={`p-2 rounded transition-all ${
							viewMode === "grid"
								? isDarkMode
									? "bg-gray-600 shadow text-blue-400"
									: "bg-white shadow text-blue-600"
								: isDarkMode
								? "text-gray-300 hover:text-gray-100"
								: "text-gray-600 hover:text-gray-800"
						}`}
					>
						<Grid3X3 className="w-5 h-5" />
					</button>
					<button
						onClick={() => setViewMode("list")}
						className={`p-2 rounded transition-all ${
							viewMode === "list"
								? isDarkMode
									? "bg-gray-600 shadow text-blue-400"
									: "bg-white shadow text-blue-600"
								: isDarkMode
								? "text-gray-300 hover:text-gray-100"
								: "text-gray-600 hover:text-gray-800"
						}`}
					>
						<List className="w-5 h-5" />
					</button>
				</div>
			</div>

			{/* Error Message */}
			{error && (
				<div className={`mb-6 p-4 rounded-lg border ${
					isDarkMode 
						? "bg-red-900 border-red-700 text-red-200" 
						: "bg-red-50 border-red-200 text-red-700"
				}`}>
					<div className="flex items-center space-x-2">
						<AlertCircle className="w-4 h-4" />
						<span className="font-medium">Error: {error}</span>
					</div>
				</div>
			)}

			{/* Loading Spinner */}
			{loading && (
				<div className="flex justify-center items-center py-12">
					<RefreshCw className={`w-8 h-8 animate-spin ${
						isDarkMode ? "text-blue-400" : "text-blue-600"
					}`} />
					<span className={`ml-3 text-lg ${
						isDarkMode ? "text-white" : "text-gray-900"
					}`}>Loading employees...</span>
				</div>
			)}

			{/* Results Count */}
			{!loading && (
				<div className="mb-6">
					<p
						className={`flex items-center space-x-2 ${
							isDarkMode ? "text-gray-300" : "text-gray-600"
						}`}
					>
						<Users className="w-4 h-4" />
						<span>
							Showing {filteredEmployees.length} of {employees.length} employees
							{searchQuery && (
								<span className="ml-1">
									for "
									<span
										className={`font-medium ${
											isDarkMode ? "text-white" : "text-gray-900"
										}`}
									>
										{searchQuery}
									</span>
									"
								</span>
							)}
						</span>
					</p>
				</div>
			)}

			{/* Employee List */}
			{!loading && (
				<div
					className={`transition-all duration-300 ${
						viewMode === "grid"
							? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
							: "space-y-4"
					}`}
				>
					{filteredEmployees.map((employee) => (
						<div key={employee.id} className="animate-fade-in">
							{viewMode === "grid" ? (
								<EmployeeCard employee={employee} />
							) : (
								<EmployeeListItem employee={employee} />
							)}
						</div>
					))}
				</div>
			)}

			{!loading && filteredEmployees.length === 0 && (
				<div className="text-center py-12">
					<div
						className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${
							isDarkMode ? "bg-gray-700" : "bg-gray-100"
						}`}
					>
						<Search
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
						Try adjusting your search criteria or clearing the search field.
					</p>
				</div>
			)}

			<style>{`
				@keyframes fade-in {
					from {
						opacity: 0;
						transform: translateY(10px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}
				.animate-fade-in {
					animation: fade-in 0.3s ease-out;
				}
			`}</style>
		</div>
	);
};
