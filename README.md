# Maeve AI - Legal Education Platform

Maeve AI is an innovative legal education platform that uses Socratic questioning to help students develop critical thinking skills and deeper understanding of legal concepts.

Built with **Clean Hexagonal Architecture** for maximum maintainability, testability, and scalability.

## 🚀 Features

- **Socratic Method**: Interactive learning through guided questioning
- **AI-Powered**: Powered by Claude AI for intelligent, context-aware responses
- **User Profiles**: Personalized learning paths based on professional status and interests
- **Conversation Management**: Full conversation history and context tracking
- **Business Rules**: Enforced profile completion and conversation limits
- **Clean Architecture**: Hexagonal design with clear separation of concerns
- **Professional UI**: Modern, responsive interface built with React and TailwindCSS

## 🏗️ Architecture

This project follows **Hexagonal Architecture (Ports & Adapters)** pattern with **Domain-Driven Design** principles:

```
┌─────────────────────────────────────┐
│       PRESENTATION LAYER            │
│   (React + Hooks + API Services)    │
└──────────────┬──────────────────────┘
               │ HTTP/REST
┌──────────────▼──────────────────────┐
│         EXPRESS SERVER              │
│    (Routes + Controllers)           │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│         USE CASES                   │
│   (Application Layer)               │
└──────┬──────────────┬───────────────┘
       │              │
┌──────▼──────┐  ┌───▼───────────────┐
│   DOMAIN    │  │  INFRASTRUCTURE   │
│ (Pure Logic)│  │    (Adapters)     │
└─────────────┘  └───────────────────┘
```

### Key Benefits
- ✅ **Testable**: Business logic independent of infrastructure
- ✅ **Maintainable**: Clear separation of concerns
- ✅ **Scalable**: Easy to add features and swap implementations
- ✅ **Type-safe**: Full TypeScript coverage

## 🛠️ Tech Stack

### Frontend
- **React 18** + TypeScript
- **Vite 5** - Fast build tool
- **TailwindCSS 3** - Utility-first CSS
- **React Router v6** - Client-side routing
- **Custom Hooks** - Reusable state logic

### Backend
- **Node.js** + Express
- **TypeScript** - Type safety
- **Firebase Admin** - Authentication
- **Firestore** - Database
- **Claude API** - AI responses

### Architecture
- **Hexagonal Architecture** - Ports & Adapters
- **Domain-Driven Design** - Rich domain models
- **Dependency Injection** - Loose coupling
- **Clean Code** - SOLID principles

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env.local` file with your credentials:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Backend Configuration
VITE_API_BASE_URL=http://localhost:3001
CLAUDE_API_KEY=sk-ant-your_claude_api_key
FIREBASE_SERVICE_ACCOUNT_BASE64=your_base64_service_account
```

See [Setup Instructions](./doc/SETUP_INSTRUCTIONS.md) for detailed setup guide.

### 3. Build Backend

```bash
npm run build:backend
```

### 4. Start Development Servers

```bash
# Option 1: Run both servers together
npm run dev

# Option 2: Run separately
npm run server  # Backend on port 3001
npm run client  # Frontend on port 5173
```

Visit `http://localhost:5173` to start your Socratic learning journey!

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

### Hexagonal Architecture

```
src/
├── domain/                      # 🎯 Business Logic (Pure)
│   ├── models/                  # Domain entities
│   │   ├── User.ts
│   │   ├── Conversation.ts
│   │   └── Message.ts
│   ├── valueObjects/            # Immutable value objects
│   │   ├── UserId.ts
│   │   ├── Email.ts
│   │   └── ConversationId.ts
│   └── errors/                  # Domain errors
│       ├── BusinessRuleError.ts
│       └── ValidationError.ts
│
├── application/                 # 🔄 Use Cases & Ports
│   ├── useCases/                # Business logic orchestration
│   │   ├── SendMessageUseCase.ts
│   │   ├── UpdateUserProfileUseCase.ts
│   │   └── SubmitFeedbackUseCase.ts
│   └── ports/                   # Interfaces (contracts)
│       └── output/
│           ├── IUserRepository.ts
│           ├── IAIProvider.ts
│           └── IConversationRepository.ts
│
├── infrastructure/              # 🔌 Adapters & HTTP
│   ├── adapters/
│   │   ├── database/            # Database implementations
│   │   │   ├── FirestoreUserRepository.ts
│   │   │   └── FirestoreConversationRepository.ts
│   │   └── ai/                  # AI provider implementations
│   │       └── ClaudeBackendAdapter.ts
│   ├── http/
│   │   ├── controllers/         # HTTP request handlers
│   │   │   ├── ConversationController.ts
│   │   │   └── UserController.ts
│   │   └── routes/              # Express routes
│   │       ├── conversationRoutes.ts
│   │       ├── userRoutes.ts
│   │       └── feedbackRoutes.ts
│   └── config/
│       └── DependencyContainer.ts
│
├── presentation/                # 🎨 Frontend Layer
│   ├── services/api/            # API client services
│   │   ├── baseApi.ts
│   │   ├── conversationApi.ts
│   │   ├── userApi.ts
│   │   └── feedbackApi.ts
│   └── hooks/                   # Custom React hooks
│       ├── useAuth.ts
│       └── useUser.ts
│
├── components/                  # React UI components
├── pages/                       # Page components
└── config/                      # App configuration

server/
└── index.js                    # Express server (hexagonal)
```

## 🎯 Key Features

### Socratic Learning System

The AI tutor guides you through questions using the IRAC methodology:

- **Issue**: Identify the legal question
- **Rule**: Discover applicable legal principles
- **Application**: Apply principles to facts
- **Conclusion**: Reach reasoned conclusions

### Intelligent Error Handling

- Automatic retry logic with exponential backoff
- Rate limiting protection
- Graceful error messages

### Responsive Design

- Mobile-friendly interface
- Auto-scrolling chat
- Multi-line input with keyboard shortcuts
- Real-time typing indicators

## 📚 Documentation

### Architecture & Design
- [Architecture Flow Diagram](./doc/ARCHITECTURE_FLOW.md) - Complete system architecture with visual diagrams
- [Refactoring Plan](./doc/REFACTORING_PLAN.md) - Detailed refactoring strategy
- [Final Summary](./doc/FINAL_SUMMARY.md) - Comprehensive refactoring summary

### Setup & Running
- [Run Instructions](./doc/RUN_HEXAGONAL_ARCHITECTURE.md) - How to run the hexagonal architecture
- [Setup Instructions](./doc/SETUP_INSTRUCTIONS.md) - Detailed environment setup

### Development
- [Legacy Code Removal Guide](./doc/LEGACY_CODE_REMOVAL_GUIDE.md) - Guide to removing old code
- [Bug Fixes](./doc/BUGS_FIXED_REDIRECT_AND_CLAUDE.md) - Recent bug fixes

### Testing
```bash
npm run test:architecture  # Test hexagonal architecture structure
```

### API Documentation
All API endpoints are documented in [ARCHITECTURE_FLOW.md](./doc/ARCHITECTURE_FLOW.md#current-api-endpoints)

## 🔒 Security Note

Never commit your `.env` file. The `.env` file is gitignored to protect your API keys.

## 📝 License

MIT
