# 🚀 Quick Deployment Steps

## ✅ Code Implementation: COMPLETE

All Firebase authentication code has been implemented. Follow these steps to deploy.

---

## 📝 Step-by-Step Deployment

### 1️⃣ Encode Service Account Key (2 minutes)

```bash
cd /Users/pujasaha/workspace/Maeve
base64 -i ~/Downloads/maeve-auth-98eae-firebase-adminsdk-fbsvc-43fb0ae35e.json | tr -d '\n' > firebase-key-base64.txt
cat firebase-key-base64.txt
```

Copy the output - you'll need it for `.env.local` and Render.

---

### 2️⃣ Create .env.local File (3 minutes)

Create `/Users/pujasaha/workspace/Maeve/.env.local`:

```bash
# Get your Firebase config from: https://console.firebase.google.com/
# Project Settings → Your apps → Web app config

VITE_API_BASE_URL=http://localhost:3001/api
AI_PROVIDER=claude
CLAUDE_API_KEY=your_existing_claude_key

# Firebase Frontend (from Firebase Console)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Firebase Backend (paste from firebase-key-base64.txt)
FIREBASE_SERVICE_ACCOUNT_BASE64=

FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

---

### 3️⃣ Install Dependencies (1 minute)

```bash
npm install
```

---

### 4️⃣ Test Locally (5 minutes)

**Terminal 1:**
```bash
npm run server
```

**Terminal 2:**
```bash
npm run client
```

**Test:** Go to `http://localhost:5173` → Click "Sign in with Google"

---

### 5️⃣ Push Code to Git (2 minutes)

```bash
git add .
git commit -m "Add Firebase authentication with Google Sign-In"
git push origin main
```

---

### 6️⃣ Configure Render (Backend) (5 minutes)

1. Go to https://dashboard.render.com/
2. Select your backend service
3. **Environment** tab → Add variables:

```
FIREBASE_SERVICE_ACCOUNT_BASE64=<paste_from_firebase-key-base64.txt>
NODE_ENV=production
FRONTEND_URL=https://your-app.netlify.app
CLAUDE_API_KEY=your_key
AI_PROVIDER=claude
```

4. **Save** (auto-deploys)

---

### 7️⃣ Configure Netlify (Frontend) (5 minutes)

1. Go to https://app.netlify.com/
2. Select your site
3. **Site settings → Environment variables** → Add:

```
VITE_API_BASE_URL=https://your-backend.onrender.com/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

4. **Deploys** tab → **Trigger deploy**

---

### 8️⃣ Update Firebase Console (3 minutes)

1. Go to https://console.firebase.google.com/
2. Select project → **Authentication → Settings**
3. **Authorized domains** → Add:
   - `your-app.netlify.app`
   - `your-backend.onrender.com`

---

### 9️⃣ Verify Production (2 minutes)

1. Visit your Netlify URL
2. Click "Sign in with Google"
3. Complete login
4. Verify profile appears in navbar
5. Check Render logs for verification messages

---

## 🎯 Total Time: ~30 minutes

---

## 📋 Quick Checklist

- [ ] Service account key encoded
- [ ] `.env.local` created with Firebase config
- [ ] Dependencies installed (`npm install`)
- [ ] Local testing successful
- [ ] Code pushed to Git
- [ ] Render environment variables set
- [ ] Netlify environment variables set
- [ ] Firebase authorized domains updated
- [ ] Production login tested

---

## 🆘 Need Help?

See `FIREBASE_SETUP_GUIDE.md` for detailed instructions and troubleshooting.

---

## 🎉 Success Indicators

✅ Local: Profile appears after Google login  
✅ Backend logs: "✅ Firebase token verified for user: email@gmail.com"  
✅ Production: Login works on Netlify URL  
✅ No console errors  

You're done! 🚀
