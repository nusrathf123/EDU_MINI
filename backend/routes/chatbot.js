import express from "express";
import {
  resolveDoubt,
  quickAnswer,
  getStudyTips
} from "../controllers/chatbotController.js";

const router = express.Router();

// Main doubt resolution endpoint
router.post('/resolve', resolveDoubt);

// Quick answer for simple questions
router.post('/quick-answer', quickAnswer);

// Study tips and resources
router.post('/study-tips', getStudyTips);

export default router;
