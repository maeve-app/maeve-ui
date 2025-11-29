# 🚀 Running Maeve AI with Hexagonal Architecture

## Overview

The application has been refactored to use **Hexagonal Architecture** (Ports & Adapters pattern) for better separation of concerns, testability, and maintainability.

---

## 🏗️ Architecture Structure

```
src/
├── domain/           # Pure business logic (no dependencies)
├── application/      # Use cases and ports (interfaces)
├── infrastructure/   # External adapters (database, AI, HTTP)
└── services/         # Frontend services (API clients)
```

---

## 📋 Prerequisites

1. **Node.js 18+** installed
2. **Firebase project** configured
3. **Environment variables** set up in `.env.local`:
   ```bash
   VITE_API_BASE_URL=http://localhost:3001
   VITE_FIREBASE_API_KEY=your-key
   VITE_FIREBASE_AUTH_DOMAIN=your-domain
   # ... other Firebase config
   CLAUDE_API_KEY=your-claude-key
   FIREBASE_SERVICE_ACCOUNT_BASE64=your-service-account
   ```

---

## 🔧 Installation

```bash
# Install dependencies
npm install

# Build TypeScript files
npm run build
```

---

## 🎯 Running the Application

### Option 1: Development Mode (Recommended)

```bash
# Terminal 1: Start the backend server
npm run server
# Server runs on http://localhost:3001

# Terminal 2: Start the frontend
npm run client
# Frontend runs on http://localhost:5173
```

### Option 2: Production Build

```bash
# Build the frontend
npm run build

# Start the server (serves built frontend)
npm start
# Access at http://localhost:3001
```

### Option 3: Concurrent Development

```bash
# Run both frontend and backend together
npm run dev
```

---

## 🧪 Testing the New Architecture

### 1. Test Architecture Structure
```bash
node scripts/test-hexagonal-architecture.js
```

Expected output:
```
✅ Domain layer exists
✅ Application layer exists
✅ Infrastructure layer exists
✅ All domain models present
✅ All value objects present
✅ All ports and adapters present
```

### 2. Test Conversation Flow

1. **Login** with Google
2. **Send a message** - should work through new backend
3. **Check conversation count** - should increment
4. **Profile completion** - after 3 conversations
5. **Conversation limit** - blocks at configured limit

### 3. Test API Endpoints

```bash
# Health check
curl http://localhost:3001/api/health

# Get conversations (requires auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3001/api/conversations?userId=USER_ID"

# Send message (requires auth token)
curl -X POST http://localhost:3001/api/conversations/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "userId": "USER_ID",
    "message": "Hello, I need help with contracts"
  }'
```

---

## 🔄 Migration Status

### ✅ Completed
- Domain models (User, Conversation, Message)
- Value objects (Email, UserId, etc.)
- Domain errors with business rules
- Application ports (interfaces)
- Use cases (SendMessage, CreateUser, GetConversations)
- Infrastructure adapters (Firestore, Claude AI)
- HTTP controllers and routes
- Frontend API service

### 🚧 In Progress
- Frontend component updates to use new API
- Additional use cases (UpdateProfile, SubmitFeedback)
- Complete backend route integration

### 📝 TODO
- Unit tests for domain models
- Integration tests for use cases
- E2E tests for full flow
- Additional AI providers (OpenAI, Ollama)
- Vector database for RAG

---

## 🐛 Troubleshooting

### Issue: "Cannot find module" errors
**Solution**: Run `npm run build` to compile TypeScript

### Issue: Authentication errors
**Solution**: Check Firebase credentials in `.env.local`

### Issue: AI not responding
**Solution**: Verify `CLAUDE_API_KEY` is set correctly

### Issue: Port already in use
**Solution**: 
```bash
# Find and kill process on port 3001
lsof -i :3001
kill -9 <PID>
```

---

## 🔑 Key Features Working

1. **Authentication**: Google sign-in via Firebase
2. **Conversations**: Create, send messages, get AI responses
3. **Business Rules**: 
   - Profile completion after 3 conversations
   - Conversation limit enforcement (configurable)
   - Feedback submission at limit
4. **Clean Architecture**: 
   - Business logic in domain layer
   - No Firebase in domain/application layers
   - Easy to swap implementations

---

## 📚 Architecture Benefits

1. **Testability**: Domain logic testable without mocks
2. **Flexibility**: Easy to change database or AI provider
3. **Maintainability**: Clear separation of concerns
4. **Type Safety**: Full TypeScript throughout
5. **Business Rules**: Enforced in domain layer

---

## 🛠️ Development Workflow

### Adding New Features

1. **Start with Domain**: Define entities and business rules
2. **Create Use Case**: Orchestrate domain logic
3. **Define Ports**: Create interfaces for external dependencies
4. **Implement Adapters**: Create concrete implementations
5. **Add HTTP Route**: Expose via REST API
6. **Update Frontend**: Use new API endpoint

### Example: Adding a new feature
```typescript
// 1. Domain model
class Feature {
  // Business logic here
}

// 2. Use case
class CreateFeatureUseCase {
  execute(request: CreateFeatureRequest) {
    // Orchestrate domain logic
  }
}

// 3. Port (interface)
interface IFeatureRepository {
  save(feature: Feature): Promise<void>;
}

// 4. Adapter
class FirestoreFeatureRepository implements IFeatureRepository {
  save(feature: Feature) {
    // Firebase implementation
  }
}

// 5. HTTP Controller
class FeatureController {
  createFeature(req, res) {
    // Handle HTTP request
  }
}
```

---

## 📞 Support

- Check `HEXAGONAL_ARCHITECTURE_PROGRESS.md` for implementation details
- Review `scripts/test-hexagonal-architecture.js` for structure validation
- See individual domain models in `src/domain/models/` for business rules

---

## 🎉 Next Steps

1. Complete frontend migration to use new API
2. Add comprehensive test suite
3. Implement remaining adapters (email, analytics)
4. Add vector database for RAG capabilities
5. Deploy to production

**The hexagonal architecture is ready for development!** 🚀