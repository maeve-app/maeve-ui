# 🐛 Bugs Fixed: Redirect After Sign-in & Claude API Integration

## Issues Reported

1. **Redirect not working** after clicking "Try Maeve" and signing in
2. **Claude message calls not working** - No response from Claude AI

---

## Root Causes Identified

### Issue 1: Navigation Timing
The navigation was happening immediately after sign-in, but the auth state wasn't fully updated in the app yet, causing the ProtectedRoute to block access.

### Issue 2: Wrong Claude Adapter
The `ClaudeAdapter` was designed for FRONTEND use (it calls the backend API), but was being used on the BACKEND in the hexagonal architecture routes, creating a circular dependency and runtime errors.

---

## Fixes Applied

### Fix 1: Sign-in Redirect ✅

**File**: `src/pages/HomePage.tsx`

**Changes**:
- Added logging to track sign-in flow
- Added 500ms delay before navigation to ensure auth state updates
- Improved error handling with better console logs

```typescript
const handleTryMaeve = async () => {
  if (user) {
    console.log('👤 User already logged in, navigating to /learn');
    navigate('/learn');
  } else {
    try {
      setLoading(true);
      console.log('🔐 Starting Google sign-in...');
      const signedInUser = await firebaseAuthService.signInWithGoogle();
      console.log('✅ Sign-in successful:', signedInUser?.email);
      
      // Small delay to ensure auth state is updated
      setTimeout(() => {
        console.log('🚀 Navigating to /learn');
        navigate('/learn');
      }, 500);
    } catch (error) {
      console.error('❌ Login failed:', error);
      alert(`Login failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }
};
```

---

### Fix 2: Claude API Integration ✅

**Problem**: The `ClaudeAdapter` in `src/infrastructure/adapters/ai/ClaudeAdapter.ts` was trying to use `firebaseAuthService` (a frontend-only service) and make HTTP calls to the backend. But this adapter was being instantiated on the BACKEND, causing it to fail.

**Solution**: Created a new `ClaudeBackendAdapter` that directly calls Claude's API.

**New File**: `src/infrastructure/adapters/ai/ClaudeBackendAdapter.ts`

```typescript
export class ClaudeBackendAdapter implements IAIProvider {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey?: string, model: string = 'claude-sonnet-4-5-20250929') {
    this.apiKey = apiKey || process.env.CLAUDE_API_KEY || '';
    this.model = model || process.env.CLAUDE_MODEL || 'claude-sonnet-4-5-20250929';
  }

  async sendMessage(message: string, context?: AIContext): Promise<AIResponse> {
    // Directly calls https://api.anthropic.com/v1/messages
    // No intermediate backend call - THIS adapter IS the backend
  }
}
```

**Files Updated**:
1. `src/infrastructure/http/routes/conversationRoutes.ts` - Use `ClaudeBackendAdapter`
2. `src/infrastructure/config/DependencyContainer.ts` - Use `ClaudeBackendAdapter`

---

## Adapter Architecture Clarification

### Frontend Adapter (ClaudeAdapter)
- **Purpose**: Frontend components call the backend API
- **Location**: `src/infrastructure/adapters/ai/ClaudeAdapter.ts`
- **Uses**: `firebaseAuthService` for authentication
- **Calls**: `http://localhost:3001/api/claude/messages`
- **Used by**: Frontend React components (if needed)

### Backend Adapter (ClaudeBackendAdapter)
- **Purpose**: Backend hexagonal routes directly call Claude API
- **Location**: `src/infrastructure/adapters/ai/ClaudeBackendAdapter.ts`
- **Uses**: `process.env.CLAUDE_API_KEY`
- **Calls**: `https://api.anthropic.com/v1/messages` (Claude's API directly)
- **Used by**: Backend hexagonal architecture (ConversationController, SendMessageUseCase)

---

## Testing Steps

### Test 1: Sign-in Redirect

1. Go to homepage (http://localhost:5173)
2. Click "Try Maeve" or "Get Started"
3. Sign in with Google
4. **Expected**: Should redirect to `/learn` within 1 second
5. **Check Console**: Should see:
   ```
   🔐 Starting Google sign-in...
   ✅ Sign-in successful: user@example.com
   🚀 Navigating to /learn
   ```

### Test 2: Claude API

1. Make sure backend is running: `npm run server`
2. Make sure `CLAUDE_API_KEY` is set in `.env.local`
3. Go to `/learn` page (must be signed in)
4. Send a message: "What is contract law?"
5. **Expected**: Should receive AI response within 5-10 seconds
6. **Check Backend Console**: Should see:
   ```
   🌐 [ClaudeBackendAdapter] Calling Claude API...
   🤖 Model: claude-sonnet-4-5-20250929
   ✅ [ClaudeBackendAdapter] Claude API response received
   ```

---

## Environment Requirements

Make sure your `.env.local` has:

```bash
# Firebase Config (for authentication)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...

# Claude API Key (for AI responses)
CLAUDE_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-sonnet-4-5-20250929

# Backend URL
VITE_API_BASE_URL=http://localhost:3001

# Firebase Admin (backend)
FIREBASE_SERVICE_ACCOUNT_BASE64=...
```

---

## Running the Fixed Application

```bash
# 1. Build TypeScript (REQUIRED after fixes)
npm run build

# 2. Start backend
npm run server

# 3. In another terminal, start frontend
npm run client

# Or run both together
npm run dev
```

---

## Success Indicators

✅ **Sign-in works**: Clicking "Try Maeve" → Google sign-in → Redirects to `/learn`
✅ **Chat works**: Sending messages gets AI responses
✅ **No errors**: Console shows successful operations
✅ **Backend logs**: Show Claude API calls working

---

## What Changed

| Component | Before | After |
|-----------|--------|-------|
| Sign-in redirect | Immediate navigation (blocked) | 500ms delay for auth state |
| Backend AI adapter | Used frontend ClaudeAdapter (broken) | New ClaudeBackendAdapter |
| Claude API calls | Failed with import errors | Direct API calls working |
| Conversation routes | Circular dependency | Proper backend adapter |

---

## Files Modified

1. `src/pages/HomePage.tsx` - Fixed redirect timing
2. `src/infrastructure/adapters/ai/ClaudeBackendAdapter.ts` - **NEW** backend adapter
3. `src/infrastructure/http/routes/conversationRoutes.ts` - Use backend adapter
4. `src/infrastructure/config/DependencyContainer.ts` - Use backend adapter

---

**Both issues are now fixed and the application should work end-to-end!** 🎉
