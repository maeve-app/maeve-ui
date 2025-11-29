# 🚨 IMMEDIATE TEST - Prove Backend Issue

## Test Your Backend RIGHT NOW

Run this command in your terminal to see what your backend is actually returning:

### Step 1: Get Your Auth Token

Open browser console and run:
```javascript
// Get Firebase auth token
firebase.auth().currentUser.getIdToken().then(token => console.log(token))
```

Copy the token that prints out.

---

### Step 2: Test Backend API

Replace `YOUR_TOKEN_HERE` with the token from Step 1:

```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     https://maeve-backend.onrender.com/api/conversations \
     | python3 -m json.tool
```

---

## Expected vs Actual Output

### What Backend SHOULD Return:
```json
[
  {
    "id": "abc123",
    "userId": "your-user-id",
    "title": "Women Law India Discussion",   ← Meaningful title
    "messageCount": 2,                        ← Actual count
    "createdAt": "2025-11-28T...",
    "updatedAt": "2025-11-28T..."
  }
]
```

### What Backend is LIKELY Returning (WRONG):
```json
[
  {
    "id": "abc123",
    "userId": "your-user-id",
    "title": "New Conversation",    ← ❌ Generic
    "messageCount": 0,              ← ❌ Wrong!
    "createdAt": "2025-11-28T...",
    "updatedAt": "2025-11-28T..."
  }
]
```

---

## This Will PROVE:

If the curl command shows `"title": "New Conversation"` and `"messageCount": 0`, then:

**✅ CONFIRMED: Backend is returning wrong data**

The Python backend needs to be fixed to:
1. Generate proper titles from first message
2. Count messages correctly
3. Update these fields when messages are added

---

## Alternative: Check Browser Network Tab

1. Open DevTools (`F12`)
2. Go to **Network** tab
3. Click **History** button to trigger conversation list load
4. Find the request to `/api/conversations`
5. Click on it
6. Go to **Response** tab
7. Check what `title` and `messageCount` values are

---

## Once Confirmed

If backend returns wrong data, the fix is in your **Python backend code**, specifically:

### Files to Fix:
```
maeve-python-backend/
└── app/
    ├── infrastructure/
    │   └── repositories/
    │       └── conversation_repository.py   ← Fix messageCount calculation
    └── presentation/
        └── routes/
            └── conversation_routes.py       ← Fix title generation
```

### What Needs to Change:

1. **When listing conversations** (GET /api/conversations):
   ```python
   # Count messages from subcollection
   messages = db.collection('conversations').document(conv_id)\
               .collection('messages').stream()
   message_count = len(list(messages))
   ```

2. **When creating conversation** (POST /api/conversations/messages):
   ```python
   # Generate title from first message
   title = generate_conversation_title(first_message)
   
   conversation_data = {
       "title": title,           # Not "New Conversation"
       "messageCount": 1,        # Not 0
       # ...
   }
   ```

3. **When adding message to existing conversation**:
   ```python
   # Increment message count
   db.collection('conversations').document(conv_id).update({
       'messageCount': firestore.Increment(1)
   })
   ```

---

## Run the Test Now!

This 30-second test will prove exactly where the problem is.
