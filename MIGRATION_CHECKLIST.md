# ✅ Frontend Migration Checklist

## Quick Reference for Completing 100% Migration

**Current Status**: 95% Complete | **Remaining**: 3 components + cleanup

---

## 📋 Step-by-Step Checklist

### Phase 1: Update LearningPage.tsx (2-3 hours)

```bash
# Open files
code src/pages/LearningPage.tsx
code doc/FRONTEND_MIGRATION_GUIDE.md
```

- [ ] **Step 1.1**: Replace imports
  ```typescript
  // Remove:
  import { sendMessage } from '@services/aiApi';
  import { getUserProfile, incrementConversationCount } from '../lib/userProfile';
  import { getUserConversations } from '../lib/conversations';
  
  // Add:
  import { useAuth } from '../presentation/hooks/useAuth';
  import { useUser } from '../presentation/hooks/useUser';
  import { sendMessage, getUserConversations } from '../presentation/services/api/conversationApi';
  ```

- [ ] **Step 1.2**: Replace auth state management
  ```typescript
  // Remove:
  const [user, setUser] = useState<FirebaseUser | null>(null);
  // useEffect with firebaseAuthService...
  
  // Add:
  const { user, isAuthenticated } = useAuth();
  ```

- [ ] **Step 1.3**: Replace profile management
  ```typescript
  // Remove:
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  // loadUserProfile function...
  
  // Add:
  const { 
    profile, 
    conversationCount,
    isProfileCompleted,
    isLimitReached,
    incrementConversationCount
  } = useUser(user);
  ```

- [ ] **Step 1.4**: Update sendMessage calls
  ```typescript
  // Use new API signature:
  const result = await sendMessage(user.uid, messageText, currentConversationId);
  ```

- [ ] **Step 1.5**: Test locally
  ```bash
  npm run dev
  # Test: Sign in, send messages, check profile
  ```

- [ ] **Step 1.6**: Fix any errors and commit
  ```bash
  git add src/pages/LearningPage.tsx
  git commit -m "refactor: migrate LearningPage to use hexagonal hooks/API"
  ```

---

### Phase 2: Update ProfilePage.tsx (1 hour)

```bash
code src/pages/ProfilePage.tsx
```

- [ ] **Step 2.1**: Replace imports
  ```typescript
  // Remove:
  import { getUserProfile, updateUserProfile } from '../lib/userProfile';
  
  // Add:
  import { useAuth } from '../presentation/hooks/useAuth';
  import { useUser } from '../presentation/hooks/useUser';
  ```

- [ ] **Step 2.2**: Use hooks
  ```typescript
  const { user } = useAuth();
  const { profile, loading, updateProfile } = useUser(user);
  ```

- [ ] **Step 2.3**: Update profile update logic
  ```typescript
  const handleSubmit = async (formData: any) => {
    await updateProfile(formData);
    // Profile automatically reloaded
  };
  ```

- [ ] **Step 2.4**: Test profile updates

- [ ] **Step 2.5**: Commit
  ```bash
  git add src/pages/ProfilePage.tsx
  git commit -m "refactor: migrate ProfilePage to use hexagonal hooks/API"
  ```

---

### Phase 3: Update FeedbackPage.tsx (30 minutes)

```bash
code src/pages/FeedbackPage.tsx
```

- [ ] **Step 3.1**: Replace imports
  ```typescript
  // Remove:
  import { submitFeedback } from '../lib/feedback';
  
  // Add:
  import { useAuth } from '../presentation/hooks/useAuth';
  import { submitFeedback } from '../presentation/services/api/feedbackApi';
  ```

- [ ] **Step 3.2**: Add auth check
  ```typescript
  const { user } = useAuth();
  if (!user) return <div>Please sign in</div>;
  ```

- [ ] **Step 3.3**: Test feedback submission

- [ ] **Step 3.4**: Commit
  ```bash
  git add src/pages/FeedbackPage.tsx
  git commit -m "refactor: migrate FeedbackPage to use hexagonal hooks/API"
  ```

---

### Phase 4: Remove Legacy Code (30 minutes)

```bash
# Review what will be deleted
cat doc/LEGACY_CODE_REMOVAL_GUIDE.md
```

- [ ] **Step 4.1**: Verify all components migrated
  ```bash
  # Search for legacy imports
  grep -r "from.*lib/userProfile" src/pages/
  grep -r "from.*lib/conversations" src/pages/
  grep -r "from.*lib/feedback" src/pages/
  # Should return no results
  ```

- [ ] **Step 4.2**: Run removal script
  ```bash
  ./scripts/remove-legacy-code.sh
  # Answer 'yes' when prompted
  ```

- [ ] **Step 4.3**: Fix any remaining import errors
  ```bash
  npm run build
  # Fix any errors that appear
  ```

- [ ] **Step 4.4**: Commit cleanup
  ```bash
  git add -A
  git commit -m "chore: remove legacy service and lib files, complete migration to hexagonal architecture"
  ```

---

### Phase 5: Final Testing (1 hour)

- [ ] **Test 5.1**: Build passes
  ```bash
  npm run build
  # Should complete without errors
  ```

- [ ] **Test 5.2**: Architecture test passes
  ```bash
  npm run test:architecture
  # Should show high success rate
  ```

- [ ] **Test 5.3**: Manual testing
  - [ ] Sign in with Google
  - [ ] Send a message and get AI response
  - [ ] Check conversation appears in history
  - [ ] Update profile
  - [ ] Send 3 messages → profile prompt should appear
  - [ ] Complete profile
  - [ ] Send more messages → should work
  - [ ] Reach conversation limit → should redirect to feedback
  - [ ] Submit feedback
  - [ ] Sign out and sign in again

- [ ] **Test 5.4**: Check console
  - [ ] No errors in browser console
  - [ ] No errors in server console
  - [ ] Proper logging from hooks and API services

- [ ] **Test 5.5**: Final commit
  ```bash
  git add -A
  git commit -m "chore: verify 100% migration complete, all tests passing"
  git tag v2.0.0-hexagonal
  ```

---

## 🚨 Common Issues & Fixes

### Issue 1: "Cannot find module '../lib/userProfile'"
**Fix**: Replace import with hooks:
```typescript
import { useUser } from '../presentation/hooks/useUser';
```

### Issue 2: "user is undefined in useUser"
**Fix**: Get user from useAuth first:
```typescript
const { user } = useAuth();
const { profile } = useUser(user);
```

### Issue 3: "Profile not loading"
**Fix**: Check if user exists and handle loading state:
```typescript
const { profile, loading } = useUser(user);
if (loading) return <div>Loading...</div>;
```

### Issue 4: TypeScript errors after removing legacy code
**Fix**: Update imports to use new API services:
```typescript
import { sendMessage } from '../presentation/services/api/conversationApi';
```

---

## 📊 Progress Tracker

| Task | Estimated | Actual | Status |
|------|-----------|--------|--------|
| LearningPage.tsx | 2-3h | ___ | ⬜ Not Started |
| ProfilePage.tsx | 1h | ___ | ⬜ Not Started |
| FeedbackPage.tsx | 30m | ___ | ⬜ Not Started |
| Remove legacy code | 30m | ___ | ⬜ Not Started |
| Final testing | 1h | ___ | ⬜ Not Started |
| **Total** | **~5-6h** | **___** | **0/5 Complete** |

**Update this as you go!** ✏️

---

## 🎯 Success Criteria

You're done when ALL of these are true:

- ✅ All 3 page components migrated
- ✅ `npm run build` passes without errors
- ✅ `npm run test:architecture` shows 100% success
- ✅ No imports from `src/lib/` (except firebase.ts)
- ✅ No imports from legacy services
- ✅ All manual tests pass
- ✅ No console errors
- ✅ Legacy files removed

---

## 📚 Quick Reference

### Useful Commands
```bash
# Start development
npm run dev

# Build everything
npm run build

# Test architecture
npm run test:architecture

# Search for legacy imports
grep -r "from.*lib/" src/pages/

# Remove legacy code (after migration)
./scripts/remove-legacy-code.sh
```

### Useful Files
- [Frontend Migration Guide](./doc/FRONTEND_MIGRATION_GUIDE.md) - Detailed steps
- [Migration Status](./doc/MIGRATION_STATUS.md) - Overall status
- [Legacy Removal Guide](./doc/LEGACY_CODE_REMOVAL_GUIDE.md) - What to delete

---

## 🎉 When Complete

You'll have achieved:
- ✅ 100% clean hexagonal architecture
- ✅ 75% less backend code
- ✅ ~50% less frontend code
- ✅ Zero legacy code
- ✅ Production ready
- ✅ Fully documented

**Let's finish strong!** 💪

---

*Print this checklist and check off items as you complete them!*



import { useAuth } from '../presentation/hooks/useAuth';
import { useUser } from '../presentation/hooks/useUser';
import { sendMessage } from '../presentation/services/api/conversationApi';

const NewFeature = () => {
  const { user } = useAuth();
  const { profile, updateProfile } = useUser(user);
  
  // Clean, modern, hexagonal!
};