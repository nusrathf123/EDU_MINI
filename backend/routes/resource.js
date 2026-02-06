import express from "express";
import { findResources, getResourceSuggestions } from "../controllers/resourceController.js";

const router = express.Router();

// Find educational resources
router.post("/find", findResources);

// Get resource suggestions (subjects, universities, etc.)
router.get("/suggestions", getResourceSuggestions);

export default router;
