# Quick Start Guide - 5-Conversation Limit Feature

## 🚀 Quick Deployment Checklist

### 1. Update Beta Signup Link (Required)
**File**: `src/pages/FeedbackPage.tsx`  
**Line**: ~95

```typescript
const handleBetaSignup = () => {
  // REPLACE THIS URL with your actual beta signup form
  window.open('https://forms.gle/YOUR-ACTUAL-FORM-LINK', '_blank');
};
```

### 2. Deploy Firestore Security Rules (Required)
```bash
firebase deploy --only firestore:rules
```

### 3. Migrate Existing Users (If Applicable)
If you have existing users in production:

**Option A: Run Migration Script**
```bash
# First, download your Firebase service account key
# Place it in project root as 'serviceAccountKey.json'

npm install firebase-admin
node scripts/migrate-users-for-limit.js
```

**Option B: Manual Update in Firebase Console**
Run this in Firestore Console:
```javascript
const users = await db.collection('users').get();
const batch = db.batch();

users.forEach(doc => {
  batch.update(doc.ref, {
    limitReached: (doc.data().conversationCount || 0) >= 5,
    feedbackSubmitted: false
  });
});

await batch.commit();
```

### 4. Build & Deploy Frontend
```bash
npm install
npm run build
# Deploy to Netlify/Render as usual
```

## 🧪 Testing the Feature

### Test Scenario 1: User Approaching Limit
```bash
# Set user to 4 conversations (should show orange counter)
node scripts/test-conversation-limit.js YOUR_USER_ID 4
```

### Test Scenario 2: User at Limit
```bash
# Set user to 5 conversations (should redirect to feedback)
node scripts/test-conversation-limit.js YOUR_USER_ID 5
```

### Test Scenario 3: One Away from Limit
```bash
# Set user to 4 (can send 1 more message)
node scripts/test-conversation-limit.js YOUR_USER_ID 4
```

## 🎨 UI Changes You'll See

### Conversation Counter Badge
- **0-3 conversations**: 🟣 Purple badge `"X/5 conversations"`
- **4 conversations**: 🟠 Orange badge (warning)
- **5+ conversations**: 🔴 Red badge (limit reached)

### When User Hits 5
1. Congratulations message appears
2. 2-second delay
3. Auto-redirect to `/feedback` page
4. Chat interface replaced with feedback form

### Feedback Page
- Star rating (1-5)
- Feedback text area (min 10 chars)
- Email field (pre-filled)
- Beta signup CTA
- Success screen after submission

## 📊 How to Monitor

### View Feedback in Firebase Console
```
Firestore Database > user_feedback collection
```

### Count Users at Limit
```javascript
const atLimit = await db.collection('users')
  .where('limitReached', '==', true)
  .count()
  .get();

console.log('Users at limit:', atLimit.data().count);
```

### View All Feedback
```javascript
const feedback = await db.collection('user_feedback')
  .orderBy('timestamp', 'desc')
  .get();

feedback.forEach(doc => {
  const data = doc.data();
  console.log(`${data.email}: ${data.rating}⭐ - ${data.feedbackText}`);
});
```

## ⚙️ Configuration Options

### Change the Limit from 5
Update these locations:

1. **`src/lib/userProfile.ts` (line 133)**:
```typescript
if (newCount >= 5) { // Change 5 to your desired limit
```

2. **`src/pages/LearningPage.tsx` (line 371)**:
```typescript
if (conversationCount >= 5) { // Change 5
```

3. **`src/pages/LearningPage.tsx` (line 535)**:
```typescript
💬 {conversationCount}/5 conversations // Change 5
```

4. **`src/pages/LearningPage.tsx` (lines 522-526)** - Update color thresholds

## 🔧 Troubleshooting

### Issue: Users Not Redirecting to Feedback
**Solution**: Check Firestore user document has `limitReached: true`

### Issue: Feedback Not Submitting
**Solutions**:
1. Check Firestore rules are deployed
2. Verify user is authenticated
3. Check browser console for errors
4. Ensure all required fields are filled

### Issue: Counter Not Showing
**Solution**: Ensure user is authenticated and profile is loaded

### Issue: Beta Link Not Working
**Solution**: Update the URL in `FeedbackPage.tsx` line ~95

## 📁 Files Modified/Created

### Modified Files
- ✏️ `src/lib/userProfile.ts` - Added limit tracking
- ✏️ `src/pages/LearningPage.tsx` - Added limit enforcement & counter
- ✏️ `src/App.tsx` - Added feedback route
- ✏️ `firestore.rules` - Added feedback collection rules

### New Files
- ✨ `src/lib/feedback.ts` - Feedback utilities
- ✨ `src/pages/FeedbackPage.tsx` - Feedback form UI
- 📄 `CONVERSATION_LIMIT_IMPLEMENTATION.md` - Full documentation
- 📄 `scripts/migrate-users-for-limit.js` - Migration script
- 📄 `scripts/test-conversation-limit.js` - Testing utility

## 🎯 Key Features Implemented

✅ 5-conversation limit enforcement  
✅ Visual counter with color-coded warnings  
✅ Automatic redirect to feedback page  
✅ Beautiful feedback form with validation  
✅ Star rating system (1-5)  
✅ Beta signup CTA  
✅ Firestore security rules  
✅ Edge case handling  
✅ Mobile responsive design  
✅ Error handling & loading states  
✅ Success confirmation screen  

## 🚨 Important Notes

1. **Beta Signup Link**: Must be updated before deployment
2. **Firestore Rules**: Must be deployed separately
3. **Existing Users**: Should be migrated if in production
4. **Testing**: Use test scripts before going live
5. **Analytics**: Consider adding tracking events

## 📞 Support

For issues or questions, refer to:
- `CONVERSATION_LIMIT_IMPLEMENTATION.md` - Full documentation
- Firebase Console - Check Firestore data and rules
- Browser DevTools - Check for client-side errors

---

**Ready to Deploy?** ✅  
Follow the checklist above in order, and you're all set!
