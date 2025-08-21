import React, { useState, useEffect } from "react";
import {
	X,
	Save,
	User,
	Building,
	Phone,
	MapPin,
	Mail,
	Briefcase,
} from "lucide-react";
import type { Employee } from "../types/Employee";
import { useTheme } from "../hooks/useTheme";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";

interface EmployeeFormProps {
	employee?: Employee;
	onSave: (employee: Omit<Employee, "id"> | Employee) => void;
	onCancel: () => void;
	isOpen: boolean;
	isSaving?: boolean;
}

const departments = [
	"Executive",
	"Technical",
	"Commercial",
	"Audit & Risk",
	"Supply Chain",
	"Human Resources",
	"Finance",
	"Corporate Services",
	"Legal",
	"",
	"IT",
];

const floors = [
	"1",
	"2",
	"3",
	"4",
	"5",
	"6",
	"7",
	"Ground floor",
	"Ibadan region",
	"Osun region",
	"Kwara region",
	"Oyo region",
	"Ogun region",
];

export const EmployeeForm: React.FC<EmployeeFormProps> = ({
	employee,
	onSave,
	onCancel,
	isOpen,
	isSaving = false,
}) => {
	const { isDarkMode } = useTheme();
	const [formData, setFormData] = useState({
		name: "",
		title: "",
		department: "",
		floor: "",
		extension: "",
		email: "",
	});

	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		if (employee) {
			setFormData({
				name: employee.name,
				title: employee.title,
				department: employee.department,
				floor: employee.floor,
				extension: employee.extension,
				email: employee.email,
			});
		} else {
			setFormData({
				name: "",
				title: "",
				department: "",
				floor: "",
				extension: "",
				email: "",
			});
		}
		setErrors({});
	}, [employee, isOpen]);

	const validateForm = () => {
		const newErrors: Record<string, string> = {};

		if (!formData.name.trim()) newErrors.name = "Name is required";
		if (!formData.title.trim()) newErrors.title = "Title is required";
		if (!formData.department) newErrors.department = "Department is required";
		if (!formData.extension.trim())
			newErrors.extension = "Extension is required";
		if (!formData.email.trim()) newErrors.email = "Email is required";
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
			newErrors.email = "Please enter a valid email address";
		}
		if (!formData.floor.trim()) {
			newErrors.floor = "Floor is required";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (validateForm()) {
			if (employee) {
				onSave({ ...employee, ...formData });
			} else {
				onSave(formData);
			}
		}
	};

	const handleChange = (field: string, value: string | number) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		if (errors[field]) {
			setErrors((prev) => ({ ...prev, [field]: "" }));
		}
	};

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open: boolean) => {
				if (!open) onCancel();
			}}
		>
			<DialogContent
				className={
					isDarkMode ? "sm:max-w-[560px] bg-gray-800" : "sm:max-w-[560px]"
				}
			>
				<DialogHeader>
					<DialogTitle className={isDarkMode ? "text-white" : undefined}>
						{employee ? "Edit Employee" : "Add New Employee"}
					</DialogTitle>
					<DialogDescription>
						{employee ? "Update employee details" : "Create a new employee"}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label
							className={`flex items-center space-x-2 text-sm font-medium mb-2 ${
								isDarkMode ? "text-gray-300" : "text-gray-700"
							}`}
						>
							<User className="w-4 h-4" />
							<span>Full Name</span>
						</label>
						<input
							type="text"
							value={formData.name}
							onChange={(e) => handleChange("name", e.target.value)}
							className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
								errors.name
									? "border-red-500"
									: isDarkMode
									? "border-gray-600 bg-gray-700 text-white"
									: "border-gray-300 bg-white text-gray-900"
							}`}
							placeholder="Enter full name"
						/>
						{errors.name && (
							<p className="text-red-500 text-xs mt-1">{errors.name}</p>
						)}
					</div>

					<div>
						<label
							className={`flex items-center space-x-2 text-sm font-medium mb-2 ${
								isDarkMode ? "text-gray-300" : "text-gray-700"
							}`}
						>
							<Briefcase className="w-4 h-4" />
							<span>Job Title</span>
						</label>
						<input
							type="text"
							value={formData.title}
							onChange={(e) => handleChange("title", e.target.value)}
							className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
								errors.title
									? "border-red-500"
									: isDarkMode
									? "border-gray-600 bg-gray-700 text-white"
									: "border-gray-300 bg-white text-gray-900"
							}`}
							placeholder="Enter job title"
						/>
						{errors.title && (
							<p className="text-red-500 text-xs mt-1">{errors.title}</p>
						)}
					</div>

					<div>
						<label
							className={`flex items-center space-x-2 text-sm font-medium mb-2 ${
								isDarkMode ? "text-gray-300" : "text-gray-700"
							}`}
						>
							<Building className="w-4 h-4" />
							<span>Department</span>
						</label>
						<select
							value={formData.department}
							onChange={(e) => handleChange("department", e.target.value)}
							className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
								errors.department
									? "border-red-500"
									: isDarkMode
									? "border-gray-600 bg-gray-700 text-white"
									: "border-gray-300 bg-white text-gray-900"
							}`}
						>
							<option value="">Select department</option>
							{departments.map((dept) => (
								<option key={dept} value={dept}>
									{dept}
								</option>
							))}
						</select>
						{errors.department && (
							<p className="text-red-500 text-xs mt-1">{errors.department}</p>
						)}
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<label
								className={`flex items-center space-x-2 text-sm font-medium mb-2 ${
									isDarkMode ? "text-gray-300" : "text-gray-700"
								}`}
							>
								<Phone className="w-4 h-4" />
								<span>Extension</span>
							</label>
							<input
								type="text"
								value={formData.extension}
								onChange={(e) => handleChange("extension", e.target.value)}
								className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
									errors.extension
										? "border-red-500"
										: isDarkMode
										? "border-gray-600 bg-gray-700 text-white"
										: "border-gray-300 bg-white text-gray-900"
								}`}
								placeholder="1001"
							/>
							{errors.extension && (
								<p className="text-red-500 text-xs mt-1">{errors.extension}</p>
							)}
						</div>

						<div>
							<label
								className={`flex items-center space-x-2 text-sm font-medium mb-2 ${
									isDarkMode ? "text-gray-300" : "text-gray-700"
								}`}
							>
								<MapPin className="w-4 h-4" />
								<span>Floor</span>
							</label>
							<select
								value={formData.floor}
								onChange={(e) => handleChange("floor", e.target.value)}
								className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
									errors.floor
										? "border-red-500"
										: isDarkMode
										? "border-gray-600 bg-gray-700 text-white"
										: "border-gray-300 bg-white text-gray-900"
								}`}
							>
								<option value="">Select floor</option>
								{floors.map((floor) => (
									<option key={floor} value={floor}>
										{floor}
									</option>
								))}
							</select>
							{errors.floor && (
								<p className="text-red-500 text-xs mt-1">{errors.floor}</p>
							)}
						</div>
					</div>

					<div>
						<label
							className={`flex items-center space-x-2 text-sm font-medium mb-2 ${
								isDarkMode ? "text-gray-300" : "text-gray-700"
							}`}
						>
							<Mail className="w-4 h-4" />
							<span>Email Address</span>
						</label>
						<input
							type="email"
							value={formData.email}
							onChange={(e) => handleChange("email", e.target.value)}
							className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
								errors.email
									? "border-red-500"
									: isDarkMode
									? "border-gray-600 bg-gray-700 text-white"
									: "border-gray-300 bg-white text-gray-900"
							}`}
							placeholder="name@company.com"
						/>
						{errors.email && (
							<p className="text-red-500 text-xs mt-1">{errors.email}</p>
						)}
					</div>

					<div className="flex space-x-3 pt-4">
						<button
							type="submit"
							disabled={isSaving}
							className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 ${
								isSaving ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700"
							}`}
						>
							<Save className="w-4 h-4" />
							<span>
								{isSaving ? "Saving..." : employee ? "Update" : "Add"} Employee
							</span>
						</button>
						<button
							type="button"
							onClick={onCancel}
							className={`px-4 py-2 border rounded-lg transition-colors ${
								isDarkMode
									? "border-gray-600 text-gray-300 hover:bg-gray-700"
									: "border-gray-300 text-gray-700 hover:bg-gray-50"
							}`}
						>
							Cancel
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};
