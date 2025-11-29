# 🔍 Firebase Console - Where to Find Your Data

## Quick Navigation

**Firebase Console**: https://console.firebase.google.com/

---

## Step-by-Step: View User Profile Data

### 1. Open Firebase Console
- Go to: https://console.firebase.google.com/
- You should see your projects

### 2. Select Your Project
- Click on: **`maeve-auth-98eae`**
- Project dashboard opens

### 3. Navigate to Firestore
- **Left sidebar** → Click **"Firestore Database"**
- OR look for database icon 🗄️

### 4. View Collections
You should see:
```
📁 users (collection)
```

If you don't see `users` collection:
- User hasn't logged in yet, OR
- Profile hasn't been created yet
- Sign in to your app first!

### 5. Click on `users` Collection
You'll see a list of documents. Each document is a user.

**Document IDs look like**:
```
2RLJx09TAOYZBvz3PJwGUs6pTPi2
abc123XYZ456def789ghi012
```

These are Firebase Authentication UIDs (unique per user).

### 6. Find Your Document
**How to identify your document**:
- Look at the `email` field preview
- OR copy your UID from browser console:
  ```javascript
  firebase.auth().currentUser.uid
  ```

### 7. Click Your Document ID
You'll see ALL your profile data in a table:

```
┌─────────────────────────┬──────────────────────────────────┐
│ Field                   │ Value                            │
├─────────────────────────┼──────────────────────────────────┤
│ userId                  │ 2RLJx09TAOYZBvz3PJwGUs6pTPi2    │
│ email                   │ rupanshuphotos2018@gmail.com     │
│ name                    │ Rupanshu                         │
│ profilePhoto            │ https://lh3.googleusercontent... │
│ professionalStatus      │ Law student                      │
│ yearOfStudyPractice     │ 3rd year                         │
│ lawSchoolFirm           │ NLU Delhi                        │
│ areasOfInterest         │ ["Contract Law", "Company Law"]  │
│ primaryGoal             │ Master concepts for exams        │
│ profileCompleted        │ true                             │
│ conversationCount       │ 3                                │
│ createdAt               │ November 8, 2025 at 11:15:00 PM  │
│ lastLogin               │ November 8, 2025 at 11:19:00 PM  │
└─────────────────────────┴──────────────────────────────────┘
```

---

## 🎯 What to Check

### Before Profile Setup:
```
profileCompleted: false
conversationCount: 0, 1, or 2
professionalStatus: null
yearOfStudyPractice: null
lawSchoolFirm: null
areasOfInterest: null
primaryGoal: null
```

### After Profile Setup:
```
profileCompleted: true  ← Changed!
conversationCount: 3 (or higher)
professionalStatus: "Law student"  ← Filled!
yearOfStudyPractice: "3rd year"    ← Filled!
lawSchoolFirm: "NLU Delhi"         ← Filled!
areasOfInterest: ["Contract Law", "Company Law"]  ← Filled!
primaryGoal: "Master concepts for exams"  ← Filled!
```

---

## 📊 Real-Time Updates

**Firestore updates in real-time!**

1. Keep Firebase Console open
2. In your app, send a message
3. Watch `conversationCount` increment in Firebase Console
4. No need to refresh!

**Try it**:
- Open Firebase Console → Your document
- In app, send a message
- Watch the number change! ✨

---

## 🔍 Advanced: Query Users

### View All Users
**Firestore Console** → `users` collection

You'll see:
- Total number of documents (users)
- List of all user documents
- Can click each to see details

### Filter Users
Click **"Filter"** button to search:

**Examples**:
- Find all law students:
  ```
  Field: professionalStatus
  Operator: ==
  Value: Law student
  ```

- Find users with 3+ conversations:
  ```
  Field: conversationCount
  Operator: >=
  Value: 3
  ```

- Find users interested in Contract Law:
  ```
  Field: areasOfInterest
  Operator: array-contains
  Value: Contract Law
  ```

---

## 🗑️ Delete Test Data

**To start fresh**:

1. Go to your user document
2. Click **three dots (⋮)** on the right
3. Click **"Delete document"**
4. Confirm deletion
5. Refresh your app
6. New profile will be created on next login

---

## 📱 Mobile View

Firebase Console works on mobile too!

1. Open on phone browser
2. Same navigation
3. Tap to expand collections
4. Swipe to see all fields

---

## 🔐 Security Rules Tab

**Check your security rules**:

1. Firestore Database → **Rules** tab (top)
2. You should see:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == userId;
    }
  }
}
```

3. **Status**: Should show green "✓ Published"
4. **Last updated**: Recent timestamp

---

## 📈 Usage Tab

**Monitor your usage**:

1. Firestore Database → **Usage** tab
2. See graphs for:
   - Document reads
   - Document writes
   - Document deletes
   - Storage used

**Free tier limits**:
- 50,000 reads/day
- 20,000 writes/day
- 1 GiB storage

You're nowhere near these limits! 😊

---

## 🎯 Quick Checklist

When checking Firebase Console, verify:

- [ ] `users` collection exists
- [ ] Your document exists (find by email)
- [ ] `userId` matches your Firebase UID
- [ ] `email` is correct
- [ ] `conversationCount` increments
- [ ] After modal: `profileCompleted` is `true`
- [ ] After modal: All profile fields are filled
- [ ] Timestamps are recent
- [ ] Security rules are published

---

## 🖼️ Visual Guide

### Navigation Path:
```
Firebase Console
    ↓
Select Project: maeve-auth-98eae
    ↓
Left Sidebar: Firestore Database
    ↓
Collections: users
    ↓
Documents: [Your UID]
    ↓
View All Fields ✅
```

### What You'll See:
```
Firestore Database
├── Data (tab) ← You are here
│   └── users (collection)
│       ├── 2RLJx09TAOYZBvz3PJwGUs6pTPi2 (document)
│       │   ├── userId: "2RLJx09TAO..."
│       │   ├── email: "user@gmail.com"
│       │   ├── conversationCount: 3
│       │   └── ... (all other fields)
│       └── [Other users...]
├── Rules (tab)
├── Indexes (tab)
└── Usage (tab)
```

---

## 💡 Pro Tips

### 1. Bookmark Your Document
- Open your user document
- Bookmark the URL
- Quick access next time!

### 2. Use Filters
- Filter by `profileCompleted: true`
- See all users who completed setup

### 3. Export Data
- Click document → three dots → "Export"
- Download as JSON

### 4. Watch Real-Time
- Keep console open while testing
- See changes instantly
- Great for debugging!

---

## 🎉 You're All Set!

Now you know:
- ✅ Where to find Firestore data
- ✅ How to view user profiles
- ✅ What each field means
- ✅ How to check real-time updates
- ✅ How to delete test data

**Go check your data now!** 🚀

Open: https://console.firebase.google.com/
