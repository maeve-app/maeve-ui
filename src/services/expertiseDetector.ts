/**
 * Expertise Detection System
 * Analyzes user messages to determine legal knowledge level
 */

import type { ExpertiseAssessment, ExpertiseLevel } from '../types/adaptive';

// Legal terminology database
const LEGAL_TERMS = {
  beginner: ['law', 'legal', 'rule', 'right', 'wrong', 'court', 'judge', 'lawyer'],
  intermediate: [
    'contract', 'tort', 'liability', 'plaintiff', 'defendant', 'statute',
    'precedent', 'jurisdiction', 'damages', 'remedy', 'consideration', 'duty'
  ],
  advanced: [
    'fiduciary', 'indemnity', 'estoppel', 'mens rea', 'actus reus', 'quantum meruit',
    'res judicata', 'ultra vires', 'prima facie', 'certiorari', 'mandamus',
    'injunction', 'equitable relief', 'constructive trust', 'promissory estoppel'
  ]
};

const BEGINNER_PATTERNS = [
  /^what is/i,
  /^what are/i,
  /^define/i,
  /^explain/i,
  /^tell me about/i,
  /^i don't understand/i,
  /^help me understand/i,
];

const INTERMEDIATE_PATTERNS = [
  /how does .+ apply/i,
  /what happens when/i,
  /difference between/i,
  /can you explain why/i,
  /in what circumstances/i,
];

const ADVANCED_PATTERNS = [
  /section \d+/i,
  /pursuant to/i,
  /in light of .+ v\./i,
  /considering .+ and/i,
  /distinguish between .+ and/i,
  /statutory interpretation/i,
  /judicial review/i,
];

const CITATION_PATTERNS = [
  /\[\d{4}\]/,  // [2023]
  /\(\d{4}\)/,  // (2023)
  /v\./,        // versus
  /§\s*\d+/,    // Section
];

/**
 * Analyze text for legal terminology usage
 */
function analyzeLegalTerminology(text: string): {
  beginnerTermCount: number;
  intermediateTermCount: number;
  advancedTermCount: number;
} {
  const lowerText = text.toLowerCase();
  
  return {
    beginnerTermCount: LEGAL_TERMS.beginner.filter(term => lowerText.includes(term)).length,
    intermediateTermCount: LEGAL_TERMS.intermediate.filter(term => lowerText.includes(term)).length,
    advancedTermCount: LEGAL_TERMS.advanced.filter(term => lowerText.includes(term)).length,
  };
}

/**
 * Assess vocabulary sophistication
 */
function assessVocabulary(text: string): number {
  const words = text.split(/\s+/);
  const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
  
  // Longer average word length typically indicates more sophisticated vocabulary
  // Scale: 0-1 where 1 is most sophisticated
  const sophisticationScore = Math.min((avgWordLength - 3) / 5, 1);
  
  return Math.max(0, sophisticationScore);
}

/**
 * Check if question shows contextual understanding
 */
function assessContext(text: string): number {
  const hasContext = /because|since|given that|considering|assuming|if/i.test(text);
  const hasMultipleClauses = (text.match(/,/g) || []).length >= 2;
  const providesBackground = text.length > 100;
  
  let contextScore = 0;
  if (hasContext) contextScore += 0.4;
  if (hasMultipleClauses) contextScore += 0.3;
  if (providesBackground) contextScore += 0.3;
  
  return Math.min(contextScore, 1);
}

/**
 * Assess question complexity
 */
function assessComplexity(text: string): number {
  let complexityScore = 0;
  
  // Check for multiple considerations
  const hasMultipleQuestions = (text.match(/\?/g) || []).length > 1;
  const hasClauses = text.includes('however') || text.includes('on the other hand');
  const hasHypotheticals = /what if|suppose|imagine/i.test(text);
  const hasCitations = CITATION_PATTERNS.some(pattern => pattern.test(text));
  
  if (hasMultipleQuestions) complexityScore += 0.25;
  if (hasClauses) complexityScore += 0.25;
  if (hasHypotheticals) complexityScore += 0.25;
  if (hasCitations) complexityScore += 0.25;
  
  return Math.min(complexityScore, 1);
}

/**
 * Detect expertise level from message
 */
export function detectExpertise(message: string, previousMessages: string[] = []): ExpertiseAssessment {
  const allText = [message, ...previousMessages].join(' ');
  
  // Analyze indicators
  const vocabulary = assessVocabulary(message);
  const contextProvided = assessContext(message);
  const questionComplexity = assessComplexity(message);
  
  const termCounts = analyzeLegalTerminology(allText);
  const totalTerms = termCounts.beginnerTermCount + termCounts.intermediateTermCount + termCounts.advancedTermCount;
  
  let legalTermsScore = 0;
  if (totalTerms > 0) {
    const advancedRatio = termCounts.advancedTermCount / totalTerms;
    const intermediateRatio = termCounts.intermediateTermCount / totalTerms;
    legalTermsScore = (advancedRatio * 1.0) + (intermediateRatio * 0.5);
  }
  
  // Pattern matching
  const matchesBeginner = BEGINNER_PATTERNS.some(p => p.test(message));
  const matchesIntermediate = INTERMEDIATE_PATTERNS.some(p => p.test(message));
  const matchesAdvanced = ADVANCED_PATTERNS.some(p => p.test(message));
  
  // Calculate weighted score
  let expertiseScore = 
    (vocabulary * 0.2) +
    (legalTermsScore * 0.4) +
    (contextProvided * 0.2) +
    (questionComplexity * 0.2);
  
  // Adjust based on patterns
  if (matchesBeginner) expertiseScore = Math.max(0, expertiseScore - 0.2);
  if (matchesIntermediate) expertiseScore = Math.min(1, expertiseScore + 0.1);
  if (matchesAdvanced) expertiseScore = Math.min(1, expertiseScore + 0.3);
  
  // Determine level and confidence
  let level: ExpertiseLevel;
  let confidence: number;
  let reasoning: string;
  
  if (expertiseScore < 0.35) {
    level = 'beginner';
    confidence = 1 - expertiseScore;
    reasoning = `Simple vocabulary, basic or no legal terminology, asking fundamental "what is" questions. ` +
                `Limited context provided.`;
  } else if (expertiseScore < 0.65) {
    level = 'intermediate';
    confidence = 0.7 + (Math.abs(expertiseScore - 0.5) * 0.6);
    reasoning = `Uses some legal terminology (${termCounts.intermediateTermCount} intermediate terms). ` +
                `Provides partial context and shows understanding of basic principles. ` +
                `Questions show application thinking.`;
  } else {
    level = 'advanced';
    confidence = expertiseScore;
    reasoning = `Sophisticated legal vocabulary with ${termCounts.advancedTermCount} advanced terms. ` +
                `Nuanced questions showing deep understanding. ` +
                `${matchesAdvanced ? 'Includes citations or statutory references. ' : ''}` +
                `Considers multiple factors and implications.`;
  }
  
  return {
    level,
    confidence: Math.min(confidence, 1),
    indicators: {
      vocabulary,
      legalTerms: legalTermsScore,
      contextProvided,
      questionComplexity,
    },
    reasoning,
  };
}

/**
 * Update expertise assessment based on conversation history
 */
export function updateExpertiseFromHistory(
  currentAssessment: ExpertiseAssessment,
  recentResponses: string[],
  responseQualities: Array<'surface' | 'moderate' | 'deep' | 'confused'>
): ExpertiseAssessment {
  // Analyze recent responses for progression
  const qualityScores = {
    confused: 0,
    surface: 0.25,
    moderate: 0.5,
    deep: 0.9,
  };
  
  const avgQuality = responseQualities.reduce((sum, q) => sum + qualityScores[q], 0) / responseQualities.length;
  
  // Check for improvement or decline
  analyzeLegalTerminology(recentResponses.join(' '));
  
  let adjustedScore = 0;
  if (currentAssessment.level === 'beginner') adjustedScore = 0.2;
  if (currentAssessment.level === 'intermediate') adjustedScore = 0.5;
  if (currentAssessment.level === 'advanced') adjustedScore = 0.8;
  
  // Adjust based on response quality
  adjustedScore = (adjustedScore * 0.7) + (avgQuality * 0.3);
  
  // Determine updated level
  let newLevel: ExpertiseLevel = currentAssessment.level;
  if (adjustedScore >= 0.65 && currentAssessment.level !== 'advanced') {
    newLevel = 'advanced';
  } else if (adjustedScore >= 0.35 && adjustedScore < 0.65 && currentAssessment.level !== 'intermediate') {
    newLevel = 'intermediate';
  } else if (adjustedScore < 0.35 && currentAssessment.level !== 'beginner') {
    newLevel = 'beginner';
  }
  
  return {
    ...currentAssessment,
    level: newLevel,
    confidence: Math.min(currentAssessment.confidence * 1.1, 0.95), // Increase confidence with more data
    reasoning: `${currentAssessment.reasoning} Updated based on ${responseQualities.length} exchanges showing ${avgQuality > 0.6 ? 'strong' : avgQuality > 0.4 ? 'moderate' : 'basic'} understanding.`,
  };
}
