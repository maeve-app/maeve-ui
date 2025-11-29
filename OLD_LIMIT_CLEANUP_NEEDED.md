# 🚨 Old Conversation Limit Cleanup Required

## Issue Found
The codebase has **TWO conflicting limit systems**:

1. **❌ OLD SYSTEM**: 6 total conversations (from `conversationLimit.json`)
2. **✅ NEW SYSTEM**: 20 conversations per day (daily quota)

## What I've Fixed
✅ **Domain Model (`User.ts`)**:
- Removed `CONVERSATION_LIMIT` import
- Removed logic that sets `limitReached = true` after 6 conversations
- Updated comments to clarify daily quota is handled separately
- Kept `limitReached` field for backward compatibility

## What Still Needs Cleanup

### 🔧 Frontend Files That Need Updates

#### 1. `src/pages/LearningPage.tsx`
**Current Issues:**
- Still imports `CONVERSATION_LIMIT` (6 conversations)
- Still checks `userProfile.limitReached` for old limit
- Still shows "X/6 conversations" counter
- Still redirects to feedback after 6 conversations

**What to do:**
- Remove `CONVERSATION_LIMIT` import
- Replace old limit logic with daily quota hook
- Update UI to show daily quota instead
- Remove old limit-reached checks

#### 2. `src/pages/FeedbackPage.tsx`
**Current Issues:**
- Redirects users who haven't reached old limit

**What to do:**
- Remove `limitReached` check or update logic

#### 3. `src/lib/userProfile.ts`
**Current Issues:**
- Still imports `CONVERSATION_LIMIT`
- Still sets `limitReached = true` after 6 conversations
- Has `markLimitReached()` function for old system

**What to do:**
- Remove old limit logic
- Keep `limitReached` field but don't auto-set it
- Remove or update `markLimitReached()` function

#### 4. `src/presentation/hooks/useUser.ts`
**Current Issues:**
- Exposes `isLimitReached` based on old system

**What to do:**
- Keep field but clarify it's not used for daily quota
- Or remove if not needed

### 🗂️ Config Files

#### 5. `src/config/conversationLimit.ts` & `conversationLimit.json`
**What to do:**
- Can be deleted (no longer needed)
- Or repurpose for other limits

## ✅ Recommended Action Plan

### Option 1: Quick Fix (Recommended)
1. **Update `LearningPage.tsx`** to use daily quota hook instead of old limit
2. **Remove old limit checks** from `lib/userProfile.ts`
3. **Keep `limitReached` field** but don't auto-set it (for backward compatibility)

### Option 2: Complete Cleanup
1. Remove all `limitReached` references
2. Delete config files
3. Update all frontend components
4. Clean up database schema

## 🎯 Priority: Update LearningPage.tsx

**Most Important:** The `LearningPage.tsx` is currently blocking users after 6 conversations instead of allowing 20 per day.

**Quick Fix Code:**
```typescript
// REMOVE this import:
// import { CONVERSATION_LIMIT } from '../config/conversationLimit';

// ADD daily quota hook:
import { useDailyQuota } from '../presentation/hooks/useDailyQuota';

// REPLACE old limit logic with:
const { quota, isLimitReached, getResetTimeLocal } = useDailyQuota(user);

// REMOVE old limit checks and use daily quota instead
```

## 🚨 Current Impact

**Right now, users are limited to 6 total conversations instead of 20 per day!**

The daily quota system is working, but the old 6-conversation limit is blocking users first.

## Next Steps

1. **Immediate**: Update `LearningPage.tsx` to remove old limit logic
2. **Soon**: Clean up `lib/userProfile.ts` 
3. **Later**: Complete cleanup of all references

Would you like me to implement the quick fix for `LearningPage.tsx`?
