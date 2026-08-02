import { DocumentResult, ReceiptResult, BusinessCardResult, TableResult } from "../types";

export interface SampleItem {
  id: string;
  name: string;
  category: string;
  mode: "document" | "receipt" | "business_card" | "table";
  description: string;
  // Simulated visual SVG payload to render as document thumbnail
  svgPreview: string;
  result: any;
}

export const SAMPLES: SampleItem[] = [
  {
    id: "sample_doc",
    name: "Business Strategy Memo",
    category: "Corporate Document",
    mode: "document",
    description: "Executive report on tech adoption trends, including structured headers and lists.",
    svgPreview: `<svg viewBox="0 0 120 160" class="w-full h-full fill-none stroke-current" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="100" height="140" rx="4" stroke-width="2" class="text-indigo-200" />
      <line x1="20" y1="30" x2="100" y2="30" stroke-width="4" class="text-indigo-400" />
      <line x1="20" y1="45" x2="80" y2="45" stroke-width="3" class="text-slate-300" />
      <line x1="20" y1="60" x2="100" y2="60" stroke-width="1.5" class="text-slate-200" />
      <line x1="20" y1="70" x2="95" y2="70" stroke-width="1.5" class="text-slate-200" />
      <line x1="20" y1="80" x2="100" y2="80" stroke-width="1.5" class="text-slate-200" />
      <line x1="20" y1="95" x2="50" y2="95" stroke-width="3.5" class="text-indigo-300" />
      <line x1="25" y1="110" x2="85" y2="110" stroke-width="1.5" class="text-slate-200" />
      <line x1="25" y1="120" x2="75" y2="120" stroke-width="1.5" class="text-slate-200" />
      <line x1="25" y1="130" x2="90" y2="130" stroke-width="1.5" class="text-slate-200" />
    </svg>`,
    result: {
      title: "Corporate Strategy Review: Q3 Tech Modernization Goals",
      content: `# Executive Summary
This memorandum outlines our strategic initiatives for modernizing internal platform tools. By prioritizing full-stack cloud containers and unified API proxies, we aim to accelerate product iteration cycles by 35% and completely eliminate local secret exposures.

## Strategic Focus Pillars
- **Cloud Infrastructure Consolidation**: Consolidate redundant cloud container platforms to optimize computing allocation and lower operating expenditures.
- **Server-Side API Implementation**: Establish a unified Node/Express API proxy tier to keep critical third-party API tokens secure on server modules.
- **Continuous Integration Hardening**: Hardening the developer pipeline through syntax validation and pre-deployment linting.

## Expected Milestones
1. **Pillar 1 Transition**: Migration of our client-facing services into isolated Cloud Run containers (Target: September 1).
2. **Key Security Upgrades**: Relocating all credentials into a centralized Secret Vault with automated injection mechanisms (Target: September 15).
3. **Internal Team Retrospective**: Conducting an audit of developer velocity improvements and cloud cost reduction metrics (Target: October 1).

> Note: All implementation teams must strictly adhere to our architectural guidelines: do not introduce unrequested feature scopes, and ensure all interface modifications center around clean layouts and legible typography.`,
      language: "English",
      readingTimeMinutes: 2,
      keyTopics: ["Cloud Containerization", "API Gateways", "CI/CD Pipelines", "Platform Engineering"],
      summary: "This strategic memo outlines initiatives to modernize corporate platform engineering tools by consolidating container frameworks, enforcing server-side API proxies, and hardening CI workflows.",
      confidenceScore: 98
    } as DocumentResult
  },
  {
    id: "sample_receipt",
    name: "Blue Bottle Coffee",
    category: "Financial Receipt",
    mode: "receipt",
    description: "Detailed dining checkout receipt with service tax, subtotal, and individual pricing.",
    svgPreview: `<svg viewBox="0 0 120 160" class="w-full h-full fill-none stroke-current" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="10" width="90" height="140" rx="2" stroke-width="2" stroke-dasharray="3 3" class="text-indigo-200" />
      <circle cx="60" cy="30" r="10" stroke-width="2" class="text-sky-400" />
      <line x1="30" y1="55" x2="90" y2="55" stroke-width="2" class="text-slate-300" />
      <line x1="30" y1="70" x2="70" y2="70" stroke-width="1.5" class="text-slate-300" />
      <line x1="85" y1="70" x2="90" y2="70" stroke-width="1.5" class="text-slate-400" />
      <line x1="30" y1="82" x2="65" y2="82" stroke-width="1.5" class="text-slate-300" />
      <line x1="85" y1="82" x2="90" y2="82" stroke-width="1.5" class="text-slate-400" />
      <line x1="30" y1="94" x2="75" y2="94" stroke-width="1.5" class="text-slate-300" />
      <line x1="85" y1="94" x2="90" y2="94" stroke-width="1.5" class="text-slate-400" />
      <line x1="30" y1="110" x2="90" y2="110" stroke-width="1" stroke-dasharray="2 2" class="text-slate-200" />
      <line x1="30" y1="120" x2="45" y2="120" stroke-width="1.5" class="text-slate-300" />
      <line x1="80" y1="120" x2="90" y2="120" stroke-width="1.5" class="text-slate-800 font-bold" />
      <line x1="30" y1="130" x2="40" y2="130" stroke-width="1.5" class="text-slate-300" />
      <line x1="80" y1="130" x2="90" y2="130" stroke-width="1.5" class="text-slate-800 font-bold" />
    </svg>`,
    result: {
      merchantName: "BLUE BOTTLE COFFEE",
      date: "2026-07-20",
      invoiceNumber: "INV-8854291",
      items: [
        { description: "Hayes Valley Espresso Blend (340g)", quantity: 1, unitPrice: 19.50, amount: 19.50 },
        { description: "Organic Matcha Latte - Large", quantity: 2, unitPrice: 6.75, amount: 13.50 },
        { description: "Liege Waffle with Sea Salt Caramel", quantity: 3, unitPrice: 5.25, amount: 15.75 },
        { description: "Overnight Oats with Chia Seeds", quantity: 1, unitPrice: 7.00, amount: 7.00 }
      ],
      subtotal: 55.75,
      tax: 4.88,
      total: 60.63,
      currency: "$",
      paymentMethod: "Apple Pay (Visa *9942)",
      merchantAddress: "1355 Market St, San Francisco, CA 94103"
    } as ReceiptResult
  },
  {
    id: "sample_card",
    name: "Executive Business Card",
    category: "Professional Contacts",
    mode: "business_card",
    description: "Corporate contact card displaying personal details, email, phone, and role.",
    svgPreview: `<svg viewBox="0 0 120 160" class="w-full h-full fill-none stroke-current" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="30" width="100" height="100" rx="6" stroke-width="2" class="text-indigo-200" />
      <circle cx="30" cy="55" r="8" class="text-indigo-400 fill-indigo-50/20" />
      <line x1="45" y1="52" x2="90" y2="52" stroke-width="3" class="text-slate-800" />
      <line x1="45" y1="60" x2="70" y2="60" stroke-width="2.2" class="text-indigo-600" />
      <line x1="25" y1="80" x2="95" y2="80" stroke-width="1" class="text-slate-200" />
      <rect x="25" y="90" width="10" height="10" rx="2" class="text-slate-300" />
      <line x1="40" y1="95" x2="85" y2="95" stroke-width="1.5" class="text-slate-400" />
      <rect x="25" y="105" width="10" height="10" rx="2" class="text-slate-300" />
      <line x1="40" y1="110" x2="90" y2="110" stroke-width="1.5" class="text-slate-400" />
    </svg>`,
    result: {
      fullName: "Sarah Elizabeth Jenkins",
      jobTitle: "VP of Product Engineering",
      organization: "Antigravity Systems Inc.",
      email: "sarah.jenkins@antigravity.io",
      phone: "+1 (415) 555-8293",
      website: "https://antigravity.io/team",
      address: "100 Pine Street, 14th Floor, San Francisco, CA 94111",
      notes: "LinkedIn: linkedin.com/in/sarah-e-jenkins | Specialization: Full-Stack Web App Systems & Advanced AI Orchestrations"
    } as BusinessCardResult
  },
  {
    id: "sample_table",
    name: "Inventory Sheet",
    category: "Structured Spreadsheet",
    mode: "table",
    description: "Grid layout featuring product names, pricing, unit quantities, and categories.",
    svgPreview: `<svg viewBox="0 0 120 160" class="w-full h-full fill-none stroke-current" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="15" width="100" height="130" rx="3" stroke-width="2" class="text-indigo-200" />
      <line x1="10" y1="35" x2="110" y2="35" stroke-width="2" class="text-slate-300" />
      <line x1="10" y1="55" x2="110" y2="55" stroke-width="1.2" class="text-slate-200" />
      <line x1="10" y1="75" x2="110" y2="75" stroke-width="1.2" class="text-slate-200" />
      <line x1="10" y1="95" x2="110" y2="95" stroke-width="1.2" class="text-slate-200" />
      <line x1="10" y1="115" x2="110" y2="115" stroke-width="1.2" class="text-slate-200" />
      <line x1="40" y1="15" x2="40" y2="145" stroke-width="1.5" class="text-slate-200" />
      <line x1="75" y1="15" x2="75" y2="145" stroke-width="1.5" class="text-slate-200" />
      <circle cx="25" cy="25" r="4" class="text-indigo-400 fill-indigo-50/20" />
      <circle cx="57" cy="25" r="4" class="text-indigo-400 fill-indigo-50/20" />
      <circle cx="92" cy="25" r="4" class="text-indigo-400 fill-indigo-50/20" />
    </svg>`,
    result: {
      tableName: "Platform Resource Directory & Assets",
      headers: ["Asset Name", "Category", "Unit Price", "Quantity In Stock", "Global Priority"],
      rows: [
        ["High-Performance CPU VM", "Compute Engine", "149.99", "35", "CRITICAL"],
        ["NoSQL Database Store (100GB)", "Cloud Datastore", "29.50", "225", "HIGH"],
        ["Encrypted Blob Storage bucket", "Asset Storage", "12.00", "110", "MEDIUM"],
        ["Ingress Load Balancer Router", "Networking Gate", "324.00", "8", "CRITICAL"],
        ["DDoS Firewall Premium Guard", "Network Security", "450.00", "4", "HIGH"],
        ["Global Content Delivery Node", "Edge Network", "75.50", "50", "LOW"]
      ]
    } as TableResult
  }
];
