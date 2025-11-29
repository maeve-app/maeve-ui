/**
 * Adaptive Socratic Learning System Types
 * Core type definitions for intelligent legal reasoning coach
 */

export type ExpertiseLevel = 'beginner' | 'intermediate' | 'advanced';
export type QueryType = 'analytical' | 'drafting' | 'concept' | 'factual';
export type InteractionMode = 'rapid-fire' | 'deep-dive' | 'practical' | 'standard';
export type DraftingStage = 'strategic' | 'scope' | 'review';
export type ResponseQuality = 'surface' | 'moderate' | 'deep' | 'confused';
export type AdaptationType = 'accelerate' | 'maintain' | 'slow_down' | 'provide_hint' | 'celebrate';
export type HintLevel = 1 | 2 | 3;

/**
 * Expertise Detection Result
 */
export interface ExpertiseAssessment {
  level: ExpertiseLevel;
  confidence: number; // 0-1
  indicators: {
    vocabulary: number; // 0-1
    legalTerms: number; // 0-1
    contextProvided: number; // 0-1
    questionComplexity: number; // 0-1
  };
  reasoning: string;
}

/**
 * Query Classification
 */
export interface QueryClassification {
  type: QueryType;
  confidence: number;
  topic: string;
  subtopics: string[];
  userIntent: string;
}

/**
 * User Progress Metrics
 */
export interface UserProgress {
  currentExpertiseLevel: ExpertiseLevel;
  conceptsUnderstood: string[];
  strugglePoints: string[];
  timeSpentOnTopic: number; // milliseconds
  exchangeCount: number;
  responseQualities: ResponseQuality[];
  breakthroughMoments: BreakthroughMoment[];
  averageResponseTime: number; // milliseconds
  correctionRate: number; // 0-1
  confidenceIndicators: number; // 0-1
}

/**
 * Conversation Context
 */
export interface ConversationContext {
  currentTopic: string;
  relatedTopics: string[];
  keyInsightsDiscovered: string[];
  userVocabulary: string[]; // Track user's own words
  misconceptionsIdentified: string[];
  learningTrajectory: TrajectoryPoint[];
  conversationGoal: string;
}

/**
 * Trajectory Point
 */
export interface TrajectoryPoint {
  timestamp: Date;
  expertiseLevel: ExpertiseLevel;
  topic: string;
  understanding: number; // 0-1
  note: string;
}

/**
 * Breakthrough Moment
 */
export interface BreakthroughMoment {
  timestamp: Date;
  principle: string;
  userStatement: string;
  context: string;
}

/**
 * Adaptation Signal
 */
export interface AdaptationSignal {
  type: AdaptationType;
  reason: string;
  suggestedAction: string;
  confidence: number; // 0-1
  urgency: 'low' | 'medium' | 'high';
}

/**
 * Response Analysis
 */
export interface ResponseAnalysis {
  quality: ResponseQuality;
  depthOfReasoning: number; // 0-1
  accuracyOfUnderstanding: number; // 0-1
  legalPrincipleUsage: number; // 0-1
  keyIssuesIdentified: string[];
  implicationsConsidered: string[];
  adaptationSignals: AdaptationSignal[];
  suggestedNextQuestion: string;
}

/**
 * Hint Configuration
 */
export interface HintConfig {
  level: HintLevel;
  text: string;
  reasoning: string;
  shouldRevealPrinciple: boolean;
}

/**
 * Analogy Bank
 */
export interface AnalogyBank {
  concept: string;
  analogies: Analogy[];
}

export interface Analogy {
  description: string;
  relatability: number; // 0-1
  accuracy: number; // 0-1
  complexity: number; // 0-1
}

/**
 * Next Action
 */
export interface NextAction {
  action: 'continue_questioning' | 'provide_hint' | 'synthesize' | 'celebrate' | 'pivot_topic';
  reasoning: string;
  estimatedExchanges: number;
  difficulty: number; // 1-5
}

/**
 * Conversation State
 */
export interface ConversationState {
  conversationId: string;
  userProgress: UserProgress;
  conversationContext: ConversationContext;
  queryClassification: QueryClassification | null;
  interactionMode: InteractionMode;
  currentHintLevel: HintLevel;
  isComplete: boolean;
  sessionStartTime: Date;
  lastUpdateTime: Date;
}

/**
 * Edge Case Detection
 */
export interface EdgeCaseDetection {
  type: 'frustrated' | 'overconfident' | 'confused' | 'time_pressed' | 'none';
  confidence: number;
  indicators: string[];
  recommendedResponse: string;
  actionToTake: string;
}

/**
 * Learning Pattern
 */
export interface LearningPattern {
  userId?: string;
  bestTimeForComplexTopics: string; // e.g., "morning"
  preferredExplanationStyle: 'analogies' | 'examples' | 'principles' | 'mixed';
  optimalSessionLength: number; // minutes
  breakthroughTriggers: string[];
  strugglingTopics: string[];
  masteredTopics: string[];
}

/**
 * Adaptation Configuration
 */
export interface AdaptationConfig {
  maxExchangesByExpertise: {
    beginner: number;
    intermediate: number;
    advanced: number;
  };
  hintDelaySeconds: number;
  celebrationThreshold: number; // 0-1
  frustrationThreshold: number; // 0-1
  difficultyAdjustmentRate: number; // 0-1
}

/**
 * System Prompt Context
 */
export interface SystemPromptContext {
  expertiseLevel: ExpertiseLevel;
  queryType: QueryType;
  exchangeNumber: number;
  userProgress: UserProgress;
  conversationContext: ConversationContext;
  adaptationSignals: AdaptationSignal[];
}
