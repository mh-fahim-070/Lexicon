export type ExtractionMode = "document" | "receipt" | "business_card" | "table";

export interface DocumentResult {
  title: string;
  content: string;
  language: string;
  readingTimeMinutes: number;
  keyTopics: string[];
  summary: string;
  confidenceScore: number;
}

export interface ReceiptItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface ReceiptResult {
  merchantName: string;
  date: string;
  invoiceNumber?: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  paymentMethod?: string;
  merchantAddress?: string;
}

export interface BusinessCardResult {
  fullName: string;
  jobTitle?: string;
  organization?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  notes?: string;
}

export interface TableResult {
  tableName: string;
  headers: string[];
  rows: string[][];
}

export interface FileAsset {
  name: string;
  size: string;
  type: string;
  dataUrl: string; // base64 representation or inline SVG placeholder
}
