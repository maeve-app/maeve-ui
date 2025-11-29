# 🔥 Firebase Firestore Setup Guide

## ✅ What's Been Implemented (Steps 1-3)

You now have:
1. ✅ Firebase SDK installed (already in package.json)
2. ✅ Centralized Firebase config (`/src/lib/firebase.ts`)
3. ✅ User profile utilities (`/src/lib/userProfile.ts`)
4. ✅ Test component (`/src/components/FirebaseTest.tsx`)

---

## 🎯 Next: Enable Firestore & Test Connection

### Step 1: Enable Firestore in Firebase Console (2 minutes)

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `maeve-auth-98eae`
3. **Click "Firestore Database"** in left sidebar
4. **Click "Create Database"**
5. **Choose location**: Select closest region (e.g., `asia-south1` for India)
6. **Choose starting mode**: Select **"Test mode"** for now (we'll secure it later)
7. **Click "Enable"**

**Expected**: Firestore console shows empty database

---

### Step 2: Add Test Component to App (1 minute)

**Edit `/src/App.tsx`**:

```tsx
import { Routes, Route } from 'react-router-dom';
import HomePage from '@pages/HomePage';
import AboutPage from '@pages/AboutPage';
import LearningPage from '@pages/LearningPage';
import Layout from '@components/Layout';
import ProtectedRoute from '@components/ProtectedRoute';
import FirebaseTest from '@components/FirebaseTest'; // ADD THIS

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route 
          path="/learn" 
          element={
            <ProtectedRoute>
              <LearningPage />
            </ProtectedRoute>
          } 
        />
      </Routes>
      
      {/* ADD THIS - Test Panel (remove after testing) */}
      <FirebaseTest />
    </Layout>
  );
}

export default App;
```

---

### Step 3: Test Firestore Connection (3 minutes)

1. **Start your dev server**:
```bash
npm run dev
```

2. **Open browser**: `http://localhost:5173`

3. **You should see**: Purple test panel in bottom-right corner

4. **Sign in with Google**: Click "Sign in with Google" in navbar

5. **After login, in test panel**:
   - Click **"1️⃣ Check Auth Status"**
   - Should show: ✅ Signed in as: your@email.com
   
6. **Test Firestore**:
   - Click **"2️⃣ Test Firestore Connection"**
   - Watch status messages update
   - Should end with: ✅ ALL TESTS PASSED!

7. **Check browser console** (F12):
```
🔥 Firebase initialized: { projectId: 'maeve-auth-98eae', hasAuth: true, hasFirestore: true }
📝 [Firestore] Creating new user profile: { userId: 'xxx', email: 'your@email.com' }
✅ [Firestore] User profile created successfully
✅ [Firestore] User profile found: { userId: 'xxx', conversationCount: 0 }
```

8. **Verify in Firebase Console**:
   - Go to: Firebase Console → Firestore Database
   - Should see: **`users`** collection
   - Click it
   - Should see: Your user document with your UID
   - Click your UID
   - Should see: Profile data with email, name, conversationCount: 0

---

## ✅ Success Checklist

Firestore is working when:

- [ ] Firestore Database is enabled in Firebase Console
- [ ] Test panel appears on your app
- [ ] "Check Auth Status" shows your email
- [ ] "Test Firestore Connection" completes successfully
- [ ] Browser console shows Firestore logs
- [ ] Firebase Console shows `users` collection
- [ ] Your user document exists with correct data
- [ ] No errors in console

---

## 🐛 Troubleshooting

### Issue: "Firebase initialized: { hasFirestore: false }"
**Cause**: Firestore not enabled in Firebase Console  
**Solution**: 
1. Go to Firebase Console
2. Click "Firestore Database"
3. Click "Create Database"
4. Enable Firestore

### Issue: "Permission denied" error
**Cause**: Firestore rules are too restrictive  
**Solution**:
1. Go to Firebase Console → Firestore → Rules
2. Temporarily use test mode:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 1, 1);
    }
  }
}
```
3. Click "Publish"

### Issue: "Network error" when testing
**Cause**: Firebase config might be incorrect  
**Solution**:
1. Check `.env.local` has all VITE_FIREBASE_* variables
2. Restart dev server: `npm run dev`
3. Hard refresh browser: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

### Issue: Test panel doesn't appear
**Cause**: FirebaseTest component not imported  
**Solution**:
1. Check `App.tsx` has `import FirebaseTest from '@components/FirebaseTest';`
2. Check `<FirebaseTest />` is added after `</Routes>`

---

## 📊 What Gets Created in Firestore

When you test, this document is created:

**Collection**: `users`  
**Document ID**: Your Firebase UID (e.g., `abc123xyz...`)  
**Fields**:
```json
{
  "userId": "abc123xyz...",
  "email": "your@email.com",
  "name": "Your Name",
  "profilePhoto": "https://lh3.googleusercontent.com/...",
  "professionalStatus": null,
  "yearOfStudyPractice": null,
  "lawSchoolFirm": null,
  "areasOfInterest": null,
  "primaryGoal": null,
  "profileCompleted": false,
  "conversationCount": 0,
  "createdAt": Timestamp,
  "lastLogin": Timestamp
}
```

---

## 🚀 After Testing Successfully

Once you confirm Firestore is working:

1. **Remove test component from App.tsx**:
```tsx
// Remove this line:
<FirebaseTest />
```

2. **Secure Firestore Rules** (IMPORTANT!):

Go to Firebase Console → Firestore → Rules, replace with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Click "Publish"

This ensures users can only access their own data.

---

## 📝 Next Steps After Verification

Once Firestore connection is verified, we'll proceed to:

**Part 4**: Build Profile Setup Modal Component  
**Part 5**: Integrate conversation tracking in ChatInterface  
**Part 6**: Show modal after 3 conversations  
**Part 7**: Production security rules  

---

## 🎯 Current Status

You're at: **STEP 3 - VERIFY FIREBASE CONNECTION**

**What to do now**:
1. Enable Firestore in Firebase Console
2. Add FirebaseTest component to App.tsx
3. Run `npm run dev`
4. Test Firestore connection
5. Verify in Firebase Console that user document was created
6. Report back if successful or if you see any errors

**Show me**:
- Screenshot of test panel showing "ALL TESTS PASSED"
- Screenshot of Firebase Console showing users collection
- Any errors you see in console

Then I'll proceed to build the Profile Setup Modal (Parts 4-5).

---

**Don't skip the testing! It's critical to verify Firestore works before building the modal.** 🎯
