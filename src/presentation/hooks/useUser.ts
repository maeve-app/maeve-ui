import { useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  getUserProfile,
  updateUserProfile,
  createUserProfile,
  incrementConversationCount,
  type UserProfile,
  type UpdateProfileRequest,
} from '../services/api/userApi';

/**
 * Custom hook for user profile management
 * Handles user profile state and operations
 */
export function useUser(firebaseUser: FirebaseUser | null) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load user profile when Firebase user changes
  useEffect(() => {
    if (firebaseUser) {
      loadProfile();
    } else {
      setProfile(null);
    }
  }, [firebaseUser]);

  const loadProfile = useCallback(async () => {
    if (!firebaseUser) return;

    try {
      setLoading(true);
      setError(null);
      console.log('👤 [useUser] Loading profile...', firebaseUser.uid);

      const userProfile = await getUserProfile(firebaseUser.uid);
      setProfile(userProfile);
      
      console.log('✅ [useUser] Profile loaded:', {
        conversationCount: userProfile.conversationCount,
        profileCompleted: userProfile.profileCompleted,
        limitReached: userProfile.limitReached,
      });
    } catch (err: any) {
      // If profile doesn't exist, create it
      if (err.message.includes('not found') || err.message.includes('404')) {
        console.log('➕ [useUser] Creating new profile...');
        try {
          await createUserProfile(
            firebaseUser.uid,
            firebaseUser.email || '',
            firebaseUser.displayName || '',
            firebaseUser.photoURL || undefined
          );
          // Reload after creation
          await loadProfile();
        } catch (createErr: any) {
          console.error('❌ [useUser] Failed to create profile:', createErr);
          setError(createErr.message);
        }
      } else {
        console.error('❌ [useUser] Failed to load profile:', err);
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  const updateProfile = useCallback(
    async (profileData: UpdateProfileRequest) => {
      if (!firebaseUser) {
        throw new Error('User not authenticated');
      }

      try {
        setLoading(true);
        setError(null);
        console.log('✏️ [useUser] Updating profile...');

        await updateUserProfile(firebaseUser.uid, profileData);
        
        // Reload profile after update
        await loadProfile();
        
        console.log('✅ [useUser] Profile updated successfully');
      } catch (err: any) {
        console.error('❌ [useUser] Failed to update profile:', err);
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [firebaseUser, loadProfile]
  );

  const incrementCount = useCallback(async () => {
    if (!firebaseUser) return 0;

    try {
      console.log('📊 [useUser] Incrementing conversation count...');
      
      const newCount = await incrementConversationCount(firebaseUser.uid);
      
      // Reload profile to get fresh data
      await loadProfile();
      
      console.log('✅ [useUser] Conversation count incremented:', newCount);
      return newCount;
    } catch (err: any) {
      console.error('❌ [useUser] Failed to increment count:', err);
      return profile?.conversationCount || 0;
    }
  }, [firebaseUser, loadProfile, profile]);

  return {
    profile,
    loading,
    error,
    refreshProfile: loadProfile,
    updateProfile,
    incrementConversationCount: incrementCount,
    // Convenience flags
    isProfileCompleted: profile?.profileCompleted || false,
    isLimitReached: profile?.limitReached || false,
    isFeedbackSubmitted: profile?.feedbackSubmitted || false,
    conversationCount: profile?.conversationCount || 0,
  };
}
