# 🎯 Profile Setup Feature - Complete Testing Guide

## ✅ What's Been Implemented

**Parts 1-5 Complete!**

### New Files:
- ✅ `/src/lib/firebase.ts` - Firebase + Firestore initialization
- ✅ `/src/lib/userProfile.ts` - User profile CRUD operations
- ✅ `/src/components/FirebaseTest.tsx` - Connection test panel
- ✅ `/src/components/ProfileSetupModal.tsx` - Multi-step profile setup
- ✅ `firestore.rules` - Production-ready security rules

### Modified Files:
- ✅ `/src/App.tsx` - Added FirebaseTest component (temporary)
- ✅ `/src/pages/LearningPage.tsx` - Integrated profile tracking + modal
- ✅ `/src/index.css` - Added modal animations

---

## 🎯 How It Works

### User Journey:
1. **First Login** → Profile created in Firestore (conversationCount: 0)
2. **1st Conversation** → Count: 1 (shown in header)
3. **2nd Conversation** → Count: 2
4. **3rd Conversation** → Count: 3 + **Profile Modal Appears! 🎉**
5. **Complete Profile** → Data saved to Firestore (profileCompleted: true)
6. **Future Logins** → Modal never shows again

### Firestore Data Structure:
```javascript
users/{userId} = {
  userId: "abc123...",
  email: "user@example.com",
  name: "John Doe",
  profilePhoto: "https://...",
  
  // Collected in modal
  professionalStatus: "Law student",
  yearOfStudyPractice: "3rd year",
  lawSchoolFirm: "NLU Delhi", // optional
  areasOfInterest: ["Contract Law", "Company Law"],
  primaryGoal: "Master concepts for exams",
  
  // Metadata
  profileCompleted: true,
  conversationCount: 3,
  createdAt: Timestamp,
  lastLogin: Timestamp
}
```

---

## 🧪 Testing Steps

### Test 1: Verify Firestore Connection (1 min)

1. **Start dev server**: `npm run dev`
2. **Open**: `http://localhost:5173`
3. **Look for**: Purple "Firebase Test Panel" in bottom-right
4. **Sign in with Google**
5. **Click**: "1️⃣ Check Auth Status" → Should show your email
6. **Click**: "2️⃣ Test Firestore Connection" → Should show "ALL TESTS PASSED"
7. **Check Firebase Console** → Firestore → users collection → Your UID document

**Expected**: User document created with conversationCount: 0

---

### Test 2: Conversation Counting (3 min)

1. **Go to**: `/learn` page
2. **Check header**: Should see purple badge "💬 0 conversations"
3. **Send message**: "What is contract law?"
4. **Wait for AI response**
5. **Check header**: Should now show "💬 1 conversation"
6. **Send another message**: "Tell me more"
7. **Check header**: Should show "💬 2 conversations"

**Expected**: Counter increments after each AI response

**Verify in Firestore**:
- Go to Firebase Console → Firestore → users → your UID
- Check `conversationCount` field updates

---

### Test 3: Profile Modal Trigger (2 min)

1. **Continue from Test 2** (at 2 conversations)
2. **Send 3rd message**: "What are the elements?"
3. **Wait for AI response**
4. **Watch for modal**: Should appear immediately after response!

**Expected**:
- ✅ Beautiful modal slides up from bottom
- ✅ "Welcome to Maeve! 👋" title
- ✅ Progress bar showing "Step 1 of 5"
- ✅ 4 professional status options
- ✅ Smooth animations

---

### Test 4: Complete Profile Setup (3 min)

**Step 1: Professional Status**
- Choose: "Law student"

**Step 2: Year**
- Choose: "3rd year"

**Step 3: Institution (Optional)**
- Enter: "NLU Delhi" or skip

**Step 4: Areas of Interest**
- Select: "Contract Law" and "Company Law"
- Notice: Selected items turn purple with shadow

**Step 5: Primary Goal**
- Choose: "Master concepts for exams"
- Click: "✨ Complete Setup"
- Watch: Loading spinner → Modal closes

**Expected**:
- ✅ Smooth transitions between steps
- ✅ Progress bar fills as you go
- ✅ Back button works
- ✅ Can't proceed without selection (except step 3)
- ✅ Modal closes after saving

---

### Test 5: Verify Profile Saved (1 min)

**Check Firestore Console**:
1. Go to: Firebase Console → Firestore → users → your UID
2. Should see ALL fields filled:
   - `professionalStatus`: "Law student"
   - `yearOfStudyPractice`: "3rd year"
   - `lawSchoolFirm`: "NLU Delhi"
   - `areasOfInterest`: ["Contract Law", "Company Law"]
   - `primaryGoal`: "Master concepts for exams"
   - `profileCompleted`: **true**
   - `conversationCount`: 3

**Expected**: All data saved correctly ✅

---

### Test 6: Modal Doesn't Show Again (1 min)

1. **Refresh page**: F5 or Cmd+R
2. **Send more messages**: 4th, 5th conversation
3. **Check**: Modal should NOT appear again

**Expected**: Modal only shows once (profileCompleted = true)

---

### Test 7: New User Flow (2 min)

To test full flow again:

**Option A - Use Different Google Account**:
1. Logout
2. Login with different Google account
3. Repeat Tests 2-5

**Option B - Delete Test Data**:
1. Go to Firestore Console
2. Delete your user document
3. Refresh app
4. New document will be created
5. Repeat Tests 2-5

---

## 🔍 What to Check in Browser Console

### Good Logs (Success):
```
🔥 Firebase initialized: { projectId: 'maeve-auth-98eae', hasAuth: true, hasFirestore: true }
📝 [Firestore] Creating new user profile: { userId: 'xxx', email: 'user@example.com' }
✅ [Firestore] User profile created successfully
📥 [Firestore] Getting user profile: xxx
✅ [Firestore] User profile found: { conversationCount: 0, profileCompleted: false }
🔢 [Firestore] Incrementing conversation count for: xxx
✅ [Firestore] Conversation count updated: { oldCount: 0, newCount: 1 }
🎉 3 conversations completed! Showing profile setup...
💾 Saving profile data to Firestore...
✅ [Firestore] User profile updated successfully
✅ Profile saved successfully!
```

### Bad Logs (Errors):
```
❌ [Firestore] Error getting user profile: [error details]
❌ [Firestore] Error incrementing conversation count: [error details]
❌ Error saving profile: [error details]
```

If you see errors, check Firestore security rules and permissions.

---

## 🚀 Part 6: Secure Firestore Rules

**CRITICAL: Set production security rules**

1. **Go to**: Firebase Console → Firestore → Rules tab

2. **Replace with** (from `firestore.rules` file):
```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

3. **Click "Publish"**

4. **Test security**: Try accessing another user's data
   - Should get "Permission denied" error ✅

**What this does**:
- ✅ Users can ONLY read their own profile
- ✅ Users can ONLY write their own profile
- ✅ No cross-user data access
- ✅ All other collections blocked by default

---

## 🧹 Cleanup After Testing

### Remove Test Component:

**Edit `/src/App.tsx`**:
```tsx
// Remove this line:
import FirebaseTest from '@components/FirebaseTest';

// Remove this component:
<FirebaseTest />
```

**Final App.tsx should look like**:
```tsx
import { Routes, Route } from 'react-router-dom';
import HomePage from '@pages/HomePage';
import AboutPage from '@pages/AboutPage';
import LearningPage from '@pages/LearningPage';
import Layout from '@components/Layout';
import ProtectedRoute from '@components/ProtectedRoute';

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
    </Layout>
  );
}

export default App;
```

---

## 📊 Firestore Usage (Free Tier)

Firebase Free Tier includes:
- **Stored data**: 1 GiB
- **Document reads**: 50,000/day
- **Document writes**: 20,000/day
- **Document deletes**: 20,000/day

**Your usage**:
- Each user profile: ~1-2 KB
- Profile creation: 1 write
- Conversation count update: 1 write
- Profile setup: 1 write
- Profile read on login: 1 read

**Estimate**: 10,000 users = ~500 MB storage, well within free tier! 🎉

---

## 🎯 Success Checklist

Your implementation is successful when:

- [x] Firestore enabled in Firebase Console
- [x] Test panel shows "ALL TESTS PASSED"
- [x] User document created on first login
- [x] Conversation counter shows in header
- [x] Counter increments after each message
- [x] Modal appears after 3rd conversation
- [x] All 5 steps of modal work smoothly
- [x] Profile data saves to Firestore
- [x] Modal doesn't show again after completion
- [x] Security rules allow only own data access
- [x] No errors in browser console
- [x] All data persists across page refreshes

---

## 🐛 Troubleshooting

### Issue: "Permission denied" when reading/writing
**Cause**: Firestore security rules too restrictive  
**Solution**:
1. Go to Firebase Console → Firestore → Rules
2. Temporarily use test mode:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 1, 15);
    }
  }
}
```
3. Publish and test
4. Then apply production rules from `firestore.rules`

### Issue: Conversation count doesn't increment
**Cause**: `onConversationComplete` not being called  
**Solution**:
1. Check browser console for errors
2. Verify user is authenticated
3. Check that AI response completes successfully
4. Add console.log in `onConversationComplete` to debug

### Issue: Modal doesn't appear after 3 conversations
**Cause**: Profile already completed or count check failing  
**Solution**:
1. Check Firestore: `profileCompleted` should be `false`
2. Check Firestore: `conversationCount` should be >= 3
3. Delete user document and start fresh
4. Check console for "🎉 3 conversations completed!" log

### Issue: Modal styling broken
**Cause**: Tailwind classes not loading or animations missing  
**Solution**:
1. Check `/src/index.css` has animation keyframes
2. Restart dev server: `npm run dev`
3. Hard refresh browser: Ctrl+Shift+R

---

## 🚀 Production Deployment

### Before Deploying:

1. ✅ Remove FirebaseTest component from App.tsx
2. ✅ Set production Firestore rules (from `firestore.rules`)
3. ✅ Test with at least 2 different user accounts
4. ✅ Verify no console errors
5. ✅ Check Firestore usage is within free tier

### Environment Variables (Netlify):

All Firebase variables already set from authentication setup:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

No additional variables needed! ✅

---

## 📈 Future Enhancements (Optional)

Consider adding:

1. **Profile Edit**: Allow users to update profile later
2. **Analytics Dashboard**: Show user stats (conversations, topics)
3. **Achievements**: Unlock badges based on conversation count
4. **Learning History**: Store conversation topics and progress
5. **Recommendations**: Suggest topics based on interests
6. **Export Profile**: Let users download their data

---

## 🎉 You're Done!

Your Maeve AI platform now has:
- ✅ Firebase Authentication (Google OAuth)
- ✅ Protected routes
- ✅ Firestore database integration
- ✅ User profile creation
- ✅ Conversation tracking
- ✅ Profile setup modal after 3 conversations
- ✅ Production-ready security rules
- ✅ $0 cost (Firebase free tier)

**Start testing now**: `npm run dev`

---

**Questions or issues?** Check browser console logs and Firestore console for data.
