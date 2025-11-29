import { 
  doc, 
  setDoc, 
  updateDoc,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

export interface UserFeedback {
  feedbackId: string;
  userId: string;
  email: string;
  rating: number; // 1-5 stars
  feedbackText: string;
  conversationCount: number;
  timestamp: Timestamp | any;
}

/**
 * Submit user feedback when they reach conversation limit
 */
export async function submitUserFeedback(
  userId: string,
  email: string,
  rating: number,
  feedbackText: string,
  conversationCount: number
): Promise<void> {
  try {
    console.log('📝 [Feedback] Submitting user feedback:', { userId, rating, conversationCount });
    
    // Validate inputs
    if (!userId || !email || !feedbackText) {
      throw new Error('Missing required feedback fields');
    }
    
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }
    
    const feedbackId = `feedback_${Date.now()}`;
    
    const feedbackData: UserFeedback = {
      feedbackId,
      userId,
      email,
      rating,
      feedbackText: feedbackText.trim(),
      conversationCount,
      timestamp: serverTimestamp(),
    };
    
    // Save to user_feedback collection
    await setDoc(doc(db, 'user_feedback', feedbackId), feedbackData);
    
    // Update user profile to mark feedback as submitted
    await updateDoc(doc(db, 'users', userId), {
      feedbackSubmitted: true,
      lastLogin: serverTimestamp(),
    });
    
    console.log('✅ [Feedback] Feedback submitted successfully:', feedbackId);
  } catch (error) {
    console.error('❌ [Feedback] Error submitting feedback:', error);
    throw error;
  }
}

/**
 * Check if user has submitted feedback
 */
export async function hasFeedbackBeenSubmitted(userId: string): Promise<boolean> {
  try {
    const { doc: userDoc, getDoc } = await import('firebase/firestore');
    const { db } = await import('./firebase');
    
    const userDocRef = userDoc(db, 'users', userId);
    const userSnapshot = await getDoc(userDocRef);
    
    if (userSnapshot.exists()) {
      return userSnapshot.data().feedbackSubmitted === true;
    }
    
    return false;
  } catch (error) {
    console.error('❌ [Feedback] Error checking feedback status:', error);
    return false;
  }
}
