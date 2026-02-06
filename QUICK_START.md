# Quick Start - Deploy EDUMATE in 5 Steps

## 🚀 Fast Deployment Checklist

### Step 1: MongoDB Atlas Setup (5 minutes)
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → Sign up (free)
2. Create a cluster → Click "Connect"
3. Choose "Connect your application" → Copy connection string
4. Go to "Network Access" → Add IP: `0.0.0.0/0` (allow all)
5. Create database user (username/password)

### Step 2: Create .env File (2 minutes)
In `backend` folder, create `.env`:
```env
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster.mongodb.net/edu_mini
OPENROUTER_API_KEY=your-key-here
JWT_SECRET=any-random-secret-string
PORT=5000
```

### Step 3: Test Locally (1 minute)
```bash
cd backend
node server.js
```
✅ Should see: `🗄️  MongoDB connected`

### Step 4: Push to GitHub (3 minutes)
```bash
git init
git add .
git commit -m "Ready for deployment"
# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 5: Deploy on Render (5 minutes)
1. Go to [render.com](https://render.com) → Sign up with GitHub
2. "New +" → "Web Service" → Select your repo
3. Settings:
   - **Root Directory:** `backend`
   - **Start Command:** `npm start`
4. Add Environment Variables:
   - `MONGODB_URI` (from Step 2)
   - `OPENROUTER_API_KEY`
   - `JWT_SECRET`
   - `NODE_ENV` = `production`
5. Click "Create Web Service"
6. Wait 5-10 minutes → Get your URL! 🎉

## 📱 Access from Phone

Just open the Render URL in your mobile browser:
- **iOS:** Safari → Share → Add to Home Screen
- **Android:** Chrome → Menu → Add to Home Screen

## ✅ Done!

Your app is now live at: `https://your-app.onrender.com`

---

**Need help?** See `DEPLOYMENT.md` for detailed instructions.

