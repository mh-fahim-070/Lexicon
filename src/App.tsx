import React, { useState, useRef } from "react";
import { ExtractionMode, FileAsset, DocumentResult, ReceiptResult, BusinessCardResult, TableResult } from "./types";
import { SAMPLES, SampleItem } from "./data/samples";
import DocumentViewer from "./components/DocumentViewer";
import ReceiptViewer from "./components/ReceiptViewer";
import BusinessCardViewer from "./components/BusinessCardViewer";
import TableViewer from "./components/TableViewer";
import { 
  FileText, Receipt, Contact, Grid, Upload, AlertCircle, 
  RefreshCw, Sparkles, HelpCircle, ArrowRight, Eye, ShieldCheck, 
  Layers, SearchCode, FileQuestion 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [mode, setMode] = useState<ExtractionMode>("document");
  const [selectedFile, setSelectedFile] = useState<FileAsset | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cascading simulation status messages to enrich OCR loading feedback
  const scanMessages = [
    "Uploading asset stream...",
    "Executing optical character recognition (OCR)...",
    "Running computer vision layout analysis...",
    "Structuring text and mapping details to database schema...",
    "Finalizing document parsing..."
  ];

  const cycleScanMessages = (callback: () => void) => {
    let index = 0;
    setScanMessage(scanMessages[0]);
    const interval = setInterval(() => {
      index++;
      if (index < scanMessages.length) {
        setScanMessage(scanMessages[index]);
      } else {
        clearInterval(interval);
        callback();
      }
    }, 1100);
    return interval;
  };

  // 1. Process custom uploaded file
  const handleFile = (file: File) => {
    setError(null);
    setResult(null);

    // Validate type: support images and PDFs
    const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      setError("Unsupported file format. Please upload a JPEG, PNG, WEBP, or PDF file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const asset: FileAsset = {
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
        type: file.type,
        dataUrl,
      };
      setSelectedFile(asset);
      // Automatically trigger scan once uploaded
      triggerScan(asset, mode);
    };
    reader.onerror = () => {
      setError("Failed to read the selected file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  // 2. Trigger actual OCR scan
  const triggerScan = async (asset: FileAsset, activeMode: ExtractionMode) => {
    setIsScanning(true);
    setError(null);

    // Format data payload for Express backend
    const base64Parts = asset.dataUrl.split(",");
    const fileBase64 = base64Parts[1] || base64Parts[0];

    // Initialize cycle messages for rich visual loader
    let isApiDone = false;
    let apiResult: any = null;
    let apiError: string | null = null;

    const messageInterval = cycleScanMessages(() => {
      // If API finished while cycling, resolve it immediately
      if (isApiDone) {
        finalizeScan(apiResult, apiError);
      }
    });

    try {
      const response = await fetch("/api/ocr/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileData: fileBase64,
          mimeType: asset.type,
          mode: activeMode,
        }),
      });

      const payload = await response.json();
      if (response.ok && payload.data) {
        apiResult = payload.data;
      } else {
        apiError = payload.error || "Failed to parse text from document. Check server logs.";
      }
    } catch (err: any) {
      apiError = err.message || "Network error. Make sure the server is fully running.";
    } finally {
      isApiDone = true;
      // If we finished cycling messages, handle resolving now
      const isStillCycling = scanMessages.indexOf(scanMessage) < scanMessages.length - 1;
      if (!isStillCycling) {
        finalizeScan(apiResult, apiError);
      }
    }
  };

  const finalizeScan = (apiResult: any, apiError: string | null) => {
    setIsScanning(false);
    if (apiError) {
      setError(apiError);
    } else {
      setResult(apiResult);
    }
  };

  // 3. Load sample demo
  const handleLoadSample = (sample: SampleItem) => {
    setError(null);
    setResult(null);
    setMode(sample.mode);
    
    // Set simulated file
    const asset: FileAsset = {
      name: sample.name + " (Sample)",
      size: "Sample Size",
      type: "image/svg+xml",
      dataUrl: sample.svgPreview,
    };
    setSelectedFile(asset);

    // Simulate scanning with rich loaders
    setIsScanning(true);
    cycleScanMessages(() => {
      setIsScanning(false);
      setResult(sample.result);
    });
  };

  // Reset workspace
  const handleClear = () => {
    setSelectedFile(null);
    setResult(null);
    setError(null);
  };

  // Drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F3EF] font-sans flex flex-col antialiased text-[#1A1A1A]">
      {/* Top Professional Accent Bar */}
      <div className="h-1 bg-[#E76F51]" />

      {/* Main Header navigation */}
      <header className="bg-white border-b border-[#1A1A1A]/10 py-5 px-8 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-12">
            <div>
              <h1 className="text-2xl font-serif italic tracking-tight font-black text-[#1A1A1A] flex items-center gap-2">
                Lexicon Vision.
                <span className="text-[9px] bg-[#E76F51]/10 text-[#E76F51] px-2 py-0.5 rounded-none font-bold uppercase font-mono tracking-widest">v4.2</span>
              </h1>
              <p className="text-[10px] text-[#1A1A1A]/50 uppercase tracking-widest font-bold mt-1">Computer Vision & Document Intelligence</p>
            </div>
          </div>


        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Control Panel Column: Mode select & Input uploader */}
        <div className="lg:col-span-4 space-y-6">
          {/* Mode Selector Card */}
          <div className="bg-white rounded-none border border-[#1A1A1A]/10 p-6 space-y-4">
            <h3 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/50 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1A1A1A]/60" />
              Extraction Target
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              {[
                { id: "document", name: "General Document", desc: "Extract clean prose, paragraphs, outlines", icon: FileText },
                { id: "receipt", name: "Receipt / Invoice", desc: "Parse billing transactions & items", icon: Receipt },
                { id: "business_card", name: "Business Card", desc: "Retrieve emails, phones, job titles", icon: Contact },
                { id: "table", name: "Spreadsheet Table", desc: "Isolate lists into editable tabular grid", icon: Grid },
              ].map((item) => {
                const isSelected = mode === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setMode(item.id as ExtractionMode);
                      // If there is already a file loaded and we changed mode, trigger re-scan
                      if (selectedFile && !selectedFile.name.includes("Sample")) {
                        triggerScan(selectedFile, item.id as ExtractionMode);
                      }
                    }}
                    className={`w-full p-4 text-left rounded-none border transition-all flex items-center gap-4 group ${
                      isSelected
                        ? "bg-[#1A1A1A]/5 border-[#1A1A1A] text-[#1A1A1A]"
                        : "bg-white border-[#1A1A1A]/10 hover:bg-[#F4F3EF]/40 text-[#1A1A1A]/70"
                    }`}
                  >
                    <div className={`p-2.5 rounded-none transition-colors shrink-0 ${
                      isSelected 
                        ? "bg-[#1A1A1A] text-white" 
                        : "bg-[#1A1A1A]/5 text-[#1A1A1A]/60 group-hover:bg-[#1A1A1A]/10"
                    }`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider leading-none">{item.name}</div>
                      <div className="text-[10px] text-[#1A1A1A]/50 mt-1.5 leading-normal truncate">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Document Stage / Uploader */}
          <div className="bg-white rounded-none border border-[#1A1A1A]/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/50">
                Source Document
              </h3>
              {selectedFile && (
                <button
                  onClick={handleClear}
                  className="text-[9px] font-bold text-[#E76F51] hover:text-[#E76F51]/80 uppercase tracking-widest"
                >
                  Remove File
                </button>
              )}
            </div>

            {/* Upload Box Zone */}
            {!selectedFile ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-none p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[180px] gap-3.5 ${
                  isDragActive
                    ? "border-[#E76F51] bg-[#E76F51]/5 text-[#E76F51]"
                    : "border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A]/50 hover:bg-[#F4F3EF]/30"
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  className="hidden"
                  accept="image/png, image/jpeg, image/webp, application/pdf"
                />
                <div className="p-3 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded-none">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]">Drag & drop document here</div>
                  <p className="text-[10px] text-[#1A1A1A]/40 mt-1 font-mono uppercase">Supports JPEG, PNG, WEBP, or PDF</p>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 text-[10px] font-bold tracking-widest uppercase text-white bg-[#1A1A1A] hover:bg-[#333] rounded-none transition-all"
                >
                  Choose File
                </button>
              </div>
            ) : (
              /* Selected File Preview Box */
              <div className="border border-[#1A1A1A]/10 rounded-none overflow-hidden relative bg-[#F4F3EF]/40 flex flex-col justify-between min-h-[180px]">
                {/* Scanner Glowing Line Laser */}
                {isScanning && <div className="scanner-animation" />}

                {/* File Details top row */}
                <div className="p-3 bg-[#F4F3EF] border-b border-[#1A1A1A]/10 flex items-center justify-between text-[10px] font-bold uppercase font-mono text-[#1A1A1A]/70">
                  <span className="truncate max-w-[150px]" title={selectedFile.name}>{selectedFile.name}</span>
                  <span className="text-[#1A1A1A]/40">{selectedFile.size}</span>
                </div>

                {/* Visual Preview */}
                <div className="flex-1 flex items-center justify-center p-4 min-h-[120px] max-h-[160px] bg-[#1A1A1A]/5 relative overflow-hidden">
                  {selectedFile.type.includes("pdf") ? (
                    <div className="flex flex-col items-center gap-1.5 text-[#1A1A1A]/40 text-center">
                      <FileText className="w-10 h-10 text-[#1A1A1A]/20" />
                      <span className="text-[10px] font-bold uppercase tracking-widest font-mono">PDF Document</span>
                    </div>
                  ) : selectedFile.type.includes("svg") ? (
                    <div 
                      className="w-16 h-20 opacity-80"
                      dangerouslySetInnerHTML={{ __html: selectedFile.dataUrl }}
                    />
                  ) : (
                    <img
                      src={selectedFile.dataUrl}
                      alt="preview"
                      className="max-h-full max-w-full object-contain rounded-none border border-[#1A1A1A]/10 shadow-none"
                    />
                  )}
                </div>

                {/* Status Bar */}
                <div className="p-3.5 bg-white border-t border-[#1A1A1A]/10 flex items-center justify-between">
                  <span className="text-[9px] font-bold font-mono uppercase text-[#1A1A1A]/40 tracking-wider">STATUS</span>
                  {isScanning ? (
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#E76F51] font-mono animate-pulse uppercase tracking-wider">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ANALYZING...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 font-mono uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      READY
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Preset Sample Selector */}
          <div className="bg-white rounded-none border border-[#1A1A1A]/10 p-6 space-y-4">
            <h3 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/50 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#E76F51]" />
              Try Demo Samples
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => handleLoadSample(sample)}
                  className="p-3.5 text-left bg-[#F4F3EF]/30 border border-[#1A1A1A]/10 rounded-none hover:bg-[#F4F3EF] hover:border-[#1A1A1A]/30 transition-all flex flex-col justify-between min-h-[90px] group"
                >
                  <div className="text-[8px] text-[#E76F51] font-mono font-bold uppercase tracking-widest">{sample.category}</div>
                  <div className="text-xs font-bold text-[#1A1A1A] leading-tight mt-1 group-hover:text-black">{sample.name}</div>
                  <div className="flex items-center gap-1 text-[9px] text-[#1A1A1A]/40 font-bold uppercase mt-2 group-hover:text-[#E76F51] transition-colors">
                    Test Sandbox <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Output Column: Extracted results & Analytics views */}
        <div className="lg:col-span-8">
          {/* Main Error Callout */}
          {error && (
            <div className="mb-6 bg-white border-l-4 border-[#E76F51] border border-[#1A1A1A]/10 p-5 text-[#1A1A1A] flex items-start gap-4">
              <div className="p-2.5 bg-[#E76F51]/10 rounded-none text-[#E76F51] shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase font-mono tracking-widest text-[#E76F51]">Extraction Error</h4>
                <p className="text-sm leading-relaxed text-[#1A1A1A]/80">{error}</p>
                <div className="pt-2 text-[10px] text-[#1A1A1A]/40 font-mono uppercase tracking-wider">
                  Tip: Ensure your GEMINI_API_KEY is properly saved in Settings &gt; Secrets.
                </div>
              </div>
            </div>
          )}

          {/* Active Work Views */}
          <AnimatePresence mode="wait">
            {isScanning ? (
              /* Custom Loading / Scanning Visual Screen */
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-none border border-[#1A1A1A]/10 p-12 text-center min-h-[400px] flex flex-col items-center justify-center gap-6"
              >
                {/* Pulse radar scanner shape */}
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 bg-[#F4F3EF] rounded-full flex items-center justify-center text-[#E76F51] animate-pulse border border-[#1A1A1A]/10" />
                  <div className="absolute w-16 h-16 rounded-full border border-[#E76F51] animate-ping opacity-25" />
                  <RefreshCw className="absolute w-5 h-5 text-[#E76F51] animate-spin" />
                </div>

                <div className="space-y-1.5 max-w-sm">
                  <h4 className="text-sm font-bold uppercase font-mono tracking-widest text-[#1A1A1A]">Analyzing Document Asset</h4>
                  <p className="text-xs text-[#1A1A1A]/50 leading-relaxed uppercase font-mono">
                    Multimodal layout segmentation and structural cognitive sorting in progress...
                  </p>
                </div>

                {/* Rotating cycling message bar */}
                <div className="bg-[#F4F3EF] border border-[#1A1A1A]/10 px-4 py-2 font-mono text-[10px] text-[#1A1A1A]/70 uppercase tracking-widest flex items-center gap-2 rounded-none">
                  <span className="w-1.5 h-1.5 bg-[#E76F51] rounded-full animate-bounce" />
                  {scanMessage}
                </div>
              </motion.div>
            ) : result ? (
              /* Actual Results View rendering specific layout modes */
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Result header banner */}
                <div className="bg-white rounded-none border border-[#1A1A1A]/10 p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#E76F51]/10 text-[#E76F51] rounded-none flex items-center justify-center">
                      <Eye className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/50 leading-none">Extracted Outcomes</h3>
                      <p className="text-sm text-[#1A1A1A] font-serif font-semibold mt-1">Successfully parsed into {mode.toUpperCase()} schema</p>
                    </div>
                  </div>

                  {selectedFile && !selectedFile.name.includes("Sample") && (
                    <button
                      onClick={() => triggerScan(selectedFile, mode)}
                      className="flex items-center gap-1 text-[10px] font-bold tracking-widest uppercase text-white bg-[#1A1A1A] hover:bg-[#333] px-4 py-2 rounded-none transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Re-scan
                    </button>
                  )}
                </div>

                {/* Specific Layout Viewers */}
                {mode === "document" && <DocumentViewer result={result as DocumentResult} />}
                {mode === "receipt" && <ReceiptViewer result={result as ReceiptResult} />}
                {mode === "business_card" && <BusinessCardViewer result={result as BusinessCardResult} />}
                {mode === "table" && <TableViewer result={result as TableResult} />}
              </motion.div>
            ) : (
              /* Initial Empty State Placeholder Card */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-none border border-[#1A1A1A]/10 p-12 text-center min-h-[450px] flex flex-col items-center justify-center gap-4 text-[#1A1A1A]/50 font-sans"
              >
                <div className="p-4.5 bg-[#F4F3EF] border border-[#1A1A1A]/10 rounded-none text-[#1A1A1A]/40">
                  <FileQuestion className="w-12 h-12" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h4 className="text-sm font-bold uppercase font-mono tracking-widest text-[#1A1A1A]">OCR Analysis Output</h4>
                  <p className="text-xs leading-relaxed">
                    Upload an image or document in the left stage, or select one of our pre-built sandbox demos to test extraction layouts immediately.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-[#1A1A1A]/10 py-6 px-8 text-center text-[9px] text-[#1A1A1A]/40 font-mono uppercase tracking-widest shrink-0 mt-12">
        Lexicon Vision System &copy; 2026 Platform Services — Proprietary & Confidential
      </footer>
    </div>
  );
}
