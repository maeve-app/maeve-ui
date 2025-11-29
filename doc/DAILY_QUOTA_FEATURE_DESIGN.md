# Daily Conversation Quota Feature - Design Document

## Overview

Replace the current one-time 50-conversation limit with a **daily quota of 20 conversations per user** that resets at midnight UTC every day.

---

## 1. Firestore Schema

### New Collection: `dailyConversations`

**Document ID Format**: `{userId}_{dateISO}`  
Example: `user123_2025-11-19`

**Document Structure**:
```typescript
interface DailyConversationQuota {
  userId: string;           // User ID
  date: string;             // ISO date string (YYYY-MM-DD)
  count: number;            // Conversations used today
  limit: number;            // Daily limit (20)
  resetAt: Timestamp;       // Midnight UTC of next day
  createdAt: Timestamp;     // When this doc was created
  updatedAt: Timestamp;     // Last update time
}
```

**Example Document**:
```json
{
  "userId": "user123",
  "date": "2025-11-19",
  "count": 15,
  "limit": 20,
  "resetAt": "2025-11-20T00:00:00.000Z",
  "createdAt": "2025-11-19T05:30:00.000Z",
  "updatedAt": "2025-11-19T14:22:00.000Z"
}
```

### Firestore Index Requirements
```
Collection: dailyConversations
- userId (Ascending) + date (Descending)
- userId (Ascending) + createdAt (Descending)
```

---

## 2. Backend Changes

### A. Domain Layer

#### New Value Object: `DailyQuota.ts`

```typescript
// src/domain/valueObjects/DailyQuota.ts

export class DailyQuota {
  private constructor(
    private readonly count: number,
    private readonly limit: number,
    private readonly resetAt: Date
  ) {}

  static create(count: number, limit: number = 20, resetAt: Date): DailyQuota {
    if (count < 0) throw new Error('Count cannot be negative');
    if (limit <= 0) throw new Error('Limit must be positive');
    return new DailyQuota(count, limit, resetAt);
  }

  getCount(): number {
    return this.count;
  }

  getLimit(): number {
    return this.limit;
  }

  getResetAt(): Date {
    return this.resetAt;
  }

  getRemainingCount(): number {
    return Math.max(0, this.limit - this.count);
  }

  isLimitReached(): boolean {
    return this.count >= this.limit;
  }

  canSendMessage(): boolean {
    return !this.isLimitReached();
  }

  toObject() {
    return {
      count: this.count,
      limit: this.limit,
      remaining: this.getRemainingCount(),
      resetAt: this.resetAt,
      isLimitReached: this.isLimitReached()
    };
  }
}
```

#### New Domain Error: `DailyLimitReachedError.ts`

```typescript
// src/domain/errors/DailyLimitReachedError.ts

import { DomainError } from './DomainError';

export class DailyLimitReachedError extends DomainError {
  constructor(
    public readonly resetAt: Date,
    public readonly currentCount: number,
    public readonly limit: number
  ) {
    super(
      `Daily conversation limit of ${limit} reached. Resets at ${resetAt.toISOString()}.`,
      'DAILY_LIMIT_REACHED'
    );
  }
}
```

---

### B. Application Layer

#### New Repository Interface: `IDailyQuotaRepository.ts`

```typescript
// src/application/ports/output/IDailyQuotaRepository.ts

import { UserId } from '../../../domain/valueObjects/UserId';
import { DailyQuota } from '../../../domain/valueObjects/DailyQuota';

export interface IDailyQuotaRepository {
  /**
   * Get today's quota for a user (creates if doesn't exist)
   */
  getTodayQuota(userId: UserId): Promise<DailyQuota>;

  /**
   * Increment conversation count for today
   * Returns updated quota or throws if limit reached
   */
  incrementTodayCount(userId: UserId): Promise<DailyQuota>;

  /**
   * Check if user can send a message today
   */
  canSendMessage(userId: UserId): Promise<boolean>;

  /**
   * Get quota for a specific date
   */
  getQuotaForDate(userId: UserId, date: string): Promise<DailyQuota | null>;
}
```

#### Updated Use Case: `SendMessageUseCase.ts`

```typescript
// src/application/useCases/SendMessageUseCase.ts

import { IDailyQuotaRepository } from '../ports/output/IDailyQuotaRepository';
import { DailyLimitReachedError } from '../../domain/errors/DailyLimitReachedError';

export class SendMessageUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly conversationRepository: IConversationRepository,
    private readonly aiProvider: IAIProvider,
    private readonly dailyQuotaRepository: IDailyQuotaRepository // NEW
  ) {}

  async execute(request: SendMessageRequest): Promise<SendMessageResponse> {
    const userId = UserId.create(request.userId);

    // 1. Check daily quota FIRST
    const canSend = await this.dailyQuotaRepository.canSendMessage(userId);
    if (!canSend) {
      const quota = await this.dailyQuotaRepository.getTodayQuota(userId);
      throw new DailyLimitReachedError(
        quota.getResetAt(),
        quota.getCount(),
        quota.getLimit()
      );
    }

    // 2. Load user and conversation
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // 3. Send message to AI
    const aiContext = this.buildAIContext(user, conversation);
    const aiResponse = await this.aiProvider.sendMessage(request.message, aiContext);

    // 4. Save messages to conversation
    // ... existing logic ...

    // 5. Increment daily quota (atomic transaction)
    await this.dailyQuotaRepository.incrementTodayCount(userId);

    // 6. Return response
    return {
      conversationId: conversation.getId().getValue(),
      userMessage: /* ... */,
      assistantMessage: /* ... */,
      dailyQuota: (await this.dailyQuotaRepository.getTodayQuota(userId)).toObject()
    };
  }
}
```

#### New Use Case: `GetDailyQuotaUseCase.ts`

```typescript
// src/application/useCases/GetDailyQuotaUseCase.ts

import { UserId } from '../../domain/valueObjects/UserId';
import { IDailyQuotaRepository } from '../ports/output/IDailyQuotaRepository';

export interface GetDailyQuotaRequest {
  userId: string;
}

export interface GetDailyQuotaResponse {
  count: number;
  limit: number;
  remaining: number;
  resetAt: string; // ISO string
  isLimitReached: boolean;
}

export class GetDailyQuotaUseCase {
  constructor(private readonly dailyQuotaRepository: IDailyQuotaRepository) {}

  async execute(request: GetDailyQuotaRequest): Promise<GetDailyQuotaResponse> {
    const userId = UserId.create(request.userId);
    const quota = await this.dailyQuotaRepository.getTodayQuota(userId);

    return {
      count: quota.getCount(),
      limit: quota.getLimit(),
      remaining: quota.getRemainingCount(),
      resetAt: quota.getResetAt().toISOString(),
      isLimitReached: quota.isLimitReached()
    };
  }
}
```

---

### C. Infrastructure Layer

#### New Repository Implementation: `FirestoreDailyQuotaRepository.ts`

```typescript
// src/infrastructure/adapters/database/FirestoreDailyQuotaRepository.ts

import { IDailyQuotaRepository } from '../../../application/ports/output/IDailyQuotaRepository';
import { UserId } from '../../../domain/valueObjects/UserId';
import { DailyQuota } from '../../../domain/valueObjects/DailyQuota';
import { db } from '../../config/firebaseAdmin';

export class FirestoreDailyQuotaRepository implements IDailyQuotaRepository {
  private readonly collectionName = 'dailyConversations';

  async getTodayQuota(userId: UserId): Promise<DailyQuota> {
    const today = this.getTodayDateString();
    const docId = this.getDocId(userId.getValue(), today);
    
    const docRef = db.collection(this.collectionName).doc(docId);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      const data = docSnap.data()!;
      return DailyQuota.create(
        data.count,
        data.limit,
        data.resetAt.toDate()
      );
    }

    // Create new quota for today
    const resetAt = this.getNextMidnightUTC();
    const newQuota = {
      userId: userId.getValue(),
      date: today,
      count: 0,
      limit: 20,
      resetAt: resetAt,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await docRef.set(newQuota);

    return DailyQuota.create(0, 20, resetAt);
  }

  async incrementTodayCount(userId: UserId): Promise<DailyQuota> {
    const today = this.getTodayDateString();
    const docId = this.getDocId(userId.getValue(), today);
    const docRef = db.collection(this.collectionName).doc(docId);

    // Use transaction to ensure atomicity
    const result = await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(docRef);

      if (!doc.exists) {
        // Create new document
        const resetAt = this.getNextMidnightUTC();
        const newData = {
          userId: userId.getValue(),
          date: today,
          count: 1,
          limit: 20,
          resetAt: resetAt,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        transaction.set(docRef, newData);
        return DailyQuota.create(1, 20, resetAt);
      }

      const data = doc.data()!;
      
      // Check if limit reached
      if (data.count >= data.limit) {
        throw new Error('Daily limit already reached');
      }

      // Increment count
      const newCount = data.count + 1;
      transaction.update(docRef, {
        count: newCount,
        updatedAt: new Date()
      });

      return DailyQuota.create(newCount, data.limit, data.resetAt.toDate());
    });

    return result;
  }

  async canSendMessage(userId: UserId): Promise<boolean> {
    const quota = await this.getTodayQuota(userId);
    return quota.canSendMessage();
  }

  async getQuotaForDate(userId: UserId, date: string): Promise<DailyQuota | null> {
    const docId = this.getDocId(userId.getValue(), date);
    const docRef = db.collection(this.collectionName).doc(docId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return null;
    }

    const data = docSnap.data()!;
    return DailyQuota.create(
      data.count,
      data.limit,
      data.resetAt.toDate()
    );
  }

  // Helper methods
  private getDocId(userId: string, date: string): string {
    return `${userId}_${date}`;
  }

  private getTodayDateString(): string {
    const now = new Date();
    return now.toISOString().split('T')[0]; // YYYY-MM-DD in UTC
  }

  private getNextMidnightUTC(): Date {
    const tomorrow = new Date();
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    tomorrow.setUTCHours(0, 0, 0, 0);
    return tomorrow;
  }
}
```

#### New Controller: `QuotaController.ts`

```typescript
// src/infrastructure/http/controllers/QuotaController.ts

import { Request, Response } from 'express';
import { GetDailyQuotaUseCase } from '../../../application/useCases/GetDailyQuotaUseCase';

export class QuotaController {
  constructor(private readonly getDailyQuotaUseCase: GetDailyQuotaUseCase) {}

  async getDailyQuota(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.params.userId;

      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const quota = await this.getDailyQuotaUseCase.execute({ userId });

      res.json({
        success: true,
        data: quota
      });
    } catch (error: any) {
      console.error('Error getting daily quota:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get daily quota'
      });
    }
  }
}
```

#### New Routes: `quotaRoutes.ts`

```typescript
// src/infrastructure/http/routes/quotaRoutes.ts

import { Router } from 'express';
import { QuotaController } from '../controllers/QuotaController';
import { FirestoreDailyQuotaRepository } from '../../adapters/database/FirestoreDailyQuotaRepository';
import { GetDailyQuotaUseCase } from '../../../application/useCases/GetDailyQuotaUseCase';

const router = Router();

// Initialize dependencies
const dailyQuotaRepository = new FirestoreDailyQuotaRepository();
const getDailyQuotaUseCase = new GetDailyQuotaUseCase(dailyQuotaRepository);
const quotaController = new QuotaController(getDailyQuotaUseCase);

// Routes
router.get('/users/:userId/quota', (req, res) => quotaController.getDailyQuota(req, res));

export default router;
```

#### Update Server: `server/index.js`

```javascript
// Add quota routes
import quotaRoutes from '../dist/infrastructure/http/routes/quotaRoutes.js';
app.use('/api', quotaRoutes);
```

---

## 3. API Changes

### New Endpoint: Get Daily Quota

```
GET /api/users/:userId/quota

Response:
{
  "success": true,
  "data": {
    "count": 15,
    "limit": 20,
    "remaining": 5,
    "resetAt": "2025-11-20T00:00:00.000Z",
    "isLimitReached": false
  }
}
```

### Updated Endpoint: Send Message

```
POST /api/conversations/messages

Request: (same)
{
  "userId": "user123",
  "message": "What is tort law?",
  "conversationId": "conv456"
}

Response: (with quota info)
{
  "success": true,
  "data": {
    "conversationId": "conv456",
    "userMessage": { ... },
    "assistantMessage": { ... },
    "dailyQuota": {
      "count": 16,
      "limit": 20,
      "remaining": 4,
      "resetAt": "2025-11-20T00:00:00.000Z",
      "isLimitReached": false
    }
  }
}

Error (limit reached):
{
  "success": false,
  "error": "Daily conversation limit of 20 reached. Resets at 2025-11-20T00:00:00.000Z.",
  "code": "DAILY_LIMIT_REACHED",
  "quota": {
    "count": 20,
    "limit": 20,
    "remaining": 0,
    "resetAt": "2025-11-20T00:00:00.000Z",
    "isLimitReached": true
  }
}
```

---

## 4. Frontend Changes

### A. New API Service: `quotaApi.ts`

```typescript
// src/presentation/services/api/quotaApi.ts

import { apiRequest } from './baseApi';

export interface DailyQuota {
  count: number;
  limit: number;
  remaining: number;
  resetAt: string; // ISO string
  isLimitReached: boolean;
}

export const getDailyQuota = async (userId: string): Promise<DailyQuota> => {
  const response = await apiRequest<{ data: DailyQuota }>(
    `/users/${userId}/quota`,
    { method: 'GET' }
  );
  return response.data;
};
```

### B. New Hook: `useDailyQuota.ts`

```typescript
// src/presentation/hooks/useDailyQuota.ts

import { useState, useEffect } from 'react';
import { getDailyQuota, DailyQuota } from '../services/api/quotaApi';
import { User } from 'firebase/auth';

export const useDailyQuota = (user: User | null) => {
  const [quota, setQuota] = useState<DailyQuota | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshQuota = async () => {
    if (!user) {
      setQuota(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const quotaData = await getDailyQuota(user.uid);
      setQuota(quotaData);
    } catch (err: any) {
      console.error('Failed to fetch quota:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshQuota();
  }, [user]);

  const getResetTimeLocal = (): string => {
    if (!quota) return '';
    
    const resetDate = new Date(quota.resetAt);
    return resetDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTimeUntilReset = (): string => {
    if (!quota) return '';
    
    const now = new Date();
    const reset = new Date(quota.resetAt);
    const diffMs = reset.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  return {
    quota,
    loading,
    error,
    refreshQuota,
    getResetTimeLocal,
    getTimeUntilReset,
    isLimitReached: quota?.isLimitReached || false,
    remaining: quota?.remaining || 0
  };
};
```

### C. Update LearningPage.tsx

```typescript
// src/pages/LearningPage.tsx

import { useDailyQuota } from '../presentation/hooks/useDailyQuota';

const LearningPage = () => {
  const { user } = useAuth();
  const { quota, refreshQuota, getResetTimeLocal, getTimeUntilReset, isLimitReached } = useDailyQuota(user);

  const handleSendMessage = async (messageText: string) => {
    if (isLimitReached) {
      alert(`Daily limit reached. Resets at ${getResetTimeLocal()}`);
      return;
    }

    try {
      const result = await sendMessage(user.uid, messageText, currentConversationId);
      
      // Update quota from response
      if (result.dailyQuota) {
        refreshQuota();
      }

      // ... rest of logic
    } catch (error: any) {
      if (error.code === 'DAILY_LIMIT_REACHED') {
        alert(`Daily limit reached. Resets at ${getResetTimeLocal()}`);
        refreshQuota();
      } else {
        console.error('Failed to send message:', error);
      }
    }
  };

  return (
    <div>
      {/* Quota Display */}
      {quota && (
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${
          isLimitReached
            ? 'bg-red-100 border border-red-300'
            : quota.remaining <= 5
            ? 'bg-orange-100 border border-orange-300'
            : 'bg-purple-100 border border-purple-300'
        }`}>
          <span className={`text-xs font-medium ${
            isLimitReached
              ? 'text-red-800'
              : quota.remaining <= 5
              ? 'text-orange-800'
              : 'text-purple-800'
          }`}>
            💬 {quota.remaining}/{quota.limit} remaining today
          </span>
          <span className="text-xs text-gray-600">
            • Resets in {getTimeUntilReset()}
          </span>
        </div>
      )}

      {/* Limit Reached Message */}
      {isLimitReached && (
        <div className="mb-4 bg-red-50 border-2 border-red-300 rounded-xl p-6 text-center">
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Daily Limit Reached
          </h3>
          <p className="text-red-700 mb-4">
            You've used all 20 conversations for today. Your quota resets at{' '}
            <strong>{getResetTimeLocal()}</strong> ({getTimeUntilReset()} from now).
          </p>
          <p className="text-sm text-red-600">
            Come back tomorrow to continue learning!
          </p>
        </div>
      )}

      {/* Chat Interface - disabled when limit reached */}
      <ChatInterface 
        onSendMessage={handleSendMessage}
        disabled={isLimitReached}
        messages={chatMessages}
      />
    </div>
  );
};
```

---

## 5. Timezone Handling

### Calculating Midnight UTC

```typescript
// Always use UTC for consistency across all users
function getNextMidnightUTC(): Date {
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(0, 0, 0, 0); // Set to 00:00:00.000 UTC
  return tomorrow;
}

// Example:
// Current time: 2025-11-19 14:30:00 UTC
// Next midnight: 2025-11-20 00:00:00 UTC
```

### Displaying Reset Time in User's Timezone

```typescript
// Frontend converts UTC to user's local time
function formatResetTime(resetAtISO: string): string {
  const resetDate = new Date(resetAtISO);
  
  // Format in user's local timezone
  return resetDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short'
  });
}

// Example:
// UTC reset: 2025-11-20 00:00:00 UTC
// For user in IST (UTC+5:30): "5:30 AM IST"
// For user in PST (UTC-8): "4:00 PM PST" (previous day)
```

---

## 6. Migration Strategy

### Step 1: Deploy Backend Changes
1. Add new Firestore collection and indexes
2. Deploy new repositories and use cases
3. Deploy new API endpoints
4. **Keep old limit logic as fallback**

### Step 2: Test Backend
```bash
# Test quota endpoint
curl http://localhost:3001/api/users/user123/quota

# Test send message with quota
curl -X POST http://localhost:3001/api/conversations/messages \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123", "message": "test"}'
```

### Step 3: Deploy Frontend Changes
1. Add quota hook and API service
2. Update LearningPage with quota display
3. Test limit enforcement in UI

### Step 4: Remove Old Limit Logic
1. Remove `limitReached` and `conversationCount >= 50` checks
2. Remove old conversation limit constants
3. Clean up old limit-related code

---

## 7. Testing Checklist

### Backend Tests
- [ ] Create new quota document for first conversation of the day
- [ ] Increment quota atomically (no race conditions)
- [ ] Reject messages when limit reached
- [ ] Return correct reset time
- [ ] Handle multiple users concurrently
- [ ] Test transaction rollback on errors

### Frontend Tests
- [ ] Display correct remaining count
- [ ] Show reset time in user's timezone
- [ ] Block chat when limit reached
- [ ] Update quota after each message
- [ ] Show warning when approaching limit
- [ ] Display countdown to reset

### Edge Cases
- [ ] User sends message exactly at midnight
- [ ] User in different timezone
- [ ] Multiple tabs/devices (quota sync)
- [ ] Server restart doesn't affect counts
- [ ] Quota resets correctly at midnight

---

## 8. UI Messaging Examples

### Normal State (10+ remaining)
```
💬 15/20 remaining today • Resets in 9h 30m
```

### Warning State (5 or fewer remaining)
```
⚠️ 3/20 remaining today • Resets at 12:00 AM
```

### Limit Reached
```
🚫 Daily Limit Reached

You've used all 20 conversations for today.
Your quota resets at 5:30 AM IST (9h 30m from now).

Come back tomorrow to continue learning!
```

### Error Message (when sending fails)
```
Daily conversation limit reached. Your quota of 20 conversations 
resets at 5:30 AM IST. Please try again after the reset.
```

---

## 9. Configuration

### Environment Variables

```env
# .env.local
DAILY_CONVERSATION_LIMIT=20
QUOTA_RESET_TIMEZONE=UTC
```

### Make limit configurable

```typescript
// src/config/quotaConfig.ts
export const DAILY_CONVERSATION_LIMIT = 
  parseInt(process.env.DAILY_CONVERSATION_LIMIT || '20');
```

---

## 10. Future Enhancements

### Phase 2 (Optional)
- [ ] Premium users get higher limits
- [ ] Rollover unused conversations
- [ ] Analytics dashboard for quota usage
- [ ] Admin panel to adjust limits per user
- [ ] Email notifications before reset
- [ ] Grace period for users who hit limit

---

## Summary

This design:
- ✅ Enforces 20 conversations per day per user
- ✅ Resets at midnight UTC (deterministic)
- ✅ Shows reset time in user's timezone
- ✅ Uses transactions to prevent races
- ✅ Follows hexagonal architecture
- ✅ Provides great UX with warnings and countdowns
- ✅ Easy to test and maintain
- ✅ Scalable to millions of users

**Implementation Time**: ~4-6 hours for experienced developer
