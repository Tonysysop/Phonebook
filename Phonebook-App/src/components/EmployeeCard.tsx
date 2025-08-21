import React from "react";
import { User, Phone, MapPin, Trash2, Edit } from "lucide-react";
import type { Employee } from "../types/Employee";
import { useTheme } from "../hooks/useTheme";

interface EmployeeCardProps {
	employee: Employee;
	onDelete?: (id: string) => void;
	onEdit?: (employee: Employee) => void;
	isAdmin?: boolean;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({
	employee,
	onDelete,
	onEdit,
	isAdmin = false,
}) => {
	const { isDarkMode } = useTheme();

	return (
		<div
			className={`rounded-xl shadow-sm border hover:shadow-lg hover:scale-[1.02] transition-all duration-300 overflow-hidden group ${
				isDarkMode
					? "bg-gray-800 border-gray-700 hover:shadow-gray-900/20"
					: "bg-white border-gray-100"
			}`}
		>
			<div className="p-6">
				<div className="flex items-center space-x-3 mb-4">
					<div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
						{employee.name
							.split(" ")
							.map((n) => n[0])
							.join("")}
					</div>
					<div className="flex-1 min-w-0">
						<h3
							className={`font-semibold text-lg truncate group-hover:text-blue-600 transition-colors ${
								isDarkMode ? "text-white" : "text-gray-900"
							}`}
						>
							{employee.name}
						</h3>
						<p
							className={`text-sm ${
								isDarkMode ? "text-gray-300" : "text-gray-600"
							}`}
						>
							{employee.department}
						</p>
					</div>
					{isAdmin && (
						<div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
							<button
								onClick={() => onEdit?.(employee)}
								className={`p-2 rounded-lg transition-colors ${
									isDarkMode
										? "text-blue-400 hover:bg-gray-700"
										: "text-blue-600 hover:bg-blue-50"
								}`}
							>
								<Edit className="w-4 h-4" />
							</button>
							<button
								onClick={() => onDelete?.(employee.id)}
								className={`p-2 rounded-lg transition-colors ${
									isDarkMode
										? "text-red-400 hover:bg-gray-700"
										: "text-red-600 hover:bg-red-50"
								}`}
							>
								<Trash2 className="w-4 h-4" />
							</button>
						</div>
					)}
				</div>

				<div className="space-y-3">
					<div
						className={`flex items-center space-x-2 ${
							isDarkMode ? "text-gray-300" : "text-gray-700"
						}`}
					>
						<User className="w-4 h-4 text-blue-500" />
						<span className="text-sm font-medium">{employee.title}</span>
					</div>

					<div
						className={`flex items-center space-x-2 ${
							isDarkMode ? "text-gray-300" : "text-gray-700"
						}`}
					>
						<Phone className="w-4 h-4 text-teal-500" />
						<span className="text-sm font-mono font-medium">
							Ext. {employee.extension}
						</span>
					</div>

					<div
						className={`flex items-center space-x-2 ${
							isDarkMode ? "text-gray-300" : "text-gray-700"
						}`}
					>
						<MapPin className="w-4 h-4 text-orange-500" />
						<span className="text-sm"> {employee.floor}</span>
					</div>
				</div>

				<div
					className={`mt-4 pt-4 border-t ${
						isDarkMode ? "border-gray-700" : "border-gray-100"
					}`}
				>
					<a
						href={`mailto:${employee.email}`}
						className="text-xs text-blue-600 hover:text-blue-800 transition-colors truncate block"
					>
						{employee.email}
					</a>
				</div>
			</div>
		</div>
	);
};
