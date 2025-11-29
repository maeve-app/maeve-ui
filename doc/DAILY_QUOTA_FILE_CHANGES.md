# Daily Quota Feature - File Changes Summary

Quick reference for all files that need to be created or modified.

---

## 📁 New Files to Create (9 files)

```
src/
├── domain/
│   ├── valueObjects/
│   │   └── DailyQuota.ts                                    ✨ NEW
│   └── errors/
│       └── DailyLimitReachedError.ts                        ✨ NEW
│
├── application/
│   ├── ports/output/
│   │   └── IDailyQuotaRepository.ts                         ✨ NEW
│   └── useCases/
│       └── GetDailyQuotaUseCase.ts                          ✨ NEW
│
├── infrastructure/
│   ├── adapters/database/
│   │   └── FirestoreDailyQuotaRepository.ts                 ✨ NEW
│   ├── http/
│   │   ├── controllers/
│   │   │   └── QuotaController.ts                           ✨ NEW
│   │   └── routes/
│   │       └── quotaRoutes.ts                               ✨ NEW
│
└── presentation/
    ├── services/api/
    │   └── quotaApi.ts                                      ✨ NEW
    └── hooks/
        └── useDailyQuota.ts                                 ✨ NEW
```

---

## 📝 Files to Modify (8 files)

```
1. src/domain/valueObjects/index.ts                          🔧 MODIFY
2. src/domain/errors/index.ts                                🔧 MODIFY
3. src/application/useCases/SendMessageUseCase.ts            🔧 MODIFY
4. src/infrastructure/config/DependencyContainer.ts          🔧 MODIFY
5. src/infrastructure/http/controllers/ConversationController.ts  🔧 MODIFY
6. src/infrastructure/http/routes/conversationRoutes.ts      🔧 MODIFY
7. src/presentation/services/api/index.ts                    🔧 MODIFY
8. src/pages/LearningPage.tsx                                🔧 MODIFY
9. server/index.js                                           🔧 MODIFY
```

---

## Detailed Modifications

### 1. `src/domain/valueObjects/index.ts`

```typescript
// Add this line
export * from './DailyQuota';
```

---

### 2. `src/domain/errors/index.ts`

```typescript
// Add this line
export * from './DailyLimitReachedError';
```

---

### 3. `src/application/useCases/SendMessageUseCase.ts`

**Changes**:
- Add import for `IDailyQuotaRepository`
- Add import for `DailyLimitReachedError`
- Add repository to constructor
- Add quota check at start of `execute()`
- Add quota increment after save
- Add quota to response type

```typescript
// ADD IMPORTS
import { IDailyQuotaRepository } from '../ports/output/IDailyQuotaRepository';
import { DailyLimitReachedError } from '../../domain/errors/DailyLimitReachedError';

// UPDATE RESPONSE TYPE
export interface SendMessageResponse {
  conversationId: string;
  userMessage: {
    id: string;
    content: string;
    role: 'user';
    timestamp: Date;
  };
  assistantMessage: {
    id: string;
    content: string;
    role: 'assistant';
    timestamp: Date;
  };
  dailyQuota?: {  // ADD THIS
    count: number;
    limit: number;
    remaining: number;
    resetAt: string;
    isLimitReached: boolean;
  };
}

export class SendMessageUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly conversationRepository: IConversationRepository,
    private readonly aiProvider: IAIProvider,
    private readonly dailyQuotaRepository: IDailyQuotaRepository  // ADD THIS
  ) {}

  async execute(request: SendMessageRequest): Promise<SendMessageResponse> {
    const userId = UserId.create(request.userId);

    // ADD: Check daily quota FIRST
    const canSend = await this.dailyQuotaRepository.canSendMessage(userId);
    if (!canSend) {
      const quota = await this.dailyQuotaRepository.getTodayQuota(userId);
      throw new DailyLimitReachedError(
        quota.getResetAt(),
        quota.getCount(),
        quota.getLimit()
      );
    }

    // ... existing code for sending message ...

    // ADD: Increment quota after successful save
    const updatedQuota = await this.dailyQuotaRepository.incrementTodayCount(userId);

    // ADD: Include quota in response
    return {
      conversationId: conversation.getId().getValue(),
      userMessage: {
        id: userMessage.getId().getValue(),
        content: userMessage.getContent(),
        role: 'user',
        timestamp: userMessage.getTimestamp(),
      },
      assistantMessage: {
        id: assistantMessage.getId().getValue(),
        content: assistantMessage.getContent(),
        role: 'assistant',
        timestamp: assistantMessage.getTimestamp(),
      },
      dailyQuota: updatedQuota.toObject()  // ADD THIS
    };
  }
}
```

---

### 4. `src/infrastructure/config/DependencyContainer.ts`

```typescript
// ADD IMPORTS
import { FirestoreDailyQuotaRepository } from '../adapters/database/FirestoreDailyQuotaRepository';
import { IDailyQuotaRepository } from '../../application/ports/output/IDailyQuotaRepository';
import { GetDailyQuotaUseCase } from '../../application/useCases/GetDailyQuotaUseCase';

// UPDATE INTERFACE
export interface Dependencies {
  userRepository: IUserRepository;
  conversationRepository: IConversationRepository;
  aiProvider: IAIProvider;
  dailyQuotaRepository: IDailyQuotaRepository;  // ADD THIS
}

export class DependencyContainer {
  // UPDATE CONSTRUCTOR
  private constructor() {
    this.dependencies = {
      userRepository: new FirestoreUserRepository(),
      conversationRepository: new FirestoreConversationRepository(),
      aiProvider: new ClaudeBackendAdapter(),
      dailyQuotaRepository: new FirestoreDailyQuotaRepository(),  // ADD THIS
    };
  }

  // ADD METHOD
  public getDailyQuotaRepository(): IDailyQuotaRepository {
    return this.dependencies.dailyQuotaRepository;
  }

  // ADD METHOD
  public getGetDailyQuotaUseCase(): GetDailyQuotaUseCase {
    return new GetDailyQuotaUseCase(this.dependencies.dailyQuotaRepository);
  }

  // UPDATE METHOD
  public getSendMessageUseCase(): SendMessageUseCase {
    return new SendMessageUseCase(
      this.dependencies.userRepository,
      this.dependencies.conversationRepository,
      this.dependencies.aiProvider,
      this.dependencies.dailyQuotaRepository  // ADD THIS
    );
  }
}
```

---

### 5. `src/infrastructure/http/controllers/ConversationController.ts`

```typescript
// ADD IMPORT
import { DailyLimitReachedError } from '../../../domain/errors/DailyLimitReachedError';

export class ConversationController {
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
        data: result  // Now includes dailyQuota
      });
    } catch (error: any) {
      // ADD THIS BLOCK BEFORE OTHER ERROR HANDLING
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
}
```

---

### 6. `src/infrastructure/http/routes/conversationRoutes.ts`

```typescript
// ADD IMPORT
import { FirestoreDailyQuotaRepository } from '../../adapters/database/FirestoreDailyQuotaRepository';

// UPDATE INITIALIZATION
const userRepository = new FirestoreUserRepository();
const conversationRepository = new FirestoreConversationRepository();
const aiProvider = new ClaudeBackendAdapter();
const dailyQuotaRepository = new FirestoreDailyQuotaRepository();  // ADD THIS

const sendMessageUseCase = new SendMessageUseCase(
  userRepository,
  conversationRepository,
  aiProvider,
  dailyQuotaRepository  // ADD THIS
);
```

---

### 7. `src/presentation/services/api/index.ts`

```typescript
// ADD THIS LINE
export * from './quotaApi';
```

---

### 8. `src/pages/LearningPage.tsx`

```typescript
// ADD IMPORTS
import { useDailyQuota } from '../presentation/hooks/useDailyQuota';

const LearningPage = () => {
  // ... existing hooks ...
  const { user } = useAuth();

  // ADD THIS HOOK
  const { 
    quota, 
    refreshQuota, 
    getResetTimeLocal, 
    getTimeUntilReset, 
    isLimitReached,
    remaining 
  } = useDailyQuota(user);

  // UPDATE handleSendMessage
  const handleSendMessage = async (messageText: string) => {
    // ADD: Check limit first
    if (isLimitReached) {
      alert(`Daily limit reached. Resets at ${getResetTimeLocal()}`);
      return;
    }

    try {
      const result = await sendMessage(user.uid, messageText, currentConversationId);
      
      // ADD: Refresh quota after message
      if (result.dailyQuota) {
        refreshQuota();
      }

      // ... rest of existing code ...
    } catch (error: any) {
      // ADD: Handle quota error
      if (error.code === 'DAILY_LIMIT_REACHED') {
        alert(`Daily limit reached. Resets at ${getResetTimeLocal()}`);
        refreshQuota();
        return;
      }

      // ... existing error handling ...
    }
  };

  return (
    <div>
      {/* ADD: Quota Display */}
      {quota && (
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${
          isLimitReached
            ? 'bg-red-100 border-red-300 text-red-800'
            : remaining <= 5
            ? 'bg-orange-100 border-orange-300 text-orange-800'
            : 'bg-purple-100 border-purple-300 text-purple-800'
        }`}>
          <span className="text-xs font-medium">
            💬 {remaining}/{quota.limit} remaining today
          </span>
          <span className="text-xs opacity-75">
            • Resets in {getTimeUntilReset()}
          </span>
        </div>
      )}

      {/* ADD: Limit Reached Message */}
      {isLimitReached && (
        <div className="mb-4 bg-red-50 border-2 border-red-300 rounded-xl p-6 text-center">
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Daily Limit Reached
          </h3>
          <p className="text-red-700 mb-4">
            You've used all 20 conversations for today. Resets at{' '}
            <strong>{getResetTimeLocal()}</strong> ({getTimeUntilReset()} from now).
          </p>
        </div>
      )}

      {/* UPDATE: Disable chat when limit reached */}
      <ChatInterface 
        onSendMessage={handleSendMessage}
        disabled={isLimitReached}  // ADD THIS
        messages={chatMessages}
      />
    </div>
  );
};
```

---

### 9. `server/index.js`

```javascript
// ADD: Import and use quota routes (after other route imports)

// Around line 200, after other hexagonal routes
try {
  const { default: quotaRoutes } = await import('../dist/infrastructure/http/routes/quotaRoutes.js');
  app.use('/api', quotaRoutes);
  console.log('✅ Quota routes loaded');
} catch (error) {
  console.log('⚠️  Quota routes not loaded:', error.message);
}
```

---

## Summary of Changes

| Category | New Files | Modified Files | Total Changes |
|----------|-----------|----------------|---------------|
| Domain | 2 | 2 | 4 |
| Application | 2 | 1 | 3 |
| Infrastructure | 3 | 3 | 6 |
| Presentation | 2 | 2 | 4 |
| Server | 0 | 1 | 1 |
| **Total** | **9** | **9** | **18** |

---

## Quick Implementation Order

1. **Domain** (2 new, 2 modified) - 15 minutes
2. **Application** (2 new, 1 modified) - 20 minutes
3. **Infrastructure** (3 new, 3 modified) - 45 minutes
4. **Presentation** (2 new, 2 modified) - 30 minutes
5. **Server** (1 modified) - 5 minutes

**Total: ~2 hours of coding + 1 hour testing = 3 hours**

---

## Testing After Each Layer

### After Domain Layer
```bash
npm run build:backend
# Should compile without errors
```

### After Application Layer
```bash
npm run build:backend
# Should compile without errors
```

### After Infrastructure Layer
```bash
npm run build:backend
npm run server
# Test GET /api/users/:userId/quota
```

### After Presentation Layer
```bash
npm run build
npm run dev
# Test full flow in UI
```

---

## File Sizes (Estimated)

| File | Lines | Size |
|------|-------|------|
| DailyQuota.ts | 50 | 1.5 KB |
| DailyLimitReachedError.ts | 15 | 0.5 KB |
| IDailyQuotaRepository.ts | 25 | 0.8 KB |
| GetDailyQuotaUseCase.ts | 35 | 1.2 KB |
| FirestoreDailyQuotaRepository.ts | 150 | 5 KB |
| QuotaController.ts | 40 | 1.5 KB |
| quotaRoutes.ts | 25 | 0.8 KB |
| quotaApi.ts | 30 | 1 KB |
| useDailyQuota.ts | 80 | 2.5 KB |
| **Total New Code** | **450 lines** | **~15 KB** |

---

**Ready to code? Follow the implementation steps document!** 🚀
