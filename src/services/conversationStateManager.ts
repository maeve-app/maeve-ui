/**
 * Conversation State Manager
 * Tracks user progress, context, and adaptation signals throughout the conversation
 */

import type {
  ConversationState,
  ResponseQuality,
  QueryClassification,
  BreakthroughMoment,
} from '../types/adaptive';
import { detectExpertise } from './expertiseDetector';

/**
 * Initialize new conversation state
 */
export function initializeConversationState(conversationId: string): ConversationState {
  return {
    conversationId,
    userProgress: {
      currentExpertiseLevel: 'intermediate', // Default, will be assessed
      conceptsUnderstood: [],
      strugglePoints: [],
      timeSpentOnTopic: 0,
      exchangeCount: 0,
      responseQualities: [],
      breakthroughMoments: [],
      averageResponseTime: 0,
      correctionRate: 0,
      confidenceIndicators: 0.5,
    },
    conversationContext: {
      currentTopic: '',
      relatedTopics: [],
      keyInsightsDiscovered: [],
      userVocabulary: [],
      misconceptionsIdentified: [],
      learningTrajectory: [],
      conversationGoal: '',
    },
    queryClassification: null,
    interactionMode: 'standard',
    currentHintLevel: 1,
    isComplete: false,
    sessionStartTime: new Date(),
    lastUpdateTime: new Date(),
  };
}

/**
 * Update state with new user message
 */
export function updateStateWithUserMessage(
  state: ConversationState,
  userMessage: string,
  responseTime: number
): ConversationState {
  const updatedState = { ...state };
  
  // Update exchange count
  updatedState.userProgress.exchangeCount += 1;
  
  // Update average response time
  const currentAvg = updatedState.userProgress.averageResponseTime;
  const count = updatedState.userProgress.exchangeCount;
  updatedState.userProgress.averageResponseTime = 
    (currentAvg * (count - 1) + responseTime) / count;
  
  // Assess expertise on first message
  if (updatedState.userProgress.exchangeCount === 1) {
    const assessment = detectExpertise(userMessage);
    updatedState.userProgress.currentExpertiseLevel = assessment.level;
    
    console.log('🎯 [State Manager] Initial expertise assessment:', {
      level: assessment.level,
      confidence: assessment.confidence,
      reasoning: assessment.reasoning,
    });
  }
  
  // Extract and store user vocabulary
  const words = userMessage.toLowerCase().split(/\s+/);
  const newVocab = words.filter(w => w.length > 5 && !updatedState.conversationContext.userVocabulary.includes(w));
  updatedState.conversationContext.userVocabulary.push(...newVocab.slice(0, 10)); // Limit storage
  
  // Update timestamp
  updatedState.lastUpdateTime = new Date();
  
  return updatedState;
}

/**
 * Update state with response quality analysis
 */
export function updateStateWithResponseQuality(
  state: ConversationState,
  quality: ResponseQuality,
  keyIssues: string[]
): ConversationState {
  const updatedState = { ...state };
  
  // Add quality to history
  updatedState.userProgress.responseQualities.push(quality);
  
  // Keep only last 10 qualities
  if (updatedState.userProgress.responseQualities.length > 10) {
    updatedState.userProgress.responseQualities.shift();
  }
  
  // Update confidence indicators based on quality
  const qualityScores = { confused: 0.2, surface: 0.4, moderate: 0.6, deep: 0.9 };
  const newConfidence = qualityScores[quality];
  updatedState.userProgress.confidenceIndicators = 
    (updatedState.userProgress.confidenceIndicators * 0.7) + (newConfidence * 0.3);
  
  // Track concepts understood if quality is good
  if (quality === 'deep' || quality === 'moderate') {
    keyIssues.forEach(issue => {
      if (!updatedState.userProgress.conceptsUnderstood.includes(issue)) {
        updatedState.userProgress.conceptsUnderstood.push(issue);
      }
    });
  }
  
  // Track struggle points if quality is poor
  if (quality === 'confused' || quality === 'surface') {
    const currentTopic = updatedState.conversationContext.currentTopic;
    if (currentTopic && !updatedState.userProgress.strugglePoints.includes(currentTopic)) {
      updatedState.userProgress.strugglePoints.push(currentTopic);
    }
  }
  
  return updatedState;
}

/**
 * Record breakthrough moment
 */
export function recordBreakthrough(
  state: ConversationState,
  principle: string,
  userStatement: string
): ConversationState {
  const updatedState = { ...state };
  
  const breakthrough: BreakthroughMoment = {
    timestamp: new Date(),
    principle,
    userStatement,
    context: updatedState.conversationContext.currentTopic,
  };
  
  updatedState.userProgress.breakthroughMoments.push(breakthrough);
  updatedState.conversationContext.keyInsightsDiscovered.push(principle);
  
  console.log('🌟 [State Manager] Breakthrough recorded:', breakthrough);
  
  return updatedState;
}

/**
 * Update topic context
 */
export function updateTopicContext(
  state: ConversationState,
  newTopic: string,
  classification?: QueryClassification
): ConversationState {
  const updatedState = { ...state };
  
  // If topic changed, save old topic as related
  if (updatedState.conversationContext.currentTopic && 
      updatedState.conversationContext.currentTopic !== newTopic) {
    updatedState.conversationContext.relatedTopics.push(
      updatedState.conversationContext.currentTopic
    );
  }
  
  updatedState.conversationContext.currentTopic = newTopic;
  
  if (classification) {
    updatedState.queryClassification = classification;
  }
  
  // Add trajectory point
  updatedState.conversationContext.learningTrajectory.push({
    timestamp: new Date(),
    expertiseLevel: updatedState.userProgress.currentExpertiseLevel,
    topic: newTopic,
    understanding: updatedState.userProgress.confidenceIndicators,
    note: `Exchange ${updatedState.userProgress.exchangeCount}`,
  });
  
  return updatedState;
}

/**
 * Check if conversation should be completed
 */
export function shouldCompleteConversation(state: ConversationState): boolean {
  const maxExchanges = {
    beginner: 7,
    intermediate: 5,
    advanced: 3,
  };
  
  const maxForLevel = maxExchanges[state.userProgress.currentExpertiseLevel];
  
  // Complete if reached exchange limit
  if (state.userProgress.exchangeCount >= maxForLevel) {
    return true;
  }
  
  // Complete if user shows mastery (3+ deep responses)
  const recentQualities = state.userProgress.responseQualities.slice(-3);
  const allDeep = recentQualities.every(q => q === 'deep');
  if (allDeep && state.userProgress.exchangeCount >= 2) {
    return true;
  }
  
  return false;
}

/**
 * Get conversation summary
 */
export function getConversationSummary(state: ConversationState): string {
  const duration = Date.now() - state.sessionStartTime.getTime();
  const minutes = Math.floor(duration / 60000);
  
  return `
Conversation Summary:
- Expertise Level: ${state.userProgress.currentExpertiseLevel}
- Exchanges: ${state.userProgress.exchangeCount}
- Duration: ${minutes} minutes
- Concepts Understood: ${state.userProgress.conceptsUnderstood.join(', ') || 'None yet'}
- Breakthroughs: ${state.userProgress.breakthroughMoments.length}
- Average Response Quality: ${calculateAverageQuality(state.userProgress.responseQualities)}
  `;
}

/**
 * Calculate average response quality
 */
function calculateAverageQuality(qualities: ResponseQuality[]): string {
  if (qualities.length === 0) return 'No data';
  
  const scores = { confused: 1, surface: 2, moderate: 3, deep: 4 };
  const avg = qualities.reduce((sum, q) => sum + scores[q], 0) / qualities.length;
  
  if (avg >= 3.5) return 'Excellent';
  if (avg >= 2.5) return 'Good';
  if (avg >= 1.5) return 'Fair';
  return 'Needs Improvement';
}

/**
 * Export state for persistence
 */
export function serializeState(state: ConversationState): string {
  return JSON.stringify(state);
}

/**
 * Import state from storage
 */
export function deserializeState(data: string): ConversationState | null {
  try {
    const parsed = JSON.parse(data);
    // Convert date strings back to Date objects
    parsed.sessionStartTime = new Date(parsed.sessionStartTime);
    parsed.lastUpdateTime = new Date(parsed.lastUpdateTime);
    parsed.userProgress.breakthroughMoments = parsed.userProgress.breakthroughMoments.map(
      (bm: any) => ({ ...bm, timestamp: new Date(bm.timestamp) })
    );
    parsed.conversationContext.learningTrajectory = parsed.conversationContext.learningTrajectory.map(
      (tp: any) => ({ ...tp, timestamp: new Date(tp.timestamp) })
    );
    return parsed;
  } catch (error) {
    console.error('Failed to deserialize state:', error);
    return null;
  }
}
