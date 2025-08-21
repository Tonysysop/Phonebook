import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Moon, Sun, Settings, Home } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import ibedcOrange from "../assets/ibedc-blue.png";

interface LayoutProps {
	children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
	const { isDarkMode, toggleDarkMode } = useTheme();
	const location = useLocation();
	const isAdmin = location.pathname === "/admin";

	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${
				isDarkMode
					? "bg-gradient-to-br from-gray-900 to-gray-800"
					: "bg-gradient-to-br from-gray-50 to-gray-100"
			}`}
		>
			{/* Header */}
			<div
				className={`shadow-sm border-b transition-colors duration-300 ${
					isDarkMode
						? "bg-gray-800 border-gray-700"
						: "bg-white border-gray-200"
				}`}
			>
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
						<div className="mb-4 sm:mb-0">
							<div className="flex items-center space-x-3">
								{!isAdmin && (
									<img src={ibedcOrange} alt="IBEDC" className="h-8 w-auto" />
								)}
								<h1
									className={`text-3xl font-bold transition-colors duration-300 ${
										isDarkMode ? "text-white" : "text-gray-900"
									}`}
								>
									{isAdmin ? "Phonebook Admin Dashboard" : "IBEDC Phonebook"}
								</h1>
							</div>
							<p
								className={`mt-1 transition-colors duration-300 ${
									isDarkMode ? "text-gray-300" : "text-gray-600"
								}`}
							>
								{isAdmin
									? "Manage employee directory and settings"
									: "Find contact information for all team members"}
							</p>
						</div>

						<div className="flex items-center space-x-4">
							{/* Navigation */}
							<div className="flex items-center space-x-2">
								<Link
									to="/"
									className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
										!isAdmin
											? isDarkMode
												? "bg-blue-600 text-white"
												: "bg-blue-600 text-white"
											: isDarkMode
											? "text-gray-300 hover:bg-gray-700"
											: "text-gray-600 hover:bg-gray-100"
									}`}
								>
									<Home className="w-4 h-4" />
									<span>Directory</span>
								</Link>
								<Link
									to="/admin"
									className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
										isAdmin
											? isDarkMode
												? "bg-blue-600 text-white"
												: "bg-blue-600 text-white"
											: isDarkMode
											? "text-gray-300 hover:bg-gray-700"
											: "text-gray-600 hover:bg-gray-100"
									}`}
								>
									<Settings className="w-4 h-4" />
									<span>Admin</span>
								</Link>
							</div>

							{/* Dark Mode Toggle */}
							<button
								onClick={toggleDarkMode}
								className={`p-2 rounded-lg transition-all duration-200 ${
									isDarkMode
										? "bg-gray-700 text-yellow-400 hover:bg-gray-600"
										: "bg-gray-100 text-gray-600 hover:bg-gray-200"
								}`}
							>
								{isDarkMode ? (
									<Sun className="w-5 h-5" />
								) : (
									<Moon className="w-5 h-5" />
								)}
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* Content */}
			{children}
		</div>
	);
};
