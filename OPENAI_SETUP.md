# Real-Time Summarizer Setup Guide

## Quick Start

### 1. Get OpenAI API Key
- Go to: https://platform.openai.com/api/keys
- Sign up or login to your OpenAI account
- Create a new API key
- Copy the key (starts with `sk-proj-`)

### 2. Update Backend Configuration
Open `backend/.env` and replace:
```
OPENAI_API_KEY=sk-proj-your_openai_key_here
```
With your actual OpenAI API key.

### 3. Install Dependencies
```powershell
cd backend
npm install
```

### 4. Start Backend Server
```powershell
npm start
```

You should see:
```
Server running on port 5000
MongoDB Connected
```

### 5. Open Frontend
- Open `frontend/summarizer.html` in browser
- Or use Live Server extension in VS Code

## Features

✅ **Real-Time Streaming** - Summary appears word-by-word like ChatGPT
✅ **Fast Processing** - Responses in 5-15 seconds
✅ **Multiple Modes** - Short Summary, Key Points, Detailed
✅ **Error Handling** - Clear error messages

## How It Works

1. **PDF Extraction** - Extracts text from uploaded PDF
2. **Streaming Request** - Sends to OpenAI with streaming enabled
3. **Real-Time Display** - Shows summary as it's generated
4. **Auto-scroll** - Output scrolls as text appears

## Pricing

OpenAI GPT-4o-mini is very affordable:
- ~$0.03 for 1M input tokens
- ~$0.06 for 1M output tokens
- Each summary costs < 1 cent

## Troubleshooting

### ❌ "Server missing OPENAI_API_KEY"
- Check `.env` file has your OpenAI key
- Restart backend: `npm start`

### ❌ "Invalid API key"
- Verify key starts with `sk-proj-`
- Check you didn't copy extra spaces

### ❌ "Model not found"
- Make sure you have GPT-4o-mini access
- Or switch model in `summarizer-stream.js`

### ❌ "Streaming not working"
- Check backend console for errors
- Verify CORS is enabled (it is by default)

## Available Models

In `backend/routes/summarizer-stream.js`, line with:
```javascript
model: "gpt-4o-mini",
```

You can change to:
- `gpt-4o` - More accurate, slower, more expensive
- `gpt-4-turbo` - Fast and accurate
- `gpt-3.5-turbo` - Cheapest, faster

## Stop Server
Press `Ctrl+C` in terminal

