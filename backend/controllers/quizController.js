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

// Helper function to divide content into sections for comprehensive coverage
function divideContentIntoSections(content, targetQuestions) {
  const sections = [];
  const words = content.split(/\s+/);

  // Calculate section size based on target questions (roughly 3-4 questions per major section)
  const sectionSize = Math.max(200, Math.floor(words.length / Math.max(3, targetQuestions / 3)));

  for (let i = 0; i < words.length; i += sectionSize) {
    const sectionWords = words.slice(i, i + sectionSize);
    const sectionText = sectionWords.join(' ');

    // Only include sections with substantial content
    if (sectionText.length > 100) {
      sections.push(sectionText);
    }
  }

  // Ensure we have at least some sections
  if (sections.length === 0) {
    // Fallback: split by paragraphs or sentences
    const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim().length > 50);
    if (paragraphs.length > 0) {
      return paragraphs.slice(0, Math.min(targetQuestions, paragraphs.length));
    }
    // Final fallback: split by sentences
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
    return sentences.slice(0, Math.min(targetQuestions, sentences.length));
  }

  return sections.slice(0, Math.min(targetQuestions, sections.length));
}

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
              if (pageText.length > 50) {
                pageTexts.push(pageText);
              }
            } catch (pageError) {
              console.warn(`Warning: Could not extract text from page ${pageNum}:`, pageError.message);
              // Continue with other pages
            }
          }

          const fullText = pageTexts.join('\n\n');

          if (!fullText || fullText.trim().length === 0) {
            throw new Error('PDF contains no extractable text. The file may be image-based or corrupted.');
          }

          return {
            text: fullText,
            pageCount: pdf.numPages,
            type: 'pdf'
          };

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
        const plainText = buffer.toString('utf-8');
        return {
          text: plainText,
          pageCount: 1,
          type: 'text'
        };

      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        // Use mammoth for DOCX files, textract for DOC files
        let docText;
        if (mimetype.includes('openxmlformats')) {
          const result = await mammoth.extractRawText({ buffer });
          docText = result.value;
        } else {
          docText = await new Promise((resolve, reject) => {
            textract.fromBufferWithMime(mimetype, buffer, (error, text) => {
              if (error) reject(error);
              else resolve(text || '');
            });
          });
        }

        return {
          text: docText,
          pageCount: Math.max(1, Math.ceil(docText.length / 2000)), // Estimate pages based on content
          type: 'document'
        };

      case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      case 'application/vnd.ms-powerpoint':
        const pptText = await new Promise((resolve, reject) => {
          textract.fromBufferWithMime(mimetype, buffer, (error, text) => {
            if (error) reject(error);
            else resolve(text || '');
          });
        });
        return {
          text: pptText,
          pageCount: Math.max(1, Math.ceil(pptText.length / 1500)), // Estimate pages based on content
          type: 'presentation'
        };

      case 'application/rtf':
      case 'application/vnd.oasis.opendocument.text':
        const rtfText = await new Promise((resolve, reject) => {
          textract.fromBufferWithMime(mimetype, buffer, (error, text) => {
            if (error) reject(error);
            else resolve(text || '');
          });
        });
        return {
          text: rtfText,
          pageCount: Math.max(1, Math.ceil(rtfText.length / 2000)), // Estimate pages based on content
          type: 'document'
        };

      default:
        throw new Error(`Unsupported file type: ${mimetype}`);
    }
  } catch (error) {
    console.error(`Error extracting text from ${originalname}:`, error);
    throw new Error(`Failed to extract text from ${originalname}: ${error.message}`);
  }
}

// Helper function to parse structured text when JSON fails
function parseStructuredText(text) {
  const questions = [];
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  let currentQuestion = null;

  for (const line of lines) {
    // Look for question patterns
    if (line.match(/^\d+\.|\*\*Q\d+\*\*|^Question\s*\d+/i)) {
      if (currentQuestion && currentQuestion.question && currentQuestion.options.length >= 2) {
        questions.push(currentQuestion);
      }

      currentQuestion = {
        question: '',
        options: [],
        correctAnswer: 0
      };

      // Extract question text
      currentQuestion.question = line.replace(/^\d+\.\s*|\*\*.*?\*\*\s*/gi, '').trim();
    }
    // Look for option patterns (A, B, C, D or 1, 2, 3, 4)
    else if (line.match(/^[A-D]\.|^[1-4]\./i) && currentQuestion) {
      const optionText = line.replace(/^[A-D]\.\s*|^[1-4]\.\s*/i, '').trim();
      currentQuestion.options.push(optionText);

      // Check for correct answer indicator
      if (line.includes('(correct)') || line.includes('(answer)') || line.includes('✓')) {
        currentQuestion.correctAnswer = currentQuestion.options.length - 1;
      }
    }
  }

  // Add the last question if complete
  if (currentQuestion && currentQuestion.question && currentQuestion.options.length >= 2) {
    questions.push(currentQuestion);
  }

  return questions.length > 0 ? questions : null;
}

// Helper function to normalize question format
function normalizeQuestion(q, index) {
  // Handle different possible formats from AI
  let question = q.question || q.text || q.prompt || '';
  let options = q.options || q.choices || q.answers || [];
  let correctAnswer = q.correctAnswer || q.answer || q.correct || 0;

  // Convert letter answers to numbers
  if (typeof correctAnswer === 'string') {
    const letterToIndex = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
    correctAnswer = letterToIndex[correctAnswer] ?? parseInt(correctAnswer) ?? 0;
  }

  // Ensure options is an array of 4 strings
  if (!Array.isArray(options)) {
    options = [options].filter(Boolean);
  }

  // Pad options to 4 if necessary
  while (options.length < 4) {
    options.push(`Option ${options.length + 1}`);
  }

  // Trim to 4 options max
  options = options.slice(0, 4);

  // Ensure correctAnswer is valid
  if (typeof correctAnswer !== 'number' || correctAnswer < 0 || correctAnswer >= options.length) {
    console.warn(`Invalid correctAnswer for question ${index}:`, correctAnswer, '- defaulting to 0');
    correctAnswer = 0;
  }

  return {
    question: String(question).trim(),
    options: options.map(opt => String(opt).trim()),
    correctAnswer: correctAnswer
  };
}

export const generateQuiz = async (req, res) => {
  try {
    let extractedText = "";

    // Handle file upload (multiple formats supported)
    let fileMetadata = null;
    if (req.file) {
      console.log(`Processing ${req.file.originalname} for comprehensive quiz generation...`);

      // Extract text using the helper function
      const extractionResult = await extractTextFromFile(req.file);
      extractedText = extractionResult.text;
      fileMetadata = extractionResult;
      console.log(`Extracted text from ${req.file.originalname}, total length: ${extractedText.length} characters, ${extractionResult.pageCount} pages`);
    }
    // Handle text input
    else if (req.body.text) {
      extractedText = req.body.text;
    }
    else {
      return res.status(400).json({
        success: false,
        message: "Please provide either a PDF file or text content"
      });
    }

    // Validate extracted text
    if (!extractedText || extractedText.trim().length < 100) {
      return res.status(400).json({
        success: false,
        message: "Content is too short. Please provide at least 100 characters of readable text."
      });
    }

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: API key not configured"
      });
    }

    // Calculate optimal number of questions based on content
    const contentLength = extractedText.length;
    const wordCount = extractedText.split(/\s+/).length;

    // Dynamic question calculation: 30-50 questions max based on content size
    let optimalQuestions;

    if (req.file && fileMetadata) {
      // For files with page count: Base on page count and content density
      const pageCount = fileMetadata.pageCount;
      const contentDensity = wordCount / Math.max(pageCount, 1);
      if (pageCount <= 5) {
        optimalQuestions = Math.min(15, Math.max(5, Math.floor(contentDensity / 50)));
      } else if (pageCount <= 20) {
        optimalQuestions = Math.min(30, Math.max(10, Math.floor(contentDensity / 40)));
      } else {
        optimalQuestions = Math.min(50, Math.max(15, Math.floor(contentDensity / 35)));
      }
    } else {
      // For text input: Base on word count
      if (wordCount < 500) {
        optimalQuestions = Math.min(10, Math.max(3, Math.floor(wordCount / 50)));
      } else if (wordCount < 2000) {
        optimalQuestions = Math.min(25, Math.max(8, Math.floor(wordCount / 80)));
      } else {
        optimalQuestions = Math.min(50, Math.max(15, Math.floor(wordCount / 70)));
      }
    }

    // Allow user override but cap at reasonable limits
    const userRequested = parseInt(req.body.numQuestions) || 0;
    const numQuestions = userRequested > 0 ? Math.min(50, Math.max(3, userRequested)) : optimalQuestions;

    const { difficulty = "medium", mode = "interactive" } = req.body;

    console.log(`Generating ${numQuestions} questions (optimal: ${optimalQuestions}) from ${wordCount} words, ${contentLength} characters`);

    // Divide content into sections for comprehensive coverage
    const sections = divideContentIntoSections(extractedText, numQuestions);
    console.log(`Divided content into ${sections.length} sections for comprehensive coverage`);

    // Generate quiz using AI with comprehensive coverage instructions
    const aiRes = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an expert educator creating comprehensive multiple choice questions.

IMPORTANT: You must return ONLY a valid JSON array. No explanations, no markdown, just pure JSON.

Format: [{"question": "Question text here?", "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"], "correctAnswer": 0}, ...]

Requirements:
- Generate EXACTLY ${numQuestions} questions
- Each question must have exactly 4 options labeled A, B, C, D
- correctAnswer must be a number (0-3) indicating the correct option index
- Questions must cover ALL topics from the ENTIRE provided content
- Distribute questions across different sections for comprehensive coverage
- Difficulty: ${difficulty}
- Focus on understanding, not just memorization

Return ONLY the JSON array, nothing else.`
          },
          {
            role: "user",
            content: `Create ${numQuestions} multiple choice questions covering ALL topics from this content. Each question needs 4 options (A, B, C, D) and indicate the correct answer as a number (0-3).

Content sections:
${sections.join('\n\n---SECTION BREAK---\n\n')}

Return ONLY a JSON array in this exact format:
[{"question": "Question text?", "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"], "correctAnswer": 0}]`
          }
        ],
        max_tokens: 4000,
        temperature: 0.4
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "http://localhost:5000",
          "X-Title": "EduMini Quiz Generator"
        },
        timeout: 30000
      }
    );

    const aiResponse = aiRes.data.choices?.[0]?.message?.content;

    if (!aiResponse) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate quiz. Please try again."
      });
    }

    // Debug: Log the raw AI response
    console.log("Raw AI Response:", aiResponse);

    // Parse the AI response to extract questions with enhanced error handling
    let questions;
    try {
      console.log("AI Response preview:", aiResponse.substring(0, 300) + "...");

      let jsonString = aiResponse.trim();

      // Remove markdown code blocks and common prefixes/suffixes
      jsonString = jsonString.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '');
      jsonString = jsonString.replace(/```\s*/gi, '');
      jsonString = jsonString.replace(/^Here are.*?:\s*/i, '');
      jsonString = jsonString.replace(/^Here is.*?:\s*/i, '');
      jsonString = jsonString.replace(/^Questions?:\s*/i, '');
      jsonString = jsonString.replace(/\s*That covers.*$/i, '');
      jsonString = jsonString.replace(/\s*These questions.*$/i, '');

      console.log("Cleaned response:", jsonString.substring(0, 200) + "...");

      // Multiple strategies to extract and parse JSON
      let parsedData = null;

      // Strategy 1: Direct JSON parse
      try {
        parsedData = JSON.parse(jsonString);
        console.log("Strategy 1 succeeded: Direct JSON parse");
      } catch (e1) {
        console.log("Strategy 1 failed, trying Strategy 2...");

        // Strategy 2: Extract JSON array
        const jsonMatches = jsonString.match(/\[[\s\S]*?\](?=\s*$|\s*\n)/g);
        if (jsonMatches && jsonMatches.length > 0) {
          const longestMatch = jsonMatches.reduce((longest, current) =>
            current.length > longest.length ? current : longest
          );

          try {
            parsedData = JSON.parse(longestMatch);
            console.log("Strategy 2 succeeded: JSON array extraction");
          } catch (e2) {
            console.log("Strategy 2 failed, trying Strategy 3...");

            // Strategy 3: Find and parse individual question objects
            const questionMatches = jsonString.match(/\{\s*"question"\s*:\s*[^}]*\}/g);
            if (questionMatches && questionMatches.length > 0) {
              try {
                const questionsArray = questionMatches.map(match => JSON.parse(match));
                parsedData = questionsArray;
                console.log("Strategy 3 succeeded: Individual question parsing");
              } catch (e3) {
                console.log("Strategy 3 failed, trying Strategy 4...");

                // Strategy 4: Manual parsing of structured text
                parsedData = parseStructuredText(jsonString);
                console.log("Strategy 4: Manual text parsing");
              }
            }
          }
        }
      }

      // Handle different response formats
      if (parsedData && typeof parsedData === 'object' && !Array.isArray(parsedData)) {
        if (parsedData.questions && Array.isArray(parsedData.questions)) {
          questions = parsedData.questions;
        } else if (parsedData.quiz && Array.isArray(parsedData.quiz)) {
          questions = parsedData.quiz;
        } else {
          // Single question object
          questions = [parsedData];
        }
      } else if (Array.isArray(parsedData)) {
        questions = parsedData;
      } else {
        throw new Error("Unable to extract questions array from response");
      }

      // Validate and clean questions
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("No valid questions found in response");
      }

      questions = questions.slice(0, numQuestions).map((q, index) => {
        // Normalize question format
        const normalizedQuestion = normalizeQuestion(q, index);
        return {
          id: index + 1,
          ...normalizedQuestion,
          userAnswer: null
        };
      });

      console.log(`Successfully parsed ${questions.length} questions`);

    } catch (parseError) {
      console.error("Quiz parsing error:", parseError);
      console.error("Raw AI response:", aiResponse);

      // FALLBACK: Generate basic questions manually if AI parsing fails
      console.log("Attempting fallback question generation...");

      try {
        const fallbackQuestions = generateFallbackQuestions(extractedText, numQuestions, difficulty);

        if (fallbackQuestions && fallbackQuestions.length > 0) {
          console.log(`Fallback generated ${fallbackQuestions.length} questions`);

          return res.json({
            success: true,
            quiz: {
              id: Date.now().toString(),
              title: req.file ? req.file.originalname : "Generated Quiz (Fallback)",
              questions: fallbackQuestions,
              totalQuestions: fallbackQuestions.length,
              difficulty: difficulty,
              createdAt: new Date().toISOString(),
              generatedBy: "fallback" // Indicate this was generated by fallback
            },
            message: `Quiz generated using fallback method (${fallbackQuestions.length} questions). The AI response wasn't parseable, but we created questions from your content.`
          });
        }
      } catch (fallbackError) {
        console.error("Fallback generation also failed:", fallbackError);
      }

      // If everything fails, return the original error
      return res.status(500).json({
        success: false,
        message: "Quiz generation failed completely. Please try with different content or contact support if the issue persists.",
        details: process.env.NODE_ENV === 'development' ? `AI Response preview: ${aiResponse.substring(0, 200)}...` : undefined
      });
    }

    res.json({
      success: true,
      quiz: {
        id: Date.now().toString(),
        title: req.file ? req.file.originalname : "Custom Quiz",
        questions: questions,
        totalQuestions: questions.length,
        difficulty: difficulty,
        createdAt: new Date().toISOString()
      },
      message: `Successfully generated ${questions.length} quiz questions!`
    });

  } catch (error) {
    console.error("QUIZ GENERATION ERROR:", error.response?.data || error.message);

    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({
        success: false,
        message: "Request timeout. The content may be too large. Please try with shorter text or fewer pages."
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
      message: "Quiz generation failed. Please try again.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quiz submission data"
      });
    }

    // Here you could save quiz results to database
    // For now, we'll just calculate the score

    let correctAnswers = 0;
    const results = answers.map((answer, index) => {
      const isCorrect = answer.userAnswer === answer.correctAnswer;
      if (isCorrect) correctAnswers++;

      return {
        questionId: answer.id,
        userAnswer: answer.userAnswer,
        correctAnswer: answer.correctAnswer,
        isCorrect: isCorrect
      };
    });

    const score = Math.round((correctAnswers / answers.length) * 100);

    res.json({
      success: true,
      results: {
        quizId: quizId,
        totalQuestions: answers.length,
        correctAnswers: correctAnswers,
        score: score,
        percentage: `${score}%`,
        details: results,
        completedAt: new Date().toISOString()
      },
      message: `Quiz completed! You scored ${score}%`
    });

  } catch (error) {
    console.error("QUIZ SUBMISSION ERROR:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to process quiz submission",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Fallback question generation when AI fails
function generateFallbackQuestions(content, numQuestions, difficulty) {
  const questions = [];
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);

  if (sentences.length < 3) {
    throw new Error("Content too short for fallback question generation");
  }

  // Difficulty-based question templates
  const templates = {
    easy: [
      { template: "What is {topic}?", type: "definition" },
      { template: "Which of the following is {topic}?", type: "identification" },
      { template: "What does {topic} refer to?", type: "reference" }
    ],
    medium: [
      { template: "How does {topic} work?", type: "process" },
      { template: "What is the purpose of {topic}?", type: "purpose" },
      { template: "Which statement about {topic} is correct?", type: "analysis" }
    ],
    hard: [
      { template: "What are the implications of {topic}?", type: "implication" },
      { template: "Critically evaluate {topic}", type: "evaluation" },
      { template: "Compare {topic} with related concepts", type: "comparison" }
    ]
  };

  const questionTemplates = templates[difficulty] || templates.medium;

  for (let i = 0; i < Math.min(numQuestions, sentences.length - 2, 50); i++) {
    const sentenceIndex = Math.floor((i / numQuestions) * sentences.length);
    const sentence = sentences[sentenceIndex].trim();

    if (sentence.length < 30) continue;

    // Extract potential topic from sentence (simplified approach)
    const words = sentence.split(/\s+/).filter(word => word.length > 3);
    const topic = words[Math.floor(words.length / 2)] || words[0] || "the concept";

    const template = questionTemplates[i % questionTemplates.length];

    // Generate question
    const question = template.template.replace('{topic}', topic);

    // Generate options (simplified approach)
    const options = [
      sentence.substring(0, Math.min(60, sentence.length)) + (sentence.length > 60 ? "..." : ""),
      `A related aspect of ${topic}`,
      `An example involving ${topic}`,
      `The opposite of ${topic}`
    ];

    questions.push({
      id: i + 1,
      question: question,
      options: options,
      correctAnswer: 0, // Default to first option as "correct"
      userAnswer: null
    });
  }

  return questions.length > 0 ? questions : null;
}
