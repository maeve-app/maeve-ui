/**
 * Conversation Flow Controller
 * Determines next actions and manages dialogue progression
 */

import type {
  NextAction,
  ConversationState,
  AdaptationSignal,
} from '../types/adaptive';
import { shouldCompleteConversation } from './conversationStateManager';
import { shouldOfferHint } from './hintProvider';

/**
 * Determine the next action in the conversation
 */
export function determineNextAction(
  state: ConversationState,
  adaptationSignals: AdaptationSignal[]
): NextAction {
  // Check if conversation should be completed
  if (shouldCompleteConversation(state)) {
    return {
      action: 'synthesize',
      reasoning: 'Reached natural conclusion point based on expertise level and progress',
      estimatedExchanges: 1,
      difficulty: 3,
    };
  }
  
  // Check for high-urgency adaptation signals
  const highUrgencySignal = adaptationSignals.find(s => s.urgency === 'high');
  
  if (highUrgencySignal) {
    switch (highUrgencySignal.type) {
      case 'celebrate':
        return {
          action: 'celebrate',
          reasoning: highUrgencySignal.reason,
          estimatedExchanges: 1,
          difficulty: state.userProgress.currentExpertiseLevel === 'beginner' ? 2 : 4,
        };
      
      case 'slow_down':
        return {
          action: 'provide_hint',
          reasoning: highUrgencySignal.reason,
          estimatedExchanges: 2,
          difficulty: 1,
        };
        
      case 'provide_hint':
        return {
          action: 'provide_hint',
          reasoning: highUrgencySignal.reason,
          estimatedExchanges: 1,
          difficulty: 2,
        };
    }
  }
  
  // Check if hint should be offered based on response quality
  const recentQualities = state.userProgress.responseQualities.slice(-3);
  const mostRecentQuality = recentQualities[recentQualities.length - 1] || 'moderate';
  
  const sessionDuration = Date.now() - state.sessionStartTime.getTime();
  const timeSpentSeconds = Math.floor(sessionDuration / 1000);
  
  if (shouldOfferHint(mostRecentQuality, state.userProgress.exchangeCount, timeSpentSeconds)) {
    return {
      action: 'provide_hint',
      reasoning: 'User needs scaffolding based on response quality and exchange count',
      estimatedExchanges: 2,
      difficulty: 2,
    };
  }
  
  // Check for accelerate signal
  const accelerateSignal = adaptationSignals.find(s => s.type === 'accelerate');
  if (accelerateSignal) {
    return {
      action: 'continue_questioning',
      reasoning: 'User showing mastery - increase difficulty',
      estimatedExchanges: 2,
      difficulty: 5,
    };
  }
  
  // Default: continue with standard questioning
  const baseDifficulty = {
    beginner: 2,
    intermediate: 3,
    advanced: 4,
  }[state.userProgress.currentExpertiseLevel];
  
  return {
    action: 'continue_questioning',
    reasoning: 'Standard progression based on current expertise level',
    estimatedExchanges: 3,
    difficulty: baseDifficulty,
  };
}

/**
 * Calculate estimated time remaining
 */
export function estimateTimeRemaining(state: ConversationState): number {
  const maxExchanges = {
    beginner: 7,
    intermediate: 5,
    advanced: 3,
  };
  
  const maxForLevel = maxExchanges[state.userProgress.currentExpertiseLevel];
  const remainingExchanges = Math.max(0, maxForLevel - state.userProgress.exchangeCount);
  
  // Estimate 1-2 minutes per exchange
  return remainingExchanges * 90; // seconds
}

/**
 * Determine if topic should be pivoted
 */
export function shouldPivotTopic(state: ConversationState): boolean {
  // Pivot if stuck on same topic for too long
  const recentQualities = state.userProgress.responseQualities.slice(-4);
  
  // If last 4 responses are confused/surface, consider pivoting
  const strugglingCount = recentQualities.filter(
    q => q === 'confused' || q === 'surface'
  ).length;
  
  return strugglingCount >= 3 && state.userProgress.exchangeCount >= 4;
}

/**
 * Get difficulty adjustment recommendation
 */
export function getDifficultyAdjustment(
  currentDifficulty: number,
  adaptationSignals: AdaptationSignal[]
): number {
  let adjustment = 0;
  
  adaptationSignals.forEach(signal => {
    switch (signal.type) {
      case 'accelerate':
        adjustment += 1;
        break;
      case 'slow_down':
        adjustment -= 2;
        break;
      case 'provide_hint':
        adjustment -= 1;
        break;
    }
  });
  
  const newDifficulty = currentDifficulty + adjustment;
  return Math.max(1, Math.min(5, newDifficulty)); // Clamp between 1-5
}
