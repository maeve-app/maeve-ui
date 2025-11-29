# 🎯 Profile Page - Complete Guide

## ✅ What's Implemented

### New Features:
1. **Profile Page** (`/profile`) - View saved profile data
2. **Delete Profile Data** - Clear profile info (not account)
3. **Profile Link in Navbar** - Shows when logged in
4. **Re-trigger Flow** - Modal appears again after deletion + 3 conversations

---

## 🔄 How It Works

### Profile Page Features:

#### 1. View Profile Data
- **User Info**: Name, email, profile photo
- **Stats**: Conversation count, profile status
- **Professional Info**: Status, year/experience, institution
- **Interests**: Areas of legal interest
- **Goal**: Primary learning objective
- **Timestamps**: Created date, last login

#### 2. Delete Profile Data
- **What it deletes**:
  - Professional status
  - Year/experience
  - Institution/firm
  - Areas of interest
  - Primary goal
  - Sets `profileCompleted` to `false`
  - Resets `conversationCount` to `0`

- **What it keeps**:
  - User ID (Firebase UID)
  - Email
  - Name
  - Profile photo
  - Account (still logged in)

#### 3. Re-trigger Flow
After deleting profile data:
1. User can continue chatting
2. Conversation count starts from 0 again
3. After 3 conversations → Modal appears again
4. User can set up profile with new data

---

## 🎨 User Interface

### Navbar (When Logged In):
```
[Maeve AI]  About  Method  Benefits  [👤 Profile]
```

### Profile Page Layout:
```
┌─────────────────────────────────────────────┐
│  Your Profile                               │
│  View and manage your Maeve AI profile      │
├─────────────────────────────────────────────┤
│  [Profile Photo]  Name                      │
│                   email@example.com         │
├─────────────────────────────────────────────┤
│  💬 Conversations: 3    ✅ Status: Completed│
├─────────────────────────────────────────────┤
│  💼 Professional Status: Law student        │
│  🎓 Year/Experience: 3rd year               │
│  🏫 Institution: NLU Delhi                  │
│  ❤️  Interests: Contract Law, Company Law   │
│  🎯 Goal: Master concepts for exams         │
├─────────────────────────────────────────────┤
│  📅 Created: Nov 8, 2025                    │
│  📅 Last Login: Nov 8, 2025                 │
├─────────────────────────────────────────────┤
│  [Go to Chat]                               │
│  [🗑️ Delete Profile Data]                   │
├─────────────────────────────────────────────┤
│  ⚠️ Warning: Deleting resets everything     │
└─────────────────────────────────────────────┘
```

---

## 🔄 Complete Flow Scenarios

### Scenario 1: New User
```
1. Sign in → Profile created (empty)
2. Go to /profile → See "Profile Not Completed"
3. Chat 3 times → Modal appears
4. Complete profile → Data saved
5. Go to /profile → See all data
```

### Scenario 2: Delete & Re-setup
```
1. Go to /profile
2. Click "Delete Profile Data"
3. Confirm deletion
4. Profile reset (count: 0, completed: false)
5. Go to /learn
6. Chat 3 times
7. Modal appears again!
8. Complete profile with new data
9. Go to /profile → See new data
```

### Scenario 3: What if I Delete from Firebase Console?
```
If you manually delete user document from Firestore:
  ↓
Next login → New profile created automatically
  ↓
conversationCount: 0
profileCompleted: false
  ↓
Chat 3 times → Modal appears
  ↓
Set up profile again
```

---

## 🗑️ What Happens When You Delete Profile Data?

### From Profile Page (Recommended):
```javascript
// What gets reset:
{
  professionalStatus: null,
  yearOfStudyPractice: null,
  lawSchoolFirm: null,
  areasOfInterest: [],
  primaryGoal: null,
  profileCompleted: false,
  conversationCount: 0
}

// What stays:
{
  userId: "abc123...",
  email: "user@example.com",
  name: "John Doe",
  profilePhoto: "https://...",
  createdAt: Timestamp,
  lastLogin: Timestamp
}
```

### From Firebase Console (Manual):
If you delete the entire user document:
- Next login creates a new document
- All data starts fresh
- Same as new user experience

---

## 🧪 Testing Guide

### Test 1: View Profile (1 min)

1. **Sign in** to your app
2. **Look at navbar** → Should see "Profile" link
3. **Click** "Profile"
4. **Expected**:
   - See your name, email, photo
   - See conversation count
   - See profile status
   - If completed: See all profile data
   - If not: See "Profile Not Completed" message

---

### Test 2: Delete Profile Data (2 min)

1. **Go to** `/profile`
2. **Scroll down** to "Delete Profile Data" button
3. **Click** the button
4. **Confirm** deletion in popup
5. **Expected**:
   - Alert: "Profile data deleted!"
   - Page reloads
   - Conversation count: 0
   - Profile status: Incomplete
   - All profile fields: Empty

---

### Test 3: Re-trigger Modal (3 min)

1. **After deleting** profile data
2. **Go to** `/learn`
3. **Send 3 messages** to AI
4. **Expected**:
   - After 1st message: Count: 1
   - After 2nd message: Count: 2
   - After 3rd message: Count: 3 + **Modal appears!**
5. **Complete** profile again
6. **Go to** `/profile`
7. **Expected**: See new profile data

---

### Test 4: Manual Firebase Deletion (2 min)

1. **Go to** Firebase Console
2. **Navigate to** Firestore → users → your UID
3. **Delete** the entire document
4. **Refresh** your app
5. **Expected**:
   - Still logged in (Firebase Auth separate)
   - Profile page shows error or creates new profile
6. **Go to** `/learn`
7. **Send message**
8. **Expected**: New profile created automatically

---

## 🔍 Check Data in Firebase Console

### Before Deletion:
```
users/{userId}
├── userId: "abc123..."
├── email: "user@example.com"
├── name: "John Doe"
├── professionalStatus: "Law student"  ← Has data
├── yearOfStudyPractice: "3rd year"    ← Has data
├── areasOfInterest: ["Contract Law"]  ← Has data
├── primaryGoal: "Master concepts"     ← Has data
├── profileCompleted: true             ← true
└── conversationCount: 5               ← 5
```

### After Deletion (from Profile Page):
```
users/{userId}
├── userId: "abc123..."
├── email: "user@example.com"
├── name: "John Doe"
├── professionalStatus: null           ← Reset!
├── yearOfStudyPractice: null          ← Reset!
├── areasOfInterest: []                ← Reset!
├── primaryGoal: null                  ← Reset!
├── profileCompleted: false            ← false!
└── conversationCount: 0               ← 0!
```

### After Manual Deletion (from Firebase Console):
```
users/{userId}  ← Document doesn't exist!

Next login creates:
users/{userId}
├── userId: "abc123..."
├── email: "user@example.com"
├── name: "John Doe"
├── profilePhoto: "https://..."
├── professionalStatus: null
├── profileCompleted: false
└── conversationCount: 0
```

---

## ⚠️ Important Notes

### Profile Deletion vs Account Deletion:

**Profile Deletion** (from Profile Page):
- ✅ Clears profile data
- ✅ Resets conversation count
- ✅ Keeps user logged in
- ✅ Keeps Firebase Auth account
- ✅ Can re-setup profile

**Account Deletion** (NOT implemented):
- ❌ Would delete Firebase Auth account
- ❌ Would require re-registration
- ❌ Would lose all data permanently

### Why Keep userId and email?
- Firebase Auth uses userId (UID) as unique identifier
- Email is tied to Google account
- Deleting these would break authentication
- User document must match Firebase Auth UID

---

## 🎯 Use Cases

### Use Case 1: Change Career Path
```
Student → Practicing Lawyer

1. Delete profile data
2. Chat 3 times
3. Modal appears
4. Select "Junior lawyer" instead of "Law student"
5. Update interests and goals
6. Profile reflects new career stage
```

### Use Case 2: Fresh Start
```
Want to reset conversation count

1. Delete profile data
2. Start from 0 conversations
3. Re-experience the profile setup flow
4. Set new learning goals
```

### Use Case 3: Testing
```
Developer testing the app

1. Delete profile data
2. Test modal flow again
3. Verify data saves correctly
4. Repeat as needed
```

---

## 🐛 Troubleshooting

### Profile page shows "Profile Not Found"
**Cause**: User document doesn't exist in Firestore  
**Solution**:
1. Go to `/learn` and send a message
2. Profile will be created automatically
3. Return to `/profile`

### Delete button doesn't work
**Cause**: Firestore permissions or network error  
**Solution**:
1. Check browser console for errors
2. Verify Firestore rules allow write access
3. Check internet connection

### Modal doesn't appear after deletion
**Cause**: Profile not properly reset  
**Solution**:
1. Check Firestore: `profileCompleted` should be `false`
2. Check Firestore: `conversationCount` should be `0`
3. Send 3 messages and verify count increments

### Navbar doesn't show Profile link
**Cause**: User not authenticated  
**Solution**:
1. Sign in with Google
2. Refresh page
3. Profile link should appear

---

## 📊 Summary

### What You Can Do:

1. ✅ **View Profile**
   - See all saved data
   - Check conversation count
   - View timestamps

2. ✅ **Delete Profile Data**
   - Clear all preferences
   - Reset conversation count
   - Keep account active

3. ✅ **Re-setup Profile**
   - Chat 3 times after deletion
   - Modal appears again
   - Enter new data

4. ✅ **Navigate Easily**
   - Profile link in navbar
   - Go to Chat button
   - Protected routes

---

## 🚀 Quick Access

### URLs:
- **Profile Page**: `http://localhost:5173/profile`
- **Chat Page**: `http://localhost:5173/learn`
- **Homepage**: `http://localhost:5173`

### Firebase Console:
- **Firestore**: https://console.firebase.google.com/ → Firestore Database → users

---

## 🎉 You're All Set!

Now you have:
- ✅ Profile viewing
- ✅ Profile deletion
- ✅ Re-trigger flow
- ✅ Easy navigation
- ✅ Full control over your data

**Test it now**: `npm run dev` → Sign in → Click "Profile" in navbar! 🚀
