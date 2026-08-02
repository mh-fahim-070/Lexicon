import React, { useState } from "react";
import { BusinessCardResult } from "../types";
import { User, Briefcase, Building, Mail, Phone, Globe, MapPin, Copy, Check, Contact2, Download, RefreshCw } from "lucide-react";

interface BusinessCardViewerProps {
  result: BusinessCardResult;
}

type CardStyle = "modern" | "executive";

export default function BusinessCardViewer({ result }: BusinessCardViewerProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [cardStyle, setCardStyle] = useState<CardStyle>("modern");

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleDownloadVCard = () => {
    // Compile a real, compliant RFC 6350 vCard (Version 3.0)
    const vCardLines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${result.fullName}`,
      result.organization ? `ORG:${result.organization}` : "",
      result.jobTitle ? `TITLE:${result.jobTitle}` : "",
      result.phone ? `TEL;TYPE=CELL,VOICE:${result.phone}` : "",
      result.email ? `EMAIL;TYPE=PREF,INTERNET:${result.email}` : "",
      result.website ? `URL:${result.website}` : "",
      result.address ? `ADR;TYPE=WORK:;;${result.address};;;;` : "",
      "END:VCARD"
    ].filter(Boolean);

    const vCardContent = vCardLines.join("\n");
    const element = document.createElement("a");
    const file = new Blob([vCardContent], { type: "text/vcard" });
    element.href = URL.createObjectURL(file);
    element.download = `${result.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.vcf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-8">
      {/* Visual Business Card Simulator */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest font-bold">Business Card Mockup</span>
          {/* Card style toggler */}
          <div className="flex bg-white p-0.5 rounded-none border border-[#1A1A1A]/10">
            <button
              onClick={() => setCardStyle("modern")}
              className={`px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-none transition-all ${
                cardStyle === "modern"
                  ? "bg-[#1A1A1A] text-white"
                  : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
              }`}
            >
              Modern Dark
            </button>
            <button
              onClick={() => setCardStyle("executive")}
              className={`px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-none transition-all ${
                cardStyle === "executive"
                  ? "bg-[#1A1A1A] text-white"
                  : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
              }`}
            >
              Executive Cream
            </button>
          </div>
        </div>

        {/* The Card Element with Tilt/Interactive hover effects */}
        <div className="flex justify-center py-4">
          <div
            className={`w-full max-w-md aspect-[1.75/1] rounded-none p-6 md:p-8 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
              cardStyle === "modern"
                ? "bg-[#1A1A1A] text-white border border-black shadow-none"
                : "bg-white text-[#1A1A1A] border border-[#1A1A1A]/15 shadow-none"
            }`}
          >
            {/* Design accents */}
            {cardStyle === "modern" ? (
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#E76F51]" />
            ) : (
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#1A1A1A]" />
            )}

            {/* Top Row: Name and Role */}
            <div className="space-y-1 relative pl-2">
              <h4 className={`text-2xl font-serif font-bold tracking-tight ${cardStyle === "modern" ? "text-white" : "text-[#1A1A1A]"}`}>
                {result.fullName}
              </h4>
              {result.jobTitle && (
                <p className={`text-[11px] uppercase tracking-widest font-mono font-bold ${cardStyle === "modern" ? "text-[#E76F51]" : "text-[#E76F51]"}`}>
                  {result.jobTitle}
                </p>
              )}
            </div>

            {/* Middle Logo/Organization */}
            {result.organization && (
              <div className="flex items-center gap-2 relative pl-2">
                <Building className={`w-4 h-4 ${cardStyle === "modern" ? "text-[#E76F51]" : "text-[#1A1A1A]/60"}`} />
                <span className={`text-xs md:text-sm font-bold tracking-widest uppercase font-mono ${cardStyle === "modern" ? "text-white/90" : "text-[#1A1A1A]"}`}>
                  {result.organization}
                </span>
              </div>
            )}

            {/* Bottom Row: Contact Grid */}
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] md:text-xs pt-4 border-t relative pl-2 font-mono ${
              cardStyle === "modern" ? "border-white/10 text-white/60" : "border-[#1A1A1A]/10 text-[#1A1A1A]/60"
            }`}>
              {result.phone && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#E76F51]" />
                  <span className="truncate">{result.phone}</span>
                </div>
              )}
              {result.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#E76F51]" />
                  <span className="truncate">{result.email}</span>
                </div>
              )}
              {result.website && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 shrink-0 text-[#E76F51]" />
                  <span className="truncate">{result.website}</span>
                </div>
              )}
              {result.address && (
                <div className="flex items-center gap-1.5 min-w-0 md:col-span-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#E76F51]" />
                  <span className="truncate">{result.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Structured Fields Grid with Click-to-Copy */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/60">Extracted Card Details</h4>
          <button
            onClick={handleDownloadVCard}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-bold text-white bg-[#1A1A1A] hover:bg-[#333] rounded-none transition-all uppercase tracking-widest"
          >
            <Download className="w-3.5 h-3.5" />
            Export vCard (.vcf)
          </button>
        </div>

        <div className="bg-white rounded-none border border-[#1A1A1A]/10 shadow-none divide-y divide-[#1A1A1A]/5 overflow-hidden font-sans">
          {/* Row mapping template */}
          {[
            { label: "Full Name", value: result.fullName, icon: User, fieldKey: "fullName" },
            { label: "Job Title", value: result.jobTitle, icon: Briefcase, fieldKey: "jobTitle" },
            { label: "Company/Org", value: result.organization, icon: Building, fieldKey: "organization" },
            { label: "Email Address", value: result.email, icon: Mail, fieldKey: "email" },
            { label: "Phone Number", value: result.phone, icon: Phone, fieldKey: "phone" },
            { label: "Website URL", value: result.website, icon: Globe, fieldKey: "website" },
            { label: "Work Address", value: result.address, icon: MapPin, fieldKey: "address" },
            { label: "Additional Info", value: result.notes, icon: Contact2, fieldKey: "notes" },
          ]
            .filter((item) => item.value)
            .map((item) => (
              <div
                key={item.fieldKey}
                onClick={() => copyToClipboard(item.value || "", item.fieldKey)}
                className="group p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F4F3EF]/40 transition-colors"
                title="Click to copy field"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="p-2.5 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded-none transition-colors shrink-0">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] text-[#1A1A1A]/40 font-mono uppercase tracking-widest font-bold">{item.label}</div>
                    <div className="text-sm font-bold text-[#1A1A1A] truncate">{item.value}</div>
                  </div>
                </div>

                <div className="shrink-0">
                  {copiedField === item.fieldKey ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-[#E76F51] font-mono bg-[#E76F51]/10 px-2.5 py-1 rounded-none uppercase tracking-wider">
                      <Check className="w-3 h-3" />
                      Copied
                    </span>
                  ) : (
                    <button className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-[#1A1A1A]/5 rounded-none text-[#1A1A1A]/40 transition-all">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

