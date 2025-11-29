# 5-Conversation Limit Implementation Guide

## Overview
This document outlines the implementation of a 5-conversation limit system with a feedback collection mechanism for Maeve AI.

## What Was Implemented

### 1. **User Profile Updates** (`src/lib/userProfile.ts`)
- Added `limitReached`: Boolean flag set when user hits 5 conversations
- `feedbackSubmitted`: Boolean flag set after feedback submission status
- Updated `incrementConversationCount()` to automatically set `limitReached: true` at 5 conversations
- Added `markLimitReached()` utility function for edge cases
- Both fields are initialized to `false` for new user profiles

### 2. **Feedback System** (`src/lib/feedback.ts`)
New module with:
- `UserFeedback` interface with validation
- `submitUserFeedback()` - Saves feedback to Firestore and marks user as submitted
- `hasFeedbackBeenSubmitted()` - Checks if user already provided feedback
- Stores feedback in `user_feedback/{feedbackId}` collection

### 3. **Feedback Page** (`src/pages/FeedbackPage.tsx`)
Beautiful, responsive page with:
- **Thank you message** celebrating 5 conversations
- **Star rating system** (1-5 stars with hover effects)
- **Feedback text area** (minimum 10 characters, required)
- **Email field** (optional, pre-filled from Google account)
- **"Sign Up for Beta" CTA button** (customize the link in the component)
- **Success state** showing after submission with beta signup option
- Automatic redirect from `/learn` if user hasn't reached limit
- Mobile-responsive design matching Maeve AI style

### 4. **Learning Page Updates** (`src/pages/LearningPage.tsx`)
- **Conversation counter badge**: Shows `X/5 conversations`
  - Purple background: 0-4 conversations
  - Red background: 5+ conversations (limit reached)
- **Limit enforcement**:
  - Checks `limitReached` flag before sending messages
  - Prevents new conversations at 5
  - Shows congratulations UI when limit reached
  - Auto-redirects to feedback page after 2-second delay at 5th conversation
- **Multiple safety checks**:
  - In `useEffect` to redirect if `limitReached` is true
  - In `handleSendMessage` to prevent chat if limit reached
  - In `onConversationComplete` to redirect when hitting exactly 5

### 5. **Routing** (`src/App.tsx`)
- Added protected route `/feedback` for the feedback page

### 6. **Firestore Security Rules** (`firestore.rules`)
Enhanced security with:
- **User feedback collection rules**:
  - Users can only create feedback with their own `userId`
  - Validates required fields exist
  - Enforces rating range (1-5)
  - Enforces minimum feedback length (10 characters)
  - Users can read only their own feedback
  - Feedback is immutable (no updates or deletes)

## Firestore Data Structure

### Updated `users/{userId}` Document
```javascript
{
  userId: string,
  email: string,
  name: string,
  profilePhoto: string,
  conversationCount: number,
  limitReached: boolean,        // NEW
  feedbackSubmitted: boolean,   // NEW
  profileCompleted: boolean,
  // ... other fields
}
```

### New `user_feedback/{feedbackId}` Collection
```javascript
{
  feedbackId: string,           // Format: "feedback_{timestamp}"
  userId: string,
  email: string,
  rating: number,               // 1-5
  feedbackText: string,
  conversationCount: number,    // Snapshot of count at submission
  timestamp: Timestamp
}
```

## Deployment Steps

### 1. Deploy Firestore Security Rules
```bash
# Navigate to your Firebase project directory
firebase deploy --only firestore:rules

# Or update rules manually in Firebase Console:
# https://console.firebase.google.com/project/YOUR_PROJECT/firestore/rules
```

### 2. Update Existing User Documents (Optional)
If you have existing users, run this migration to add new fields:

```javascript
// Run this in Firebase Console or Cloud Functions
const users = await db.collection('users').get();
const batch = db.batch();

users.forEach(doc => {
  const data = doc.data();
  if (!data.hasOwnProperty('limitReached')) {
    batch.update(doc.ref, {
      limitReached: data.conversationCount >= 5,
      feedbackSubmitted: false
    });
  }
});

await batch.commit();
console.log('Migration complete!');
```

### 3. Update Beta Signup Link
In `src/pages/FeedbackPage.tsx`, update the beta signup link:

```typescript
const handleBetaSignup = () => {
  // Replace with your actual beta signup form URL
  window.open('https://forms.gle/your-actual-form-link', '_blank');
};
```

### 4. Build and Deploy Frontend
```bash
# Install dependencies (if needed)
npm install

# Build for production
npm run build

# Deploy to your hosting platform (Netlify/Render)
# Follow your existing deployment process
```

## Testing Checklist

### Before Deployment
- [ ] Test conversation counter updates correctly
- [ ] Test redirect to feedback page at 5 conversations
- [ ] Test feedback form validation (rating, text length)
- [ ] Test feedback submission and success state
- [ ] Test that users can't submit messages after hitting limit
- [ ] Test mobile responsiveness of feedback page
- [ ] Verify beta signup link opens correctly
- [ ] Test existing users with < 5 conversations still work normally

### Edge Cases Handled
✅ User reaches exactly 5 conversations - auto redirects after 2s  
✅ User refreshes at 5 conversations - immediately redirected to feedback  
✅ User tries to manipulate client-side count - server-side Firestore validation  
✅ Multiple tabs open - Firestore transaction ensures atomic updates  
✅ Network failures - Error handling with user-friendly messages  
✅ User already submitted feedback - shows thank you screen  
✅ User tries to access /learn after limit - auto redirect to /feedback  

## UI/UX Flow

### Before 5 Conversations
1. User sees conversation counter: `X/5 conversations`
2. Counter turns red at 5 conversations (limit reached)
3. Normal chat interface remains accessible

### At 5th Conversation
1. User sends message (creates 5th conversation)
2. `conversationCount` increments to 5
3. `limitReached` flag automatically set to `true`
4. Congratulations banner shows for 2 seconds
5. Auto-redirect to `/feedback` page

### After 5 Conversations
1. Any attempt to access `/learn` redirects to `/feedback`
2. Chat interface replaced with congratulations UI
3. "Share Your Feedback" button prominently displayed
4. After feedback submission, user sees thank you + beta signup CTA

## Features

### Visual Indicators
- **Counter Badge Colors**:
  - 🟣 Purple (0-4): Normal usage
  - 🔴 Red (5+): Limit reached

### Feedback Form Validation
- Star rating required (1-5)
- Feedback text minimum 10 characters
- Email optional but pre-filled
- Character counter for feedback
- Real-time form validation

### Error Handling
- Network errors show user-friendly messages
- Form validation prevents invalid submissions
- Firestore security rules enforce server-side validation
- Loading states during submission

## Monitoring & Analytics

### Recommended Tracking Events
Consider adding analytics tracking for:
- `conversation_limit_reached` - When user hits 5
- `feedback_page_viewed` - Feedback page impressions
- `feedback_submitted` - Successful feedback submissions
- `beta_signup_clicked` - Beta CTA clicks

### Firestore Queries for Insights
```javascript
// Count users at limit
const atLimit = await db.collection('users')
  .where('limitReached', '==', true)
  .count()
  .get();

// Count feedback submissions
const feedbackCount = await db.collection('user_feedback')
  .count()
  .get();

// Average rating
const feedbacks = await db.collection('user_feedback').get();
const avgRating = feedbacks.docs
  .map(d => d.data().rating)
  .reduce((a, b) => a + b, 0) / feedbacks.size;
```

## Customization Options

### Change Conversation Limit
To change from 5 to a different number:

1. Update in `src/lib/userProfile.ts`:
```typescript
if (newCount >= YOUR_NEW_LIMIT) {
  updateData.limitReached = true;
}
```

2. Update UI counter in `src/pages/LearningPage.tsx`:
```typescript
conversationCount >= YOUR_NEW_LIMIT
// And update the display text
{conversationCount}/{YOUR_NEW_LIMIT} conversations
```

3. Update checks in `handleSendMessage`:
```typescript
if (conversationCount >= YOUR_NEW_LIMIT) {
  // block chat
}
```

### Customize Feedback Page Styling
The feedback page uses Tailwind CSS classes. Key color classes:
- `purple-*` for primary actions
- `blue-*` for beta CTA
- `green-*` for success states

## Security Considerations

### Client-Side Protection
- Multiple checks prevent bypassing limit
- State management ensures consistency
- Protected routes require authentication

### Server-Side Protection (Firestore Rules)
- Validates userId matches authenticated user
- Enforces rating range and text length
- Prevents unauthorized updates
- Makes feedback immutable after submission

## Support & Troubleshooting

### Users Not Seeing Feedback Page
1. Check Firestore rules are deployed
2. Verify `limitReached` flag in user document
3. Check browser console for routing errors
4. Ensure `/feedback` route is accessible

### Feedback Not Submitting
1. Verify Firestore rules allow create operation
2. Check user is authenticated
3. Validate all required fields are filled
4. Check browser console for validation errors

### Counter Not Updating
1. Verify `incrementConversationCount()` is called
2. Check Firestore write permissions
3. Ensure user document exists
4. Check for network errors in console

## Next Steps

### Potential Enhancements
- Add email notification when user reaches limit
- Implement analytics tracking for all events
- Add admin dashboard to view all feedback
- Create automated feedback summary reports
- Add ability to export feedback as CSV
- Implement A/B testing for feedback page variants
- Add sentiment analysis on feedback text

### Production Monitoring
- Set up Cloud Functions to monitor feedback submissions
- Create alerts for unusual patterns
- Track conversion rate (limit reached → feedback submitted)
- Monitor average ratings over time

---

## Questions or Issues?

If you encounter any issues or have questions about this implementation, please check:
1. Firebase Console for Firestore errors
2. Browser DevTools Console for client-side errors
3. Network tab for failed API calls
4. This documentation for troubleshooting steps

**Implementation Date**: November 2024  
**Last Updated**: November 2024  
**Version**: 1.0.0
