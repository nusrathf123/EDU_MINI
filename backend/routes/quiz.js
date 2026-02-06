import express from "express";
import multer from "multer";
import { generateQuiz, submitQuiz } from "../controllers/quizController.js";

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for documents
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-powerpoint',
      'application/rtf',
      'application/vnd.oasis.opendocument.text'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type. Supported formats: PDF, TXT, DOC, DOCX, PPT, PPTX, RTF, ODT`), false);
    }
  }
});

// Generate quiz from PDF or text
router.post('/generate', upload.single('file'), generateQuiz);

// Submit quiz answers
router.post('/submit', submitQuiz);

export default router;
