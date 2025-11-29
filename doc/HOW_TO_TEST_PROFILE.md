# 🎯 How to Test Profile Feature & Check Firebase Data

## ✅ Test Panel Removed - Feature is Live!

The profile setup modal will now appear automatically after 3 conversations.

---

## 🎮 Step-by-Step Testing Guide

### Step 1: Start Fresh (1 min)

```bash
npm run dev
```

Open: `http://localhost:5173`

**Sign in with Google** if not already signed in.

---

### Step 2: Go to Learning Page

Click **"Learn"** in navigation or go to: `http://localhost:5173/learn`

**What you should see**:
- ✅ Green "Authenticated" badge
- ✅ Purple "💬 0 conversations" badge (or current count)
- ✅ Your name/email in header
- ✅ Chat interface ready

---

### Step 3: Have 3 Conversations (3-5 min)

**1st Conversation**:
- Type: "What is contract law?"
- Wait for AI response
- **Check header**: Badge updates to "💬 1 conversation" ✅

**2nd Conversation**:
- Type: "What are the essential elements?"
- Wait for AI response
- **Check header**: Badge updates to "💬 2 conversations" ✅

**3rd Conversation**:
- Type: "Can you give me an example?"
- Wait for AI response
- **Check header**: Badge updates to "💬 3 conversations" ✅
- **🎉 MODAL APPEARS!**

---

### Step 4: Complete Profile Setup (2 min)

**The modal should slide up from bottom with beautiful animations!**

#### Step 1/5: Professional Status
**Question**: "What best describes you?"

**Options**:
- 📚 Law student
- ⚖️ Junior lawyer (0-5 years)
- 👨‍⚖️ Senior lawyer (5+ years)
- 🎓 Professor/Academic

**Action**: Click one → Auto-advances to next step

---

#### Step 2/5: Year/Experience
**Question**: "Which year?" or "Years of experience?"

**If you chose "Law student"**:
- 1st year
- 2nd year
- 3rd year
- 4th year
- 5th year

**If you chose lawyer/professor**:
- 0-2 years
- 2-5 years
- 5-10 years
- 10+ years

**Action**: Click one → Auto-advances

---

#### Step 3/5: Institution (Optional)
**Question**: "Where do you study/work?"

**Examples**:
- For students: "NLU Delhi", "NLSIU Bangalore", "NALSAR"
- For lawyers: "Khaitan & Co", "AZB & Partners", "Cyril Amarchand"
- For professors: "NLU Delhi", "DU Law Faculty"

**Action**: 
- Type institution name (or leave blank)
- Click "Continue" or "Skip"

---

#### Step 4/5: Areas of Interest
**Question**: "What interests you?"

**Options** (select multiple):
- 📝 Contract Law
- 🏢 Company Law
- ⚠️ Tort Law
- 👮 Criminal Law
- 📜 Constitutional Law
- 💡 IP Law

**Action**: 
- Click to select (turns purple)
- Click again to deselect
- Must select at least 1
- Click "Continue"

---

#### Step 5/5: Primary Goal
**Question**: "What's your main goal?"

**Options**:
- 🎯 Master concepts for exams
- 🧠 Improve legal reasoning skills
- 📈 Professional development
- ⚖️ Prepare for practice
- 🔍 Just exploring

**Action**: 
- Click one (turns purple)
- Click "✨ Complete Setup"
- Watch loading spinner
- Modal closes!

---

### Step 5: Verify Profile Saved (1 min)

**After modal closes**:
- ✅ You're back to chat interface
- ✅ Can continue chatting normally
- ✅ Modal will NEVER appear again

---

## 🔍 How to Check Data in Firebase Console

### Method 1: Firebase Console (Recommended)

1. **Open**: https://console.firebase.google.com/
2. **Select**: `maeve-auth-98eae` project
3. **Click**: "Firestore Database" in left sidebar
4. **You should see**: `users` collection

**Click on `users` collection**:
- You'll see document IDs (these are Firebase UIDs)
- Your document ID will be something like: `2RLJx09TAOYZBvz3PJwGUs6pTPi2`

**Click on your document ID**:

You should see ALL your profile data:

```javascript
{
  // Basic Info (auto-created on login)
  userId: "2RLJx09TAOYZBvz3PJwGUs6pTPi2"
  email: "rupanshuphotos2018@gmail.com"
  name: "Your Name"
  profilePhoto: "https://lh3.googleusercontent.com/..."
  
  // Profile Data (from modal)
  professionalStatus: "Law student"
  yearOfStudyPractice: "3rd year"
  lawSchoolFirm: "NLU Delhi"
  areasOfInterest: ["Contract Law", "Company Law"]
  primaryGoal: "Master concepts for exams"
  
  // Metadata
  profileCompleted: true  ← Should be true after modal
  conversationCount: 3    ← Number of conversations
  createdAt: November 8, 2025 at 11:15:00 PM UTC+5:30
  lastLogin: November 8, 2025 at 11:19:00 PM UTC+5:30
}
```

---

### Method 2: Browser Console (Developer)

**While on your app**:

1. Press **F12** (Windows) or **Cmd+Option+I** (Mac)
2. Go to **Console** tab
3. Type this:

```javascript
// Get current user
const user = firebase.auth().currentUser;
console.log('User ID:', user.uid);
console.log('Email:', user.email);

// Get Firestore data
const db = firebase.firestore();
db.collection('users').doc(user.uid).get()
  .then(doc => {
    if (doc.exists) {
      console.log('Profile Data:', doc.data());
    }
  });
```

**You'll see**:
```
User ID: 2RLJx09TAOYZBvz3PJwGUs6pTPi2
Email: rupanshuphotos2018@gmail.com
Profile Data: {
  userId: "...",
  email: "...",
  professionalStatus: "Law student",
  ...
}
```

---

### Method 3: Check Browser Console Logs

**During testing, watch console for these logs**:

**On Login**:
```
🔥 Firebase initialized: { projectId: 'maeve-auth-98eae', hasAuth: true, hasFirestore: true }
📥 [Firestore] Getting user profile: 2RLJx09TAOYZBvz3PJwGUs6pTPi2
✅ [Firestore] User profile found: { conversationCount: 0, profileCompleted: false }
```

**After Each Message**:
```
🔢 [Firestore] Incrementing conversation count for: 2RLJx09TAOYZBvz3PJwGUs6pTPi2
✅ [Firestore] Conversation count updated: { oldCount: 0, newCount: 1 }
```

**After 3rd Message**:
```
🔢 [Firestore] Incrementing conversation count for: 2RLJx09TAOYZBvz3PJwGUs6pTPi2
✅ [Firestore] Conversation count updated: { oldCount: 2, newCount: 3 }
🎉 3 conversations completed! Showing profile setup...
```

**When Saving Profile**:
```
💾 Saving profile data to Firestore... {
  professionalStatus: "Law student",
  yearOfStudyPractice: "3rd year",
  lawSchoolFirm: "NLU Delhi",
  areasOfInterest: ["Contract Law", "Company Law"],
  primaryGoal: "Master concepts for exams"
}
📝 [Firestore] Updating user profile: 2RLJx09TAOYZBvz3PJwGUs6pTPi2
✅ [Firestore] User profile updated successfully
✅ Profile saved successfully!
```

---

## 📊 What Each Field Means

### Auto-Created Fields:
- **userId**: Firebase Authentication UID (unique identifier)
- **email**: User's Google email
- **name**: User's Google display name
- **profilePhoto**: User's Google profile picture URL
- **createdAt**: When profile was first created
- **lastLogin**: Last time user logged in

### User-Entered Fields (from modal):
- **professionalStatus**: Law student / Junior lawyer / Senior lawyer / Professor
- **yearOfStudyPractice**: Year of study or years of experience
- **lawSchoolFirm**: Institution name (optional)
- **areasOfInterest**: Array of selected legal topics
- **primaryGoal**: Main learning objective

### System Fields:
- **profileCompleted**: `false` until modal is completed, then `true`
- **conversationCount**: Increments after each AI response

---

## 🎯 Testing Checklist

Use this to verify everything works:

- [ ] Logged in successfully
- [ ] User document created in Firestore
- [ ] Conversation counter shows in header
- [ ] Counter increments after each message (1, 2, 3...)
- [ ] Modal appears after 3rd conversation
- [ ] All 5 steps of modal work
- [ ] Can go back/forward in modal
- [ ] Profile data saves to Firestore
- [ ] `profileCompleted` becomes `true`
- [ ] Modal doesn't appear again
- [ ] Can continue chatting after profile setup
- [ ] Data persists after page refresh
- [ ] All fields visible in Firebase Console

---

## 🐛 Troubleshooting

### Modal doesn't appear after 3 conversations

**Check**:
1. Browser console for "🎉 3 conversations completed!" log
2. Firestore: `conversationCount` should be >= 3
3. Firestore: `profileCompleted` should be `false`

**Fix**: Delete your user document in Firestore and start fresh

---

### Profile data not saving

**Check**:
1. Browser console for errors
2. Firestore rules are published correctly
3. User is authenticated

**Fix**: Check `firestore.rules` are applied in Firebase Console

---

### Can't see data in Firestore

**Check**:
1. Correct project selected in Firebase Console
2. Looking at "Firestore Database" (not Realtime Database)
3. `users` collection exists
4. Your UID document exists

**Fix**: Refresh Firebase Console page

---

## 🎉 Success!

If you can:
1. ✅ Have 3 conversations
2. ✅ See modal appear
3. ✅ Complete all 5 steps
4. ✅ See data in Firebase Console
5. ✅ Modal doesn't appear again

**Your profile feature is working perfectly!** 🚀

---

## 📸 What to Look For

### In Your App:
- Purple conversation counter badge
- Smooth modal animations
- Progress bar (1/5, 2/5, etc.)
- Selected items turn purple
- Loading spinner when saving

### In Firebase Console:
- `users` collection
- Your document with your UID
- All fields populated
- `profileCompleted: true`
- `conversationCount: 3` (or higher)

---

## 🚀 Next Steps

After verifying everything works:

1. **Test with different user** (different Google account)
2. **Verify security** (can't access other users' data)
3. **Test on mobile** (responsive design)
4. **Deploy to production** (Netlify + Render)

---

**Start testing now!** Go to `/learn` and have 3 conversations! 🎯
