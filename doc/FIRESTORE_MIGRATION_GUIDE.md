# 🔥 Firestore Migration - Implementation Guide

## ✅ What's Been Created

### Step 1-3: Utility Files Created ✅
1. **`/src/lib/conversations.ts`** - Conversation management
2. **`/src/lib/progress.ts`** - Learning progress tracking
3. **`/src/lib/achievements.ts`** - Achievement system

### Step 4: Security Rules Updated ✅
- **`firestore.rules`** - Updated with sub-collection permissions

---

## 📊 Firestore Data Structure

```
users/{userId}/
  ├── (root document)
  │   ├── userId: string
  │   ├── email: string
  │   ├── name: string
  │   ├── profileCompleted: boolean
  │   ├── conversationCount: number
  │   └── ...
  │
  ├── conversations/ (sub-collection)
  │   └── {conversationId}/
  │       ├── conversationId: string
  │       ├── title: string
  │       ├── messages: Message[]
  │       ├── createdAt: timestamp
  │       └── updatedAt: timestamp
  │
  ├── progress/ (sub-collection)
  │   ├── learning/ (document)
  │   │   ├── topicsExplored: string[]
  │   │   ├── conceptsDiscovered: string[]
  │   │   ├── iracAnalysesCompleted: number
  │   │   ├── totalTimeMinutes: number
  │   │   ├── socraticScore: number
  │   │   ├── currentStreak: number
  │   │   ├── longestStreak: number
  │   │   └── lastActivityDate: string
  │   │
  │   └── daily-activity/ (sub-collection)
  │       └── {YYYY-MM-DD}/
  │           ├── date: string
  │           ├── conversations: number
  │           ├── minutes: number
  │           └── messagesCount: number
  │
  └── achievements/ (sub-collection)
      └── {achievementId}/
          ├── id: string
          ├── name: string
          ├── description: string
          ├── icon: string
          └── unlockedAt: timestamp
```

---

## 🛠️ Next Steps: Integration

### STEP 5: Update LearningPage Component

You need to integrate the conversation utilities into your chat interface.

#### Current State:
- Messages stored in component state only
- Lost on page refresh
- No conversation history

#### Target State:
- Messages saved to Firestore in real-time
- Conversation history persists
- Can load previous conversations
- Works across devices

#### Implementation:

```typescript
// In LearningPage.tsx - Add these imports
import {
  createConversation,
  addMessageToConversation,
  getUserConversations,
  getConversation,
  type Conversation,
  type Message as FirestoreMessage
} from '../lib/conversations';
import { 
  updateStreak,
  recordDailyActivity,
  addLearningTime 
} from '../lib/progress';
import { checkAndUnlockAchievements } from '../lib/achievements';

// Add state for conversations
const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
const [conversationHistory, setConversationHistory] = useState<Conversation[]>([]);
const [sessionStartTime] = useState(Date.now());

// Load conversations on mount
useEffect(() => {
  if (user) {
    loadUserConversations();
    updateStreak(user.uid); // Update daily streak
  }
}, [user]);

async function loadUserConversations() {
  if (!user) return;
  const conversations = await getUserConversations(user.uid, 10);
  setConversationHistory(conversations);
}

// Modify handleSendMessage to save to Firestore
const handleSendMessage = async (userMessage: string, messages: ChatMessage[], draftingContext?: DraftingState | null) => {
  if (!user) return;
  
  setError(null);
  
  try {
    // Create conversation if needed
    if (!currentConversationId) {
      const convId = await createConversation(user.uid, userMessage);
      setCurrentConversationId(convId);
    }
    
    // Save user message to Firestore
    const userMsg: FirestoreMessage = {
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    };
    await addMessageToConversation(user.uid, currentConversationId!, userMsg);
    
    // Call AI API (your existing logic)
    const historyForApi: ApiMessage[] = messages.map(msg => ({
      role: msg.role === 'ai' ? 'assistant' : msg.role,
      content: msg.content,
    }));
    
    const newUserMessage: ApiMessage = { role: 'user', content: userMessage };
    const response = await sendMessage([...historyForApi, newUserMessage], aiProvider, draftingContext);
    
    // Save AI response to Firestore
    const aiMsg: FirestoreMessage = {
      role: 'assistant',
      content: response,
      timestamp: Date.now()
    };
    await addMessageToConversation(user.uid, currentConversationId!, aiMsg);
    
    // Update progress tracking
    await onConversationComplete();
    
    // Record daily activity
    const today = new Date().toISOString().split('T')[0];
    await recordDailyActivity(user.uid, today, 1, 0, 2); // 1 conversation, 0 minutes (tracked separately), 2 messages
    
    // Check for achievements
    await checkAndUnlockAchievements(user.uid, {
      conversationCount: conversationCount + 1,
      profileCompleted: userProfile?.profileCompleted,
    });
    
    return response;
  } catch (err: any) {
    // ... error handling
  }
};

// Track session time on unmount
useEffect(() => {
  return () => {
    if (user) {
      const sessionMinutes = Math.round((Date.now() - sessionStartTime) / 60000);
      addLearningTime(user.uid, sessionMinutes);
    }
  };
}, [user, sessionStartTime]);
```

---

## 🎯 Key Integration Points

### 1. Conversation Creation
```typescript
// When user sends first message
const conversationId = await createConversation(userId, firstMessage);
setCurrentConversationId(conversationId);
```

### 2. Message Saving
```typescript
// After each message (user or AI)
await addMessageToConversation(userId, conversationId, {
  role: 'user' | 'assistant',
  content: messageContent,
  timestamp: Date.now()
});
```

### 3. Loading Conversations
```typescript
// On component mount or sidebar click
const conversations = await getUserConversations(userId, 20);
setConversationHistory(conversations);
```

### 4. Loading Specific Conversation
```typescript
// When user clicks conversation in sidebar
const conversation = await getConversation(userId, conversationId);
if (conversation) {
  setMessages(conversation.messages);
  setCurrentConversationId(conversationId);
}
```

### 5. Progress Tracking
```typescript
// After conversation completion
await updateStreak(userId);
await recordDailyActivity(userId, today, 1, sessionMinutes, messageCount);
await addLearningTime(userId, sessionMinutes);
```

### 6. Achievement Checking
```typescript
// After significant events
await checkAndUnlockAchievements(userId, {
  conversationCount: newCount,
  profileCompleted: true,
  currentStreak: 7,
  topicsCount: 10,
  conceptsCount: 50,
});
```

---

## 🔒 Security Rules Applied

Your Firestore rules now allow:
- ✅ Users can read/write their own user document
- ✅ Users can read/write their own conversations
- ✅ Users can read/write their own progress data
- ✅ Users can read/write their own achievements
- ❌ Users CANNOT access other users' data
- ❌ Unauthenticated users CANNOT access anything

**Deploy rules**: Firebase Console → Firestore → Rules → Paste updated rules → Publish

---

## 📦 Available Functions

### Conversations (`/lib/conversations.ts`)
- `createConversation(userId, firstMessage)` - Create new conversation
- `addMessageToConversation(userId, conversationId, message)` - Add message
- `getUserConversations(userId, limit)` - Get conversation list
- `getConversation(userId, conversationId)` - Get single conversation
- `deleteConversation(userId, conversationId)` - Delete conversation
- `updateConversationTitle(userId, conversationId, title)` - Update title
- `clearConversationMessages(userId, conversationId)` - Clear messages
- `getConversationCount(userId)` - Get total count

### Progress (`/lib/progress.ts`)
- `getLearningProgress(userId)` - Get progress data
- `initializeLearningProgress(userId)` - Initialize progress
- `updateLearningProgress(userId, updates)` - Update progress
- `addDiscoveredTopic(userId, topic)` - Add topic
- `addDiscoveredConcept(userId, concept)` - Add concept
- `incrementIracAnalyses(userId)` - Increment IRAC count
- `addLearningTime(userId, minutes)` - Add time
- `updateStreak(userId)` - Update daily streak
- `recordDailyActivity(userId, date, conversations, minutes, messages)` - Record activity
- `getDailyActivity(userId, startDate, endDate)` - Get activity range
- `getProgressSummary(userId)` - Get summary stats

### Achievements (`/lib/achievements.ts`)
- `getUserAchievements(userId)` - Get all achievements
- `unlockAchievement(userId, id, name, desc, icon)` - Unlock achievement
- `isAchievementUnlocked(userId, achievementId)` - Check if unlocked
- `unlockPredefinedAchievement(userId, key)` - Unlock by key
- `checkAndUnlockAchievements(userId, stats)` - Auto-check and unlock
- `getAchievementProgress(userId)` - Get progress percentage

---

## 🧪 Testing Checklist

### Test Conversation Saving:
- [ ] Send message → Check Firestore Console → See message saved
- [ ] Send 3 messages → Check Firestore → See all 3 messages
- [ ] Refresh page → Messages should persist (if you implement loading)
- [ ] Create new conversation → Check Firestore → See new conversation document

### Test Progress Tracking:
- [ ] Chat for 5 minutes → Check Firestore → See totalTimeMinutes updated
- [ ] Chat on 2 consecutive days → Check Firestore → See currentStreak = 2
- [ ] Complete profile → Check Firestore → See progress updated

### Test Achievements:
- [ ] Send first message → Check Firestore → See "First Steps" achievement
- [ ] Complete 3 conversations → Check Firestore → See "Getting Started" achievement
- [ ] Complete profile → Check Firestore → See "Profile Master" achievement

### Test Security:
- [ ] Try to access another user's data → Should fail
- [ ] Sign out → Try to access data → Should fail
- [ ] Sign in → Access own data → Should succeed

---

## 🚀 Deployment Steps

### 1. Deploy Firestore Rules
```bash
# Firebase Console → Firestore → Rules → Paste updated rules → Publish
```

### 2. Test in Development
```bash
npm run dev
# Test conversation saving
# Check Firestore Console
```

### 3. Verify Data Structure
```
Firebase Console → Firestore → users → {your-uid} → conversations
Should see conversation documents with messages array
```

---

## 📝 Next Implementation Tasks

### Priority 1: Basic Conversation Saving
1. Import conversation utilities in LearningPage
2. Add `currentConversationId` state
3. Create conversation on first message
4. Save each message to Firestore
5. Test: Send message → Check Firestore

### Priority 2: Conversation Loading
1. Add conversation history sidebar
2. Load conversations on mount
3. Click conversation → Load messages
4. Test: Refresh page → See history

### Priority 3: Progress Tracking
1. Track session time
2. Update streak daily
3. Record daily activity
4. Test: Check progress in Firestore

### Priority 4: Achievements
1. Check achievements after events
2. Show achievement unlock notifications
3. Display achievements in profile
4. Test: Unlock achievements

---

## 💡 Tips

### Firestore Best Practices:
- ✅ Use sub-collections for related data
- ✅ Use serverTimestamp() for timestamps
- ✅ Batch writes when possible
- ✅ Index frequently queried fields
- ❌ Don't store large arrays (use sub-collections)
- ❌ Don't make too many small writes (batch them)

### Performance:
- Conversations are limited to 20 by default
- Messages are stored in array (fine for <100 messages)
- For very long conversations, consider pagination

### Cost Optimization:
- Free tier: 50K reads, 20K writes, 20K deletes per day
- Your current usage should stay well within free tier
- Monitor usage in Firebase Console

---

## 🎯 Summary

### ✅ Completed:
1. Created conversation management utilities
2. Created progress tracking utilities
3. Created achievement system utilities
4. Updated Firestore security rules

### 🔄 Next Steps:
1. Integrate conversation saving in LearningPage
2. Add conversation history sidebar
3. Implement progress tracking
4. Add achievement notifications
5. Test thoroughly
6. Deploy to production

---

## 📚 Documentation

- **Firestore Docs**: https://firebase.google.com/docs/firestore
- **Security Rules**: https://firebase.google.com/docs/firestore/security/get-started
- **Best Practices**: https://firebase.google.com/docs/firestore/best-practices

---

**Ready to integrate!** Start with Priority 1 (Basic Conversation Saving) and test each step. 🚀
