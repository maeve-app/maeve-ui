# 🧪 Quick Test Guide - Critical Features

## ⚡ Quick 5-Minute Smoke Test

Run this test sequence **right now** to verify all fixes work:

### Test Sequence (5 minutes)

```
1. ✅ START DEV SERVER
   npm run dev
   Open http://localhost:3000

2. ✅ LOGIN
   Sign in with test account

3. ✅ TEST: First Message (New Conversation)
   - Send: "What is contract law?"
   - Wait for AI response
   - ✓ Check: Conversation appears in sidebar
   - ✓ Check: Message and response visible

4. ✅ TEST: Continue Conversation
   - Send: "Tell me more"
   - ✓ Check: Message added to same conversation
   - ✓ Check: Conversation ID unchanged

5. ✅ TEST: New Chat Button
   - Click "New Chat" button (in sidebar or header)
   - ✓ Check: Chat cleared
   - ✓ Check: Old conversation still in sidebar

6. ✅ TEST: New Conversation
   - Send: "Explain labour law"
   - ✓ Check: NEW conversation created
   - ✓ Check: Shows in sidebar
   - ✓ Check: Now have 2 conversations

7. ✅ TEST: Switch Conversations
   - Click first conversation in sidebar
   - ✓ Check: First conversation messages load
   - Click second conversation
   - ✓ Check: Second conversation messages load

8. ✅ TEST: Page Refresh
   - Refresh browser (Cmd+R / Ctrl+R)
   - ✓ Check: Both conversations still in sidebar
   - ✓ Check: Can click and load either one

9. ✅ TEST: Delete Conversation
   - Click delete on one conversation
   - ✓ Check: Conversation removed from sidebar
   - Refresh page
   - ✓ Check: Still deleted (persisted)

10. ✅ TEST: Backend Verification
    - Open Render dashboard logs
    - ✓ Check: See GET /api/conversations
    - ✓ Check: See POST /api/conversations/messages
    - ✓ Check: All 200 OK responses
```

---

## 🎯 Expected Console Logs

When running the test sequence, you should see these logs in browser console:

### On Page Load
```
🔗 [API] Base URL: https://maeve-backend.onrender.com
📥 [Conversations] Loading conversations from backend API...
✅ [Conversations] Loaded 2 conversations from backend
```

### On Send Message (New Conversation)
```
💬 [Conversations] Sending message to backend...
📤 [ConversationAPI] Request body: {message: "What is contract law?"}
📡 [API] Full URL: https://maeve-backend.onrender.com/api/conversations/messages
📡 [API] Response: 200 
✅ [Conversations] New conversation created by backend: abc123
```

### On Send Message (Existing Conversation)
```
💬 [Conversations] Sending message to backend...
📤 [ConversationAPI] Request body: {message: "Tell me more", conversationId: "abc123"}
📡 [API] Response: 200 
```

### On Click "New Chat"
```
🆕 [Chat] Starting new conversation
```

### On Select Conversation
```
💬 [Chat] Loading conversation from backend: abc123
✅ [Chat] Loaded 3 messages from backend
```

### On Delete Conversation
```
🗑️ [Chat] Deleting conversation from backend: abc123
✅ [Chat] Conversation deleted from backend
📥 [Conversations] Loading conversations from backend API...
✅ [Conversations] Loaded 1 conversations from backend
```

---

## ❌ Error Scenarios to Test

### Test Error Handling
```
1. ❌ BACKEND DOWN
   - Stop backend or block requests
   - Send message
   - ✓ Should see error message
   - ✓ Should NOT crash

2. ❌ INVALID CONVERSATION ID
   - Manually set wrong conversation ID
   - Send message
   - ✓ Backend creates new conversation

3. ❌ QUOTA EXCEEDED
   - Send 20 messages
   - Try to send 21st
   - ✓ Should show quota error
   - ✓ Should show reset time
```

---

## 🔍 Where to Look for Issues

### Backend Not Responding
**Symptoms**:
```
❌ [API] Request failed [/conversations/messages]: TypeError: Failed to fetch
```

**Fix**:
1. Check Render backend is running
2. Check CORS is configured: `http://localhost:3000`
3. Verify backend URL in `.env.local`

---

### Conversations Not Loading
**Symptoms**:
```
Empty sidebar, but backend has conversations
```

**Check**:
1. Browser console for errors
2. Network tab → GET /api/conversations → Status 200?
3. Response data → array of conversations?

---

### Messages Not Saving
**Symptoms**:
```
Messages disappear after refresh
```

**Check**:
1. Backend logs → POST requests succeeding?
2. ConversationId being set correctly?
3. Backend database has the messages?

---

## 📊 Success Criteria

### ✅ All Tests Pass If:
- [x] Can send first message → creates conversation
- [x] Conversation appears in sidebar immediately
- [x] Can send follow-up messages
- [x] "New Chat" button starts fresh conversation
- [x] Can switch between conversations
- [x] All messages persist after refresh
- [x] Delete removes conversation from backend
- [x] Backend logs show all API calls succeeding

### 🚀 Ready to Launch If:
- All 10 test steps pass ✅
- No console errors ✅
- Backend logs show 200 OK ✅
- Mobile view works ✅
- Quota system enforced ✅

---

## 🐛 Common Issues & Solutions

### Issue: "New Chat" button not visible
**Solution**: Button should be in ChatInterface component. Check if `onNewConversation` prop is passed.

### Issue: Conversations load but are empty
**Solution**: Check message format conversion (assistant → ai) in `handleSelectConversation`

### Issue: Delete works but conversation reappears
**Solution**: Verify backend DELETE endpoint is being called, not just Firestore

### Issue: First message doesn't create conversation
**Solution**: Check that `conversationId` is `null` or `undefined` for first message

---

## 📱 Mobile Testing Checklist

### Quick Mobile Test (2 minutes)
```
1. Open on iPhone/Android
2. Send message
3. Switch conversations
4. Delete conversation
5. Check responsive layout
```

**All should work the same as desktop!**

---

## 🎉 Launch Decision Tree

```
Did all 10 tests pass?
├─ YES → Run mobile test
│   └─ Mobile works?
│       ├─ YES → Run quota test
│       │   └─ Quota works?
│       │       ├─ YES → 🚀 LAUNCH!
│       │       └─ NO → Fix quota, retest
│       └─ NO → Fix mobile, retest
└─ NO → Debug failing tests
    └─ Check console logs
    └─ Check backend logs
    └─ Review CRITICAL_FIXES_COMPLETE.md
```

---

## ⏱️ Time Estimates

- **Quick Smoke Test**: 5 minutes
- **Full Test Suite**: 15 minutes
- **Mobile Testing**: 5 minutes
- **Error Scenarios**: 10 minutes
- **Total**: ~35 minutes

---

## 🎯 Final Checklist Before Launch

### Pre-Launch (Must Do)
- [ ] Run 10-step test sequence
- [ ] Verify backend logs (Render)
- [ ] Test on mobile device
- [ ] Test quota enforcement
- [ ] Test profile completion modal

### Launch Day (Monitor)
- [ ] Watch Render logs for errors
- [ ] Monitor user signups
- [ ] Check conversation creation rate
- [ ] Verify no 500 errors
- [ ] Check API response times

### Post-Launch (Within 24h)
- [ ] Verify user retention
- [ ] Check conversation persistence
- [ ] Monitor quota reset timing
- [ ] Collect user feedback
- [ ] Check for edge case bugs

---

## 🚀 Ready to Test?

**Start here**: `npm run dev`  
**Then run**: The 10-step test sequence above  
**Time needed**: 5 minutes  
**Goal**: Verify all critical fixes work

**Good luck! 🎉**
