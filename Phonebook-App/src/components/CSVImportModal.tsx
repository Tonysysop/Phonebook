import React, { useState, useRef, useCallback } from "react";
import { Upload, Download, AlertTriangle, CheckCircle, FileText, Users } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { parseCSV, generateSampleCSV, type CSVParseResult } from "../utils/csvParser";
import type { Employee } from "../types/Employee";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";

interface CSVImportModalProps {
	isOpen: boolean;
	onClose: () => void;
	onImport: (employees: Omit<Employee, "id">[]) => Promise<void>;
	loading?: boolean;
}

export const CSVImportModal: React.FC<CSVImportModalProps> = ({
	isOpen,
	onClose,
	onImport,
	loading = false,
}) => {
	const { isDarkMode } = useTheme();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [csvContent, setCsvContent] = useState<string>("");
	const [parseResult, setParseResult] = useState<CSVParseResult | null>(null);
	const [dragOver, setDragOver] = useState(false);
	const [importing, setImporting] = useState(false);

	const handleClose = useCallback(() => {
		setCsvContent("");
		setParseResult(null);
		setDragOver(false);
		onClose();
	}, [onClose]);

	const handleFileSelect = useCallback((file: File) => {
		if (file.type !== "text/csv" && !file.name.endsWith('.csv')) {
			alert("Please select a CSV file");
			return;
		}

		const reader = new FileReader();
		reader.onload = (e) => {
			const content = e.target?.result as string;
			setCsvContent(content);
			const result = parseCSV(content);
			setParseResult(result);
		};
		reader.readAsText(file);
	}, []);

	const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			handleFileSelect(file);
		}
	}, [handleFileSelect]);

	const handleDrop = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setDragOver(false);
		
		const file = e.dataTransfer.files[0];
		if (file) {
			handleFileSelect(file);
		}
	}, [handleFileSelect]);

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setDragOver(true);
	}, []);

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setDragOver(false);
	}, []);

	const handleImport = async () => {
		if (!parseResult || parseResult.validRecords.length === 0) {
			return;
		}

		try {
			setImporting(true);
			await onImport(parseResult.validRecords);
			handleClose();
		} catch (error) {
			console.error("Import failed:", error);
		} finally {
			setImporting(false);
		}
	};

	const downloadSample = () => {
		const csv = generateSampleCSV();
		const blob = new Blob([csv], { type: 'text/csv' });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'employee_template.csv';
		a.click();
		window.URL.revokeObjectURL(url);
	};

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
			<DialogContent className="max-w-[95vw] w-[95vw] max-h-[98vh] overflow-hidden">
				<DialogHeader className="pb-4">
					<div className="flex items-center space-x-3">
						<Upload className="w-6 h-6 text-blue-600" />
						<DialogTitle>Import Employees from CSV</DialogTitle>
					</div>
					<DialogDescription className="mt-2">
						Upload a CSV file to import multiple employee records at once.
					</DialogDescription>
				</DialogHeader>
				
				<div className="max-h-[80vh] overflow-y-auto px-1">
					{!csvContent ? (
						<div className="space-y-6">
							{/* Instructions */}
							<div className={`p-4 rounded-lg ${isDarkMode ? "bg-blue-900/20 border border-blue-800" : "bg-blue-50 border border-blue-200"}`}>
								<h3 className={`font-medium mb-2 ${isDarkMode ? "text-blue-200" : "text-blue-800"}`}>
									CSV Format Requirements
								</h3>
								<ul className={`text-sm space-y-1 ${isDarkMode ? "text-blue-300" : "text-blue-700"}`}>
									<li>• Headers must include: Name, Title, Floor, Extension, Department, Email</li>
									<li>• Name and Email are required fields</li>
									<li>• Floor should be a positive number</li>
									<li>• Extension should be 3-5 digits</li>
									<li>• Email must be in valid format</li>
								</ul>
							</div>

							{/* Download Sample */}
							<div className="flex justify-center">
								<Button
									variant="outline"
									onClick={downloadSample}
									className="flex items-center space-x-2"
								>
									<Download className="w-4 h-4" />
									<span>Download Sample CSV</span>
								</Button>
							</div>

							{/* File Drop Area */}
							<div
								className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
									dragOver
										? isDarkMode
											? "border-blue-400 bg-blue-900/20"
											: "border-blue-400 bg-blue-50"
										: isDarkMode
										? "border-gray-600 hover:border-gray-500"
										: "border-gray-300 hover:border-gray-400"
								}`}
								onDrop={handleDrop}
								onDragOver={handleDragOver}
								onDragLeave={handleDragLeave}
								onClick={() => fileInputRef.current?.click()}
							>
								<Upload className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`} />
								<p className={`text-lg font-medium mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
									Drop your CSV file here
								</p>
								<p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
									or click to select a file
								</p>
								<input
									ref={fileInputRef}
									type="file"
									accept=".csv,text/csv"
									onChange={handleFileInputChange}
									className="hidden"
								/>
							</div>
						</div>
					) : (
						<div className="space-y-6">
							{/* Parse Results Summary */}
							{parseResult && (
								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<div className={`p-4 rounded-lg ${isDarkMode ? "bg-gray-700" : "bg-gray-50"}`}>
										<div className="flex items-center space-x-2">
											<FileText className="w-5 h-5 text-blue-600" />
											<span className={`font-medium text-sm ${isDarkMode ? "text-white" : "text-gray-900"}`}>
												Total Rows
											</span>
										</div>
										<p className={`text-2xl font-bold mt-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
											{parseResult.totalRows - 1}
										</p>
									</div>

									<div className={`p-4 rounded-lg ${isDarkMode ? "bg-green-900/20" : "bg-green-50"}`}>
										<div className="flex items-center space-x-2">
											<CheckCircle className="w-5 h-5 text-green-600" />
											<span className={`font-medium text-sm ${isDarkMode ? "text-green-200" : "text-green-800"}`}>
												Valid Records
											</span>
										</div>
										<p className={`text-2xl font-bold mt-2 ${isDarkMode ? "text-green-200" : "text-green-800"}`}>
											{parseResult.validRecords.length}
										</p>
									</div>

									<div className={`p-4 rounded-lg ${isDarkMode ? "bg-red-900/20" : "bg-red-50"}`}>
										<div className="flex items-center space-x-2">
											<AlertTriangle className="w-5 h-5 text-red-600" />
											<span className={`font-medium text-sm ${isDarkMode ? "text-red-200" : "text-red-800"}`}>
												Invalid Records
											</span>
										</div>
										<p className={`text-2xl font-bold mt-2 ${isDarkMode ? "text-red-200" : "text-red-800"}`}>
											{parseResult.invalidRecords.length}
										</p>
									</div>
								</div>
							)}

							{/* Invalid Records Details */}
							{parseResult && parseResult.invalidRecords.length > 0 && (
								<div className={`p-4 rounded-lg ${isDarkMode ? "bg-red-900/20 border border-red-800" : "bg-red-50 border border-red-200"}`}>
									<h3 className={`font-medium mb-3 ${isDarkMode ? "text-red-200" : "text-red-800"}`}>
										Invalid Records (will be skipped)
									</h3>
									<div className="space-y-2 max-h-64 overflow-y-auto">
										{parseResult.invalidRecords.map((record) => (
											<div key={record.row} className={`p-3 rounded text-sm ${isDarkMode ? "bg-red-800/30" : "bg-red-100"}`}>
												<div className={`font-medium mb-1 ${isDarkMode ? "text-red-200" : "text-red-800"}`}>
													Row {record.row}:
												</div>
												<div className={`text-xs space-y-1 ${isDarkMode ? "text-red-300" : "text-red-700"}`}>
													{record.errors.map((error, index) => (
														<div key={index}>• {error}</div>
													))}
												</div>
											</div>
										))}
									</div>
								</div>
							)}

						</div>
					)}
				</div>
				
				{csvContent && (
					<DialogFooter className="pt-6">
						<div className="flex flex-wrap justify-center items-center gap-4 w-full">
							<Button
								variant="outline"
								onClick={() => {
									setCsvContent("");
									setParseResult(null);
								}}
								size="lg"
								className="min-w-[160px] cursor-pointer"
							>
								Select Different File
							</Button>
							<Button
								variant="outline"
								onClick={handleClose}
								size="lg"
								className="min-w-[120px] cursor-pointer"
							>
								Cancel
							</Button>
							<Button
								onClick={handleImport}
								disabled={!parseResult || parseResult.validRecords.length === 0 || importing}
								size="lg"
								className="flex items-center space-x-2 min-w-[200px] cursor-pointer"
							>
								<Users className="w-4 h-4" />
								<span>
									{importing ? "Importing..." : `Import ${parseResult?.validRecords.length || 0} Records`}
								</span>
							</Button>
						</div>
					</DialogFooter>
				)}
			</DialogContent>
		</Dialog>
	);
};
