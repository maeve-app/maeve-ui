# 🧪 Firestore Integration - Testing Guide

## ✅ What's Been Implemented

### Complete Integration ✅
1. **Conversation Saving** - Every message saved to Firestore
2. **Progress Tracking** - Daily activity and streaks
3. **Achievement System** - Auto-unlock based on milestones
4. **Session Tracking** - Time spent learning

---

## 🚀 Start Testing

### 1. Deploy Firestore Rules

**IMPORTANT**: Deploy the updated rules first!

```bash
# Go to Firebase Console
https://console.firebase.google.com/

# Navigate to:
Firestore Database → Rules → Copy the rules from firestore.rules → Publish
```

**Rules to deploy**:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      match /conversations/{conversationId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /progress/{progressDoc} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
        
        match /daily-activity/{date} {
          allow read, write: if request.auth != null && request.auth.uid == userId;
        }
      }
      
      match /achievements/{achievementId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

---

## 🧪 Test 1: Basic Conversation Saving (5 min)

### Steps:
1. **Start app**: `npm run dev`
2. **Sign in** with Google
3. **Go to** `/learn` page
4. **Send message**: "What is contract law?"
5. **Wait for response**

### Expected Console Logs:
```
💬 [Conversations] Creating new conversation
✅ [Conversations] New conversation created: conv_1234567890
✅ [Conversations] User message saved to Firestore
✅ [Conversations] AI response saved to Firestore
✅ [Progress] Daily activity recorded
✅ [Conversations] Loaded 1 conversations
```

### Verify in Firebase Console:
1. Go to **Firestore Database**
2. Navigate to: `users → {your-uid} → conversations`
3. **Expected**: See 1 conversation document with:
   - `conversationId`: "conv_1234567890"
   - `title`: "What is contract law?"
   - `messages`: Array with 2 messages (user + AI)
   - `createdAt`: Timestamp
   - `updatedAt`: Timestamp

---

## 🧪 Test 2: Multiple Messages in Same Conversation (3 min)

### Steps:
1. **Continue from Test 1** (don't refresh)
2. **Send 2nd message**: "Can you give an example?"
3. **Send 3rd message**: "What about breach of contract?"

### Expected Console Logs:
```
✅ [Conversations] User message saved to Firestore
✅ [Conversations] AI response saved to Firestore
✅ [Progress] Daily activity recorded
```

### Verify in Firebase Console:
1. **Refresh** Firestore view
2. **Same conversation document** should now have:
   - `messages`: Array with 6 messages (3 user + 3 AI)
   - `updatedAt`: Updated timestamp

---

## 🧪 Test 3: Progress Tracking (2 min)

### Steps:
1. **Continue chatting** for a few minutes
2. **Check Firestore**: `users → {your-uid} → progress → learning`

### Expected Data:
```javascript
{
  topicsExplored: [],
  conceptsDiscovered: [],
  iracAnalysesCompleted: 0,
  totalTimeMinutes: 0, // Will update when you leave page
  socraticScore: 0,
  currentStreak: 1,
  longestStreak: 1,
  lastActivityDate: "2025-11-08",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Expected Daily Activity:
1. **Navigate to**: `users → {your-uid} → progress → daily-activity → {today's date}`
2. **Expected data**:
```javascript
{
  date: "2025-11-08",
  conversations: 3, // Number of message exchanges
  minutes: 0, // Will update when session ends
  messagesCount: 6, // Total messages sent
  createdAt: Timestamp
}
```

---

## 🧪 Test 4: Achievement Unlocking (5 min)

### Steps:
1. **Sign in** as new user (or clear achievements)
2. **Send first message**
3. **Check console** for achievement log

### Expected Console Logs:
```
🎉 [Achievements] Unlocked 1 new achievements!
[
  {
    id: 'first_conversation',
    name: 'First Steps',
    description: 'Started your first conversation with Maeve',
    icon: '👋'
  }
]
```

### Verify in Firebase Console:
1. **Navigate to**: `users → {your-uid} → achievements`
2. **Expected**: See `first_conversation` document:
```javascript
{
  id: "first_conversation",
  name: "First Steps",
  description: "Started your first conversation with Maeve",
  icon: "👋",
  unlockedAt: Timestamp
}
```

---

## 🧪 Test 5: Session Time Tracking (3 min)

### Steps:
1. **Stay on** `/learn` page for 2-3 minutes
2. **Navigate away** (go to `/profile` or close tab)
3. **Check console** before leaving

### Expected Console Log:
```
⏱️ [Progress] Session time saved: 2 minutes
```

### Verify in Firebase Console:
1. **Refresh**: `users → {your-uid} → progress → learning`
2. **Check**: `totalTimeMinutes` should be updated (e.g., 2)

---

## 🧪 Test 6: Profile Completion Achievement (3 min)

### Steps:
1. **Chat 3 times**
2. **Complete profile** when modal appears
3. **Check console** for achievement

### Expected Console Log:
```
🎉 [Achievements] Unlocked 1 new achievements!
[
  {
    id: 'profile_completed',
    name: 'Profile Master',
    description: 'Completed your learning profile',
    icon: '✨'
  }
]
```

### Verify in Firebase Console:
1. **Check**: `users → {your-uid} → achievements → profile_completed`
2. **Should exist** with unlockedAt timestamp

---

## 🧪 Test 7: Streak Tracking (Multi-day)

### Day 1:
1. **Chat today**
2. **Check**: `progress → learning → currentStreak: 1`

### Day 2 (next day):
1. **Sign in again**
2. **Send message**
3. **Check**: `currentStreak: 2, longestStreak: 2`

### Skip a day, then Day 4:
1. **Sign in**
2. **Send message**
3. **Check**: `currentStreak: 1` (reset), `longestStreak: 2` (preserved)

---

## 🧪 Test 8: Conversation History (Future feature)

Currently, conversations are saved but not displayed in UI.

### Verify Data Structure:
1. **Send multiple conversations** (refresh page between each)
2. **Check Firestore**: `users → {your-uid} → conversations`
3. **Expected**: Multiple conversation documents
4. **Each conversation** has:
   - Unique `conversationId`
   - `title` from first message
   - `messages` array
   - Timestamps

---

## 📊 Firestore Data Structure Check

### Your Firestore should look like:
```
users/
  {your-uid}/
    ├── (root document)
    │   ├── userId
    │   ├── email
    │   ├── name
    │   ├── profileCompleted
    │   └── conversationCount
    │
    ├── conversations/
    │   └── conv_1731012345678/
    │       ├── conversationId
    │       ├── title
    │       ├── messages[]
    │       ├── createdAt
    │       └── updatedAt
    │
    ├── progress/
    │   ├── learning/
    │   │   ├── topicsExplored[]
    │   │   ├── currentStreak
    │   │   └── totalTimeMinutes
    │   │
    │   └── daily-activity/
    │       └── 2025-11-08/
    │           ├── conversations
    │           ├── minutes
    │           └── messagesCount
    │
    └── achievements/
        ├── first_conversation/
        └── profile_completed/
```

---

## 🐛 Troubleshooting

### Issue: "Permission denied" error

**Solution**:
1. Check Firestore rules are deployed
2. Verify you're signed in
3. Check browser console for auth errors
4. Ensure `request.auth.uid` matches your userId

### Issue: Data not appearing in Firestore

**Solution**:
1. Check browser console for errors
2. Verify internet connection
3. Check Firebase Console → Usage for quota limits
4. Ensure Firestore is initialized in `/lib/firebase.ts`

### Issue: Console shows "Conversation created" but no data in Firestore

**Solution**:
1. Wait 1-2 seconds and refresh Firestore Console
2. Check Network tab for failed requests
3. Verify Firestore rules allow write access

### Issue: Achievement not unlocking

**Solution**:
1. Check `conversationCount` in user profile
2. Verify achievement doesn't already exist
3. Check console for achievement check logs
4. Ensure `checkAndUnlockAchievements` is called

---

## ✅ Success Checklist

After testing, you should have:

- [ ] Conversation document in Firestore with messages
- [ ] Progress/learning document with streak data
- [ ] Daily activity document with today's stats
- [ ] At least 1 achievement unlocked
- [ ] Session time tracked (when leaving page)
- [ ] Console logs showing successful operations
- [ ] No permission errors
- [ ] Data persists after page refresh

---

## 📈 Monitoring

### Check Usage:
1. **Firebase Console** → Project Settings → Usage
2. **Monitor**:
   - Firestore reads: Should be < 50,000/day (free tier)
   - Firestore writes: Should be < 20,000/day (free tier)
   - Storage: Should be < 1 GB (free tier)

### Current Usage Estimate:
- **Per message exchange**: ~5-10 writes
- **Per session**: ~10-20 reads
- **100 messages/day**: ~500-1000 writes (well within free tier)

---

## 🎯 Next Steps

### Now that Firestore integration is working:

1. **Add conversation history sidebar**
   - Display `conversationHistory` state
   - Click to load past conversations
   - See conversation titles and dates

2. **Add achievement notifications**
   - Toast/modal when achievement unlocked
   - Show achievement icon and name

3. **Add progress dashboard**
   - Display streak count
   - Show total time
   - Display unlocked achievements

4. **Optimize performance**
   - Batch writes when possible
   - Cache conversation list
   - Lazy load old messages

---

## 🚀 Testing Complete!

If all tests pass, your Firestore integration is working correctly! 🎉

**Key Features Working**:
- ✅ Conversations saved to Firestore
- ✅ Messages persist across sessions
- ✅ Progress tracking active
- ✅ Achievements unlocking
- ✅ Session time tracking
- ✅ Daily activity recording
- ✅ Streak management

**Test it now**: `npm run dev` → Sign in → Start chatting! 🚀
