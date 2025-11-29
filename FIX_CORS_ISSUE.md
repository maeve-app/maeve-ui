# 🚫 CORS Error - Fix Required on Python Backend

## Problem

**Browser requests FAIL** ❌ → CORS blocked  
**Postman/curl work** ✅ → No CORS enforcement

The Python backend on Render is **not allowing** `http://localhost:3000` as an origin.

---

## Error in Browser Console

```
❌ [API] Request failed [/conversations/messages]: TypeError: Failed to fetch
🚫 [CORS] This is likely a CORS error!
   The backend needs to allow origin: http://localhost:3000
```

---

## Why This Happens

1. **Browser enforces CORS** - When frontend (localhost:3000) calls backend (Render), browser checks if backend allows this origin
2. **Postman bypasses CORS** - Tools like Postman don't enforce CORS, so they work
3. **Backend must whitelist origins** - Python backend needs to explicitly allow localhost:3000

---

## Solution: Update Python Backend CORS Config

### Location
Your Python backend on Render → `app/main.py` or similar FastAPI setup file

### Current Code (Likely)
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # OR specific production domains only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Fixed Code
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",      # ← ADD THIS for local frontend
        "http://localhost:3001",      # ← Optional: backup port
        "https://your-production-frontend.com",  # Your production domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Alternative: Allow All Origins (Development Only)

**⚠️ WARNING**: Only use in development, NOT production!

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows ALL origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Steps to Fix

### 1. Access Your Python Backend Code
- Clone your Python backend repo (if separate)
- Or access via Render dashboard → Web Service → Shell

### 2. Edit CORS Configuration
Find the file where FastAPI is initialized (usually `main.py` or `app.py`) and update the `allow_origins` list.

### 3. Deploy Changes
```bash
git add .
git commit -m "Add localhost:3000 to CORS allowed origins"
git push
```

Render will automatically redeploy.

### 4. Wait for Deployment
- Check Render dashboard for deployment status
- Usually takes 2-5 minutes

### 5. Test Again
Refresh your frontend at `http://localhost:3000` and try sending a message.

---

## How to Verify It's Fixed

### Before Fix
```
Failed to load resource: net::ERR_FAILED
Access to fetch at 'https://maeve-backend.onrender.com/api/...' from origin 'http://localhost:3000' has been blocked by CORS policy
```

### After Fix
```
📡 [API] Full URL: https://maeve-backend.onrender.com/api/conversations/messages
📡 [API] Response: 200 OK
```

---

## Environment-Specific CORS

For better security, use environment variables:

```python
import os

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Then in Render dashboard:
- Go to Environment Variables
- Add: `ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,https://your-production-domain.com`

---

## Additional Backend Issues

If CORS is fixed but you still get errors, check:

### 1. User Creation Issue
**Error**: `"Error finding user: fromisoformat: argument must be str"`

**Solution**: Ensure user is created in backend before sending messages. The backend expects:
- User document exists in Firestore
- Date fields are ISO format strings (not timestamps)

### 2. Authentication
**Error**: `401 Unauthorized`

**Solution**: Verify Firebase Admin SDK is properly initialized on backend with correct credentials.

### 3. Request Format
Ensure request body matches backend expectations:
```json
{
  "message": "your message here",
  "conversationId": "optional-conversation-id"
}
```

---

## Quick Test Commands

### Test from command line (no CORS)
```bash
curl -X POST https://maeve-backend.onrender.com/api/conversations/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"message": "test message"}'
```

### Test from browser console (with CORS)
```javascript
fetch('https://maeve-backend.onrender.com/api/conversations/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN'
  },
  body: JSON.stringify({message: 'test message'})
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
```

---

## Summary

✅ **Root Cause**: Python backend doesn't allow `http://localhost:3000` in CORS  
✅ **Fix**: Add localhost to `allow_origins` in backend CORS middleware  
✅ **Deploy**: Push changes to Render (auto-deploys)  
✅ **Test**: Refresh frontend and try sending message

---

## Need Help?

If CORS fix doesn't resolve the issue, check:
1. Browser console for specific error messages
2. Render backend logs for server-side errors
3. Network tab in DevTools to see exact request/response

The backend logs will show if requests are reaching the server and what's failing.
