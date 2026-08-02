import React, { useState } from "react";
import { ReceiptResult } from "../types";
import { FileText, Users, DollarSign, Download, Share2, HelpCircle, Table, Check, Copy } from "lucide-react";

interface ReceiptViewerProps {
  result: ReceiptResult;
}

type ReceiptTab = "paper" | "table";

export default function ReceiptViewer({ result }: ReceiptViewerProps) {
  const [activeTab, setActiveTab] = useState<ReceiptTab>("paper");
  const [splitCount, setSplitCount] = useState(1);
  const [tipPercent, setTipPercent] = useState(0);
  const [copied, setCopied] = useState(false);

  // Math variables
  const originalTotal = result.total;
  const tipAmount = originalTotal * (tipPercent / 100);
  const grandTotal = originalTotal + tipAmount;
  const splitTotal = grandTotal / splitCount;

  const handleCopyRaw = () => {
    const rawText = `Merchant: ${result.merchantName}
Date: ${result.date}
Invoice #: ${result.invoiceNumber || "N/A"}
-------------------------
${result.items
  .map(
    (item) =>
      `${item.description} x${item.quantity} - ${result.currency}${item.amount.toFixed(2)}`
  )
  .join("\n")}
-------------------------
Subtotal: ${result.currency}${result.subtotal.toFixed(2)}
Tax: ${result.currency}${result.tax.toFixed(2)}
Total: ${result.currency}${result.total.toFixed(2)}`;

    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    element.href = URL.createObjectURL(file);
    element.download = `receipt_${result.merchantName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex bg-white border border-[#1A1A1A]/10 p-1 rounded-none w-fit">
        <button
          onClick={() => setActiveTab("paper")}
          className={`flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-none transition-all ${
            activeTab === "paper"
              ? "bg-[#1A1A1A] text-white"
              : "text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Receipt Simulator
        </button>
        <button
          onClick={() => setActiveTab("table")}
          className={`flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-none transition-all ${
            activeTab === "table"
              ? "bg-[#1A1A1A] text-white"
              : "text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
          }`}
        >
          <Table className="w-3.5 h-3.5" />
          Tabular Grid View
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main View Panel */}
        <div className="lg:col-span-7">
          {activeTab === "paper" ? (
            /* Dotted Serrated Thermal Ticket Design */
            <div className="bg-white border border-[#1A1A1A]/10 rounded-none shadow-none overflow-hidden relative font-mono text-[#1A1A1A]/80">
              {/* Receipt Header Style */}
              <div className="bg-[#F4F3EF] px-6 py-4 border-b border-dashed border-[#1A1A1A]/10 flex justify-between items-center">
                <span className="text-[9px] text-[#1A1A1A]/50 uppercase tracking-widest font-bold">Digital Audit Replica</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleCopyRaw}
                    className="p-1.5 bg-white border border-[#1A1A1A]/20 rounded-none hover:bg-[#F4F3EF] text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-all"
                    title="Copy receipt details"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleDownloadJson}
                    className="p-1.5 bg-white border border-[#1A1A1A]/20 rounded-none hover:bg-[#F4F3EF] text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-all"
                    title="Export receipt JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Thermal paper section */}
              <div className="p-8 space-y-6 relative bg-[radial-gradient(#1a1a1a08_1px,transparent_1px)] [background-size:16px_16px]">
                {/* Store logo/header */}
                <div className="text-center space-y-1">
                  <h3 className="text-2xl font-serif italic font-black tracking-tight text-[#1A1A1A] uppercase">{result.merchantName}</h3>
                  {result.merchantAddress && (
                    <p className="text-[11px] text-[#1A1A1A]/60 max-w-[240px] mx-auto leading-relaxed">{result.merchantAddress}</p>
                  )}
                  <p className="text-[11px] text-[#1A1A1A]/40 mt-2">DATE: {result.date}</p>
                  {result.invoiceNumber && <p className="text-[11px] text-[#1A1A1A]/40">INVOICE #: {result.invoiceNumber}</p>}
                </div>

                {/* Dotted border separator */}
                <div className="border-t border-dashed border-[#1A1A1A]/20 my-4" />

                {/* Items */}
                <div className="space-y-3.5">
                  <div className="flex justify-between text-[10px] text-[#1A1A1A]/50 uppercase font-bold tracking-wider">
                    <span>Description / Qty</span>
                    <span>Amount</span>
                  </div>
                  {result.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[#1A1A1A] font-bold uppercase">{item.description}</span>
                        <div className="text-[10px] text-[#1A1A1A]/50">
                          {item.quantity} x {result.currency}{item.unitPrice.toFixed(2)}
                        </div>
                      </div>
                      <span className="text-[#1A1A1A] font-bold">{result.currency}{item.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Dotted separator */}
                <div className="border-t border-dashed border-[#1A1A1A]/20 my-4" />

                {/* Financial Totals */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#1A1A1A]/40">SUBTOTAL</span>
                    <span className="text-[#1A1A1A] font-bold">{result.currency}{result.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#1A1A1A]/40">TAX / VAT</span>
                    <span className="text-[#1A1A1A] font-bold">{result.currency}{result.tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-[#1A1A1A]/10 pt-2 flex justify-between text-base font-bold">
                    <span className="text-[#1A1A1A] font-serif">TOTAL</span>
                    <span className="text-[#E76F51] font-bold">{result.currency}{result.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Footer Notes */}
                {result.paymentMethod && (
                  <div className="text-[10px] text-[#1A1A1A]/40 text-center pt-4 border-t border-dashed border-[#1A1A1A]/20">
                    PAID VIA: {result.paymentMethod.toUpperCase()}
                  </div>
                )}
                <div className="text-[9px] text-[#1A1A1A]/30 text-center uppercase tracking-widest mt-6">
                  *** Thank You For Your Visit ***
                </div>
              </div>

              {/* Serrated Bottom Edge effect */}
              <div className="h-2 w-full flex overflow-hidden bg-white">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-4 h-4 bg-[#F4F3EF] border-t border-r border-[#1A1A1A]/10 -rotate-45 -mt-2"
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Tabular Data View */
            <div className="bg-white rounded-none border border-[#1A1A1A]/10 shadow-none overflow-hidden">
              <div className="p-5 border-b border-[#1A1A1A]/10 flex justify-between items-center bg-[#F4F3EF]/50">
                <h4 className="text-[10px] font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/70">Document Line Items</h4>
                <span className="text-[10px] font-bold bg-[#E76F51] text-white px-2 py-0.5 rounded-none font-mono uppercase tracking-wider">{result.items.length} Rows</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-sans">
                  <thead>
                    <tr className="bg-[#F4F3EF]/30 text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest border-b border-[#1A1A1A]/10">
                      <th className="py-3.5 px-5">Description</th>
                      <th className="py-3.5 px-5 text-center">Qty</th>
                      <th className="py-3.5 px-5 text-right">Unit Price</th>
                      <th className="py-3.5 px-5 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A1A1A]/5 text-xs text-[#1A1A1A]/80">
                    {result.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-[#F4F3EF]/20 transition-colors">
                        <td className="py-3.5 px-5 font-semibold text-[#1A1A1A]">{item.description}</td>
                        <td className="py-3.5 px-5 text-center font-mono">{item.quantity}</td>
                        <td className="py-3.5 px-5 text-right font-mono">{result.currency}{item.unitPrice.toFixed(2)}</td>
                        <td className="py-3.5 px-5 text-right font-semibold text-[#1A1A1A] font-mono">{result.currency}{item.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Financial Summary */}
              <div className="p-5 border-t border-[#1A1A1A]/10 bg-[#F4F3EF]/20 flex flex-col items-end gap-1.5 text-xs text-[#1A1A1A]/60">
                <div>Subtotal: <strong className="text-[#1A1A1A] font-mono">{result.currency}{result.subtotal.toFixed(2)}</strong></div>
                <div>Tax: <strong className="text-[#1A1A1A] font-mono">{result.currency}{result.tax.toFixed(2)}</strong></div>
                <div className="border-t border-[#1A1A1A]/10 pt-1.5 mt-1 text-sm text-[#1A1A1A] font-bold">
                  Grand Total: <span className="text-[#E76F51] text-base font-bold font-mono">{result.currency}{result.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bill Splitter Sidebar Utility Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#1A1A1A] text-white p-6 rounded-none shadow-none border border-black">
            <h4 className="text-[10px] font-bold tracking-widest font-mono uppercase text-[#E76F51] flex items-center gap-2 mb-5">
              <Users className="w-4 h-4 text-[#E76F51]" />
              Interactive Splitter
            </h4>

            <div className="space-y-6">
              {/* Split Count Selector */}
              <div className="space-y-2.5">
                <div className="flex justify-between text-[10px] font-bold font-mono text-white/50 tracking-wider">
                  <span>SPLIT BILL AMONGST</span>
                  <span className="font-bold text-[#E76F51]">{splitCount} {splitCount === 1 ? "PERSON" : "PEOPLE"}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={splitCount}
                  onChange={(e) => setSplitCount(parseInt(e.target.value))}
                  className="w-full accent-[#E76F51] bg-white/10 h-1 rounded-none appearance-none cursor-pointer"
                />
              </div>

              {/* Tip Percent Selector */}
              <div className="space-y-2.5">
                <div className="flex justify-between text-[10px] font-bold font-mono text-white/50 tracking-wider">
                  <span>ADD SERVICE TIP</span>
                  <span className="font-bold text-[#E76F51]">{tipPercent}%</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 10, 15, 20].map((tip) => (
                    <button
                      key={tip}
                      onClick={() => setTipPercent(tip)}
                      className={`py-1.5 text-[10px] font-bold font-mono rounded-none border transition-all uppercase ${
                        tipPercent === tip
                          ? "bg-[#E76F51] border-[#E76F51] text-white"
                          : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      {tip}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 my-4" />

              {/* Outputs display */}
              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal Amount</span>
                  <span className="font-mono">{result.currency}{originalTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Tip ({tipPercent}%)</span>
                  <span className="font-mono">{result.currency}{tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/80 border-b border-white/10 pb-2">
                  <span>Grand Bill Total</span>
                  <span className="font-mono">{result.currency}{grandTotal.toFixed(2)}</span>
                </div>

                <div className="pt-4 flex flex-col gap-1 items-center justify-center text-center">
                  <span className="text-[9px] tracking-widest uppercase font-mono text-white/40 font-bold">Each Person Pays</span>
                  <div className="text-3xl font-serif italic text-white tracking-tight">
                    {result.currency}{splitTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick receipt insights metadata */}
          <div className="bg-white rounded-none border border-[#1A1A1A]/10 p-5 shadow-none space-y-3.5 text-xs">
            <h5 className="font-bold uppercase font-mono tracking-widest text-[#1A1A1A]/80 border-b border-[#1A1A1A]/5 pb-2 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#E76F51]" />
              OCR Document Details
            </h5>
            <div className="space-y-2.5 font-sans text-[#1A1A1A]/70">
              <div className="flex justify-between">
                <span className="text-[#1A1A1A]/40">Merchant Type</span>
                <span className="font-medium text-[#1A1A1A]">Retail / Service provider</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1A1A1A]/40">Currency Mode</span>
                <span className="font-medium text-[#1A1A1A]">{result.currency} Detected</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1A1A1A]/40">Item Count</span>
                <span className="font-medium text-[#1A1A1A]">{result.items.reduce((sum, item) => sum + item.quantity, 0)} items</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

