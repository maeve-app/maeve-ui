/**
 * Response Analyzer
 * Evaluates user responses for depth, accuracy, and learning signals
 */

import type { ResponseAnalysis, ResponseQuality, AdaptationSignal } from '../types/adaptive';

/**
 * Analyze depth of reasoning in user response
 */
function analyzeDepthOfReasoning(response: string): number {
  let depthScore = 0;
  
  // Indicators of deep thinking
  const hasReasoning = /because|since|therefore|thus|hence|as a result/i.test(response);
  const hasContrast = /however|but|although|on the other hand|nevertheless/i.test(response);
  const hasMultiplePerspectives = /alternatively|another view|conversely|in contrast/i.test(response);
  const hasImplications = /this means|this implies|consequently|the effect would be/i.test(response);
  const hasHypotheticals = /if .+ then|would|could|might/i.test(response);
  const hasExamples = /for example|for instance|such as|like when/i.test(response);
  
  if (hasReasoning) depthScore += 0.2;
  if (hasContrast) depthScore += 0.15;
  if (hasMultiplePerspectives) depthScore += 0.2;
  if (hasImplications) depthScore += 0.2;
  if (hasHypotheticals) depthScore += 0.15;
  if (hasExamples) depthScore += 0.1;
  
  // Response length and complexity
  const wordCount = response.split(/\s+/).length;
  if (wordCount > 50) depthScore += 0.1;
  if (wordCount > 100) depthScore += 0.1;
  
  return Math.min(depthScore, 1);
}

/**
 * Assess accuracy of legal understanding
 */
function assessAccuracy(response: string, expectedPrinciples: string[]): number {
  // Check if response touches on expected principles
  const lowerResponse = response.toLowerCase();
  const mentionedPrinciples = expectedPrinciples.filter(p => 
    lowerResponse.includes(p.toLowerCase())
  );
  
  if (expectedPrinciples.length === 0) return 0.5; // No expected principles to check
  
  const accuracyRatio = mentionedPrinciples.length / expectedPrinciples.length;
  
  // Bonus for not including common misconceptions
  const commonErrors = [
    'shareholders owe duties',
    'consideration must be adequate',
    'acceptance by silence',
    'all contracts must be written'
  ];
  
  const hasMisconceptions = commonErrors.some(error => lowerResponse.includes(error));
  
  return Math.max(0, Math.min(accuracyRatio - (hasMisconceptions ? 0.3 : 0), 1));
}

/**
 * Detect legal principles usage in response
 */
function detectLegalPrinciples(response: string): number {
  const legalPrincipleKeywords = [
    'duty', 'breach', 'causation', 'remoteness', 'damages',
    'consideration', 'offer', 'acceptance', 'capacity',
    'fiduciary', 'reasonable person', 'standard of care',
    'foreseeability', 'proximity', 'policy'
  ];
  
  const lowerResponse = response.toLowerCase();
  const principlesUsed = legalPrincipleKeywords.filter(keyword => 
    lowerResponse.includes(keyword)
  );
  
  // Score based on number of principles mentioned relative to response length
  const wordCount = response.split(/\s+/).length;
  const densityScore = principlesUsed.length / (wordCount / 20); // Expect 1 principle per 20 words
  
  return Math.min(densityScore, 1);
}

/**
 * Identify key issues from response
 */
function identifyKeyIssues(response: string): string[] {
  const issues: string[] = [];
  
  // Pattern matching for issue identification
  const issuePatterns = [
    { pattern: /duty of care/i, issue: 'Duty of Care' },
    { pattern: /breach/i, issue: 'Breach' },
    { pattern: /causation/i, issue: 'Causation' },
    { pattern: /remoteness|foreseeability/i, issue: 'Remoteness' },
    { pattern: /consideration/i, issue: 'Consideration' },
    { pattern: /offer.*acceptance/i, issue: 'Formation' },
    { pattern: /misrepresentation/i, issue: 'Misrepresentation' },
    { pattern: /fiduciary/i, issue: 'Fiduciary Duty' },
  ];
  
  issuePatterns.forEach(({ pattern, issue }) => {
    if (pattern.test(response)) {
      issues.push(issue);
    }
  });
  
  return issues;
}

/**
 * Detect implications considered in response
 */
function detectImplications(response: string): string[] {
  const implications: string[] = [];
  
  if (/effect.*on|impact.*on|consequences.*for/i.test(response)) {
    implications.push('Considered practical effects');
  }
  
  if (/parties|plaintiff|defendant|claimant/i.test(response)) {
    implications.push('Considered parties involved');
  }
  
  if (/public policy|fairness|justice/i.test(response)) {
    implications.push('Considered policy implications');
  }
  
  if (/precedent|future cases/i.test(response)) {
    implications.push('Considered precedential value');
  }
  
  if (/remedy|damages|compensation/i.test(response)) {
    implications.push('Considered remedies');
  }
  
  return implications;
}

/**
 * Determine response quality
 */
function determineQuality(depthScore: number, accuracyScore: number, principleScore: number): ResponseQuality {
  const overallScore = (depthScore * 0.4) + (accuracyScore * 0.4) + (principleScore * 0.2);
  
  // Check for confusion indicators
  if (overallScore < 0.2) return 'confused';
  if (overallScore < 0.4) return 'surface';
  if (overallScore < 0.7) return 'moderate';
  return 'deep';
}

/**
 * Generate adaptation signals based on analysis
 */
function generateAdaptationSignals(
  quality: ResponseQuality,
  depthScore: number,
  accuracyScore: number,
  exchangeNumber: number
): AdaptationSignal[] {
  const signals: AdaptationSignal[] = [];
  
  // MASTERY DETECTION: User showing strong understanding
  if (quality === 'deep' && accuracyScore > 0.8) {
    signals.push({
      type: 'accelerate',
      reason: 'User demonstrating mastery with deep, accurate reasoning',
      suggestedAction: 'Increase difficulty or move to edge cases',
      confidence: 0.9,
      urgency: 'medium',
    });
  }
  
  // CELEBRATION: Breakthrough moment detected
  if (quality === 'deep' && depthScore > 0.7 && exchangeNumber <= 5) {
    signals.push({
      type: 'celebrate',
      reason: 'User demonstrated significant insight early in conversation',
      suggestedAction: 'Acknowledge the breakthrough and build on it',
      confidence: 0.85,
      urgency: 'high',
    });
  }
  
  // STRUGGLING: User having difficulty
  if (quality === 'confused' || (quality === 'surface' && exchangeNumber > 3)) {
    signals.push({
      type: 'slow_down',
      reason: 'User showing confusion or persistent surface-level responses',
      suggestedAction: 'Provide more scaffolding, simplify concepts, use analogies',
      confidence: 0.8,
      urgency: 'high',
    });
  }
  
  // HINT NEEDED: User stuck but engaged
  if (quality === 'moderate' && depthScore < 0.4 && exchangeNumber > 2) {
    signals.push({
      type: 'provide_hint',
      reason: 'User engaged but not progressing independently',
      suggestedAction: 'Provide Level 1 hint to guide thinking',
      confidence: 0.75,
      urgency: 'medium',
    });
  }
  
  // MAINTAIN: Good progress
  if (quality === 'moderate' && accuracyScore > 0.5) {
    signals.push({
      type: 'maintain',
      reason: 'User making steady progress with moderate understanding',
      suggestedAction: 'Continue current difficulty level',
      confidence: 0.7,
      urgency: 'low',
    });
  }
  
  // OVERCONFIDENT DETECTION: Quick but shallow
  if (quality === 'surface' && depthScore < 0.3 && exchangeNumber <= 2) {
    signals.push({
      type: 'accelerate',
      reason: 'User may be overconfident - challenge with complexity',
      suggestedAction: 'Introduce edge case or complication',
      confidence: 0.65,
      urgency: 'medium',
    });
  }
  
  return signals;
}

/**
 * Main response analysis function
 */
export function analyzeResponse(
  userResponse: string,
  expectedPrinciples: string[] = [],
  exchangeNumber: number
): ResponseAnalysis {
  // Analyze various aspects
  const depthOfReasoning = analyzeDepthOfReasoning(userResponse);
  const accuracyOfUnderstanding = assessAccuracy(userResponse, expectedPrinciples);
  const legalPrincipleUsage = detectLegalPrinciples(userResponse);
  const keyIssuesIdentified = identifyKeyIssues(userResponse);
  const implicationsConsidered = detectImplications(userResponse);
  
  // Determine overall quality
  const quality = determineQuality(depthOfReasoning, accuracyOfUnderstanding, legalPrincipleUsage);
  
  // Generate adaptation signals
  const adaptationSignals = generateAdaptationSignals(
    quality,
    depthOfReasoning,
    accuracyOfUnderstanding,
    exchangeNumber
  );
  
  // Generate suggested next question based on analysis
  let suggestedNextQuestion = '';
  if (quality === 'deep') {
    suggestedNextQuestion = 'Excellent reasoning. How would this change if [introduce complication]?';
  } else if (quality === 'moderate') {
    suggestedNextQuestion = "You're on the right track. Can you dig deeper into why that matters?";
  } else if (quality === 'surface') {
    suggestedNextQuestion = "That's a start. What's the reasoning behind your answer?";
  } else {
    suggestedNextQuestion = "Let me rephrase the question to clarify...";
  }
  
  return {
    quality,
    depthOfReasoning,
    accuracyOfUnderstanding,
    legalPrincipleUsage,
    keyIssuesIdentified,
    implicationsConsidered,
    adaptationSignals,
    suggestedNextQuestion,
  };
}

/**
 * Detect edge cases in user responses
 */
export function detectEdgeCases(response: string): {
  isFrustrated: boolean;
  isOverconfident: boolean;
  isConfused: boolean;
  isTimePressed: boolean;
} {
  
  // Frustration indicators
  const frustrationPatterns = [
    /just tell me/i,
    /i don't know/i,
    /this is hard/i,
    /i give up/i,
    /can you just explain/i,
  ];
  const isFrustrated = frustrationPatterns.some(p => p.test(response));
  
  // Overconfidence indicators (very short, dismissive responses)
  const isOverconfident = response.length < 20 && !/\?/.test(response) && !/not sure|think|maybe|perhaps/i.test(response);
  
  // Confusion indicators
  const confusionPatterns = [
    /i'm confused/i,
    /don't understand/i,
    /what do you mean/i,
    /can you clarify/i,
  ];
  const isConfused = confusionPatterns.some(p => p.test(response)) || response.trim() === '';
  
  // Time pressure indicators
  const timePressurePatterns = [
    /quickly/i,
    /urgent/i,
    /in a hurry/i,
    /just need/i,
    /fast/i,
  ];
  const isTimePressed = timePressurePatterns.some(p => p.test(response));
  
  return {
    isFrustrated,
    isOverconfident,
    isConfused,
    isTimePressed,
  };
}
