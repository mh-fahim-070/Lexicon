import React, { useState } from "react";
import { DocumentResult } from "../types";
import { Search, FileText, Download, Copy, Check, Clock, Globe, ShieldCheck } from "lucide-react";

interface DocumentViewerProps {
  result: DocumentResult;
}

export default function DocumentViewer({ result }: DocumentViewerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([result.content], { type: "text/markdown" });
    element.href = URL.createObjectURL(file);
    element.download = `${result.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Helper to highlight search matches inside text
  const highlightText = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&")})`, "gi"));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark key={i} className="bg-[#E76F51]/20 text-[#1A1A1A] px-0.5 rounded font-medium">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  // Simple, robust text-to-elements formatter
  const renderFormattedLine = (line: string, index: number) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("# ")) {
      return (
        <h1 key={index} className="text-3xl font-serif text-[#1A1A1A] mt-6 mb-3 tracking-tight">
          {highlightText(trimmed.substring(2), searchQuery)}
        </h1>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={index} className="text-2xl font-serif text-[#1A1A1A] mt-5 mb-2.5 tracking-tight border-b border-[#1A1A1A]/10 pb-1">
          {highlightText(trimmed.substring(3), searchQuery)}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={index} className="text-xl font-serif text-[#1A1A1A] mt-4 mb-2">
          {highlightText(trimmed.substring(4), searchQuery)}
        </h3>
      );
    }
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      return (
        <li key={index} className="ml-5 list-disc text-[#1A1A1A]/80 mb-1.5 leading-relaxed text-sm">
          {highlightText(trimmed.substring(2), searchQuery)}
        </li>
      );
    }
    if (trimmed.startsWith("> ")) {
      return (
        <blockquote key={index} className="border-l-4 border-[#E76F51] bg-[#1A1A1A]/5 pl-4 py-2 my-4 text-[#1A1A1A]/80 italic text-sm">
          {highlightText(trimmed.substring(2), searchQuery)}
        </blockquote>
      );
    }
    if (!trimmed) {
      return <div key={index} className="h-3" />;
    }
    return (
      <p key={index} className="text-[#1A1A1A]/80 leading-relaxed text-sm mb-3">
        {highlightText(line, searchQuery)}
      </p>
    );
  };

  const lines = result.content.split("\n");

  return (
    <div className="space-y-6">
      {/* Meta Analytics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-none border border-[#1A1A1A]/10 flex items-center gap-3">
          <div className="p-2.5 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded-none">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">Reading Time</div>
            <div className="text-sm font-semibold text-[#1A1A1A]">{result.readingTimeMinutes} {result.readingTimeMinutes === 1 ? "min" : "mins"}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-none border border-[#1A1A1A]/10 flex items-center gap-3">
          <div className="p-2.5 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded-none">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">Language</div>
            <div className="text-sm font-semibold text-[#1A1A1A]">{result.language}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-none border border-[#1A1A1A]/10 flex items-center gap-3">
          <div className="p-2.5 bg-[#E76F51]/10 text-[#E76F51] rounded-none">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] text-[#E76F51] font-mono uppercase tracking-widest font-bold">Confidence</div>
            <div className="text-sm font-bold text-[#E76F51]">{result.confidenceScore}%</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-none border border-[#1A1A1A]/10 flex items-center gap-3">
          <div className="p-2.5 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded-none">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">Entities</div>
            <div className="text-sm font-semibold text-[#1A1A1A]">{result.keyTopics.length} detected</div>
          </div>
        </div>
      </div>

      {/* Summary Box */}
      <div className="bg-white border-l-4 border-[#E76F51] border border-[#1A1A1A]/10 rounded-none p-5">
        <h4 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#E76F51] mb-2">Executive Summary</h4>
        <p className="text-[#1A1A1A]/80 text-sm leading-relaxed italic">
          "{result.summary}"
        </p>
      </div>

      {/* Structured Contents Card */}
      <div className="bg-white rounded-none border border-[#1A1A1A]/10 overflow-hidden">
        {/* Card Toolbar */}
        <div className="border-b border-[#1A1A1A]/10 px-5 py-4 bg-[#F4F3EF]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-xs w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#1A1A1A]/40">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search extracted text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#1A1A1A]/20 rounded-none focus:outline-none focus:border-[#1A1A1A] transition-all placeholder:text-[#1A1A1A]/40 text-[#1A1A1A]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-bold text-[#1A1A1A] bg-white border border-[#1A1A1A] rounded-none hover:bg-[#1A1A1A]/5 transition-all uppercase tracking-wider"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy All"}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-bold text-white bg-[#1A1A1A] hover:bg-[#333] rounded-none transition-all uppercase tracking-wider"
            >
              <Download className="w-3.5 h-3.5" />
              Download .md
            </button>
          </div>
        </div>

        {/* Content Render Area */}
        <div className="p-6 md:p-8 max-h-[500px] overflow-y-auto prose prose-slate max-w-none">
          <h1 className="text-3xl md:text-4xl font-serif text-[#1A1A1A] tracking-tight mb-4 border-b border-[#1A1A1A]/10 pb-3">
            {highlightText(result.title, searchQuery)}
          </h1>
          <div className="font-sans">
            {lines.map((line, idx) => renderFormattedLine(line, idx))}
          </div>
        </div>
      </div>

      {/* Topics / Entities Tags */}
      <div className="space-y-2">
        <div className="text-[10px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest font-bold">Key Entities & Topics Detected</div>
        <div className="flex flex-wrap gap-2">
          {result.keyTopics.map((topic, i) => (
            <button
              key={i}
              onClick={() => setSearchQuery(topic === searchQuery ? "" : topic)}
              className={`px-3 py-1.5 font-mono text-[10px] uppercase border transition-all ${
                searchQuery.toLowerCase() === topic.toLowerCase()
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                  : "bg-white text-[#1A1A1A]/70 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

