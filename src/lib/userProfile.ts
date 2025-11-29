import { doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  profilePhoto: string;
  
  // Profile data (collected after 3 conversations)
  professionalStatus?: string | null;
  yearOfStudyPractice?: string | null;
  lawSchoolFirm?: string | null;
  areasOfInterest?: string[] | null;
  primaryGoal?: string | null;
  
  // Metadata
  profileCompleted: boolean;
  conversationCount: number;
  limitReached?: boolean; // Track if user hit conversation limit
  feedbackSubmitted?: boolean; // Track if user submitted feedback
  createdAt: Timestamp | any;
  lastLogin: Timestamp | any;
}

/**
 * Get user profile from Firestore
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    console.log('📥 [Firestore] Getting user profile:', userId);
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const data = userDoc.data() as UserProfile;
      // Keep limitReached field for backward compatibility but don't auto-set it
      data.limitReached = Boolean(data.limitReached);
      console.log('✅ [Firestore] User profile found:', {
        userId: data.userId,
        email: data.email,
        conversationCount: data.conversationCount,
        profileCompleted: data.profileCompleted,
      });
      return data;
    }
    
    console.log('⚠️ [Firestore] User profile not found');
    return null;
  } catch (error) {
    console.error('❌ [Firestore] Error getting user profile:', error);
    return null;
  }
}

/**
 * Create new user profile (on first login)
 */
export async function createUserProfile(
  userId: string,
  email: string,
  name: string,
  profilePhoto: string
): Promise<void> {
  try {
    console.log('📝 [Firestore] Creating new user profile:', { userId, email, name });
    
    const newProfile: UserProfile = {
      userId,
      email,
      name,
      profilePhoto,
      professionalStatus: null,
      yearOfStudyPractice: null,
      lawSchoolFirm: null,
      areasOfInterest: null,
      primaryGoal: null,
      profileCompleted: false,
      conversationCount: 0,
      limitReached: false,
      feedbackSubmitted: false,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    };
    
    await setDoc(doc(db, 'users', userId), newProfile);
    console.log('✅ [Firestore] User profile created successfully');
  } catch (error) {
    console.error('❌ [Firestore] Error creating user profile:', error);
    throw error;
  }
}

/**
 * Update profile after setup
 */
export async function updateUserProfile(
  userId: string,
  profileData: Partial<UserProfile>
): Promise<void> {
  try {
    console.log('📝 [Firestore] Updating user profile:', userId, profileData);
    
    await updateDoc(doc(db, 'users', userId), {
      ...profileData,
      profileCompleted: true,
      lastLogin: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] User profile updated successfully');
  } catch (error) {
    console.error('❌ [Firestore] Error updating user profile:', error);
    throw error;
  }
}

/**
 * Increment conversation count
 */
export async function incrementConversationCount(userId: string): Promise<number> {
  try {
    console.log('🔢 [Firestore] Incrementing conversation count for:', userId);
    
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const data = userDoc.data() as UserProfile;
      const currentCount = data.conversationCount || 0;
      const newCount = currentCount + 1;
      
      const updateData: any = {
        conversationCount: newCount,
        lastLogin: serverTimestamp(),
      };
      
      // Note: limitReached is now managed by daily quota system
      // Keep the field for backward compatibility but don't auto-set it
      console.log('✅ [Firestore] Conversation count incremented (daily quota managed separately)');
      
      await updateDoc(userRef, updateData);
      
      console.log('✅ [Firestore] Conversation count updated:', { oldCount: currentCount, newCount });
      return newCount;
    }
    
    console.log('⚠️ [Firestore] User not found for conversation count increment');
    return 0;
  } catch (error) {
    console.error('❌ [Firestore] Error incrementing conversation count:', error);
    return 0;
  }
}

/**
 * Mark limit as reached (legacy function - daily quotas are now managed separately)
 * @deprecated Use daily quota system instead
 */
export async function markLimitReached(userId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', userId), {
      limitReached: true,
      lastLogin: serverTimestamp(),
    });
    console.log('⚠️ [Firestore] Legacy limit marked as reached (consider using daily quota system)');
  } catch (error) {
    console.error('❌ [Firestore] Error marking limit reached:', error);
    throw error;
  }
}

/**
 * Update last login timestamp
 */
export async function updateLastLogin(userId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', userId), {
      lastLogin: serverTimestamp(),
    });
    console.log('✅ [Firestore] Last login timestamp updated');
  } catch (error) {
    console.error('❌ [Firestore] Error updating last login:', error);
  }
}
