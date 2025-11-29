# 🏗️ Comprehensive Codebase Refactoring Plan

## Senior Engineer Audit Results

### Current State Analysis

The codebase has **dual implementations** - legacy code and hexagonal architecture running side-by-side. This creates:
- Confusion about which code path to use
- Duplicate functionality
- Maintenance overhead
- Scalability issues

---

## 🎯 Refactoring Goals

1. **Remove all legacy code** not used by hexagonal architecture
2. **Consolidate backend** to use only hexagonal routes
3. **Refactor frontend** for modularity and scalability
4. **Document architecture** with flow diagrams
5. **Ensure end-to-end functionality**

---

## 📊 Code Inventory

### ✅ Keep (Hexagonal Architecture)
```
src/domain/                    # Pure business logic
  ├── models/                  # User, Conversation, Message
  ├── valueObjects/            # Email, UserId, ConversationId
  ├── errors/                  # Domain errors
  └── services/                # Domain services

src/application/               # Use cases & ports
  ├── useCases/                # SendMessage, CreateUser, GetConversations
  ├── ports/                   # Interfaces (IUserRepository, IAIProvider)
  └── dto/                     # Data transfer objects

src/infrastructure/            # Adapters & HTTP
  ├── adapters/
  │   ├── database/            # FirestoreUserRepository, etc.
  │   └── ai/                  # ClaudeBackendAdapter
  ├── http/
  │   ├── controllers/         # ConversationController
  │   └── routes/              # conversationRoutes
  └── config/                  # DependencyContainer
```

### 🚮 Remove (Legacy Code)

#### Backend (server/index.js)
- ❌ `/api/claude/messages` - Replaced by `/api/conversations/messages`
- ❌ `/api/ollama/messages` - Replaced by `/api/conversations/messages`
- ❌ `/api/ai/messages` - Replaced by `/api/conversations/messages`
- ❌ Inline user profile routes - Move to proper use cases
- ❌ Inline feedback routes - Move to proper use cases

#### Frontend Services (src/services/)
- ❌ `aiApi.ts` - Replaced by hexagonalApiService
- ❌ `claudeApi.ts` - Replaced by ClaudeBackendAdapter
- ❌ `ollamaApi.ts` - Not in use
- ❌ `aiService.ts` - Replaced by hexagonal architecture
- ❌ `api.ts` - Generic API file, replaced
- ❌ `adaptationEngine.ts` - Empty file
- ❌ `conversationFlowController.ts` - Business logic in domain
- ❌ `conversationStateManager.ts` - State in domain models
- ❌ `conversationStorage.ts` - Replaced by ConversationRepository
- ❌ `expertiseDetector.ts` - Can be domain service
- ❌ `hintProvider.ts` - Can be domain service
- ❌ `questionGenerator.ts` - Empty file
- ❌ `responseAnalyzer.ts` - Can be domain service

#### Keep & Refactor (src/services/)
- ✅ `firebaseAuthService.ts` - Auth still needed
- ✅ `hexagonalApiService.ts` - New API client
- ✅ `contextExtractor.ts` - Refactor to domain service
- ✅ `documentProcessor.ts` - Refactor to domain service
- ✅ `draftingPhaseTracker.ts` - Refactor to domain service

#### Frontend Lib (src/lib/)
- ⚠️  Keep temporarily, refactor to use hexagonal API
- `achievements.ts` - Refactor to use backend use case
- `conversations.ts` - Being replaced by hexagonalApiService
- `feedback.ts` - Refactor to use backend use case
- `progress.ts` - Refactor to use backend use case
- `userProfile.ts` - Being replaced by hexagonalApiService
- `firebase.ts` - Keep for Firebase client SDK

---

## 🔄 New Frontend Structure

```
src/
├── domain/                    # Hexagonal domain layer
├── application/               # Hexagonal application layer
├── infrastructure/            # Hexagonal infrastructure layer
│
├── presentation/              # Frontend layer (NEW)
│   ├── components/
│   │   ├── common/            # Reusable components
│   │   │   ├── Button/
│   │   │   ├── Modal/
│   │   │   ├── Input/
│   │   │   └── Layout/
│   │   ├── features/          # Feature-specific components
│   │   │   ├── Chat/
│   │   │   │   ├── ChatInterface.tsx
│   │   │   │   ├── ChatMessage.tsx
│   │   │   │   └── ChatInput.tsx
│   │   │   ├── Conversation/
│   │   │   │   ├── ConversationSidebar.tsx
│   │   │   │   └── ConversationList.tsx
│   │   │   ├── Profile/
│   │   │   │   ├── ProfileSetupModal.tsx
│   │   │   │   └── ProfilePage.tsx
│   │   │   ├── Auth/
│   │   │   │   ├── LoginButton.tsx
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   └── Context/
│   │   │       ├── ActiveContextSidebar.tsx
│   │   │       └── EditContextModal.tsx
│   │   └── layout/            # Layout components
│   │       ├── Navbar.tsx
│   │       └── Footer.tsx
│   │
│   ├── pages/                 # Page components
│   │   ├── HomePage.tsx
│   │   ├── LearningPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── AboutPage.tsx
│   │   └── FeedbackPage.tsx
│   │
│   ├── hooks/                 # Custom React hooks (NEW)
│   │   ├── useAuth.ts
│   │   ├── useUser.ts
│   │   ├── useConversation.ts
│   │   ├── useChat.ts
│   │   └── useProfile.ts
│   │
│   ├── contexts/              # React contexts (NEW)
│   │   ├── AuthContext.tsx
│   │   ├── UserContext.tsx
│   │   └── ThemeContext.tsx
│   │
│   ├── services/              # API clients
│   │   ├── api/               # API service layer (NEW)
│   │   │   ├── conversationApi.ts
│   │   │   ├── userApi.ts
│   │   │   ├── feedbackApi.ts
│   │   │   └── index.ts
│   │   └── auth/              # Auth services
│   │       └── firebaseAuthService.ts
│   │
│   ├── types/                 # TypeScript types
│   │   ├── api.ts             # API response types
│   │   ├── domain.ts          # Domain types
│   │   └── ui.ts              # UI types
│   │
│   └── utils/                 # Utility functions
│       ├── formatters.ts
│       ├── validators.ts
│       └── constants.ts
│
├── config/                    # App configuration
└── assets/                    # Static assets
```

---

## 📐 Architecture Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ React Components (Pages, Features, Common)            │  │
│  │   ↓ uses hooks                                        │  │
│  │ Custom Hooks (useAuth, useUser, useConversation)     │  │
│  │   ↓ calls                                             │  │
│  │ API Services (conversationApi, userApi)              │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓ HTTP/REST                        │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                         BACKEND                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ HTTP Layer (Express Routes)                           │  │
│  │   /api/conversations/messages                         │  │
│  │   /api/conversations/:id                              │  │
│  │   /api/users/:id                                      │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Controllers (ConversationController, UserController)  │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Use Cases (Application Layer)                         │  │
│  │  - SendMessageUseCase                                 │  │
│  │  - CreateUserUseCase                                  │  │
│  │  - GetConversationsUseCase                            │  │
│  └───────────────────────────────────────────────────────┘  │
│         ↓                           ↓                       │
│  ┌──────────────────┐        ┌──────────────────┐          │
│  │ Domain Models    │        │ Ports/Interfaces │          │
│  │  - User          │        │  - IUserRepo     │          │
│  │  - Conversation  │        │  - IAIProvider   │          │
│  │  - Message       │        │  - IConvRepo     │          │
│  └──────────────────┘        └──────────────────┘          │
│                                      ↓                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Infrastructure Adapters                               │  │
│  │  - FirestoreUserRepository                            │  │
│  │  - FirestoreConversationRepository                    │  │
│  │  - ClaudeBackendAdapter                               │  │
│  └───────────────────────────────────────────────────────┘  │
│         ↓                                  ↓                │
└─────────────────────────────────────────────────────────────┘
          ↓                                  ↓
    ┌──────────┐                      ┌────────────┐
    │ Firestore│                      │ Claude API │
    └──────────┘                      └────────────┘
```

---

## 🚀 Execution Plan

### Phase 1: Backend Cleanup (High Priority)
1. ✅ Create proper use cases for User and Feedback
2. ✅ Remove legacy API endpoints from server/index.js
3. ✅ Consolidate to hexagonal routes only
4. ✅ Test backend endpoints

### Phase 2: Frontend API Layer (High Priority)
1. ✅ Create modular API services (conversationApi, userApi, feedbackApi)
2. ✅ Remove old services (aiApi, claudeApi, etc.)
3. ✅ Update hexagonalApiService or replace it

### Phase 3: Frontend Hooks & Contexts (Medium Priority)
1. ✅ Create custom hooks (useAuth, useUser, useConversation, useChat)
2. ✅ Create React contexts (AuthContext, UserContext)
3. ✅ Refactor pages to use hooks instead of direct service calls

### Phase 4: Component Refactoring (Medium Priority)
1. ✅ Reorganize components into feature folders
2. ✅ Extract common components
3. ✅ Make components more modular and reusable

### Phase 5: Remove Legacy Code (Low Priority)
1. ✅ Delete unused service files
2. ✅ Refactor or remove lib/ files
3. ✅ Clean up imports

### Phase 6: Testing & Documentation (Critical)
1. ✅ Test all features end-to-end
2. ✅ Update documentation
3. ✅ Create migration guide

---

## 📝 Implementation Checklist

- [ ] Create UserController and use cases
- [ ] Create FeedbackController and use cases
- [ ] Remove legacy backend endpoints
- [ ] Create modular frontend API services
- [ ] Create custom React hooks
- [ ] Create React contexts
- [ ] Refactor LearningPage to use hooks
- [ ] Refactor ProfilePage to use hooks
- [ ] Reorganize component structure
- [ ] Delete legacy service files
- [ ] Update all imports
- [ ] Test authentication flow
- [ ] Test chat functionality
- [ ] Test profile management
- [ ] Test conversation limits
- [ ] Update documentation
- [ ] Create flow diagram
- [ ] Build and deploy

---

## 🎯 Success Criteria

1. ✅ Only hexagonal architecture code remains
2. ✅ No duplicate implementations
3. ✅ Frontend is modular and scalable
4. ✅ All features work end-to-end
5. ✅ Code is maintainable and well-documented
6. ✅ Easy to add new features
7. ✅ Clear separation of concerns

---

## 📊 Expected Benefits

1. **50% less code** - Remove duplicates
2. **Faster development** - Clear patterns
3. **Easier testing** - Modular structure
4. **Better scalability** - Feature-based organization
5. **Cleaner architecture** - Single source of truth
6. **Easier onboarding** - Clear structure and documentation
