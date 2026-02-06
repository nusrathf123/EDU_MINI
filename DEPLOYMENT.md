# EDUMATE Deployment Guide

This guide will help you deploy your EDUMATE application to a hosting service so it can be accessed from anywhere, including mobile devices.

## Prerequisites

1. **GitHub Account** - You'll need to push your code to GitHub
2. **MongoDB Atlas Account** - For cloud database (free tier available)
3. **Hosting Service Account** - We recommend Render (free tier available)

## Step 1: Fix MongoDB Atlas Connection

### 1.1 Get Your MongoDB Atlas Connection String

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster if you haven't already
3. Click "Connect" on your cluster
4. Choose "Connect your application"
5. Copy the connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/edu_mini`)

### 1.2 Update Your .env File

1. In the `backend` folder, create a `.env` file (copy from `env_example.txt` if needed)
2. Add your MongoDB connection string:

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/edu_mini?retryWrites=true&w=majority

# OpenRouter API Key for summarization
OPENROUTER_API_KEY=sk-or-v1-your-openrouter-api-key-here

# JWT Secret for authentication (use a strong random string)
JWT_SECRET=your-very-secure-random-jwt-secret-key-here

# Port (will be set by hosting service)
PORT=5000
```

### 1.3 Configure MongoDB Atlas Network Access

1. In MongoDB Atlas, go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (or add specific IPs)
4. This allows your hosted app to connect to MongoDB

### 1.4 Test Locally

```bash
cd backend
node server.js
```

You should see: `🗄️  MongoDB connected` (not the authentication error)

## Step 2: Push Code to GitHub

### 2.1 Initialize Git Repository (if not already done)

```bash
# In your project root (Edu_MINI folder)
git init
git add .
git commit -m "Initial commit - Ready for deployment"
```

### 2.2 Create GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Name it something like `edu-mini` or `edumate-app`
3. **Don't** initialize with README (you already have files)

### 2.3 Push Your Code

```bash
# Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual values
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

**Important:** Create a `.gitignore` file in your project root to exclude sensitive files:

```gitignore
# Environment variables
backend/.env
backend/.env.local

# Node modules
node_modules/
backend/node_modules/
frontend/node_modules/

# Logs
*.log
backend/server.log
backend/server_local.log

# OS files
.DS_Store
Thumbs.db
```

## Step 3: Deploy to Render

### 3.1 Create Render Account

1. Go to [Render](https://render.com)
2. Sign up with your GitHub account (free tier available)

### 3.2 Create New Web Service

1. Click "New +" → "Web Service"
2. Connect your GitHub account if not already connected
3. Select your repository (`edu-mini` or whatever you named it)
4. Click "Connect"

### 3.3 Configure the Service

Fill in the following settings:

- **Name:** `edu-mini-backend` (or any name you prefer)
- **Region:** Choose closest to you
- **Branch:** `main`
- **Root Directory:** `backend` ⚠️ **IMPORTANT: Set this to `backend`**
- **Runtime:** `Node`
- **Build Command:** Leave empty (or `npm install` if needed)
- **Start Command:** `npm start` (or `node server.js`)

### 3.4 Add Environment Variables

Click "Advanced" → "Add Environment Variable" and add:

1. **MONGODB_URI**
   - Value: Your MongoDB Atlas connection string
   - Example: `mongodb+srv://username:password@cluster.mongodb.net/edu_mini`

2. **OPENROUTER_API_KEY**
   - Value: Your OpenRouter API key
   - Example: `sk-or-v1-xxxxx...`

3. **JWT_SECRET**
   - Value: A strong random string (you can generate one online)
   - Example: `my-super-secret-jwt-key-12345`

4. **PORT**
   - Value: Leave empty (Render will set this automatically)

5. **NODE_ENV**
   - Value: `production`

### 3.5 Deploy

1. Click "Create Web Service"
2. Render will start building and deploying your app
3. Wait 5-10 minutes for the first deployment
4. You'll see a URL like: `https://edu-mini-backend.onrender.com`

## Step 4: Access Your Deployed App

### 4.1 Your App URL

Once deployed, your app will be available at:
```
https://your-app-name.onrender.com
```

### 4.2 Test the Deployment

1. Open the URL in your browser
2. You should see the EDUMATE loading screen
3. Try logging in or signing up
4. Test the various features

### 4.3 Access from Mobile

1. Simply open the URL in your mobile browser
2. For easier access, you can:
   - **iOS Safari:** Tap Share → Add to Home Screen
   - **Android Chrome:** Menu → Add to Home Screen
   - This creates an app icon on your phone!

## Step 5: Update CORS (If Needed)

The CORS configuration in `server.js` has been updated to work with deployment. However, if you need to restrict access to specific domains, you can:

1. In Render, add an environment variable:
   - **Name:** `ALLOWED_ORIGINS`
   - **Value:** `https://your-app-name.onrender.com,https://another-domain.com`

## Troubleshooting

### MongoDB Connection Issues

- **Error: "bad auth"**
  - Check your MongoDB Atlas username and password
  - Make sure special characters in password are URL-encoded
  - Verify the database name in the connection string

- **Error: "IP not whitelisted"**
  - Go to MongoDB Atlas → Network Access
  - Add `0.0.0.0/0` to allow all IPs (for development)
  - Or add Render's IP addresses

### Build/Deploy Issues

- **Error: "Module not found"**
  - Make sure `package.json` has all dependencies listed
  - Check that Root Directory is set to `backend`

- **Error: "Port already in use"**
  - Render sets the PORT automatically via environment variable
  - Make sure your code uses `process.env.PORT || 5000`

### App Not Loading

- Check Render logs: Go to your service → "Logs" tab
- Verify all environment variables are set correctly
- Make sure the build completed successfully

## Alternative Hosting Services

If Render doesn't work for you, here are alternatives:

### Railway
1. Go to [Railway](https://railway.app)
2. Similar process: Connect GitHub → New Project → Deploy
3. Set root directory to `backend`
4. Add environment variables

### Heroku
1. Go to [Heroku](https://heroku.com)
2. Install Heroku CLI
3. Create app: `heroku create your-app-name`
4. Set config vars (environment variables)
5. Deploy: `git push heroku main`

### Vercel/Netlify
- These are better for frontend-only apps
- For full-stack apps, Render/Railway are better choices

## Security Notes

1. **Never commit `.env` files** - They contain sensitive keys
2. **Use strong JWT secrets** - Generate random strings
3. **Keep API keys secret** - Don't share them publicly
4. **Update dependencies regularly** - For security patches

## Cost

- **Render Free Tier:** 
  - 750 hours/month free
  - App sleeps after 15 minutes of inactivity
  - Good for development/testing
- **MongoDB Atlas Free Tier:**
  - 512MB storage
  - Perfect for small apps
- **Total Cost:** $0/month for small projects! 🎉

## Next Steps

1. ✅ Deploy your app
2. ✅ Test all features
3. ✅ Share the URL with users
4. ✅ Monitor usage in Render dashboard
5. ✅ Set up custom domain (optional, paid feature)

## Support

If you encounter issues:
1. Check Render logs
2. Check MongoDB Atlas logs
3. Verify all environment variables
4. Test API endpoints directly

---

**Congratulations!** Your EDUMATE app is now live and accessible from anywhere! 🚀

