import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Timestamp | any;
}

// Predefined achievements
export const ACHIEVEMENTS = {
  FIRST_CONVERSATION: {
    id: 'first_conversation',
    name: 'First Steps',
    description: 'Started your first conversation with Maeve',
    icon: '👋',
  },
  THREE_CONVERSATIONS: {
    id: 'three_conversations',
    name: 'Getting Started',
    description: 'Completed 3 conversations',
    icon: '🎯',
  },
  PROFILE_COMPLETED: {
    id: 'profile_completed',
    name: 'Profile Master',
    description: 'Completed your learning profile',
    icon: '✨',
  },
  TEN_CONVERSATIONS: {
    id: 'ten_conversations',
    name: 'Dedicated Learner',
    description: 'Completed 10 conversations',
    icon: '🔥',
  },
  WEEK_STREAK: {
    id: 'week_streak',
    name: 'Week Warrior',
    description: 'Maintained a 7-day learning streak',
    icon: '⚡',
  },
  MONTH_STREAK: {
    id: 'month_streak',
    name: 'Monthly Master',
    description: 'Maintained a 30-day learning streak',
    icon: '🏆',
  },
  FIRST_IRAC: {
    id: 'first_irac',
    name: 'IRAC Initiate',
    description: 'Completed your first IRAC analysis',
    icon: '📋',
  },
  TEN_TOPICS: {
    id: 'ten_topics',
    name: 'Topic Explorer',
    description: 'Explored 10 different legal topics',
    icon: '🗺️',
  },
  FIFTY_CONCEPTS: {
    id: 'fifty_concepts',
    name: 'Concept Collector',
    description: 'Discovered 50 legal concepts',
    icon: '💎',
  },
  HUNDRED_MESSAGES: {
    id: 'hundred_messages',
    name: 'Conversationalist',
    description: 'Sent 100 messages',
    icon: '💬',
  },
};

/**
 * Get all achievements for user
 */
export async function getUserAchievements(userId: string): Promise<Achievement[]> {
  try {
    console.log('🏆 [Firestore] Getting user achievements');
    
    const achievementsRef = collection(db, 'users', userId, 'achievements');
    const snapshot = await getDocs(achievementsRef);
    const achievements = snapshot.docs.map(doc => doc.data() as Achievement);
    
    console.log(`✅ [Firestore] Found ${achievements.length} achievements`);
    return achievements;
  } catch (error) {
    console.error('❌ [Firestore] Error getting achievements:', error);
    return [];
  }
}

/**
 * Unlock achievement
 */
export async function unlockAchievement(
  userId: string,
  achievementId: string,
  name: string,
  description: string,
  icon: string
): Promise<boolean> {
  try {
    // Check if already unlocked
    const isUnlocked = await isAchievementUnlocked(userId, achievementId);
    if (isUnlocked) {
      console.log('⚠️ [Firestore] Achievement already unlocked:', achievementId);
      return false;
    }
    
    console.log('🎉 [Firestore] Unlocking achievement:', name);
    
    await setDoc(doc(db, 'users', userId, 'achievements', achievementId), {
      id: achievementId,
      name,
      description,
      icon,
      unlockedAt: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] Achievement unlocked!');
    return true;
  } catch (error) {
    console.error('❌ [Firestore] Error unlocking achievement:', error);
    return false;
  }
}

/**
 * Check if achievement is unlocked
 */
export async function isAchievementUnlocked(
  userId: string,
  achievementId: string
): Promise<boolean> {
  try {
    const achievementDoc = await getDoc(
      doc(db, 'users', userId, 'achievements', achievementId)
    );
    return achievementDoc.exists();
  } catch (error) {
    console.error('❌ [Firestore] Error checking achievement:', error);
    return false;
  }
}

/**
 * Unlock achievement by predefined key
 */
export async function unlockPredefinedAchievement(
  userId: string,
  achievementKey: keyof typeof ACHIEVEMENTS
): Promise<boolean> {
  const achievement = ACHIEVEMENTS[achievementKey];
  return await unlockAchievement(
    userId,
    achievement.id,
    achievement.name,
    achievement.description,
    achievement.icon
  );
}

/**
 * Check and unlock achievements based on progress
 */
export async function checkAndUnlockAchievements(
  userId: string,
  stats: {
    conversationCount?: number;
    profileCompleted?: boolean;
    currentStreak?: number;
    topicsCount?: number;
    conceptsCount?: number;
    iracCount?: number;
    messagesCount?: number;
  }
): Promise<Achievement[]> {
  const newlyUnlocked: Achievement[] = [];
  
  try {
    // First conversation
    if (stats.conversationCount === 1) {
      const unlocked = await unlockPredefinedAchievement(userId, 'FIRST_CONVERSATION');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.FIRST_CONVERSATION as any);
    }
    
    // Three conversations
    if (stats.conversationCount === 3) {
      const unlocked = await unlockPredefinedAchievement(userId, 'THREE_CONVERSATIONS');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.THREE_CONVERSATIONS as any);
    }
    
    // Ten conversations
    if (stats.conversationCount === 10) {
      const unlocked = await unlockPredefinedAchievement(userId, 'TEN_CONVERSATIONS');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.TEN_CONVERSATIONS as any);
    }
    
    // Profile completed
    if (stats.profileCompleted) {
      const unlocked = await unlockPredefinedAchievement(userId, 'PROFILE_COMPLETED');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.PROFILE_COMPLETED as any);
    }
    
    // Week streak
    if (stats.currentStreak === 7) {
      const unlocked = await unlockPredefinedAchievement(userId, 'WEEK_STREAK');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.WEEK_STREAK as any);
    }
    
    // Month streak
    if (stats.currentStreak === 30) {
      const unlocked = await unlockPredefinedAchievement(userId, 'MONTH_STREAK');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.MONTH_STREAK as any);
    }
    
    // First IRAC
    if (stats.iracCount === 1) {
      const unlocked = await unlockPredefinedAchievement(userId, 'FIRST_IRAC');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.FIRST_IRAC as any);
    }
    
    // Ten topics
    if (stats.topicsCount === 10) {
      const unlocked = await unlockPredefinedAchievement(userId, 'TEN_TOPICS');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.TEN_TOPICS as any);
    }
    
    // Fifty concepts
    if (stats.conceptsCount === 50) {
      const unlocked = await unlockPredefinedAchievement(userId, 'FIFTY_CONCEPTS');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.FIFTY_CONCEPTS as any);
    }
    
    // Hundred messages
    if (stats.messagesCount === 100) {
      const unlocked = await unlockPredefinedAchievement(userId, 'HUNDRED_MESSAGES');
      if (unlocked) newlyUnlocked.push(ACHIEVEMENTS.HUNDRED_MESSAGES as any);
    }
    
    if (newlyUnlocked.length > 0) {
      console.log(`🎉 [Achievements] Unlocked ${newlyUnlocked.length} new achievements!`);
    }
    
    return newlyUnlocked;
  } catch (error) {
    console.error('❌ [Firestore] Error checking achievements:', error);
    return [];
  }
}

/**
 * Get achievement progress (for UI display)
 */
export async function getAchievementProgress(userId: string): Promise<{
  unlocked: number;
  total: number;
  percentage: number;
}> {
  try {
    const userAchievements = await getUserAchievements(userId);
    const total = Object.keys(ACHIEVEMENTS).length;
    const unlocked = userAchievements.length;
    const percentage = Math.round((unlocked / total) * 100);
    
    return { unlocked, total, percentage };
  } catch (error) {
    console.error('❌ [Firestore] Error getting achievement progress:', error);
    return { unlocked: 0, total: Object.keys(ACHIEVEMENTS).length, percentage: 0 };
  }
}
