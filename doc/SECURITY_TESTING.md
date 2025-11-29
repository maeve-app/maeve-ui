# 🔒 Firebase Authentication Security - Testing Guide

## ✅ Security Implementation Complete!

All AI learning endpoints are now protected with Firebase Google Authentication.

---

## 🔐 What's Been Secured

### Protected Endpoints (Require Login):
- ✅ `/api/claude/messages` - Claude AI endpoint
- ✅ `/api/ollama/messages` - Ollama AI endpoint
- ✅ `/api/ai/messages` - Unified AI endpoint

### Public Endpoints (No Login Required):
- ✅ `/api/health` - Health check
- ✅ `/api/auth/firebase/verify` - Token verification
- ✅ `/api/auth/logout` - Logout
- ✅ `/api/firebase/protected` - Example protected route

---

## 🎯 How It Works

### Frontend:
1. User signs in with Google via Firebase
2. Firebase returns an ID token
3. Frontend includes token in `Authorization: Bearer <token>` header
4. If no token exists, AI requests fail with authentication error

### Backend:
1. Receives request with Authorization header
2. Extracts Bearer token
3. Verifies token with Firebase Admin SDK
4. Attaches user info to request (`req.user`)
5. Processes AI request if valid
6. Returns 401 Unauthorized if invalid

---

## 🧪 Testing Steps

### Test 1: Unauthenticated Access (Should Fail)

1. **Open browser in incognito/private mode**
2. **Go to**: http://localhost:5173
3. **Try to use the chat without logging in**

**Expected Result:**
```
❌ Error: "Please sign in with Google to use Maeve AI"
```

---

### Test 2: Authenticated Access (Should Succeed)

1. **Open browser**: http://localhost:5173
2. **Click "Sign in with Google"**
3. **Select your Google account**
4. **Wait for profile to appear in navbar**
5. **Go to learning page**
6. **Send a message**: "What is contract law?"

**Expected Result:**
```
✅ Message sent successfully
✅ AI responds with Socratic questions
```

---

### Test 3: Check Backend Logs

**Backend console should show:**
```
🔐 [Backend] Firebase token verification requested
✅ [Backend] Firebase token verified for user: your-email@gmail.com
👤 [Auth] User: your-email@gmail.com
🔵 [Backend] CLAUDE API endpoint called
```

---

### Test 4: Token Expiration (Session Persistence)

1. **Login successfully**
2. **Close browser completely**
3. **Reopen browser**: http://localhost:5173
4. **Check if still logged in**

**Expected Result:**
```
✅ Profile still visible in navbar
✅ Can use AI without re-login
✅ Token auto-refreshes if needed
```

---

### Test 5: Logout and Access (Should Fail)

1. **Login successfully**
2. **Use AI chat (should work)**
3. **Click "Logout" button**
4. **Try to send another message**

**Expected Result:**
```
❌ Error: "Please sign in with Google to use Maeve AI"
```

---

## 🐛 Troubleshooting

### Issue: "Please sign in with Google to use Maeve AI"
**Cause**: User not logged in or token expired  
**Solution**: Click "Sign in with Google" button

### Issue: "Unauthorized" (401 error)
**Cause**: Invalid or expired Firebase token  
**Solution**: 
1. Clear browser cache
2. Sign out and sign in again
3. Check Firebase console for issues

### Issue: Backend shows "Token verification failed"
**Cause**: Firebase Admin SDK not initialized properly  
**Solution**:
1. Check `FIREBASE_SERVICE_ACCOUNT_BASE64` in `.env.local`
2. Restart backend server
3. Check backend logs for initialization errors

### Issue: CORS error
**Cause**: Frontend and backend domains mismatch  
**Solution**:
1. Ensure both running on localhost
2. Check CORS configuration in `server/index.js`
3. Add frontend URL to allowed origins

---

## 🔍 Manual API Testing with curl

### Test Protected Endpoint (Should Fail):
```bash
curl -X POST http://localhost:3001/api/claude/messages \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"test"}]}'
```

**Expected Response:**
```json
{
  "error": "No token provided"
}
```

---

### Test Protected Endpoint with Token (Should Succeed):

1. **Get your Firebase ID token** (from browser console after login):
```javascript
firebase.auth().currentUser.getIdToken().then(token => console.log(token))
```

2. **Use the token**:
```bash
curl -X POST http://localhost:3001/api/claude/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN_HERE" \
  -d '{"messages":[{"role":"user","content":"What is contract law?"}]}'
```

**Expected Response:**
```json
{
  "id": "msg_...",
  "type": "message",
  "role": "assistant",
  "content": [{"type": "text", "text": "Let me guide you..."}]
}
```

---

## ✅ Security Checklist

- [x] All AI endpoints require authentication
- [x] Firebase ID tokens verified on backend
- [x] Tokens included in Authorization header
- [x] User info logged for audit trail
- [x] Proper error messages for auth failures
- [x] Token auto-refresh on frontend
- [x] Session persistence across page reloads
- [x] Logout functionality working
- [x] CORS properly configured
- [x] No API keys exposed in frontend code

---

## 🚀 Production Deployment

When deploying to production, ensure:

1. **Netlify**: Environment variables set (see `DEPLOYMENT_STEPS.md`)
2. **Render**: Environment variables set including `FIREBASE_SERVICE_ACCOUNT_BASE64`
3. **Firebase Console**: Production domains added to authorized domains
4. **CORS**: Production frontend URL added to backend allowed origins

---

## 📊 Monitoring

### What to Monitor:
- Failed authentication attempts
- Token verification errors
- User login/logout events
- API usage per user

### Backend Logs to Watch:
```
🔐 [Backend] Firebase token verification requested
✅ [Backend] Firebase token verified for user: email@domain.com
👤 [Auth] User: email@domain.com
❌ [Backend] Firebase token verification failed: <error>
```

---

## 🎉 Success Criteria

Your app is secure when:

✅ Users **must login** to access AI features  
✅ Logged-out users see **authentication error**  
✅ Backend logs show **user email** for each request  
✅ Invalid tokens are **rejected**  
✅ Token expiration is **handled gracefully**  
✅ Session persists **across browser restarts**  

---

**Your Maeve AI app is now fully secured with Firebase Authentication! 🔒**
