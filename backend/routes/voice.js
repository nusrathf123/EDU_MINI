import express from "express";
import multer from "multer";
import {
  convertVoiceToNotes,
  getSupportedFormats
} from "../controllers/voiceController.js";

const router = express.Router();

// Configure multer for audio uploads
const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for audio/video files
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/webm',
      'video/mp4', 'video/avi', 'video/x-msvideo', 'video/quicktime', 'video/x-matroska'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Supported formats: MP3, WAV, M4A, MP4, WebM, AVI, MOV, MKV`), false);
    }
  }
});

// Voice-to-notes conversion
router.post('/convert', audioUpload.single('audio'), convertVoiceToNotes);

// Get supported audio formats
router.get('/formats', getSupportedFormats);

export default router;
