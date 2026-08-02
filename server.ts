import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set up JSON body parser with generous limit for image base64 payloads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Google Gen AI client if API key is present
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured in the Secrets panel.");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// 1. Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. OCR and Structured Text Extraction Endpoint
app.post("/api/ocr/analyze", async (req, res) => {
  try {
    const { fileData, mimeType, mode } = req.body;

    if (!fileData || !mimeType || !mode) {
      return res.status(400).json({
        error: "Missing parameters. Required: fileData (base64), mimeType, and mode.",
      });
    }

    const client = getGeminiClient();

    // Prepare image/document payload for the multimodal model
    const filePart = {
      inlineData: {
        mimeType,
        data: fileData,
      },
    };

    let responseSchema: any;
    let systemInstruction = "You are a professional, high-precision computer vision and optical character recognition (OCR) engine. Extract and organize all legible text and structured information with absolute factual accuracy.";

    switch (mode) {
      case "document":
        systemInstruction += " Your task is to perform general document OCR. Extract all written, printed, and handwritten text. Format prose elegantly into readable Markdown (using paragraphs, sections, tables, lists, and bold text). Also perform a meta-analysis to summarize, estimate reading time, detect key topics, and evaluate document legibility.";
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Highly descriptive detected title or a suggested header for the text." },
            content: { type: Type.STRING, description: "The full, raw extracted text formatted cleanly in Markdown (including tables, bullet points, headers, bold text where appropriate)." },
            language: { type: Type.STRING, description: "Detected language of the document (e.g. English, Spanish, Bengali, etc.)." },
            readingTimeMinutes: { type: Type.INTEGER, description: "Estimated time to read the text in minutes." },
            keyTopics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 to 5 key topics, entities, or categories found in the text."
            },
            summary: { type: Type.STRING, description: "A detailed 2-3 sentence summary of the extracted document content." },
            confidenceScore: { type: Type.INTEGER, description: "Estimated OCR confidence score from 0 (very low quality, illegible) to 100 (perfect, high resolution legibility)." }
          },
          required: ["title", "content", "language", "readingTimeMinutes", "keyTopics", "summary", "confidenceScore"]
        };
        break;

      case "receipt":
        systemInstruction += " Your task is to extract detailed billing and transactional data from a receipt or invoice. Capture the merchant, individual purchased items (name, unit price, quantity, total price), financial totals, taxes, date of transaction, and payment details.";
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            merchantName: { type: Type.STRING, description: "Merchant or Business name." },
            date: { type: Type.STRING, description: "Transaction date in standard YYYY-MM-DD or as written if format is unclear." },
            invoiceNumber: { type: Type.STRING, description: "Invoice or receipt serial reference number, if visible." },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING, description: "Detailed item description or product code." },
                  quantity: { type: Type.NUMBER, description: "Quantity purchased (default to 1 if not specified)." },
                  unitPrice: { type: Type.NUMBER, description: "Price per single unit of this item." },
                  amount: { type: Type.NUMBER, description: "Calculated total amount for this line item." }
                },
                required: ["description", "quantity", "unitPrice", "amount"]
              },
              description: "List of itemized purchase items."
            },
            subtotal: { type: Type.NUMBER, description: "Calculated subtotal before taxes, tips, or service charges." },
            tax: { type: Type.NUMBER, description: "Sales tax or VAT charged." },
            total: { type: Type.NUMBER, description: "Grand final total amount charged and paid." },
            currency: { type: Type.STRING, description: "Currency symbol or abbreviation (e.g., $, USD, BDT, EUR)." },
            paymentMethod: { type: Type.STRING, description: "Method of payment (e.g., Credit Card Visa 1234, Cash, Mobile Wallet, unknown)." },
            merchantAddress: { type: Type.STRING, description: "Store physical address or online contact details." }
          },
          required: ["merchantName", "items", "subtotal", "tax", "total", "currency"]
        };
        break;

      case "business_card":
        systemInstruction += " Your task is to scan and parse professional contact information from a business card. Extract names, roles, organizations, and all digital or physical channels of communication.";
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            fullName: { type: Type.STRING, description: "First and last name of the contact." },
            jobTitle: { type: Type.STRING, description: "Professional role or job title (e.g., Principal Engineer, Managing Director)." },
            organization: { type: Type.STRING, description: "Company, organization, or brand name." },
            email: { type: Type.STRING, description: "Contact email address." },
            phone: { type: Type.STRING, description: "Direct telephone or mobile phone number." },
            website: { type: Type.STRING, description: "Corporate or personal landing page URL." },
            address: { type: Type.STRING, description: "Physical business office address." },
            notes: { type: Type.STRING, description: "Company taglines, social profiles (LinkedIn, X, GitHub), certifications, or unique features." }
          },
          required: ["fullName"]
        };
        break;

      case "table":
        systemInstruction += " Your task is to isolate a visual grid, spreadsheet, or table inside the document and transcribe it into ordered headers and rows. Ensure all columns line up perfectly with their corresponding cells.";
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            tableName: { type: Type.STRING, description: "Suggested descriptive name for the parsed grid table." },
            headers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Sequence of column titles."
            },
            rows: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Sequential list of cell strings representing a row."
              },
              description: "Full grid data structured row-by-row."
            }
          },
          required: ["tableName", "headers", "rows"]
        };
        break;

      default:
        return res.status(400).json({ error: `Invalid extraction mode: ${mode}` });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        filePart,
        { text: `Analyze the provided asset and extract the text contents according to the required schema. Ensure absolute accuracy without omissions.` }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.1, // low temperature for precise, non-creative extraction
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({ data: parsedData });

  } catch (error: any) {
    console.error("Error in OCR analysis endpoint:", error);
    return res.status(500).json({
      error: error.message || "An unexpected error occurred during OCR extraction.",
    });
  }
});

// Setup Vite Dev Server / Static Hosting
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running and listening on http://localhost:${PORT}`);
  });
}

startServer();
