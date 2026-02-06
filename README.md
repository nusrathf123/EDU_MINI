# EduMini - AI-Powered Document Summarizer

An intelligent document summarization platform with PDF support, text analysis, and user authentication.

## 🚀 Quick Start

### Quick Start (Single Server on Port 5000)
Everything now runs on a single server!

**Start the server:**
```bash
cd backend
node server.js
```

**Or use the automated script:**
```bash
start-servers.bat
```

### Option 3: Direct File Access (Offline Mode)
You can also open HTML files directly from your file explorer for basic UI exploration:

- **Login Page**: Double-click `frontend/auth.html`
- **Dashboard**: Double-click `frontend/dashboard.html`
- **Summarizer**: Double-click `frontend/summarizer.html`

**Note**: When opened directly, the app runs in "Offline Mode" with simulated authentication and limited functionality.

## 🌐 Access URLs

Once the server is running, access the application at:
- **Home Page**: `http://127.0.0.1:5000/` or `http://127.0.0.1:5000/index.html`
- **Login Page**: `http://127.0.0.1:5000/auth.html`
- **Dashboard**: `http://127.0.0.1:5000/dashboard.html`
- **Summarizer**: `http://127.0.0.1:5000/summarizer.html`
- **API Health Check**: `http://127.0.0.1:5000/health`

## 🔧 Troubleshooting

### "Network Error: Failed to fetch"
This error occurs when opening HTML files directly in the browser. **Always access the application through the web server URLs above.**

❌ **Wrong:** `file:///C:/path/to/auth.html`
✅ **Correct:** `http://127.0.0.1:3000/auth.html`

### "Server Error! Check backend"
1. Ensure both servers are running on ports 3000 and 5000
2. Check that no firewall/antivirus is blocking localhost connections
3. Verify you're accessing via `http://127.0.0.1:3000` (not localhost)

### Direct File Access (Offline Mode)
If you're opening HTML files directly from your file explorer:
- A warning banner will appear indicating "Offline Mode"
- Authentication is simulated for UI demonstration
- Backend features (PDF processing, real API calls) are not available
- Use server mode for full functionality: `http://127.0.0.1:5000/auth.html`

### Single Server Architecture
The application now uses a unified server architecture:
- **Port 5000**: Serves both API endpoints AND static frontend files
- No need for separate frontend/backend servers
- CORS configured for same-origin requests
- SPA routing with fallback to index.html

### Debug Mode
Open browser Developer Tools (F12) when accessing the login page to see detailed request/response logs.

## 📋 Features

- ✅ User Authentication (Login/Signup)
- ✅ PDF Document Summarization
- ✅ Text Summarization with multiple modes
- ✅ AI Quiz Generator (PDF/Text to MCQs)
- ✅ **Dual Quiz Modes:**
  - **Interactive Quiz**: Answer questions and get scored
  - **Study Mode**: View questions with correct answers shown directly
- ✅ Interactive Quiz Interface with Progress Tracking
- ✅ Quiz Results and Performance Analytics
- ✅ Streaming responses
- ✅ Real-time progress updates
- ✅ Responsive web interface

## 🛠️ Tech Stack

- **Backend**: Node.js, Express, MongoDB, JWT
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **AI**: OpenRouter API (GPT-4o-mini)
- **PDF Processing**: pdfjs-dist

## 🧠 AI Quiz Generator

### Features:
- **Comprehensive Coverage**: Generates 30-50 questions max based on PDF size/content
- **Complete Topic Coverage**: Questions distributed across all sections of the document
- **Dual Quiz Modes**:
  - **Interactive Quiz**: Answer questions and get scored with detailed results
  - **Study Mode**: View questions with correct answers highlighted for learning
- **Smart Question Generation**: AI analyzes entire document for optimal question distribution
- **PDF Processing**: Extracts text from all pages (no 10-page limit)
- **Dynamic Question Count**: Auto-adjusts based on content length and complexity

### How to Use Quiz:
1. Go to: `http://127.0.0.1:5000/quiz.html`
2. Upload a PDF (all pages processed) or paste text content
3. Choose quiz mode: Interactive or Study
4. Select questions: Auto (recommended) or manual count (3-50)
5. Choose difficulty level
6. Click "Generate Quiz" - AI creates comprehensive questions covering all topics
7. Answer questions or review with correct answers shown

### Quiz Generation Intelligence:
- **Content Analysis**: Reads entire PDF/text for comprehensive understanding
- **Section Division**: Splits content into logical sections for balanced coverage
- **Question Distribution**: Ensures all major topics are tested
- **Adaptive Count**: 30-50 questions max based on content density

## 📁 Project Structure

```
Edu_MINI/
├── backend/           # Express.js API server
│   ├── controllers/   # Request handlers
│   ├── models/        # MongoDB schemas
│   ├── routes/        # API endpoints
│   └── server.js      # Main server file
├── frontend/          # Static web files (served by backend)
│   ├── auth.html      # Login/signup page
│   ├── dashboard.html # Main application
│   ├── summarizer.html# PDF/text summarizer
│   ├── index.html     # Landing page
│   └── server.js      # Legacy static file server (no longer used)
├── start-servers.bat  # Windows batch startup
└── start-servers.ps1  # PowerShell startup
```

## 🔑 Environment Setup

Create a `.env` file in the `backend/` directory:

```env
OPENROUTER_API_KEY=your-openrouter-api-key-here
JWT_SECRET=your-super-secret-jwt-key
MONGODB_URI=mongodb://localhost:27017/edu_mini
```

## 📞 Support

If you encounter issues:
1. Check that both servers are running
2. Use the correct URLs (127.0.0.1, not localhost for local development)
3. Open browser Developer Tools to check for errors
4. Ensure MongoDB is running if using authentication features
