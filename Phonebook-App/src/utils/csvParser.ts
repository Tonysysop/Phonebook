import type { Employee } from "../types/Employee";

export interface CSVParseResult {
	validRecords: Omit<Employee, "id">[];
	invalidRecords: { row: number; data: any; errors: string[] }[];
	totalRows: number;
}

export interface CSVValidationError {
	row: number;
	field: string;
	value: any;
	message: string;
}

// All possible CSV headers (case-insensitive)
const ALL_HEADERS = [
	"name",
	"title",
	"floor",
	"extension",
	"department",
	"email",
];

// Required fields that must have values if the column is present
const REQUIRED_FIELDS = ["name", "title", "extension"];

// Minimum required headers that must be present in CSV
const MINIMUM_REQUIRED_HEADERS = ["title", "extension"];

export function parseCSV(csvContent: string): CSVParseResult {
	const lines = csvContent
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line.length > 0);

	if (lines.length < 2) {
		return {
			validRecords: [],
			invalidRecords: [
				{
					row: 1,
					data: {},
					errors: [
						"CSV file must contain a header row and at least one data row",
					],
				},
			],
			totalRows: lines.length,
		};
	}

	// Parse header row
	const headers = parseCSVLine(lines[0]).map((header) =>
		header.toLowerCase().trim()
	);

	// Validate that we have at least the minimum required headers
	const missingMinimumHeaders = MINIMUM_REQUIRED_HEADERS.filter(
		(required) => !headers.includes(required)
	);
	if (missingMinimumHeaders.length > 0) {
		return {
			validRecords: [],
			invalidRecords: [
				{
					row: 1,
					data: { headers },
					errors: [
						`Missing required headers: ${missingMinimumHeaders.join(", ")}.`,
						`Required columns: ${MINIMUM_REQUIRED_HEADERS.join(", ")}`,
						`Optional columns: name, email, floor, department`,
					],
				},
			],
			totalRows: lines.length,
		};
	}

	// Validate that all headers are recognized
	const unrecognizedHeaders = headers.filter(
		(header) => !ALL_HEADERS.includes(header)
	);
	if (unrecognizedHeaders.length > 0) {
		return {
			validRecords: [],
			invalidRecords: [
				{
					row: 1,
					data: { headers },
					errors: [
						`Unrecognized headers: ${unrecognizedHeaders.join(", ")}.`,
						`Valid columns: ${ALL_HEADERS.join(", ")}`,
					],
				},
			],
			totalRows: lines.length,
		};
	}

	const validRecords: Omit<Employee, "id">[] = [];
	const invalidRecords: { row: number; data: any; errors: string[] }[] = [];

	// Parse data rows
	for (let i = 1; i < lines.length; i++) {
		const values = parseCSVLine(lines[i]);
		const rowData: any = {};

		// Map values to headers
		headers.forEach((header, index) => {
			rowData[header] = values[index] || "";
		});

		const validation = validateEmployeeData(rowData, i + 1, headers);

		if (validation.errors.length === 0) {
			validRecords.push(validation.employee);
		} else {
			invalidRecords.push({
				row: i + 1,
				data: rowData,
				errors: validation.errors,
			});
		}
	}

	return {
		validRecords,
		invalidRecords,
		totalRows: lines.length,
	};
}

function parseCSVLine(line: string): string[] {
	const result: string[] = [];
	let current = "";
	let inQuotes = false;
	let i = 0;

	while (i < line.length) {
		const char = line[i];
		const nextChar = line[i + 1];

		if (char === '"') {
			if (inQuotes && nextChar === '"') {
				// Escaped quote
				current += '"';
				i += 2;
				continue;
			} else {
				// Toggle quote mode
				inQuotes = !inQuotes;
			}
		} else if (char === "," && !inQuotes) {
			// Field separator
			result.push(current.trim());
			current = "";
		} else {
			current += char;
		}

		i++;
	}

	// Add the last field
	result.push(current.trim());

	return result;
}

function validateEmployeeData(
	data: any,
	rowNumber: number,
	presentHeaders?: string[]
): {
	employee: Omit<Employee, "id">;
	errors: string[];
} {
	const errors: string[] = [];

	// Get the headers that are actually present in the CSV
	const availableHeaders = presentHeaders || Object.keys(data);

	// Check required fields, but only those that are present in the CSV
	const requiredFieldsToCheck = REQUIRED_FIELDS.filter((field) =>
		availableHeaders.includes(field)
	);
	requiredFieldsToCheck.forEach((field) => {
		if (!data[field] || data[field].toString().trim() === "") {
			errors.push(`${field} is required`);
		}
	});

	// Validate email format
	if (data.email && !isValidEmail(data.email.toString().trim())) {
		errors.push("Invalid email format");
	}

	// Validate floor (optional, but if present should be from predefined options)
	const validFloors = [
		"Floor 1",
		"Floor 2",
		"Floor 3",
		"Floor 4",
		"Floor 5",
		"Floor 6",
		"Floor 7",
		"Ground floor",
		"Ibadan region",
		"Osun region",
		"Kwara region",
		"Oyo region",
		"Ogun region",
	];

	let floor = ""; // default value
	if (data.floor && data.floor.toString().trim() !== "") {
		let floorStr = data.floor.toString().trim();

		// 🔑 Strip a single leading "Floor" (case-insensitive)
		let stripped = floorStr.replace(/^floor\s*/i, "").trim();

		// If stripped is a digit → normalize as "Floor X"
		const floorNum = parseInt(stripped, 10);
		if (!isNaN(floorNum) && floorNum >= 1 && floorNum <= 7) {
			floor = `Floor ${floorNum}`;
		} else {
			// Otherwise use stripped (so "Floor Ground floor" → "Ground floor")
			floor = stripped;
		}

		// Validate against allowed options
		if (!validFloors.includes(floor)) {
			errors.push(
				`Floor must be one of: ${validFloors.join(", ")} (or leave empty)`
			);
		}
	}

	// Validate extension format
	const extension = data.extension ? data.extension.toString().trim() : "";
	if (!extension) {
		errors.push("Extension is required and must be unique");
	} else if (!/^\d{3,5}$/.test(extension)) {
		errors.push("Extension should be 3-5 digits");
	}

	const employee: Omit<Employee, "id"> = {
		name: data.name ? data.name.toString().trim() : "",
		title: data.title ? data.title.toString().trim() : "",
		floor: floor,
		extension: extension,
		department: data.department ? data.department.toString().trim() : "",
		email: data.email ? data.email.toString().trim().toLowerCase() : "",
	};

	return { employee, errors };
}

function isValidEmail(email: string): boolean {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email);
}

export function generateSampleCSV(): string {
	const sampleData = [
		["Name", "Title", "Floor", "Extension", "Department", "Email"],
		[
			"John Doe",
			"Software Engineer",
			"3",
			"3001",
			"Technical",
			"john.doe@company.com",
		],
		[
			"Jane Smith",
			"Product Manager",
			"Ground floor",
			"4001",
			"Executive",
			"jane.smith@company.com",
		],
		[
			"Mike Johnson",
			"Sales Director",
			"",
			"5001",
			"Commercial",
			"mike.johnson@company.com",
		],
		[
			"Sarah Wilson",
			"HR Specialist",
			"2",
			"6001",
			"",
			"sarah.wilson@company.com",
		],
	];

	return sampleData
		.map((row) =>
			row
				.map((cell) =>
					cell.includes(",") || cell.includes('"') || cell.includes("\n")
						? `"${cell.replace(/"/g, '""')}"`
						: cell
				)
				.join(",")
		)
		.join("\n");
}

// Generate a minimal CSV with only required fields
export function generateMinimalSampleCSV(): string {
	const sampleData = [
		["Title", "Extension"],
		["Software Engineer", "3001"],
		["Product Manager", "4001"],
		["Sales Director", "5001"],
	];

	return sampleData
		.map((row) =>
			row
				.map((cell) =>
					cell.includes(",") || cell.includes('"') || cell.includes("\n")
						? `"${cell.replace(/"/g, '""')}"`
						: cell
				)
				.join(",")
		)
		.join("\n");
}
