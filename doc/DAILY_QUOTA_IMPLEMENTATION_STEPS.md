# Daily Quota Feature - Implementation Steps

## Quick Start: 6-Step Implementation

---

## Step 1: Create Domain Layer (15 minutes)

### 1.1 Create Value Object

```bash
# Create the file
touch src/domain/valueObjects/DailyQuota.ts
```

Copy the `DailyQuota` class from the design document.

### 1.2 Create Domain Error

```bash
# Create the file
touch src/domain/errors/DailyLimitReachedError.ts
```

Copy the `DailyLimitReachedError` class from the design document.

### 1.3 Update exports

```typescript
// src/domain/valueObjects/index.ts
export * from './DailyQuota';

// src/domain/errors/index.ts
export * from './DailyLimitReachedError';
```

---

## Step 2: Create Application Layer (20 minutes)

### 2.1 Create Repository Interface

```bash
touch src/application/ports/output/IDailyQuotaRepository.ts
```

Copy interface from design document.

### 2.2 Create Get Quota Use Case

```bash
touch src/application/useCases/GetDailyQuotaUseCase.ts
```

Copy use case from design document.

### 2.3 Update SendMessageUseCase

Edit `src/application/useCases/SendMessageUseCase.ts`:
- Add `IDailyQuotaRepository` to constructor
- Add quota check at start of `execute()`
- Add quota increment after successful message
- Add quota to response

---

## Step 3: Create Infrastructure Layer (30 minutes)

### 3.1 Create Firestore Repository

```bash
touch src/infrastructure/adapters/database/FirestoreDailyQuotaRepository.ts
```

Copy full implementation from design document.

### 3.2 Create Controller

```bash
touch src/infrastructure/http/controllers/QuotaController.ts
```

Copy controller from design document.

### 3.3 Create Routes

```bash
touch src/infrastructure/http/routes/quotaRoutes.ts
```

Copy routes from design document.

### 3.4 Update Server

Edit `server/index.js` to add:

```javascript
// Import quota routes (after other route imports)
try {
  const { default: quotaRoutes } = await import('../dist/infrastructure/http/routes/quotaRoutes.js');
  app.use('/api', quotaRoutes);
  console.log('✅ Quota routes loaded');
} catch (error) {
  console.log('⚠️  Quota routes not loaded:', error.message);
}
```

### 3.5 Update Dependency Container

Edit `src/infrastructure/config/DependencyContainer.ts`:

```typescript
import { FirestoreDailyQuotaRepository } from '../adapters/database/FirestoreDailyQuotaRepository';
import { IDailyQuotaRepository } from '../../application/ports/output/IDailyQuotaRepository';
import { GetDailyQuotaUseCase } from '../../application/useCases/GetDailyQuotaUseCase';

export interface Dependencies {
  userRepository: IUserRepository;
  conversationRepository: IConversationRepository;
  aiProvider: IAIProvider;
  dailyQuotaRepository: IDailyQuotaRepository; // ADD THIS
}

private constructor() {
  this.dependencies = {
    userRepository: new FirestoreUserRepository(),
    conversationRepository: new FirestoreConversationRepository(),
    aiProvider: new ClaudeBackendAdapter(),
    dailyQuotaRepository: new FirestoreDailyQuotaRepository(), // ADD THIS
  };
}

public getDailyQuotaRepository(): IDailyQuotaRepository {
  return this.dependencies.dailyQuotaRepository;
}

public getGetDailyQuotaUseCase(): GetDailyQuotaUseCase {
  return new GetDailyQuotaUseCase(this.dependencies.dailyQuotaRepository);
}

public getSendMessageUseCase(): SendMessageUseCase {
  return new SendMessageUseCase(
    this.dependencies.userRepository,
    this.dependencies.conversationRepository,
    this.dependencies.aiProvider,
    this.dependencies.dailyQuotaRepository // ADD THIS
  );
}
```

---

## Step 4: Update Backend Routes & Controllers (15 minutes)

### 4.1 Update ConversationController

Edit `src/infrastructure/http/controllers/ConversationController.ts`:

```typescript
import { DailyLimitReachedError } from '../../../domain/errors/DailyLimitReachedError';

async sendMessage(req: Request, res: Response): Promise<void> {
  try {
    // ... existing code ...

    const result = await this.sendMessageUseCase.execute({
      userId,
      message,
      conversationId
    });

    res.json({
      success: true,
      data: result // Now includes dailyQuota
    });
  } catch (error: any) {
    if (error instanceof DailyLimitReachedError) {
      res.status(429).json({
        success: false,
        error: error.message,
        code: 'DAILY_LIMIT_REACHED',
        quota: {
          count: error.currentCount,
          limit: error.limit,
          remaining: 0,
          resetAt: error.resetAt.toISOString(),
          isLimitReached: true
        }
      });
      return;
    }

    // ... existing error handling ...
  }
}
```

### 4.2 Update conversationRoutes.ts

Edit `src/infrastructure/http/routes/conversationRoutes.ts` to inject `dailyQuotaRepository`:

```typescript
const dailyQuotaRepository = new FirestoreDailyQuotaRepository();

const sendMessageUseCase = new SendMessageUseCase(
  userRepository,
  conversationRepository,
  aiProvider,
  dailyQuotaRepository // ADD THIS
);
```

---

## Step 5: Create Frontend Services & Hooks (25 minutes)

### 5.1 Create Quota API Service

```bash
touch src/presentation/services/api/quotaApi.ts
```

Copy from design document.

### 5.2 Update API index

Edit `src/presentation/services/api/index.ts`:

```typescript
export * from './quotaApi';
```

### 5.3 Create useDailyQuota Hook

```bash
touch src/presentation/hooks/useDailyQuota.ts
```

Copy from design document.

### 5.4 Update conversationApi

Edit `src/presentation/services/api/conversationApi.ts` to handle quota in response:

```typescript
export interface SendMessageResponse {
  conversationId: string;
  userMessage: Message;
  assistantMessage: Message;
  dailyQuota?: {
    count: number;
    limit: number;
    remaining: number;
    resetAt: string;
    isLimitReached: boolean;
  };
}
```

---

## Step 6: Update Frontend UI (30 minutes)

### 6.1 Update LearningPage

Edit `src/pages/LearningPage.tsx`:

1. Import the hook:
```typescript
import { useDailyQuota } from '../presentation/hooks/useDailyQuota';
```

2. Use the hook:
```typescript
const { 
  quota, 
  refreshQuota, 
  getResetTimeLocal, 
  getTimeUntilReset, 
  isLimitReached,
  remaining 
} = useDailyQuota(user);
```

3. Add quota display component (see design doc)

4. Update handleSendMessage to check limit

5. Disable chat when limit reached

### 6.2 Create Quota Display Component

```bash
touch src/components/DailyQuotaDisplay.tsx
```

```typescript
// src/components/DailyQuotaDisplay.tsx

import React from 'react';

interface DailyQuotaDisplayProps {
  count: number;
  limit: number;
  remaining: number;
  resetTimeLocal: string;
  timeUntilReset: string;
  isLimitReached: boolean;
}

export const DailyQuotaDisplay: React.FC<DailyQuotaDisplayProps> = ({
  remaining,
  limit,
  resetTimeLocal,
  timeUntilReset,
  isLimitReached
}) => {
  const getColorClasses = () => {
    if (isLimitReached) {
      return 'bg-red-100 border-red-300 text-red-800';
    }
    if (remaining <= 5) {
      return 'bg-orange-100 border-orange-300 text-orange-800';
    }
    return 'bg-purple-100 border-purple-300 text-purple-800';
  };

  return (
    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getColorClasses()}`}>
      <span className="text-xs font-medium">
        💬 {remaining}/{limit} remaining today
      </span>
      <span className="text-xs opacity-75">
        • Resets in {timeUntilReset}
      </span>
    </div>
  );
};
```

---

## Step 7: Build & Test (20 minutes)

### 7.1 Build Backend

```bash
npm run build:backend
```

### 7.2 Start Development Server

```bash
npm run dev
```

### 7.3 Test API Endpoints

```bash
# Test get quota
curl http://localhost:3001/api/users/YOUR_USER_ID/quota

# Test send message (should increment quota)
curl -X POST http://localhost:3001/api/conversations/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "userId": "YOUR_USER_ID",
    "message": "Test message"
  }'
```

### 7.4 Test Frontend

1. Open http://localhost:3000
2. Sign in
3. Check quota display appears
4. Send messages and watch quota decrease
5. Test limit reached state (send 20+ messages)

---

## Step 8: Firestore Setup (10 minutes)

### 8.1 Create Collection

The collection will be created automatically on first use, but you can create indexes:

### 8.2 Create Indexes

In Firebase Console > Firestore > Indexes, create:

**Collection: `dailyConversations`**

Index 1:
- Field: `userId` (Ascending)
- Field: `date` (Descending)

Index 2:
- Field: `userId` (Ascending)
- Field: `createdAt` (Descending)

Or use Firebase CLI:

```bash
# firestore.indexes.json
{
  "indexes": [
    {
      "collectionGroup": "dailyConversations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "date", "order": "DESCENDING" }
      ]
    }
  ]
}
```

```bash
firebase deploy --only firestore:indexes
```

---

## Step 9: Remove Old Limit Logic (15 minutes)

### 9.1 Remove from Domain Model

Edit `src/domain/models/User.ts`:
- Remove `limitReached` field (if you want, or keep for migration)

### 9.2 Remove from Frontend

Search and remove:
- Old conversation limit checks (`conversationCount >= 50`)
- Old `limitReached` checks
- Old feedback redirect logic

### 9.3 Update Constants

Edit or remove `src/config/conversationLimit.ts`

---

## Step 10: Documentation & Deployment (15 minutes)

### 10.1 Update README

Add section about daily quota feature.

### 10.2 Update API Documentation

Update `doc/ARCHITECTURE_FLOW.md` with new endpoint.

### 10.3 Deploy

**Backend (Render)**:
```bash
npm run build
npm start
```

**Frontend (Netlify)**:
```bash
npm run build:frontend
# Deploy dist/ folder
```

---

## Verification Checklist

### Backend
- [ ] New Firestore collection `dailyConversations` created
- [ ] GET `/api/users/:userId/quota` returns correct data
- [ ] POST `/api/conversations/messages` includes quota in response
- [ ] POST `/api/conversations/messages` rejects when limit reached
- [ ] Quota increments atomically (test with concurrent requests)
- [ ] Reset time is correct (midnight UTC)

### Frontend
- [ ] Quota display shows on LearningPage
- [ ] Remaining count updates after each message
- [ ] Reset time shows in user's local timezone
- [ ] Chat blocked when limit reached
- [ ] Warning shown when approaching limit
- [ ] Countdown timer accurate

### Edge Cases
- [ ] First conversation of the day creates new doc
- [ ] Midnight transition creates new doc with count=0
- [ ] Multiple tabs stay in sync (refresh quota)
- [ ] Error handling for network failures
- [ ] Transaction rollback works

---

## Troubleshooting

### Issue: Quota not incrementing
**Solution**: Check that transaction is completing successfully. Add logging in `FirestoreDailyQuotaRepository.incrementTodayCount()`.

### Issue: Reset time wrong
**Solution**: Ensure `getNextMidnightUTC()` sets UTC hours, not local time.

### Issue: TypeScript errors
**Solution**: Run `npm run build:backend` and check for errors in new files.

### Issue: Quota not showing in UI
**Solution**: Check that `useDailyQuota` hook is fetching data. Check network tab for API calls.

---

## Total Implementation Time

| Step | Time |
|------|------|
| Domain Layer | 15 min |
| Application Layer | 20 min |
| Infrastructure Layer | 30 min |
| Backend Routes | 15 min |
| Frontend Services | 25 min |
| Frontend UI | 30 min |
| Build & Test | 20 min |
| Firestore Setup | 10 min |
| Remove Old Logic | 15 min |
| Documentation | 15 min |
| **Total** | **~3 hours** |

---

## Next Steps After Implementation

1. **Monitor Usage**: Check Firestore for quota documents
2. **Analytics**: Track how many users hit the limit
3. **User Feedback**: Collect feedback on the 20/day limit
4. **Optimization**: Consider caching quota in memory
5. **Enhancement**: Add premium tiers with higher limits

---

**Ready to implement? Start with Step 1!** 🚀
