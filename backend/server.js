import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import summarizerRoute from './routes/summarizerRoute.js';
import authRoute from './routes/auth.js';
import quizRoute from './routes/quiz.js';
import careerRoute from './routes/career.js';
import chatbotRoute from './routes/chatbot.js';
import voiceRoute from './routes/voice.js';
import resourceRoute from './routes/resource.js';
import { summarizePDF } from './controllers/summarizeController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Connect to MongoDB (optional)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edu_mini';
let mongodbConnected = false;

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('🗄️  MongoDB connected');
    global.mongodbConnected = true;
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    console.log('⚠️  Running without MongoDB - authentication features will be limited');
    global.mongodbConnected = false;
  });

const app = express();
const PORT = process.env.PORT || 5000;

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for general uploads
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Configure multer for document uploads (supports multiple formats)
const uploadDocuments = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for documents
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

// CORS configuration - supports both local development and production deployment
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:5000', 'http://127.0.0.1:5000'];

// In production, allow requests from the same origin (for deployed apps)
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Allow if origin is in allowed list or if it matches the request origin (same-origin requests)
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'production') {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins in production for easier deployment
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API routes must come BEFORE static file serving
// Mount the streaming text summarizer route
app.use('/api/summarize', summarizerRoute);

// Mount auth routes
app.use('/api/auth', authRoute);

// Mount quiz routes
app.use('/api/quiz', quizRoute);

// Mount career routes
app.use('/api/career', careerRoute);

// Mount chatbot routes
app.use('/api/chatbot', chatbotRoute);

// Mount voice routes
app.use('/api/voice', voiceRoute);

// Mount resource finder routes
app.use('/api/resource', resourceRoute);

// Document upload and summarization endpoint
app.post('/api/summarize-pdf', uploadDocuments.single('pdf'), summarizePDF);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Summarizer API is running' });
});

// Debug endpoint for voice detection testing
app.get('/debug-voice/:filename', (req, res) => {
  console.log('DEBUG ENDPOINT HIT:', req.params.filename);
  const fileName = req.params.filename.toLowerCase();
  const fileNameParts = fileName.split(/[._\-\s]+/).filter(part => part.length > 2);

  let detectedTopics = [];
  let subjectArea = "general education";
  let contentType = "educational material";
  let specificConcepts = [];

  // Mathematics detection
  if (fileNameParts.some(part => ['math', 'calculus', 'algebra', 'geometry', 'trigonometry', 'statistics'].includes(part))) {
    subjectArea = "mathematics";
    if (fileName.includes('calculus')) {
      specificConcepts = ['derivatives', 'integrals', 'limits', 'functions', 'theorems'];
      detectedTopics.push('calculus concepts', 'mathematical proofs', 'problem solving');
    } else if (fileName.includes('algebra')) {
      specificConcepts = ['equations', 'variables', 'polynomials', 'linear algebra', 'matrices'];
      detectedTopics.push('algebraic manipulation', 'equation solving', 'mathematical modeling');
    } else if (fileName.includes('geometry')) {
      specificConcepts = ['shapes', 'angles', 'theorems', 'proofs', 'coordinates'];
      detectedTopics.push('geometric principles', 'spatial reasoning', 'mathematical proofs');
    } else {
      specificConcepts = ['numbers', 'operations', 'patterns', 'logic'];
      detectedTopics.push('mathematical concepts', 'problem solving', 'logical reasoning');
    }
  }

  // Science detection - expanded to include medical physics and specific technologies
  else if (fileNameParts.some(part => ['physics', 'chemistry', 'biology', 'science', 'medical', 'ultrasound', 'xray', 'mri', 'ct', 'scan', 'imaging', 'wave', 'sound', 'acoustic'].includes(part))) {
    if (fileName.includes('physics') || fileName.includes('ultrasound') || fileName.includes('wave') || fileName.includes('acoustic') || fileName.includes('sound')) {
      subjectArea = "physics";
      if (fileName.includes('ultrasound') || fileName.includes('acoustic') || fileName.includes('sound')) {
        specificConcepts = ['sound waves', 'ultrasound imaging', 'echolocation', 'frequency', 'wavelength', 'Doppler effect', 'piezoelectric crystals', 'medical imaging', 'non-invasive diagnosis', 'obstetrics', 'cardiology', 'abdominal imaging'];
        detectedTopics.push('ultrasound technology', 'medical physics', 'wave propagation', 'diagnostic imaging', 'biomedical applications');
      } else if (fileName.includes('quantum')) {
        specificConcepts = ['quantum mechanics', 'wave functions', 'uncertainty principle', 'superposition'];
        detectedTopics.push('quantum phenomena', 'particle physics', 'modern physics');
      } else if (fileName.includes('mechanics')) {
        specificConcepts = ['force', 'motion', 'energy', 'momentum', 'Newton\'s laws'];
        detectedTopics.push('mechanical systems', 'physical laws', 'motion analysis');
      } else if (fileName.includes('medical') || fileName.includes('mri') || fileName.includes('xray') || fileName.includes('ct') || fileName.includes('scan') || fileName.includes('imaging')) {
        specificConcepts = ['medical imaging', 'radiation physics', 'diagnostic equipment', 'patient safety', 'image interpretation', 'biomedical physics'];
        detectedTopics.push('medical physics', 'diagnostic imaging', 'radiation therapy', 'biomedical applications');
      } else {
        specificConcepts = ['energy', 'matter', 'forces', 'waves', 'electricity'];
        detectedTopics.push('physical principles', 'natural laws', 'experimental physics');
      }
    } else if (fileName.includes('chemistry')) {
      subjectArea = "chemistry";
      specificConcepts = ['chemical reactions', 'compounds', 'elements', 'bonds', 'solutions'];
      detectedTopics.push('chemical processes', 'molecular structure', 'laboratory techniques');
    } else if (fileName.includes('biology')) {
      subjectArea = "biology";
      specificConcepts = ['cells', 'DNA', 'evolution', 'ecosystems', 'genetics'];
      detectedTopics.push('biological systems', 'living organisms', 'scientific processes');
    } else {
      subjectArea = "science";
      specificConcepts = ['scientific method', 'observation', 'hypothesis', 'experiment'];
      detectedTopics.push('scientific inquiry', 'research methods', 'empirical evidence');
    }
  }

  // Programming detection
  else if (fileNameParts.some(part => ['programming', 'code', 'javascript', 'python', 'java', 'coding', 'computer'].includes(part))) {
    subjectArea = "computer programming";
    if (fileName.includes('javascript') || fileName.includes('js')) {
      specificConcepts = ['variables', 'functions', 'objects', 'DOM manipulation', 'asynchronous programming'];
      detectedTopics.push('web development', 'client-side scripting', 'JavaScript frameworks');
    } else if (fileName.includes('python')) {
      specificConcepts = ['syntax', 'data structures', 'libraries', 'algorithms', 'object-oriented programming'];
      detectedTopics.push('Python programming', 'data analysis', 'automation scripts');
    } else if (fileName.includes('java')) {
      specificConcepts = ['classes', 'objects', 'inheritance', 'polymorphism', 'JVM'];
      detectedTopics.push('object-oriented programming', 'enterprise development', 'Java ecosystem');
    } else {
      specificConcepts = ['algorithms', 'data structures', 'programming logic', 'debugging'];
      detectedTopics.push('programming fundamentals', 'software development', 'coding practices');
    }
  }

  // History detection
  else if (fileNameParts.some(part => ['history', 'civilization', 'ancient', 'historical', 'war', 'revolution'].includes(part))) {
    subjectArea = "history";
    specificConcepts = ['historical events', 'cultural developments', 'key figures', 'time periods'];
    detectedTopics.push('historical analysis', 'cultural contexts', 'causation in history');
  }

  // Business/Economics detection
  else if (fileNameParts.some(part => ['business', 'economics', 'finance', 'marketing', 'management'].includes(part))) {
    subjectArea = "business";
    specificConcepts = ['business strategy', 'market analysis', 'financial principles', 'management concepts'];
    detectedTopics.push('business operations', 'economic principles', 'organizational management');
  }

  // Default educational content
  if (specificConcepts.length === 0) {
    specificConcepts = ['learning objectives', 'key concepts', 'practical applications'];
    detectedTopics.push('educational content', 'learning materials', 'academic topics');
  }

  res.json({
    filename: req.params.filename,
    fileParts: fileNameParts,
    detectedSubject: subjectArea,
    specificConcepts: specificConcepts,
    detectedTopics: detectedTopics,
    matches: {
      ultrasound: fileName.includes('ultrasound'),
      acoustic: fileName.includes('acoustic'),
      sound: fileName.includes('sound'),
      applications: fileName.includes('applications')
    }
  });
});

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve index.html for any unmatched routes (SPA fallback) - MUST be last
app.use((req, res) => {
  // Only serve index.html for non-API routes
  if (!req.path.startsWith('/api/')) {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
  } else {
    res.status(404).json({ error: 'API endpoint not found' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 10MB.'
      });
    }
  }
  res.status(500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📄 PDF Summarizer ready`);
  console.log(`💬 Text Summarizer ready`);
  console.log(`🧠 AI Quiz Generator ready`);
  console.log(`🎯 Career Guidance AI ready`);
  console.log(`🤖 AI Study Assistant ready`);
  console.log(`🎙️ Voice-to-Notes Converter ready`);
});
