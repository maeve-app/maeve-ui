import { apiRequest } from './baseApi';

/**
 * User API Service
 * Handles all user-related API calls
 */

// Python backend response structure
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  conversationCount: number;
  profile: {
    professionalStatus?: string;
    yearOfStudyPractice?: string;
    lawSchoolFirm?: string;
    areasOfInterest?: string[];
    primaryGoal?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  professionalStatus: string;
  yearOfStudyPractice: string;
  lawSchoolFirm: string;
  areasOfInterest: string[];
  primaryGoal: string;
}

export interface UpdateProfileResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    profile: {
      professionalStatus?: string;
      yearOfStudyPractice?: string;
      lawSchoolFirm?: string;
      areasOfInterest?: string[];
      primaryGoal?: string;
      profileCompleted: boolean;
    };
  };
}

/**
 * Get user profile
 */
export async function getUserProfile(userId: string): Promise<UserProfile> {
  console.log('👤 [UserAPI] Fetching user profile...', { userId });

  // Python backend returns user directly
  const response = await apiRequest<UserProfile>(
    `/users/${userId}`,
    {
      method: 'GET',
    }
  );

  return response;
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  profileData: UpdateProfileRequest
): Promise<UserProfile> {
  console.log('✏️ [UserAPI] Updating user profile...', { userId });

  // Python backend returns updated user directly
  return apiRequest<UserProfile>(
    `/users/${userId}/profile`,
    {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }
  );
}

/**
 * Create user profile (for new users)
 */
export async function createUserProfile(
  userId: string,
  email: string,
  name: string,
  profilePhoto?: string
): Promise<void> {
  console.log('➕ [UserAPI] Creating user profile...', { userId, email, name });

  // For now, use the existing lib
  // TODO: Create backend endpoint for user creation
  const { createUserProfile: createProfile } = await import('../../../lib/userProfile');
  return createProfile(userId, email, name, profilePhoto || '');
}

/**
 * Increment conversation count
 */
export async function incrementConversationCount(userId: string): Promise<number> {
  console.log('📊 [UserAPI] Incrementing conversation count...', { userId });

  // For now, use the existing lib
  // TODO: This should be handled automatically by SendMessageUseCase
  const { incrementConversationCount: increment } = await import('../../../lib/userProfile');
  return increment(userId);
}
