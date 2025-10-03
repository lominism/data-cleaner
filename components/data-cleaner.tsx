"use client";

import type React from "react";

import { useState } from "react";
import { Upload, Download, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Papa from "papaparse";
import * as XLSX from "xlsx";

interface ColumnMapping {
  originalName: string;
  newName: string;
  selected: boolean;
}

export default function DataCleaner() {
  const [file, setFile] = useState<File | null>(null);
  const [columns, setColumns] = useState<ColumnMapping[]>([]);
  const [data, setData] = useState<any[]>([]);
  const [fileType, setFileType] = useState<"csv" | "xlsx" | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = (uploadedFile: File) => {
    const fileName = uploadedFile.name.toLowerCase();

    if (fileName.endsWith(".csv")) {
      setFileType("csv");
      parseCSV(uploadedFile);
    } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      setFileType("xlsx");
      parseExcel(uploadedFile);
    } else {
      alert("Please upload a CSV or XLSX file");
      return;
    }

    setFile(uploadedFile);
  };

  const parseCSV = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields || [];
        setColumns(
          headers.map((header) => ({
            originalName: header,
            newName: header,
            selected: true,
          }))
        );
        setData(results.data);
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
        alert("Error parsing CSV file");
      },
    });
  };

  const parseExcel = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target?.result;
      const workbook = XLSX.read(data, { type: "binary" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet);

      if (jsonData.length > 0) {
        const headers = Object.keys(jsonData[0] as object);
        setColumns(
          headers.map((header) => ({
            originalName: header,
            newName: header,
            selected: true,
          }))
        );
        setData(jsonData);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileUpload(droppedFile);
    }
  };

  const handleColumnNameChange = (index: number, newName: string) => {
    const updatedColumns = [...columns];
    updatedColumns[index].newName = newName;
    setColumns(updatedColumns);
  };

  const handleColumnToggle = (index: number) => {
    const updatedColumns = [...columns];
    updatedColumns[index].selected = !updatedColumns[index].selected;
    setColumns(updatedColumns);
  };

  const handleExport = () => {
    const selectedColumns = columns.filter((col) => col.selected);

    if (selectedColumns.length === 0) {
      alert("Please select at least one column to export");
      return;
    }

    const mappedData = data.map((row) => {
      const newRow: any = {};
      selectedColumns.forEach((col) => {
        newRow[col.newName] = row[col.originalName];
      });
      return newRow;
    });

    if (fileType === "csv") {
      exportCSV(mappedData);
    } else {
      exportExcel(mappedData);
    }
  };

  const exportCSV = (data: any[]) => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    downloadFile(blob, "cleaned-data.csv");
  };

  const exportExcel = (data: any[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Cleaned Data");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    downloadFile(blob, "cleaned-data.xlsx");
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFile(null);
    setColumns([]);
    setData([]);
    setFileType(null);
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Upload */}
      <Card className="border-2 border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
              1
            </span>
            Upload File
          </CardTitle>
          <CardDescription>
            Upload a CSV or XLSX file to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <div className="space-y-2">
              <p className="text-lg font-medium text-foreground">
                Drag and drop your file here
              </p>
              <p className="text-sm text-muted-foreground">or</p>
              <Label htmlFor="file-upload">
                <Button
                  variant="outline"
                  className="cursor-pointer bg-transparent"
                  asChild
                >
                  <span>Browse Files</span>
                </Button>
              </Label>
              <Input
                id="file-upload"
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const uploadedFile = e.target.files?.[0];
                  if (uploadedFile) handleFileUpload(uploadedFile);
                }}
              />
            </div>
            {file && (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-foreground">
                <Check className="h-4 w-4 text-green-600" />
                <span className="font-medium">{file.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Map Columns */}
      {columns.length > 0 && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                2
              </span>
              Map Columns
            </CardTitle>
            <CardDescription>
              Select columns to keep and rename them as needed ({data.length}{" "}
              rows found)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {columns.map((column, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 rounded-lg border bg-card"
                >
                  <Checkbox
                    checked={column.selected}
                    onCheckedChange={() => handleColumnToggle(index)}
                    id={`column-${index}`}
                  />
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1 block">
                        Original Name
                      </Label>
                      <div className="font-mono text-sm bg-muted px-3 py-2 rounded">
                        {column.originalName}
                      </div>
                    </div>
                    <div>
                      <Label
                        htmlFor={`new-name-${index}`}
                        className="text-xs text-muted-foreground mb-1 block"
                      >
                        New Name
                      </Label>
                      <Input
                        id={`new-name-${index}`}
                        value={column.newName}
                        onChange={(e) =>
                          handleColumnNameChange(index, e.target.value)
                        }
                        disabled={!column.selected}
                        className="font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Export */}
      {columns.length > 0 && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                3
              </span>
              Export Data
            </CardTitle>
            <CardDescription>
              Download your cleaned data in the same format as the original file
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleExport}
                size="lg"
                className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              >
                <Download className="mr-2 h-5 w-5" />
                Export {fileType?.toUpperCase()}
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                size="lg"
                className="flex-1 bg-transparent"
              >
                Start Over
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-4 text-center">
              {columns.filter((col) => col.selected).length} of {columns.length}{" "}
              columns selected
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
