# 🔥 Firebase Authentication Setup Guide

## ✅ Implementation Complete!

All code changes have been applied. Follow these steps to configure and deploy.

---

## 📋 Prerequisites Checklist

- [x] Firebase project created
- [x] Firebase config object obtained
- [ ] Service account JSON downloaded
- [ ] Google Sign-In enabled in Firebase Console
- [ ] Environment variables configured

---

## 🚀 Quick Start (Local Development)

### Step 1: Encode Your Service Account Key

You have the service account JSON file at:
`/Users/pujasaha/Downloads/maeve-auth-98eae-firebase-adminsdk-fbsvc-43fb0ae35e.json`

**Encode it to base64:**

```bash
cd /Users/pujasaha/workspace/Maeve
base64 -i ~/Downloads/maeve-auth-98eae-firebase-adminsdk-fbsvc-43fb0ae35e.json | tr -d '\n' > firebase-key-base64.txt
```

This creates a file `firebase-key-base64.txt` with your encoded key.

---

### Step 2: Create .env.local File

Create `/Users/pujasaha/workspace/Maeve/.env.local` with this content:

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api

# AI Provider
AI_PROVIDER=claude

# Claude Configuration (your existing key)
CLAUDE_API_KEY=your_existing_claude_key_here
CLAUDE_MODEL=claude-sonnet-4-5-20250929
CLAUDE_MAX_TOKENS=4096

# Firebase Frontend Configuration
# Replace these with YOUR Firebase config values from Firebase Console
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=maeve-auth-98eae.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=maeve-auth-98eae
VITE_FIREBASE_STORAGE_BUCKET=maeve-auth-98eae.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Firebase Backend Configuration
# Paste the content from firebase-key-base64.txt here (one long line)
FIREBASE_SERVICE_ACCOUNT_BASE64=eyJ0eXBlIjoic2VydmljZV9hY2NvdW50IiwicHJvamVjdF9pZCI6Im1hZXZlLWF1dGgtOThlYWUiLCJwcml2YXRlX2tleV9pZCI6IjQzZmIwYWUzNWUxMjM0NTYiLCJwcml2YXRlX2tleSI6Ii0tLS0tQkVHSU4gUFJJVkFURSBLRVktLS0tLVxuWW91ckVuY29kZWRLZXlIZXJlXG4tLS0tLUVORCBQUklWQVRFIEtFWS0tLS0tXG4iLCJjbGllbnRfZW1haWwiOiJmaXJlYmFzZS1hZG1pbnNkay1mYnN2Y0BtYWV2ZS1hdXRoLTk4ZWFlLmlhbS5nc2VydmljZWFjY291bnQuY29tIiwiY2xpZW50X2lkIjoiMTIzNDU2Nzg5IiwiYXV0aF91cmkiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20vby9vYXV0aDIvYXV0aCIsInRva2VuX3VyaSI6Imh0dHBzOi8vb2F1dGgyLmdvb2dsZWFwaXMuY29tL3Rva2VuIiwiYXV0aF9wcm92aWRlcl94NTA5X2NlcnRfdXJsIjoiaHR0cHM6Ly93d3cuZ29vZ2xlYXBpcy5jb20vb2F1dGgyL3YxL2NlcnRzIiwiY2xpZW50X3g1MDlfY2VydF91cmwiOiJodHRwczovL3d3dy5nb29nbGVhcGlzLmNvbS9yb2JvdC92MS9tZXRhZGF0YS94NTA5L2ZpcmViYXNlLWFkbWluc2RrLWZic3ZjJTQwbWFldmUtYXV0aC05OGVhZS5pYW0uZ3NlcnZpY2VhY2NvdW50LmNvbSIsInVuaXZlcnNlX2RvbWFpbiI6Imdvb2dsZWFwaXMuY29tIn0=

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Environment
NODE_ENV=development
```

**Important:** Replace the Firebase values with YOUR actual config from Firebase Console!

---

### Step 3: Install Dependencies

```bash
cd /Users/pujasaha/workspace/Maeve
npm install
```

This installs `firebase-admin` and all other dependencies.

---

### Step 4: Test Locally

**Terminal 1 - Start Backend:**
```bash
npm run server
```

You should see:
```
✅ Firebase Admin SDK initialized
✅ Backend server running on http://localhost:3001
```

**Terminal 2 - Start Frontend:**
```bash
npm run client
```

**Test the Login:**
1. Go to `http://localhost:5173`
2. Click **"Sign in with Google"** in the navbar
3. Google popup appears → Select your account
4. After login, your profile picture and name appear in navbar
5. Check backend terminal for verification logs

---

## 🌐 Production Deployment

### A. Prepare Your Code

```bash
cd /Users/pujasaha/workspace/Maeve

# Stage all changes
git add .

# Commit
git commit -m "Add Firebase authentication with Google Sign-In"

# Push to your repository
git push origin main
```

---

### B. Deploy to Render (Backend)

1. **Go to Render Dashboard**: https://dashboard.render.com/
2. **Select your backend service** (the one running your Express server)
3. **Go to Environment tab**
4. **Add these environment variables:**

```
FIREBASE_SERVICE_ACCOUNT_BASE64=<paste_your_base64_encoded_json_here>
NODE_ENV=production
FRONTEND_URL=https://your-app-name.netlify.app
CLAUDE_API_KEY=your_claude_api_key
AI_PROVIDER=claude
```

**Important:** 
- For `FIREBASE_SERVICE_ACCOUNT_BASE64`, copy the entire content from your `firebase-key-base64.txt` file
- Replace `your-app-name.netlify.app` with your actual Netlify URL

5. **Click "Save Changes"** - Render will auto-redeploy

---

### C. Deploy to Netlify (Frontend)

1. **Go to Netlify Dashboard**: https://app.netlify.com/
2. **Select your site**
3. **Go to Site settings → Environment variables**
4. **Add these variables:**

```
VITE_API_BASE_URL=https://your-backend-name.onrender.com/api
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=maeve-auth-98eae.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=maeve-auth-98eae
VITE_FIREBASE_STORAGE_BUCKET=maeve-auth-98eae.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

**Important:** Replace with YOUR actual Firebase config values!

5. **Trigger Redeploy:**
   - Go to **Deploys** tab
   - Click **"Trigger deploy"** → **"Deploy site"**

---

### D. Update Firebase Console for Production

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project** (maeve-auth-98eae)
3. **Navigate to Authentication → Settings tab**
4. **Scroll to "Authorized domains"**
5. **Click "Add domain"** and add:
   - `your-app-name.netlify.app` (your Netlify domain)
   - `your-backend-name.onrender.com` (your Render domain)

6. **Save**

---

### E. Update CORS in Backend (if needed)

If you get CORS errors, update `server/index.js`:

```javascript
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://your-app-name.netlify.app',  // Add your Netlify URL
  process.env.CORS_ORIGIN || ''
].filter(Boolean);
```

Then commit and push again.

---

## ✅ Verify Production Deployment

1. **Go to your Netlify URL**: `https://your-app-name.netlify.app`
2. **Click "Sign in with Google"**
3. **Complete Google OAuth flow**
4. **Verify:**
   - Your profile picture appears in navbar
   - Your name and email are displayed
   - No console errors

5. **Check Render logs:**
   - Go to Render dashboard → Your service → Logs
   - You should see: `✅ Firebase token verified for user: your-email@gmail.com`

---

## 🔒 Optional: Protect AI Endpoints

To require authentication before using Claude API, update `server/index.js`:

**Find this line:**
```javascript
app.post('/api/claude/messages', async (req, res) => {
```

**Replace with:**
```javascript
app.post('/api/claude/messages', verifyFirebaseToken, async (req, res) => {
```

Then update your frontend API calls to include the Firebase token:

**In `src/services/aiApi.ts`**, add at the top:
```typescript
import firebaseAuthService from './firebaseAuthService';

async function getAuthHeaders() {
  const idToken = await firebaseAuthService.getIdToken();
  return idToken ? { 'Authorization': `Bearer ${idToken}` } : {};
}
```

**Then in your API calls:**
```typescript
const authHeaders = await getAuthHeaders();

const response = await fetch(`${API_BASE_URL}/claude/messages`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...authHeaders  // Add this
  },
  body: JSON.stringify(payload)
});
```

---

## 🐛 Troubleshooting

### Error: "Firebase Admin SDK not initialized"
**Fix:** Ensure `FIREBASE_SERVICE_ACCOUNT_BASE64` is set in Render environment variables.

### Error: "auth/invalid-api-key"
**Fix:** Double-check `VITE_FIREBASE_API_KEY` matches Firebase Console.

### Error: "auth/unauthorized-domain"
**Fix:** Add your domain to Firebase Console → Authentication → Settings → Authorized domains.

### Login popup blocked
**Fix:** Check browser popup blocker, whitelist your domain.

### CORS errors in production
**Fix:** Add your Netlify URL to `allowedOrigins` array in `server/index.js`.

### Token verification fails
**Fix:** Ensure service account JSON is correctly base64 encoded without line breaks.

---

## 📊 Cost Summary

| Service | Cost |
|---------|------|
| Firebase Authentication | **FREE** (up to 10k monthly active users) |
| Firebase Admin SDK | **FREE** |
| Google OAuth | **FREE** |
| **Total** | **$0** |

---

## 🎉 You're Done!

Your Firebase authentication is now fully implemented and ready to deploy!

**Next Steps:**
1. Encode your service account key (Step 1)
2. Create `.env.local` file (Step 2)
3. Test locally (Steps 3-4)
4. Deploy to production (Steps A-E)

**Questions?** Check the troubleshooting section or Firebase documentation.
