# 🔧 Quick Command Reference

## Local Development Commands

### Encode Service Account
```bash
cd /Users/pujasaha/workspace/Maeve
base64 -i ~/Downloads/maeve-auth-98eae-firebase-adminsdk-fbsvc-43fb0ae35e.json | tr -d '\n' > firebase-key-base64.txt
```

### Install Dependencies
```bash
npm install
```

### Start Development Servers
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### Build for Production
```bash
npm run build
```

---

## Git Commands

### Stage and Commit Changes
```bash
git add .
git commit -m "Add Firebase authentication with Google Sign-In"
```

### Push to Repository
```bash
git push origin main
```

### Check Status
```bash
git status
```

---

## Testing Commands

### Test Backend Health
```bash
curl http://localhost:3001/api/health
```

### Test Firebase Protected Endpoint
```bash
curl http://localhost:3001/api/firebase/protected \
  -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN"
```

---

## Deployment URLs

### Local
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### Production (Update with your URLs)
- Frontend: https://your-app.netlify.app
- Backend: https://your-backend.onrender.com

### Firebase Console
- https://console.firebase.google.com/

### Render Dashboard
- https://dashboard.render.com/

### Netlify Dashboard
- https://app.netlify.com/

---

## Environment Variable Quick Copy

### For .env.local
```bash
VITE_API_BASE_URL=http://localhost:3001/api
AI_PROVIDER=claude
CLAUDE_API_KEY=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
FIREBASE_SERVICE_ACCOUNT_BASE64=
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### For Render
```bash
FIREBASE_SERVICE_ACCOUNT_BASE64=
NODE_ENV=production
FRONTEND_URL=https://your-app.netlify.app
CLAUDE_API_KEY=
AI_PROVIDER=claude
```

### For Netlify
```bash
VITE_API_BASE_URL=https://your-backend.onrender.com/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

---

## Troubleshooting Commands

### Check Node Version
```bash
node --version
# Should be >= 18.0.0
```

### Check npm Version
```bash
npm --version
```

### Clear npm Cache
```bash
npm cache clean --force
```

### Reinstall Dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

### View Backend Logs (Local)
```bash
# Backend terminal shows logs automatically
```

### View Render Logs (Production)
```bash
# Go to Render Dashboard → Your Service → Logs tab
```

### View Netlify Logs (Production)
```bash
# Go to Netlify Dashboard → Your Site → Deploys → Click on deploy → View logs
```

---

## Firebase CLI Commands (Optional)

### Install Firebase CLI
```bash
npm install -g firebase-tools
```

### Login to Firebase
```bash
firebase login
```

### List Firebase Projects
```bash
firebase projects:list
```

---

## Quick Test Script

Save as `test-auth.sh`:

```bash
#!/bin/bash
echo "Testing Firebase Authentication Setup..."
echo ""
echo "1. Checking if backend is running..."
curl -s http://localhost:3001/api/health | jq .
echo ""
echo "2. Checking if frontend is accessible..."
curl -s -o /dev/null -w "%{http_code}" http://localhost:5173
echo ""
echo "Done!"
```

Run with:
```bash
chmod +x test-auth.sh
./test-auth.sh
```
