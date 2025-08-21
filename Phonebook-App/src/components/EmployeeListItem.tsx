import React from "react";
import { Phone, MapPin, Trash2, Edit } from "lucide-react";
import type { Employee } from "../types/Employee";
import { useTheme } from "../hooks/useTheme";

interface EmployeeListItemProps {
	employee: Employee;
	onDelete?: (id: string) => void;
	onEdit?: (employee: Employee) => void;
	isAdmin?: boolean;
}

export const EmployeeListItem: React.FC<EmployeeListItemProps> = ({
	employee,
	onDelete,
	onEdit,
	isAdmin = false,
}) => {
	const { isDarkMode } = useTheme();

	return (
		<div
			className={`rounded-lg shadow-sm border hover:shadow-md transition-all duration-200 overflow-hidden group ${
				isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"
			}`}
		>
			<div className="p-4">
				<div className="flex items-center space-x-4">
					<div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
						{employee.name
							.split(" ")
							.map((n) => n[0])
							.join("")}
					</div>

					<div className="flex-1 min-w-0">
						<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
							<div className="flex-1 min-w-0">
								<h3
									className={`font-semibold truncate hover:text-blue-600 transition-colors ${
										isDarkMode ? "text-white" : "text-gray-900"
									}`}
								>
									{employee.name}
								</h3>
								<p
									className={`text-sm truncate ${
										isDarkMode ? "text-gray-300" : "text-gray-600"
									}`}
								>
									{employee.title}
								</p>
							</div>

							<div
								className={`flex items-center space-x-6 mt-2 sm:mt-0 text-sm ${
									isDarkMode ? "text-gray-300" : "text-gray-700"
								}`}
							>
								<div className="flex items-center space-x-1">
									<Phone className="w-4 h-4 text-teal-500" />
									<span className="font-mono">Ext. {employee.extension}</span>
								</div>

								<div className="flex items-center space-x-1">
									<MapPin className="w-4 h-4 text-orange-500" />
									<span>{employee.floor}</span>
								</div>

								<div className="hidden sm:block">
									<span
										className={`px-2 py-1 rounded text-xs ${
											isDarkMode
												? "bg-gray-700 text-gray-300"
												: "bg-gray-100 text-gray-700"
										}`}
									>
										{employee.department}
									</span>
								</div>

								{isAdmin && (
									<div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
										<button
											onClick={() => onEdit?.(employee)}
											className={`p-1 rounded cursor-pointer transition-colors ${
												isDarkMode
													? "text-blue-400 hover:bg-gray-700"
													: "text-blue-600 hover:bg-blue-50"
											}`}
										>
											<Edit className="w-4 h-4" />
										</button>
										<button
											onClick={() => onDelete?.(employee.id)}
											className={`p-1 rounded cursor-pointer transition-color  ${
												isDarkMode
													? "text-red-400 hover:bg-gray-700  "
													: "text-red-600 hover:bg-red-50"
											}`}
										>
											<Trash2 className="w-4 h-4 " />
										</button>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
