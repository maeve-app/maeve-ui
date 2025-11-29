# 🔄 Frontend Components Migration Guide

## Overview

This guide provides step-by-step instructions to migrate frontend components from legacy code to the new hexagonal architecture using custom hooks and API services.

---

## Migration Steps

### Step 1: LearningPage.tsx

#### Current Imports (Legacy)
```typescript
import { sendMessage } from '@services/aiApi';
import firebaseAuthService from '@services/firebaseAuthService';
import { getUserProfile, createUserProfile, incrementConversationCount } from '../lib/userProfile';
import {
  createConversation,
  addMessageToConversation,
  getUserConversations,
  getConversation,
  deleteConversation
} from '../lib/conversations';
```

#### New Imports (Hexagonal)
```typescript
import { useAuth } from '../presentation/hooks/useAuth';
import { useUser } from '../presentation/hooks/useUser';
import { sendMessage, getUserConversations, getConversation, deleteConversation } from '../presentation/services/api/conversationApi';
```

#### Changes Required

**1. Replace Authentication State**
```typescript
// OLD
const [user, setUser] = useState<FirebaseUser | null>(null);
useEffect(() => {
  const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
    setUser(firebaseUser);
    // ...
  });
  return () => unsubscribe();
}, []);

// NEW
const { user, isAuthenticated } = useAuth();
// No need for useEffect - hook manages this internally
```

**2. Replace User Profile Management**
```typescript
// OLD
const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
const loadUserProfile = async (userId: string) => {
  const profile = await getUserProfile(userId);
  setUserProfile(profile);
};

// NEW
const { 
  profile, 
  conversationCount,
  isProfileCompleted,
  isLimitReached,
  refreshProfile,
  incrementConversationCount 
} = useUser(user);
// Hook automatically loads and manages profile
```

**3. Replace Send Message Logic**
```typescript
// OLD
const response = await sendMessage(messages, user.uid, currentConversationId);

// NEW
import { sendMessage } from '../presentation/services/api/conversationApi';
const result = await sendMessage(user.uid, messageText, currentConversationId);
// Returns: { conversationId, userMessage, assistantMessage }
```

**4. Replace Conversation Loading**
```typescript
// OLD
import { getUserConversations } from '../lib/conversations';
const conversations = await getUserConversations(userId);

// NEW
import { getUserConversations } from '../presentation/services/api/conversationApi';
const conversations = await getUserConversations(userId);
// Same signature, cleaner implementation
```

**5. Use Profile Completed Flag**
```typescript
// OLD
if (userProfile && !userProfile.profileCompleted && conversationCount >= 3) {
  setShowProfileSetup(true);
}

// NEW
if (!isProfileCompleted && conversationCount >= 3) {
  setShowProfileSetup(true);
}
```

**6. Use Limit Reached Flag**
```typescript
// OLD
if (userProfile && userProfile.limitReached) {
  navigate('/feedback');
}

// NEW
if (isLimitReached) {
  navigate('/feedback');
}
```

#### Complete Example Refactor

```typescript
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CONVERSATION_LIMIT } from '../config/conversationLimit';
import ChatInterface from '@components/ChatInterface';
import ProfileSetupModal from '@components/ProfileSetupModal';
import { useAuth } from '../presentation/hooks/useAuth';
import { useUser } from '../presentation/hooks/useUser';
import {
  sendMessage,
  getUserConversations,
  deleteConversation
} from '../presentation/services/api/conversationApi';

const LearningPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    profile,
    conversationCount,
    isProfileCompleted,
    isLimitReached,
    incrementConversationCount,
    refreshProfile
  } = useUser(user);

  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);

  // Check profile completion requirement
  useEffect(() => {
    if (!isProfileCompleted && conversationCount >= 3) {
      setShowProfileSetup(true);
      setChatMessages([]);
      setCurrentConversationId(null);
    }
  }, [isProfileCompleted, conversationCount]);

  // Check conversation limit
  useEffect(() => {
    if (isLimitReached) {
      navigate('/feedback');
    }
  }, [isLimitReached, navigate]);

  const handleSendMessage = async (messageText: string) => {
    if (!user) return;

    try {
      // Send message using new API
      const result = await sendMessage(user.uid, messageText, currentConversationId);
      
      // Update local state
      setCurrentConversationId(result.data.conversationId);
      
      // Add messages to UI
      setChatMessages(prev => [
        ...prev,
        { id: result.data.userMessage.id, role: 'user', content: result.data.userMessage.content },
        { id: result.data.assistantMessage.id, role: 'ai', content: result.data.assistantMessage.content }
      ]);

      // Increment count if new conversation
      if (!currentConversationId) {
        await incrementConversationCount();
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleProfileComplete = async () => {
    setShowProfileSetup(false);
    await refreshProfile(); // Reload profile after completion
  };

  // Rest of component...
};
```

---

### Step 2: ProfilePage.tsx

#### Current Imports (Legacy)
```typescript
import { getUserProfile, updateUserProfile } from '../lib/userProfile';
```

#### New Imports (Hexagonal)
```typescript
import { useAuth } from '../presentation/hooks/useAuth';
import { useUser } from '../presentation/hooks/useUser';
// Or use API directly:
import { getUserProfile, updateUserProfile } from '../presentation/services/api/userApi';
```

#### Changes Required

**1. Replace Profile Loading**
```typescript
// OLD
const [profile, setProfile] = useState<UserProfile | null>(null);
useEffect(() => {
  const loadProfile = async () => {
    if (user) {
      const data = await getUserProfile(user.uid);
      setProfile(data);
    }
  };
  loadProfile();
}, [user]);

// NEW
const { user } = useAuth();
const { profile, loading, refreshProfile } = useUser(user);
// Profile is automatically loaded and managed
```

**2. Replace Profile Update**
```typescript
// OLD
const handleSubmit = async (formData) => {
  await updateUserProfile(user.uid, formData);
  const updated = await getUserProfile(user.uid);
  setProfile(updated);
};

// NEW
const { updateProfile } = useUser(user);
const handleSubmit = async (formData) => {
  await updateProfile(formData);
  // Profile automatically reloaded by hook
};
```

#### Complete Example Refactor

```typescript
import { useState } from 'react';
import { useAuth } from '../presentation/hooks/useAuth';
import { useUser } from '../presentation/hooks/useUser';

const ProfilePage = () => {
  const { user } = useAuth();
  const { profile, loading, updateProfile } = useUser(user);
  const [editing, setEditing] = useState(false);

  const handleSave = async (formData: any) => {
    try {
      await updateProfile(formData);
      setEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!profile) return <div>Profile not found</div>;

  return (
    <div>
      <h1>Profile</h1>
      {editing ? (
        <ProfileForm profile={profile} onSave={handleSave} />
      ) : (
        <ProfileDisplay profile={profile} onEdit={() => setEditing(true)} />
      )}
    </div>
  );
};
```

---

### Step 3: FeedbackPage.tsx

#### Current Imports (Legacy)
```typescript
import { submitFeedback } from '../lib/feedback';
```

#### New Imports (Hexagonal)
```typescript
import { useAuth } from '../presentation/hooks/useAuth';
import { submitFeedback } from '../presentation/services/api/feedbackApi';
```

#### Changes Required

**1. Replace Feedback Submission**
```typescript
// OLD
import { submitFeedback } from '../lib/feedback';
const handleSubmit = async () => {
  await submitFeedback(userId, rating, feedbackText);
};

// NEW
import { submitFeedback } from '../presentation/services/api/feedbackApi';
const handleSubmit = async () => {
  await submitFeedback(userId, rating, feedbackText);
};
// Same signature, cleaner implementation
```

**2. Add Authentication Check**
```typescript
// OLD
const [userId, setUserId] = useState<string>('');

// NEW
const { user } = useAuth();
if (!user) return <div>Please sign in</div>;
```

#### Complete Example Refactor

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../presentation/hooks/useAuth';
import { submitFeedback } from '../presentation/services/api/feedbackApi';

const FeedbackPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      alert('Please sign in');
      return;
    }

    try {
      setSubmitting(true);
      await submitFeedback(user.uid, rating, feedbackText);
      alert('Thank you for your feedback!');
      navigate('/');
    } catch (error: any) {
      alert(`Failed to submit feedback: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return <div>Please sign in to provide feedback</div>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Feedback</h1>
      {/* Rating and textarea inputs */}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Feedback'}
      </button>
    </form>
  );
};
```

---

## Migration Checklist

### For Each Component:

- [ ] Replace `firebaseAuthService` with `useAuth()` hook
- [ ] Replace `getUserProfile()` calls with `useUser()` hook
- [ ] Replace `createUserProfile()` with `useUser()` hook
- [ ] Replace `incrementConversationCount()` with hook method
- [ ] Replace `lib/conversations` imports with `conversationApi`
- [ ] Replace `lib/feedback` imports with `feedbackApi`
- [ ] Remove manual state management for user/profile
- [ ] Remove manual useEffect for auth state
- [ ] Test all functionality

### After Migration:

- [ ] All components use new hooks
- [ ] No imports from `src/lib/` (except firebase.ts)
- [ ] No imports from legacy `src/services/` (except firebaseAuthService)
- [ ] All functionality works
- [ ] No console errors
- [ ] TypeScript compiles

---

## Benefits After Migration

1. **Less Code**: Hooks manage state internally
2. **Cleaner**: No manual useEffect chains
3. **Reusable**: Same hooks across all components
4. **Testable**: Easy to mock hooks
5. **Maintainable**: Single source of truth

---

## Common Pitfalls

### 1. Forgetting to pass `user` to `useUser()`
```typescript
// WRONG
const { profile } = useUser(); // user is undefined!

// CORRECT
const { user } = useAuth();
const { profile } = useUser(user);
```

### 2. Not handling loading states
```typescript
const { profile, loading } = useUser(user);

if (loading) return <div>Loading...</div>;
if (!profile) return <div>No profile</div>;
```

### 3. Calling hooks conditionally
```typescript
// WRONG
if (user) {
  const { profile } = useUser(user); // Hooks must be called unconditionally!
}

// CORRECT
const { user } = useAuth();
const { profile } = useUser(user); // Hook handles null user internally
```

---

## Testing After Migration

```bash
# 1. Build
npm run build

# 2. Start dev server
npm run dev

# 3. Test each page:
# - Sign in
# - Send messages (LearningPage)
# - Update profile (ProfilePage)
# - Submit feedback (FeedbackPage)
# - Check conversation count
# - Check limit enforcement
```

---

## Need Help?

If you encounter issues:

1. Check console for errors
2. Verify imports are correct
3. Ensure hooks are called unconditionally
4. Check that user is passed to `useUser()`
5. Verify TypeScript compilation

---

**After completing this migration, your frontend will be 100% clean hexagonal architecture!** 🎉
