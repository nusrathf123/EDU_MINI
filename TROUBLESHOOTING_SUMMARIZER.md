# Summarizer Troubleshooting Guide

## Issues Fixed

1. **Added Error Handling** - Frontend now catches and displays detailed error messages
2. **Better Debugging** - Errors now show if backend server isn't running
3. **Response Validation** - Checks HTTP status before parsing JSON

## How to Run

### 1. Start the Backend Server

```powershell
cd backend
npm install
npm start
```

You should see:
```
Server running on port 5000
MongoDB Connected
```

### 2. Open Frontend in Browser

Open `frontend/summarizer.html` in your browser (or use Live Server extension in VS Code)

### 3. Test the Summarizer

1. Click to upload a PDF
2. Select a summary mode (Short, Key Points, or Detailed)
3. Click "Generate Summary"

## Common Issues & Solutions

### ❌ "Server error: 404"
**Problem:** Backend route not found  
**Solution:** Make sure backend is running and MongoDB is connected

### ❌ "Server missing OPENROUTER_API_KEY"
**Problem:** API key not set in `.env`  
**Solution:** 
- Check `.env` file exists in `backend/` folder
- Verify `OPENROUTER_API_KEY` is set (it already is in your project)

### ❌ "Cannot connect to localhost:5000"
**Problem:** Backend server isn't running  
**Solution:**
```powershell
cd backend
npm start
```

### ❌ "PDF contains too little text to summarize"
**Problem:** PDF is image-based or has very little extractable text  
**Solution:** Use a text-based PDF with at least 30 characters

### ❌ "MongoDB Connection Error"
**Problem:** MongoDB server not running or connection string invalid  
**Solution:**
- Ensure MongoDB Atlas cluster is accessible
- Check internet connection
- Verify credentials in `.env`

## API Endpoint

**POST** `http://localhost:5000/api/summarize`

**Request Body:**
```json
{
  "text": "Your PDF text here...",
  "mode": "short" // or "keypoints" or "detailed"
}
```

**Response:**
```json
{
  "success": true,
  "summary": "Generated summary here..."
}
```

## Checklist Before Using

- [ ] Backend `npm install` completed
- [ ] `.env` file exists with OPENROUTER_API_KEY
- [ ] Backend server running (`npm start`)
- [ ] MongoDB connection working
- [ ] Frontend opened in browser
- [ ] Using a valid PDF file

## Debug Console

Press **F12** in browser → **Console** tab to see detailed error messages.

