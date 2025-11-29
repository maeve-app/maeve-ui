# 🗑️ Legacy Code Removal Guide

## Files Marked for Removal

After frontend components are refactored to use the new hooks and API services, the following legacy files can be safely removed:

---

## ❌ Safe to Delete Immediately

### Empty or Unused Files
```bash
# Delete these files - they're empty or not used
rm src/services/adaptationEngine.ts        # 0 bytes - empty
rm src/services/questionGenerator.ts       # 0 bytes - empty
```

---

## ⚠️ Remove After Frontend Refactoring

### Legacy Service Files (src/services/)

Once all components use the new API services and hooks:

```bash
# Old AI API services - replaced by presentation/services/api/
rm src/services/aiApi.ts                   # 4347 bytes - replaced by conversationApi.ts
rm src/services/claudeApi.ts               # 2001 bytes - replaced by ClaudeBackendAdapter
rm src/services/ollamaApi.ts               # 2389 bytes - not in use
rm src/services/aiService.ts               # 1572 bytes - replaced by hexagonal architecture
rm src/services/api.ts                     # 1180 bytes - replaced by baseApi.ts

# Conversation management - moved to domain/application layers
rm src/services/conversationFlowController.ts    # 4550 bytes
rm src/services/conversationStateManager.ts      # 8583 bytes
rm src/services/conversationStorage.ts           # 9412 bytes

# Analysis services - can be refactored to domain services
rm src/services/responseAnalyzer.ts              # 10461 bytes
rm src/services/expertiseDetector.ts             # 8330 bytes
rm src/services/hintProvider.ts                  # 8246 bytes
rm src/services/draftingPhaseTracker.ts          # 8958 bytes

# Keep these (still needed):
# ✅ src/services/firebaseAuthService.ts     - Auth still needed
# ✅ src/services/hexagonalApiService.ts     - Being replaced by new API services
# ✅ src/services/contextExtractor.ts        - Can be domain service
# ✅ src/services/documentProcessor.ts       - Can be domain service
```

---

## 📦 Refactor or Remove (src/lib/)

These files directly access Firestore. Refactor components to use the new API services instead:

```bash
# After components use new API services:
rm src/lib/achievements.ts                 # 7882 bytes - move to backend use case
rm src/lib/conversations.ts                # 7052 bytes - replaced by conversationApi.ts
rm src/lib/feedback.ts                     # 2312 bytes - replaced by feedbackApi.ts
rm src/lib/progress.ts                     # 10371 bytes - move to backend use case
rm src/lib/userProfile.ts                  # 5901 bytes - replaced by userApi.ts

# Keep this:
# ✅ src/lib/firebase.ts                   - Firebase client SDK initialization
```

---

## 🔄 Migration Steps

### Phase 1: Update Components to Use New API Services

1. **LearningPage.tsx**
   ```typescript
   // OLD
   import { sendMessage } from '@services/aiApi';
   import { getUserProfile, incrementConversationCount } from '../lib/userProfile';
   
   // NEW
   import { useAuth } from '@presentation/hooks/useAuth';
   import { useUser } from '@presentation/hooks/useUser';
   import { sendMessage } from '@presentation/services/api/conversationApi';
   ```

2. **ProfilePage.tsx**
   ```typescript
   // OLD
   import { getUserProfile, updateUserProfile } from '../lib/userProfile';
   
   // NEW
   import { useUser } from '@presentation/hooks/useUser';
   // Or use userApi directly
   import { getUserProfile, updateUserProfile } from '@presentation/services/api/userApi';
   ```

3. **FeedbackPage.tsx**
   ```typescript
   // OLD
   import { submitFeedback } from '../lib/feedback';
   
   // NEW
   import { submitFeedback } from '@presentation/services/api/feedbackApi';
   ```

### Phase 2: Test Thoroughly

```bash
# Test each page after refactoring
npm run dev

# Manual testing:
# 1. Sign in
# 2. Send messages
# 3. Update profile
# 4. Submit feedback
# 5. Check conversation history
```

### Phase 3: Remove Legacy Files

```bash
# Create a backup first
mkdir -p backup/legacy-services
cp -r src/services/*.ts backup/legacy-services/
cp -r src/lib/*.ts backup/legacy-services/

# Remove legacy files
rm src/services/aiApi.ts
rm src/services/claudeApi.ts
rm src/services/ollamaApi.ts
rm src/services/aiService.ts
rm src/services/api.ts
rm src/services/conversationFlowController.ts
rm src/services/conversationStateManager.ts
rm src/services/conversationStorage.ts
rm src/services/responseAnalyzer.ts
rm src/services/expertiseDetector.ts
rm src/services/hintProvider.ts
rm src/services/draftingPhaseTracker.ts
rm src/services/adaptationEngine.ts
rm src/services/questionGenerator.ts

rm src/lib/achievements.ts
rm src/lib/conversations.ts
rm src/lib/feedback.ts
rm src/lib/progress.ts
rm src/lib/userProfile.ts
```

### Phase 4: Update Imports

```bash
# Search for any remaining imports of deleted files
grep -r "from.*services/aiApi" src/
grep -r "from.*lib/userProfile" src/
grep -r "from.*lib/conversations" src/

# Fix any found references
```

### Phase 5: Clean Build

```bash
# Remove old build artifacts
rm -rf dist/
rm -rf node_modules/.vite/

# Rebuild
npm run build

# Test
npm run dev
```

---

## 📊 Expected Impact

### Files Removed
- **~20 service files** (~70KB of code)
- **~5 lib files** (~33KB of code)
- **Total**: ~25 files, ~103KB of legacy code

### Benefits
- ✅ **Single source of truth** - No duplicate implementations
- ✅ **Clear architecture** - Only hexagonal structure remains
- ✅ **Easier maintenance** - Less code to maintain
- ✅ **Better testing** - Clear boundaries for testing
- ✅ **Improved scalability** - Modular design

---

## ⚠️ Important Notes

### DO NOT Delete These Files

```bash
# Authentication
src/services/firebaseAuthService.ts        # Still needed for Firebase auth

# Firebase client initialization
src/lib/firebase.ts                        # Firebase client SDK setup

# Domain services (can be refactored, not deleted)
src/services/contextExtractor.ts           # Can become domain service
src/services/documentProcessor.ts          # Can become domain service
```

### Backup Strategy

Before deleting any files:

```bash
# Create timestamped backup
mkdir -p backups/$(date +%Y%m%d_%H%M%S)
cp -r src/services backups/$(date +%Y%m%d_%H%M%S)/
cp -r src/lib backups/$(date +%Y%m%d_%H%M%S)/
```

---

## 🧪 Testing Checklist

Before removing files, ensure:

- [ ] All pages load without errors
- [ ] Authentication works
- [ ] Sending messages works
- [ ] Conversation history loads
- [ ] Profile updates work
- [ ] Feedback submission works
- [ ] No console errors
- [ ] No import errors
- [ ] TypeScript compiles
- [ ] Build succeeds

---

## 📝 After Removal

### Update Documentation

1. Update `README.md` - Remove references to old services
2. Update architecture diagrams - Show only hexagonal structure
3. Update developer guide - Document new API services only

### Git Commit Message

```bash
git add .
git commit -m "refactor: remove legacy services, complete hexagonal architecture migration

- Removed ~25 legacy service and lib files
- All components now use hexagonal API services and hooks
- Single source of truth for business logic
- Cleaner, more maintainable codebase

BREAKING CHANGE: Legacy service files removed. All imports updated to use new API services.
"
```

---

## 🎯 Success Criteria

After removal:

- ✅ No files in `src/services/` except:
  - `firebaseAuthService.ts`
  - (optionally) domain services like `contextExtractor.ts`
  
- ✅ No files in `src/lib/` except:
  - `firebase.ts`
  
- ✅ All functionality works
- ✅ No TypeScript errors
- ✅ No console errors
- ✅ Build succeeds
- ✅ Tests pass

---

**Once completed, the codebase will be 100% clean hexagonal architecture!** 🎉
