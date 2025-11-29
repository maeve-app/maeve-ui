# 🏗️ Maeve AI - Architecture Flow Diagram

## Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                              │
│                      (React Components)                             │
│                                                                     │
│  HomePage  │  LearningPage  │  ProfilePage  │  FeedbackPage      │
│  AboutPage │  ChatInterface │  Navbar       │  Footer             │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ├─── Uses hooks ───┐
                           │                   │
┌─────────────────────────▼────────────────────▼──────────────────────┐
│                     PRESENTATION LAYER                               │
│                                                                      │
│  Custom React Hooks:                                                │
│  ├── useAuth()       - Authentication state & methods               │
│  ├── useUser()       - User profile management                      │
│  └── useConversation() - Conversation state (planned)               │
│                                                                      │
│  API Services:                                                       │
│  ├── conversationApi - Send messages, get conversations             │
│  ├── userApi         - User profile CRUD                            │
│  └── feedbackApi     - Feedback submission                          │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           │ HTTP/REST + Firebase Auth
                           │
┌─────────────────────────▼───────────────────────────────────────────┐
│                      BACKEND SERVER                                 │
│                      (Express.js)                                   │
│                                                                     │
│  Middleware:                                                        │
│  ├── CORS                                                           │
│  ├── JSON body parser                                               │
│  └── Firebase token verification                                    │
│                                                                     │
│  Routes:                                                            │
│  ├── /api/health                                                    │
│  ├── /api/auth/firebase/verify                                      │
│  ├── /api/conversations/*   ──────┐                                │
│  ├── /api/users/*            ──────┼──  Protected by Firebase Auth │
│  └── /api/feedback           ──────┘                                │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           │ Routes to Controllers
                           │
┌─────────────────────────▼───────────────────────────────────────────┐
│                  HTTP CONTROLLERS                                   │
│            (Infrastructure/HTTP Layer)                              │
│                                                                     │
│  ConversationController:                                            │
│  ├── sendMessage()          POST /api/conversations/messages        │
│  ├── getConversation()      GET  /api/conversations/:id             │
│  └── getUserConversations() GET  /api/conversations                 │
│                                                                     │
│  UserController:                                                    │
│  ├── getUserProfile()       GET  /api/users/:userId                 │
│  ├── updateProfile()        PUT  /api/users/:userId/profile         │
│  └── submitFeedback()       POST /api/feedback                      │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           │ Calls Use Cases
                           │
┌─────────────────────────▼───────────────────────────────────────────┐
│                     USE CASES                                       │
│                 (Application Layer)                                 │
│                                                                     │
│  SendMessageUseCase:                                                │
│  1. Validate user can send message                                  │
│  2. Get or create conversation                                      │
│  3. Add user message                                                │
│  4. Call AI provider for response                                   │
│  5. Add AI message                                                  │
│  6. Save conversation                                               │
│  7. Update user conversation count                                  │
│                                                                     │
│  CreateUserUseCase:                                                 │
│  1. Validate user data                                              │
│  2. Create User domain entity                                       │
│  3. Save to repository                                              │
│                                                                     │
│  GetConversationsUseCase:                                           │
│  1. Validate user exists                                            │
│  2. Fetch conversations from repository                             │
│  3. Map to response DTOs                                            │
│                                                                     │
│  UpdateUserProfileUseCase:                                          │
│  1. Validate profile data                                           │
│  2. Check business rules (3 conversations required)                 │
│  3. Update User entity                                              │
│  4. Save to repository                                              │
│                                                                     │
│  SubmitFeedbackUseCase:                                             │
│  1. Validate feedback data                                          │
│  2. Check business rules (limit reached, not already submitted)     │
│  3. Mark user as feedback submitted                                 │
│  4. Save to repository                                              │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              │                         │
              ▼                         ▼
┌─────────────────────────┐   ┌────────────────────────┐
│    DOMAIN LAYER         │   │    PORTS (Interfaces)  │
│  (Pure Business Logic)  │   │                        │
│                         │   │  IUserRepository       │
│  User:                  │   │  IConversationRepo     │
│  ├── Properties         │   │  IAIProvider           │
│  ├── Business Rules     │   │                        │
│  ├── Validation         │   └────────────────────────┘
│  └── Methods            │              │
│                         │              │
│  Conversation:          │              │ Implemented by
│  ├── Add message        │              │
│  ├── Validate messages  │              ▼
│  └── Get history        │   ┌────────────────────────┐
│                         │   │  INFRASTRUCTURE        │
│  Message:               │   │  ADAPTERS              │
│  ├── User/AI messages   │   │                        │
│  ├── Content            │   │  FirestoreUserRepo     │
│  └── Timestamp          │   │  FirestoreConvRepo     │
│                         │   │  ClaudeBackendAdapter  │
│  Value Objects:         │   │                        │
│  ├── UserId             │   └────────────────────────┘
│  ├── Email              │              │
│  ├── ConversationId     │              │
│  └── MessageId          │              │
│                         │              ▼
│  Domain Errors:         │   ┌────────────────────────┐
│  ├── ValidationError    │   │  EXTERNAL SERVICES     │
│  ├── BusinessRuleError  │   │                        │
│  └── DomainError        │   │  Firestore Database    │
└─────────────────────────┘   │  Claude AI API         │
                              │  Firebase Auth         │
                              └────────────────────────┘
```

---

## Request Flow Example: Send Message

### Step-by-Step Flow

```
1. USER types message in ChatInterface
   └─> ChatInterface component

2. Component calls API service
   └─> conversationApi.sendMessage(userId, message, conversationId)
   
3. API service adds auth header and sends HTTP request
   └─> POST /api/conversations/messages
       Headers: Authorization: Bearer <firebase-token>
       Body: { userId, message, conversationId }

4. Express server receives request
   └─> verifyFirebaseToken middleware
       ├─> Validates Firebase ID token
       └─> Attaches user info to req.user

5. Request routed to controller
   └─> ConversationController.sendMessage()

6. Controller creates and executes use case
   └─> SendMessageUseCase.execute({
         userId,
         message,
         conversationId
       })

7. Use Case orchestrates business logic:
   
   a) Find User via IUserRepository
      └─> FirestoreUserRepository.findById(userId)
          └─> Firestore query
          └─> Returns User domain entity
   
   b) Check business rules
      └─> user.assertCanSendMessage()
          ├─> Check if limit reached
          └─> Check if profile completed (if count >= 3)
   
   c) Get or create Conversation
      └─> ConversationRepository.findById() or
          Conversation.create(userId)
   
   d) Add user message to conversation
      └─> conversation.addMessage(
            Message.createUserMessage(messageText)
          )
   
   e) Get AI response via IAIProvider
      └─> ClaudeBackendAdapter.sendMessage(message, context)
          └─> fetch('https://api.anthropic.com/v1/messages')
          └─> Returns AI response
   
   f) Add AI message to conversation
      └─> conversation.addMessage(
            Message.createAssistantMessage(aiResponse)
          )
   
   g) If new conversation, increment user count
      └─> user.incrementConversationCount()
          ├─> Business rule: Check if limit reached
          └─> user.limitReached = true (if count >= LIMIT)
   
   h) Save conversation
      └─> ConversationRepository.save(conversation)
          └─> Firestore write
   
   i) Save user
      └─> UserRepository.save(user)
          └─> Firestore write

8. Use Case returns response DTO
   └─> {
         conversationId,
         userMessage: { id, content, timestamp },
         assistantMessage: { id, content, timestamp }
       }

9. Controller sends HTTP response
   └─> res.json({ success: true, data: ... })

10. API service receives response
    └─> Returns data to component

11. Component updates UI
    └─> Displays user message and AI response
```

---

## Architecture Principles

### 1. **Dependency Rule**
Dependencies point inward:
- **Presentation** depends on **Application**
- **Application** depends on **Domain**
- **Infrastructure** depends on **Application** (via interfaces)
- **Domain** depends on NOTHING (pure business logic)

### 2. **Ports & Adapters (Hexagonal)**
- **Ports** = Interfaces (IUserRepository, IAIProvider)
- **Adapters** = Implementations (FirestoreUserRepository, ClaudeBackendAdapter)
- Easy to swap implementations without changing business logic

### 3. **Single Responsibility**
- **Domain**: Business rules and entities
- **Application**: Use cases and orchestration
- **Infrastructure**: Technical implementation
- **Presentation**: UI and user interaction

### 4. **Dependency Injection**
- Controllers receive dependencies via constructor
- Use cases receive repositories and providers
- Easy to test with mocks

---

## Key Components

### Frontend (Presentation Layer)

```typescript
// Custom Hooks
useAuth()           // Authentication state
useUser()           // User profile management
useConversation()   // Conversation management (planned)

// API Services
conversationApi     // Conversation operations
userApi             // User operations
feedbackApi         // Feedback submission
```

### Backend (Application Layer)

```typescript
// Use Cases
SendMessageUseCase           // Send message & get AI response
CreateUserUseCase            // Create new user
GetConversationsUseCase      // Get user conversations
UpdateUserProfileUseCase     // Update user profile
SubmitFeedbackUseCase        // Submit feedback

// Ports (Interfaces)
IUserRepository              // User persistence contract
IConversationRepository      // Conversation persistence contract
IAIProvider                  // AI service contract
```

### Infrastructure Layer

```typescript
// Database Adapters
FirestoreUserRepository          // User persistence implementation
FirestoreConversationRepository  // Conversation persistence implementation

// AI Adapters
ClaudeBackendAdapter            // Claude API implementation

// HTTP Layer
ConversationController          // HTTP request handlers for conversations
UserController                  // HTTP request handlers for users
```

### Domain Layer

```typescript
// Entities
User                // User with business rules
Conversation        // Conversation with messages
Message             // Individual message

// Value Objects
UserId              // Strongly typed user ID
Email               // Validated email address
ConversationId      // Strongly typed conversation ID
MessageId           // Strongly typed message ID

// Domain Errors
ValidationError     // Data validation failures
BusinessRuleError   // Business rule violations
```

---

## Benefits of This Architecture

### 1. **Testability**
- Domain logic can be tested without mocks
- Use cases can be tested with mock repositories
- Controllers can be tested with mock use cases

### 2. **Maintainability**
- Clear separation of concerns
- Easy to locate code
- Changes isolated to specific layers

### 3. **Scalability**
- Easy to add new features
- Easy to add new AI providers
- Easy to switch databases

### 4. **Flexibility**
- Can swap Firestore for PostgreSQL
- Can add OpenAI alongside Claude
- Can add new use cases without touching existing code

### 5. **Business Logic Protection**
- Business rules are in the domain
- Cannot be bypassed or violated
- Single source of truth

---

## Adding New Features

### Example: Add Email Notification Feature

1. **Domain**: Create `EmailNotification` value object (if needed)
2. **Application**: 
   - Add `IEmailProvider` interface (port)
   - Create `SendEmailNotificationUseCase`
3. **Infrastructure**:
   - Create `SendGridEmailAdapter` (implements IEmailProvider)
   - Add email routes if needed
4. **Presentation**:
   - No changes needed if triggered by backend events
   - Or add UI controls and API calls if user-triggered

The existing code remains untouched!

---

## Current API Endpoints

```
GET  /api/health
     Public health check

POST /api/auth/firebase/verify
     Verify Firebase token (public)

POST /api/conversations/messages
     Send message and get AI response
     Auth: Required

GET  /api/conversations?userId=xxx
     Get all user conversations
     Auth: Required

GET  /api/conversations/:id?userId=xxx
     Get specific conversation
     Auth: Required

GET  /api/users/:userId
     Get user profile
     Auth: Required

PUT  /api/users/:userId/profile
     Update user profile
     Auth: Required

POST /api/feedback
     Submit feedback
     Auth: Required
```

---

## Environment Variables

```bash
# Firebase Configuration (Frontend & Backend)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

# Backend Configuration
VITE_API_BASE_URL=http://localhost:3001
CLAUDE_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-sonnet-4-5-20250929
FIREBASE_SERVICE_ACCOUNT_BASE64=...

# Server
PORT=3001
```

---

## File Structure

```
Maeve/
├── src/
│   ├── domain/              # Pure business logic
│   │   ├── models/          # User, Conversation, Message
│   │   ├── valueObjects/    # UserId, Email, etc.
│   │   └── errors/          # Domain errors
│   │
│   ├── application/         # Use cases & ports
│   │   ├── useCases/        # Business logic orchestration
│   │   └── ports/           # Interfaces (IUserRepository, etc.)
│   │
│   ├── infrastructure/      # Technical implementation
│   │   ├── adapters/
│   │   │   ├── database/    # Firestore repositories
│   │   │   └── ai/          # AI provider adapters
│   │   ├── http/
│   │   │   ├── controllers/ # HTTP request handlers
│   │   │   └── routes/      # Express routes
│   │   └── config/          # DI container
│   │
│   └── presentation/        # Frontend layer
│       ├── services/api/    # API client services
│       ├── hooks/           # Custom React hooks
│       ├── components/      # React components
│       └── pages/           # Page components
│
├── server/
│   └── index.js            # Express server (hexagonal)
│
├── scripts/
│   ├── test-hexagonal-architecture.js
│   └── test-e2e-hexagonal.js
│
└── doc/
    ├── ARCHITECTURE_FLOW.md
    ├── REFACTORING_PLAN.md
    └── RUN_HEXAGONAL_ARCHITECTURE.md
```

---

This architecture ensures the codebase is **maintainable**, **testable**, **scalable**, and **flexible** for future growth! 🚀
