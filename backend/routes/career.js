import express from "express";
import multer from "multer";
import {
  getCareerGuidance,
  analyzeResume,
  getInterviewPrep,
  assessSkills
} from "../controllers/careerController.js";

const router = express.Router();

// Configure multer for resume uploads
const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for resumes
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type. Supported formats: PDF, TXT, DOC, DOCX`), false);
    }
  }
});

// Career guidance and recommendations
router.post('/guidance', getCareerGuidance);

// Resume analysis and improvement suggestions
router.post('/resume-analyze', resumeUpload.single('resume'), analyzeResume);

// Interview preparation
router.post('/interview-prep', getInterviewPrep);

// Skills assessment and gap analysis
router.post('/skills-assessment', assessSkills);

export default router;
