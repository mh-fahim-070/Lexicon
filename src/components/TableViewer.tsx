import React, { useState, useEffect } from "react";
import { TableResult } from "../types";
import { FileSpreadsheet, Plus, Trash2, Download, Search, Check, HelpCircle, AlertCircle } from "lucide-react";

interface TableViewerProps {
  result: TableResult;
}

export default function TableViewer({ result }: TableViewerProps) {
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState<Array<{ column: string; sum: number; avg: number; min: number; max: number }>>([]);

  // Initialize state from result prop
  useEffect(() => {
    if (result) {
      setHeaders(result.headers || []);
      setRows(result.rows || []);
    }
  }, [result]);

  // Recalculate column statistics for any purely numeric columns
  useEffect(() => {
    const numericStats: typeof stats = [];

    headers.forEach((header, colIdx) => {
      let isNumeric = true;
      let validNumbers: number[] = [];

      rows.forEach((row) => {
        const cell = row[colIdx];
        if (cell === undefined || cell === null) return;
        
        const cleaned = cell.trim().replace(/[\$,%]/g, ""); // strip common currency symbols
        if (cleaned === "") return; // skip empty cells
        
        const num = Number(cleaned);
        if (!isNaN(num)) {
          validNumbers.push(num);
        } else {
          isNumeric = false;
        }
      });

      // If at least 50% of non-empty rows are numbers, we can display stats for it
      if (validNumbers.length > 0 && (validNumbers.length >= rows.length * 0.4 || isNumeric)) {
        const sum = validNumbers.reduce((a, b) => a + b, 0);
        const avg = sum / validNumbers.length;
        const min = Math.min(...validNumbers);
        const max = Math.max(...validNumbers);
        numericStats.push({ column: header, sum, avg, min, max });
      }
    });

    setStats(numericStats);
  }, [headers, rows]);

  // Handler to update cell content
  const handleCellChange = (rowIdx: number, colIdx: number, value: string) => {
    const updatedRows = [...rows];
    updatedRows[rowIdx] = [...updatedRows[rowIdx]];
    updatedRows[rowIdx][colIdx] = value;
    setRows(updatedRows);
  };

  // Handler to update header label
  const handleHeaderChange = (colIdx: number, value: string) => {
    const updatedHeaders = [...headers];
    updatedHeaders[colIdx] = value;
    setHeaders(updatedHeaders);
  };

  // Add a blank row
  const handleAddRow = () => {
    const blankRow = Array(headers.length).fill("");
    setRows([...rows, blankRow]);
  };

  // Delete a row
  const handleDeleteRow = (rowIdx: number) => {
    const updatedRows = rows.filter((_, idx) => idx !== rowIdx);
    setRows(updatedRows);
  };

  // Export to CSV helper
  const handleExportCSV = () => {
    // Escape quotes and join by commas
    const escapeCSVCell = (val: string) => {
      const cleaned = (val || "").replace(/"/g, '""');
      return cleaned.includes(",") || cleaned.includes("\n") || cleaned.includes('"') ? `"${cleaned}"` : cleaned;
    };

    const csvLines = [
      headers.map(escapeCSVCell).join(","),
      ...rows.map((row) => row.map(escapeCSVCell).join(","))
    ];

    const csvContent = "\ufeff" + csvLines.join("\n"); // Add BOM for excel support
    const element = document.createElement("a");
    const file = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    element.href = URL.createObjectURL(file);
    element.download = `${result.tableName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.csv`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Filter rows based on search
  const filteredRows = rows.filter((row) =>
    row.some((cell) => (cell || "").toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Table Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative max-w-xs w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#1A1A1A]/40">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search spreadsheet rows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#1A1A1A]/20 rounded-none focus:outline-none focus:border-[#1A1A1A] transition-all placeholder:text-[#1A1A1A]/40 text-[#1A1A1A]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAddRow}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-bold text-[#1A1A1A] bg-white border border-[#1A1A1A] rounded-none hover:bg-[#1A1A1A]/5 transition-all uppercase tracking-widest"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Row
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-bold text-white bg-[#1A1A1A] hover:bg-[#333] rounded-none transition-all uppercase tracking-widest"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Editable Spreadsheet Card */}
      <div className="bg-white rounded-none border border-[#1A1A1A]/10 shadow-none overflow-hidden">
        <div className="p-4 border-b border-[#1A1A1A]/10 bg-[#F4F3EF]/50 flex justify-between items-center">
          <span className="text-xs font-bold text-[#1A1A1A] font-sans tracking-wide uppercase flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#E76F51]" />
            {result.tableName || "Extracted Spreadsheet Grid"}
          </span>
          <span className="text-[9px] text-[#1A1A1A]/40 font-mono uppercase font-bold tracking-wider">DoubleClick cells to edit</span>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[600px] font-sans">
            <thead>
              <tr className="bg-[#F4F3EF]/30 border-b border-[#1A1A1A]/10">
                {/* Headers */}
                {headers.map((header, colIdx) => (
                  <th key={colIdx} className="py-2.5 px-3 border-r border-[#1A1A1A]/10 text-xs font-bold text-[#1A1A1A]">
                    <input
                      type="text"
                      value={header}
                      onChange={(e) => handleHeaderChange(colIdx, e.target.value)}
                      className="w-full bg-transparent border-0 font-bold focus:bg-[#F4F3EF] focus:outline-none px-1 py-0.5 rounded-none text-xs truncate"
                      title="Click to rename column"
                    />
                  </th>
                ))}
                <th className="w-12 py-2.5 px-3 text-center text-xs font-bold text-[#1A1A1A]/40">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/5 text-xs">
              {filteredRows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-[#F4F3EF]/20 group transition-colors">
                  {headers.map((_, colIdx) => (
                    <td key={colIdx} className="p-1 border-r border-[#1A1A1A]/10">
                      <input
                        type="text"
                        value={row[colIdx] || ""}
                        onChange={(e) => handleCellChange(rowIdx, colIdx, e.target.value)}
                        className="w-full bg-transparent border-0 focus:bg-[#F4F3EF] focus:outline-none px-2 py-1.5 rounded-none transition-all truncate text-[#1A1A1A]/80 font-mono"
                      />
                    </td>
                  ))}
                  <td className="p-1 text-center align-middle">
                    <button
                      onClick={() => handleDeleteRow(rowIdx)}
                      className="opacity-0 group-hover:opacity-100 hover:text-[#E76F51] p-1.5 rounded-none hover:bg-[#F4F3EF] text-[#1A1A1A]/40 transition-all inline-flex"
                      title="Delete row"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={headers.length + 1} className="py-12 text-center text-[#1A1A1A]/40 font-sans">
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle className="w-8 h-8 text-[#1A1A1A]/20" />
                      <span>No spreadsheet cells match your search filter.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Auto-Calculated Numerical Stats Panel */}
      {stats.length > 0 && (
        <div className="space-y-3">
          <div className="text-[10px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest font-bold">Numerical Analytics Detected</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((colStat, idx) => (
              <div key={idx} className="bg-white p-4 rounded-none border border-[#1A1A1A]/10 shadow-none space-y-2.5">
                <div className="text-xs font-bold text-[#1A1A1A] truncate border-b border-[#1A1A1A]/5 pb-1.5 flex items-center justify-between">
                  <span className="text-[#E76F51] font-mono text-[9px] uppercase tracking-wider font-bold">Column Metric</span>
                  <span className="truncate max-w-[160px]">{colStat.column}</span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-sans text-[#1A1A1A]/60">
                  <div className="flex justify-between">
                    <span>Sum:</span>
                    <strong className="text-[#1A1A1A] font-mono">{colStat.sum.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Average:</span>
                    <strong className="text-[#1A1A1A] font-mono">{colStat.avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Min:</span>
                    <strong className="text-[#1A1A1A] font-mono">{colStat.min.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Max:</span>
                    <strong className="text-[#1A1A1A] font-mono">{colStat.max.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

