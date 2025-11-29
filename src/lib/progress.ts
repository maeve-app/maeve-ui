import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  serverTimestamp,
  collection,
  getDocs
} from 'firebase/firestore';
import { db } from './firebase';

export interface LearningProgress {
  topicsExplored: string[];
  conceptsDiscovered: string[];
  iracAnalysesCompleted: number;
  totalTimeMinutes: number;
  socraticScore: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string; // YYYY-MM-DD
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  conversations: number;
  minutes: number;
  messagesCount: number;
}

/**
 * Get user's learning progress
 */
export async function getLearningProgress(userId: string): Promise<LearningProgress | null> {
  try {
    console.log('📊 [Firestore] Getting learning progress');
    
    const progressDoc = await getDoc(doc(db, 'users', userId, 'progress', 'learning'));
    
    if (progressDoc.exists()) {
      console.log('✅ [Firestore] Progress found');
      return progressDoc.data() as LearningProgress;
    } else {
      console.log('⚠️ [Firestore] No progress found, initializing...');
      await initializeLearningProgress(userId);
      return await getLearningProgress(userId);
    }
  } catch (error) {
    console.error('❌ [Firestore] Error getting progress:', error);
    return null;
  }
}

/**
 * Initialize learning progress
 */
export async function initializeLearningProgress(userId: string): Promise<void> {
  try {
    console.log('🎯 [Firestore] Initializing learning progress');
    
    const today = new Date().toISOString().split('T')[0];
    
    await setDoc(doc(db, 'users', userId, 'progress', 'learning'), {
      topicsExplored: [],
      conceptsDiscovered: [],
      iracAnalysesCompleted: 0,
      totalTimeMinutes: 0,
      socraticScore: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: today,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] Progress initialized');
  } catch (error) {
    console.error('❌ [Firestore] Error initializing progress:', error);
    throw error;
  }
}

/**
 * Update learning progress
 */
export async function updateLearningProgress(
  userId: string,
  updates: Partial<LearningProgress>
): Promise<void> {
  try {
    console.log('📝 [Firestore] Updating learning progress');
    
    const progressRef = doc(db, 'users', userId, 'progress', 'learning');
    await updateDoc(progressRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] Progress updated');
  } catch (error) {
    console.error('❌ [Firestore] Error updating progress:', error);
    throw error;
  }
}

/**
 * Add discovered topic
 */
export async function addDiscoveredTopic(
  userId: string,
  topic: string
): Promise<void> {
  try {
    const progressDoc = await getDoc(doc(db, 'users', userId, 'progress', 'learning'));
    
    if (progressDoc.exists()) {
      const current = progressDoc.data().topicsExplored || [];
      if (!current.includes(topic)) {
        console.log('🎯 [Firestore] Adding new topic:', topic);
        await updateDoc(doc(db, 'users', userId, 'progress', 'learning'), {
          topicsExplored: [...current, topic],
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    console.error('❌ [Firestore] Error adding topic:', error);
  }
}

/**
 * Add discovered concept
 */
export async function addDiscoveredConcept(
  userId: string,
  concept: string
): Promise<void> {
  try {
    const progressDoc = await getDoc(doc(db, 'users', userId, 'progress', 'learning'));
    
    if (progressDoc.exists()) {
      const current = progressDoc.data().conceptsDiscovered || [];
      if (!current.includes(concept)) {
        console.log('💡 [Firestore] Adding new concept:', concept);
        await updateDoc(doc(db, 'users', userId, 'progress', 'learning'), {
          conceptsDiscovered: [...current, concept],
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    console.error('❌ [Firestore] Error adding concept:', error);
  }
}

/**
 * Increment IRAC analyses completed
 */
export async function incrementIracAnalyses(userId: string): Promise<void> {
  try {
    const progressDoc = await getDoc(doc(db, 'users', userId, 'progress', 'learning'));
    
    if (progressDoc.exists()) {
      const current = progressDoc.data().iracAnalysesCompleted || 0;
      console.log('📋 [Firestore] Incrementing IRAC count');
      await updateDoc(doc(db, 'users', userId, 'progress', 'learning'), {
        iracAnalysesCompleted: current + 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('❌ [Firestore] Error incrementing IRAC:', error);
  }
}

/**
 * Add time spent learning
 */
export async function addLearningTime(
  userId: string,
  minutes: number
): Promise<void> {
  try {
    const progressDoc = await getDoc(doc(db, 'users', userId, 'progress', 'learning'));
    
    if (progressDoc.exists()) {
      const current = progressDoc.data().totalTimeMinutes || 0;
      console.log(`⏱️ [Firestore] Adding ${minutes} minutes`);
      await updateDoc(doc(db, 'users', userId, 'progress', 'learning'), {
        totalTimeMinutes: current + minutes,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('❌ [Firestore] Error adding time:', error);
  }
}

/**
 * Update streak
 */
export async function updateStreak(userId: string): Promise<void> {
  try {
    const progressDoc = await getDoc(doc(db, 'users', userId, 'progress', 'learning'));
    
    if (progressDoc.exists()) {
      const data = progressDoc.data();
      const today = new Date().toISOString().split('T')[0];
      const lastActivity = data.lastActivityDate;
      
      let currentStreak = data.currentStreak || 0;
      let longestStreak = data.longestStreak || 0;
      
      // Check if last activity was yesterday
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (lastActivity === yesterdayStr) {
        // Continue streak
        currentStreak += 1;
      } else if (lastActivity !== today) {
        // Streak broken, reset
        currentStreak = 1;
      }
      // If lastActivity === today, don't change streak
      
      // Update longest streak if needed
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
      }
      
      console.log(`🔥 [Firestore] Updating streak: ${currentStreak} days`);
      
      await updateDoc(doc(db, 'users', userId, 'progress', 'learning'), {
        currentStreak,
        longestStreak,
        lastActivityDate: today,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('❌ [Firestore] Error updating streak:', error);
  }
}

/**
 * Record daily activity
 */
export async function recordDailyActivity(
  userId: string,
  date: string, // YYYY-MM-DD
  conversations: number,
  minutes: number,
  messagesCount: number = 0
): Promise<void> {
  try {
    console.log(`📅 [Firestore] Recording activity for ${date}`);
    
    // NOTE: Firestore document paths must have an even number of segments.
    // The previous path `users/{userId}/progress/daily-activity/{date}` had 5
    // segments and caused "Invalid document reference" errors.
    // We now store daily activity under a dedicated subcollection:
    //   users/{userId}/dailyActivity/{date}
    const activityRef = doc(db, 'users', userId, 'dailyActivity', date);
    const activityDoc = await getDoc(activityRef);
    
    if (activityDoc.exists()) {
      // Update existing activity
      const current = activityDoc.data();
      await updateDoc(activityRef, {
        conversations: current.conversations + conversations,
        minutes: current.minutes + minutes,
        messagesCount: (current.messagesCount || 0) + messagesCount,
      });
    } else {
      // Create new activity record
      await setDoc(activityRef, {
        date,
        conversations,
        minutes,
        messagesCount,
        createdAt: serverTimestamp(),
      });
    }
    
    console.log('✅ [Firestore] Daily activity recorded');
  } catch (error) {
    console.error('❌ [Firestore] Error recording activity:', error);
  }
}

/**
 * Get daily activity for a date range (for heat map)
 */
export async function getDailyActivity(
  userId: string,
  startDate: string,
  endDate: string
): Promise<Record<string, DailyActivity>> {
  try {
    console.log(`📊 [Firestore] Getting activity from ${startDate} to ${endDate}`);
    
    // See note in recordDailyActivity: daily activity is stored under
    // users/{userId}/dailyActivity/{date}
    const activityRef = collection(db, 'users', userId, 'dailyActivity');
    const snapshot = await getDocs(activityRef);
    
    const activity: Record<string, DailyActivity> = {};
    
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      const date = data.date;
      
      // Filter by date range
      if (date >= startDate && date <= endDate) {
        activity[date] = {
          date,
          conversations: data.conversations || 0,
          minutes: data.minutes || 0,
          messagesCount: data.messagesCount || 0,
        };
      }
    });
    
    console.log(`✅ [Firestore] Found ${Object.keys(activity).length} activity days`);
    return activity;
  } catch (error) {
    console.error('❌ [Firestore] Error getting daily activity:', error);
    return {};
  }
}

/**
 * Get total stats summary
 */
export async function getProgressSummary(userId: string): Promise<{
  totalConversations: number;
  totalMinutes: number;
  topicsCount: number;
  conceptsCount: number;
  currentStreak: number;
  longestStreak: number;
}> {
  try {
    const progress = await getLearningProgress(userId);
    
    if (!progress) {
      return {
        totalConversations: 0,
        totalMinutes: 0,
        topicsCount: 0,
        conceptsCount: 0,
        currentStreak: 0,
        longestStreak: 0,
      };
    }
    
    return {
      totalConversations: 0, // Will be calculated from conversations collection
      totalMinutes: progress.totalTimeMinutes,
      topicsCount: progress.topicsExplored.length,
      conceptsCount: progress.conceptsDiscovered.length,
      currentStreak: progress.currentStreak,
      longestStreak: progress.longestStreak,
    };
  } catch (error) {
    console.error('❌ [Firestore] Error getting summary:', error);
    return {
      totalConversations: 0,
      totalMinutes: 0,
      topicsCount: 0,
      conceptsCount: 0,
      currentStreak: 0,
      longestStreak: 0,
    };
  }
}
