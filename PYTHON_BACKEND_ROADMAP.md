# 🐍 Python Backend Migration Roadmap for Render

## 📊 Executive Summary

Complete migration plan from Node.js/Express to Python/FastAPI, maintaining hexagonal architecture and optimizing for Render.com deployment.

**Timeline**: 2-3 weeks  
**Stack**: FastAPI + Firebase Admin + Anthropic SDK  
**Deployment**: Render.com with Docker

---

## 📁 Current Architecture Analysis

### Current Backend Components
```
├── Express Server (Node.js)
├── Hexagonal Architecture
│   ├── Domain Layer (Models, Value Objects)
│   ├── Application Layer (Use Cases)
│   └── Infrastructure Layer (Adapters, Controllers)
├── Firebase Admin SDK
├── Firestore Database
├── Claude AI Integration
└── Daily Quota System (20/day)
```

### API Endpoints to Migrate
```
POST /api/conversations/messages    # Send message with AI
GET  /api/conversations             # List conversations
GET  /api/users/:userId             # Get user profile
PUT  /api/users/:userId/profile     # Update profile
POST /api/feedback                  # Submit feedback
GET  /api/users/:userId/quota       # Get daily quota
POST /api/auth/firebase/verify      # Verify token
GET  /api/health                    # Health check
```

---

## 🏗️ Target Python Architecture

### Tech Stack Decision
```
Framework:     FastAPI (async, modern, fast)
Python:        3.11+ (latest stable)
Server:        Uvicorn (ASGI)
Database:      Firebase Admin SDK + Firestore
AI Provider:   Anthropic SDK
Validation:    Pydantic
Auth:          Firebase Auth
Deployment:    Docker on Render
```

---

## 📋 Phase 1: Project Setup (Day 1-2)

### Directory Structure
```
maeve-python-backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI entry
│   ├── config.py                  # Settings
│   │
│   ├── domain/                    # Business Logic
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── conversation.py
│   │   │   └── message.py
│   │   ├── value_objects/
│   │   │   ├── user_id.py
│   │   │   └── email.py
│   │   └── errors/
│   │       └── business_errors.py
│   │
│   ├── application/               # Use Cases
│   │   ├── use_cases/
│   │   │   ├── send_message.py
│   │   │   ├── get_quota.py
│   │   │   └── update_profile.py
│   │   └── ports/
│   │       └── repositories.py
│   │
│   ├── infrastructure/            # External Services
│   │   ├── firebase/
│   │   │   ├── auth.py
│   │   │   └── firestore.py
│   │   ├── ai/
│   │   │   └── claude.py
│   │   └── api/
│   │       ├── routes/
│   │       └── dependencies.py
│   │
│   └── presentation/              # API Layer
│       ├── routes/
│       └── schemas/
│
├── tests/
├── requirements.txt
├── Dockerfile
├── render.yaml
└── .env.example
```

### Core Dependencies
```txt
# requirements.txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
python-dotenv==1.0.0
firebase-admin==6.2.0
google-cloud-firestore==2.13.1
anthropic==0.7.1
pydantic==2.5.0
httpx==0.25.2
python-jose[cryptography]==3.3.0
```

---

## 📋 Phase 2: Core Implementation (Day 3-7)

### 2.1 Configuration
```python
# app/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # App
    app_name: str = "Maeve AI Backend"
    debug: bool = False
    
    # Firebase
    firebase_project_id: str
    firebase_service_account_base64: str
    
    # AI
    anthropic_api_key: str
    
    # Limits
    daily_quota_limit: int = 20
    
    # CORS
    cors_origins: list = ["http://localhost:3000"]
    
    class Config:
        env_file = ".env"

settings = Settings()
```

### 2.2 FastAPI Application
```python
# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import firebase_admin
from .config import settings
from .presentation.routes import conversations, users, auth

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize Firebase on startup
    init_firebase()
    yield
    # Cleanup on shutdown

app = FastAPI(
    title="Maeve AI Backend",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router, prefix="/api/auth")
app.include_router(conversations.router, prefix="/api/conversations")
app.include_router(users.router, prefix="/api/users")

@app.get("/api/health")
async def health():
    return {"status": "healthy"}
```

### 2.3 Domain Model Example
```python
# app/domain/models/user.py
from typing import Optional
from ..value_objects.user_id import UserId
from ..errors.business_errors import BusinessRuleError

class User:
    def __init__(self, id: UserId, email: str, name: str):
        self.id = id
        self.email = email
        self.name = name
        self.conversation_count = 0
        self.profile = {}
        
    def can_send_message(self) -> bool:
        return True  # Daily quota check separately
        
    def complete_profile(self, data: dict):
        if self.conversation_count < 3:
            raise BusinessRuleError("Need 3 conversations")
        self.profile = data
```

### 2.4 Use Case Example
```python
# app/application/use_cases/send_message.py
from ..ports.repositories import IUserRepository
from ...infrastructure.ai.claude import ClaudeAdapter

class SendMessageUseCase:
    def __init__(
        self,
        user_repo: IUserRepository,
        conversation_repo,
        ai_provider: ClaudeAdapter,
        quota_repo
    ):
        self.user_repo = user_repo
        self.ai_provider = ai_provider
        
    async def execute(self, request):
        # 1. Check daily quota
        # 2. Get user
        # 3. Create/get conversation
        # 4. Get AI response
        # 5. Save & return
        pass
```

### 2.5 Firebase Repository
```python
# app/infrastructure/firebase/firestore.py
from google.cloud import firestore

class FirestoreUserRepository:
    def __init__(self):
        self.db = firestore.AsyncClient()
        
    async def find_by_id(self, user_id: str):
        doc = await self.db.collection('users').document(user_id).get()
        if doc.exists:
            return User.from_dict(doc.to_dict())
        return None
        
    async def save(self, user: User):
        await self.db.collection('users').document(user.id).set(
            user.to_dict(),
            merge=True
        )
```

### 2.6 API Route Example
```python
# app/presentation/routes/conversations.py
from fastapi import APIRouter, Depends
from ..schemas.conversation import SendMessageRequest
from ...infrastructure.dependencies import get_send_message_use_case

router = APIRouter()

@router.post("/messages")
async def send_message(
    request: SendMessageRequest,
    use_case = Depends(get_send_message_use_case)
):
    try:
        response = await use_case.execute(request)
        return {"success": True, "data": response}
    except DailyLimitReachedError as e:
        raise HTTPException(status_code=429, detail=str(e))
```

---

## 📋 Phase 3: Render Deployment (Day 8-10)

### 3.1 Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app
COPY app/ app/

# Run as non-root
RUN useradd -m appuser
USER appuser

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 3.2 render.yaml
```yaml
services:
  - type: web
    name: maeve-backend
    runtime: docker
    dockerfilePath: ./Dockerfile
    envVars:
      - key: FIREBASE_PROJECT_ID
        sync: false
      - key: FIREBASE_SERVICE_ACCOUNT_BASE64
        sync: false
      - key: ANTHROPIC_API_KEY
        sync: false
    healthCheckPath: /api/health
    region: oregon
```

### 3.3 Environment Variables for Render
```
FIREBASE_PROJECT_ID=maeve-auth-98eae
FIREBASE_SERVICE_ACCOUNT_BASE64=<base64-encoded-json>
ANTHROPIC_API_KEY=<your-key>
CORS_ORIGINS=["https://your-frontend.onrender.com"]
DAILY_QUOTA_LIMIT=20
```

---

## 🔄 Migration Strategy

### Week 1: Core Development
- Day 1-2: Project setup, structure
- Day 3-4: Domain models, value objects
- Day 5-6: Use cases, repositories
- Day 7: API routes, authentication

### Week 2: Integration & Testing
- Day 8: Claude AI integration
- Day 9: Daily quota system
- Day 10: Unit & integration tests

### Week 3: Deployment
- Day 11: Docker setup
- Day 12: Render deployment
- Day 13: Frontend integration
- Day 14: Testing & monitoring
- Day 15: Go live

---

## 🔑 Key Implementation Files

### 1. Firebase Auth Middleware
```python
# app/infrastructure/api/dependencies.py
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer
import firebase_admin.auth as auth

security = HTTPBearer()

async def verify_token(credentials = Depends(security)):
    try:
        token = credentials.credentials
        decoded = auth.verify_id_token(token)
        return decoded
    except:
        raise HTTPException(401, "Invalid token")
```

### 2. Daily Quota Repository
```python
# app/infrastructure/firebase/quota_repository.py
from datetime import datetime, timedelta

class FirestoreQuotaRepository:
    async def can_send_message(self, user_id: str) -> bool:
        today = datetime.utcnow().date()
        doc_id = f"{user_id}_{today}"
        doc = await self.db.collection('dailyQuota').document(doc_id).get()
        
        if not doc.exists:
            return True
            
        data = doc.to_dict()
        return data['count'] < 20
        
    async def increment_count(self, user_id: str):
        # Atomic increment
        doc_ref = self.db.collection('dailyQuota').document(doc_id)
        await doc_ref.update({
            'count': firestore.Increment(1),
            'updatedAt': firestore.SERVER_TIMESTAMP
        })
```

### 3. Claude AI Adapter
```python
# app/infrastructure/ai/claude.py
from anthropic import Anthropic

class ClaudeAdapter:
    def __init__(self, api_key: str):
        self.client = Anthropic(api_key=api_key)
        
    async def send_message(self, message: str, context: dict):
        response = await self.client.messages.create(
            model="claude-3-opus-20240229",
            max_tokens=1024,
            system=context['system_prompt'],
            messages=[
                {"role": "user", "content": message}
            ]
        )
        return {"content": response.content[0].text}
```

---

## 🧪 Testing Strategy

### Unit Tests
```python
# tests/test_send_message.py
import pytest
from unittest.mock import AsyncMock

@pytest.mark.asyncio
async def test_send_message_success():
    # Mock dependencies
    user_repo = AsyncMock()
    ai_provider = AsyncMock()
    
    use_case = SendMessageUseCase(...)
    response = await use_case.execute(request)
    
    assert response.conversation_id
```

### Integration Tests
```python
# tests/integration/test_api.py
from fastapi.testclient import TestClient

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
```

---

## 📊 Performance Optimizations

1. **Connection Pooling**: Use async Firestore client
2. **Caching**: Redis for quota checks
3. **Rate Limiting**: Built-in FastAPI middleware
4. **Async Operations**: All I/O operations async
5. **Worker Processes**: Multiple Uvicorn workers

---

## 🚀 Deployment Checklist

- [ ] Set up GitHub repository
- [ ] Create Render account
- [ ] Configure environment variables
- [ ] Set up Firebase service account
- [ ] Get Anthropic API key
- [ ] Deploy to Render
- [ ] Update frontend API URLs
- [ ] Test all endpoints
- [ ] Monitor logs
- [ ] Go live

---

## 📝 Next Steps

1. **Start with Phase 1** - Set up project structure
2. **Implement core domain** - Models and use cases
3. **Add infrastructure** - Firebase and Claude
4. **Deploy to Render** - Docker and CI/CD
5. **Migrate frontend** - Update API endpoints

This roadmap provides a complete path to migrate your backend to Python with FastAPI, maintaining the hexagonal architecture and optimizing for Render deployment.
