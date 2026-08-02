# Lexicon Vision

### Computer Vision & Document Intelligence

Lexicon Vision is a full-stack **Computer Vision and Document Intelligence platform** designed to transform images and documents into clean, structured, and usable information.

It supports multiple document types—including general documents, receipts, business cards, and spreadsheets—and provides specialized extraction workflows for each format.

---

## ✨ Features

### 📄 General Document Extraction

Extract meaningful content from documents, including:

* Clean prose
* Paragraphs
* Headings and outlines
* Structured textual content

### 🧾 Receipt & Invoice Analysis

Automatically extract billing information and transaction details from receipts and invoices.

* Merchant information
* Transaction details
* Items and quantities
* Prices
* Billing data
* Structured output

### 💼 Business Card Intelligence

Extract professional contact information from business cards.

* Names
* Job titles
* Company names
* Email addresses
* Phone numbers
* Contact information

### 📊 Spreadsheet & Table Extraction

Convert tables and spreadsheet-like layouts into editable structured data.

* Detect tabular regions
* Preserve row and column structure
* Extract lists
* Convert visual tables into editable grids

---

## 🧠 Document Intelligence Workflow

Lexicon Vision follows a document-to-structured-data pipeline:

```text
                    ┌──────────────────────┐
                    │   Source Document    │
                    │                      │
                    │ JPEG / PNG / WEBP    │
                    │ PDF                  │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  Document Analysis   │
                    │                      │
                    │ Computer Vision      │
                    │ OCR / Layout Analysis│
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  Document Type       │
                    │     Detection        │
                    └──────────┬───────────┘
                               │
             ┌─────────────────┼─────────────────┐
             ▼                 ▼                 ▼
       General Doc        Receipt/Invoice   Business Card
             │                 │                 │
             └─────────────────┼─────────────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Structured Output    │
                    │                      │
                    │ Text / JSON / Table  │
                    └──────────────────────┘
```

---

## 🚀 Supported Extraction Targets

| Extraction Target    | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| 📄 General Document  | Extract clean prose, paragraphs, and outlines        |
| 🧾 Receipt / Invoice | Parse billing transactions and line items            |
| 💼 Business Card     | Retrieve emails, phones, names, and job titles       |
| 📊 Spreadsheet Table | Convert visual tables into editable structured grids |

---

## 📥 Supported Input Formats

Lexicon Vision supports:

* **JPEG**
* **PNG**
* **WEBP**
* **PDF**

Users can either drag and drop a document into the application or select a file manually.

---

## 🧪 Test Sandbox

Lexicon Vision includes pre-built demo documents so users can test the extraction pipeline without uploading their own files.

### Corporate Document

**Business Strategy Memo**

Demonstrates general document and structured text extraction.

### Financial Receipt

**Blue Bottle Coffee**

Demonstrates receipt and transaction extraction.

### Professional Contacts

**Executive Business Card**

Demonstrates contact and professional information extraction.

### Structured Spreadsheet

**Inventory Sheet**

Demonstrates table and structured-grid extraction.

---

## 🖥️ Application Interface

The application is divided into two primary stages:

### Source Document

Upload or drag and drop a document into the source stage.

```text
┌─────────────────────────────────────────┐
│             Source Document             │
│                                         │
│       Drag & Drop Document Here         │
│                                         │
│              Choose File                │
│                                         │
│          Try Demo Samples               │
└─────────────────────────────────────────┘
```

### OCR Analysis Output

After processing, the extracted information is displayed in a structured output interface.

```text
┌─────────────────────────────────────────┐
│            OCR Analysis Output          │
│                                         │
│  Extracted Text                         │
│  ─────────────────────────────────────  │
│  Structured document content...         │
│                                         │
│  Tables / Metadata / Entities           │
│  ─────────────────────────────────────  │
│  Structured extraction results...       │
└─────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

The project is built as a modern full-stack TypeScript application.

### Frontend

* TypeScript
* React
* Vite
* Modern component-based UI
* Responsive interface

### Backend

* Node.js
* TypeScript
* REST API
* `server.ts`

### AI / Computer Vision

The platform is designed around modern document intelligence and computer vision workflows, including:

* OCR
* Document understanding
* Layout analysis
* Text extraction
* Table extraction
* Structured information extraction
* Document classification

---

## 📁 Project Structure

```text
Lexicon/
│
├── assets/
│   └── .aistudio
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── ...
│
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## ⚙️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/mh-fahim-070/Lexicon.git
```

```bash
cd Lexicon
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file from the provided example:

```bash
cp .env.example .env
```

Then configure the required environment variables.

```env
# Add your required API keys and configuration here
```

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available through the local development URL shown in your terminal.

---

## 🔍 Example Use Cases

### Business Documents

Extract important information from:

* Strategy documents
* Reports
* Memos
* Contracts
* Internal documentation

### Financial Documents

Automate data extraction from:

* Receipts
* Invoices
* Purchase records
* Billing documents

### Professional Networking

Extract contact information from:

* Business cards
* Professional profiles
* Contact documents

### Operations & Inventory

Convert visual tables into structured data for:

* Inventory management
* Product lists
* Data entry
* Operational workflows

---

## 🎯 Why Lexicon Vision?

Traditional OCR systems often focus only on converting images into text.

Lexicon Vision takes a more structured approach:

```text
Image / PDF
     ↓
OCR
     ↓
Document Understanding
     ↓
Layout Detection
     ↓
Content Classification
     ↓
Information Extraction
     ↓
Structured Data
```

This makes extracted information more useful for downstream applications, APIs, databases, analytics, and automation workflows.

---

## 🧩 Core Capabilities

* [x] Multi-format document upload
* [x] Drag-and-drop document input
* [x] Image processing
* [x] PDF support
* [x] OCR analysis
* [x] General document extraction
* [x] Receipt / invoice extraction
* [x] Business card extraction
* [x] Spreadsheet/table extraction
* [x] Structured extraction output
* [x] Demo sandbox documents
* [x] Editable tabular output

---

## 🔮 Future Improvements

Potential future enhancements include:

* [ ] Multi-language OCR
* [ ] Handwriting recognition
* [ ] Advanced table reconstruction
* [ ] Document classification models
* [ ] Batch document processing
* [ ] Export to JSON
* [ ] Export to CSV / Excel
* [ ] Search across processed documents
* [ ] Document history
* [ ] AI-powered document summarization
* [ ] Entity extraction
* [ ] Confidence scoring
* [ ] API access for external applications
* [ ] Cloud storage integration
* [ ] Authentication and user workspaces

---

## 📌 Project Status

**Version:** `v4.2`

**Status:** Active Development

Lexicon Vision is being developed as a modern **Computer Vision & Document Intelligence** platform for extracting meaningful structured information from real-world documents.

---

## 👨‍💻 Author

**Mostahid Hasan Fahim**

AI/ML Engineer | Full-Stack Engineer | LLM & Computer Vision

* GitHub: `@mh-fahim-070`
* LinkedIn: `mostahidhasan`
* Email: `mostahidhasan15@gmail.com`

---

## ⭐ Support

If you find Lexicon Vision useful or interesting, consider giving the repository a ⭐ on GitHub.

---

## 📄 License

This project is currently under active development. Add your preferred license here before distributing the project publicly.
