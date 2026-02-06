import axios from "axios";
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';
import textract from 'textract';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const standardFontDataUrl = pathToFileURL(
  path.join(__dirname, '../node_modules/pdfjs-dist/standard_fonts/')
).href;
const workerSrc = pathToFileURL(
  path.join(__dirname, '../node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs')
).href;

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

// Helper function to extract text from various file types
async function extractTextFromFile(file) {
  const { buffer, mimetype, originalname } = file;

  try {
    switch (mimetype) {
      case 'application/pdf':
        try {
          // Convert Buffer to Uint8Array for pdfjs-dist
          const uint8Array = new Uint8Array(buffer);

          // Configure PDF.js to disable font data URL warnings
          const loadingTask = pdfjsLib.getDocument({
            data: uint8Array,
            disableFontFace: true,
            disableRange: true,
            disableStream: true,
            disableAutoFetch: true,
            verbosity: 0, // Reduce warnings
            standardFontDataUrl
          });

          const pdf = await loadingTask.promise;

          // Check if PDF is password protected
          if (pdf.isEncrypted) {
            throw new Error('PDF is password-protected and cannot be processed');
          }

          const pageTexts = [];

          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            try {
              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();
              const pageText = textContent.items.map(item => item.str).join(' ').trim();
              if (pageText) {
                pageTexts.push(pageText);
              }
            } catch (pageError) {
              console.warn(`Warning: Could not extract text from page ${pageNum}:`, pageError.message);
              // Continue with other pages
            }
          }

          const fullText = pageTexts.join('\n');

          if (!fullText || fullText.trim().length === 0) {
            throw new Error('PDF contains no extractable text. The file may be image-based or corrupted.');
          }

          return fullText;

        } catch (pdfError) {
          // Handle specific PDF.js errors
          if (pdfError.name === 'PasswordException') {
            throw new Error('PDF is password-protected');
          } else if (pdfError.name === 'InvalidPDFException') {
            throw new Error('Invalid or corrupted PDF file');
          } else if (pdfError.name === 'MissingPDFException') {
            throw new Error('PDF file appears to be corrupted');
          } else {
            throw new Error(`PDF parsing failed: ${pdfError.message}`);
          }
        }

      case 'text/plain':
        return buffer.toString('utf-8');

      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        // Use mammoth for DOCX files, textract for DOC files
        if (mimetype.includes('openxmlformats')) {
          const result = await mammoth.extractRawText({ buffer });
          return result.value;
        } else {
          return new Promise((resolve, reject) => {
            textract.fromBufferWithMime(mimetype, buffer, (error, text) => {
              if (error) reject(error);
              else resolve(text || '');
            });
          });
        }

      default:
        throw new Error(`Unsupported file type: ${mimetype}`);
    }
  } catch (error) {
    console.error(`Error extracting text from ${originalname}:`, error);
    throw new Error(`Failed to extract text from ${originalname}: ${error.message}`);
  }
}

export const summarizePDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded. Please select a file to summarize."
      });
    }

    console.log("File received:", {
      size: req.file.size,
      type: req.file.mimetype,
      filename: req.file.originalname
    });

    // Extract text from file (supports multiple formats)
    let extractedText;
    try {
      console.log("Attempting to extract text from file...");
      extractedText = await extractTextFromFile(req.file);
      console.log(`Text extracted successfully, ${extractedText.length} characters`);
    } catch (extractionError) {
      console.error("File extraction error:", extractionError);
      console.error("Error details:", {
        name: extractionError.name,
        message: extractionError.message,
        stack: extractionError.stack
      });
      return res.status(400).json({
        success: false,
        message: "Failed to parse the file. The file may be corrupted, password-protected, or in an unsupported format.",
        details: extractionError.message
      });
    }

    // Validate extracted text
    if (!extractedText || extractedText.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: "PDF contains insufficient text to summarize. Please ensure the PDF has at least 50 characters of readable text."
      });
    }

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: API key not configured"
      });
    }

    // Determine summary mode from request body
    const { mode = "concise" } = req.body;
    const modeInstructions = {
      concise: "Provide a concise summary highlighting the main points and key information.",
      detailed: "Provide a detailed summary covering all important aspects, details, and context.",
      keypoints: "Extract and list the key points in a clear, structured bullet-point format."
    };

    const systemPrompt = modeInstructions[mode] || modeInstructions.concise;

    // Call OpenRouter API
    const aiRes = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `${systemPrompt} Focus on the most important information from the document.`
          },
          {
            role: "user",
            content: `Please summarize the following PDF content:\n\n${extractedText}`
          }
        ],
        max_tokens: 1500,
        temperature: 0.3
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
          "X-Title": "EduMini PDF Summarizer"
        },
        timeout: 60000 // 60 second timeout
      }
    );

    const summary = aiRes.data.choices?.[0]?.message?.content;

    if (!summary) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate summary. Please try again."
      });
    }

    res.json({
      success: true,
      summary: summary.trim(),
      mode,
      originalTextLength: extractedText.length,
      fileName: req.file.originalname
    });

  } catch (error) {
    console.error("PDF SUMMARY ERROR:", error.response?.data || error.message);

    // Handle specific error types
    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({
        success: false,
        message: "Request timeout. The PDF may be too large or the API is slow. Please try with a smaller PDF."
      });
    }

    if (error.response?.status === 401) {
      return res.status(500).json({
        success: false,
        message: "Authentication error. Please check server configuration."
      });
    }

    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: "API rate limit exceeded. Please try again in a moment."
      });
    }

    if (error.response?.status >= 500) {
      return res.status(502).json({
        success: false,
        message: "External API error. Please try again later."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Summarization failed. Please try again.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const summarizeText = async (req, res) => {
  try {
    const { text, mode = "concise" } = req.body;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least 10 characters of text to summarize"
      });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: API key not configured"
      });
    }

    const modeInstructions = {
      concise: "Provide a concise summary highlighting the main points.",
      detailed: "Provide a detailed summary covering all important aspects and details.",
      keypoints: "Extract and list the key points in a structured format."
    };

    const systemPrompt = modeInstructions[mode] || modeInstructions.concise;

    const aiRes = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `${systemPrompt} Keep the summary clear and well-structured.`
          },
          {
            role: "user",
            content: `Please summarize the following text:\n\n${text}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.3
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
          "X-Title": "EduMini Text Summarizer"
        },
        timeout: 30000
      }
    );

    const summary = aiRes.data.choices?.[0]?.message?.content;

    if (!summary) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate summary"
      });
    }

    return res.json({
      success: true,
      summary: summary.trim(),
      mode
    });

  } catch (error) {
    console.error("TEXT SUMMARY ERROR:", error.response?.data || error.message);

    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({
        success: false,
        message: "Request timeout. Please try again."
      });
    }

    if (error.response?.status === 401) {
      return res.status(500).json({
        success: false,
        message: "Authentication error. Please check server configuration."
      });
    }

    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: "API rate limit exceeded. Please try again in a moment."
      });
    }

    if (error.response?.status >= 500) {
      return res.status(502).json({
        success: false,
        message: "External API error. Please try again later."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Summarization failed. Please try again.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
