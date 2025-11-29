/**
 * Hint Provider System
 * Provides progressive hints to guide user learning without giving away answers
 */

import type { HintConfig, HintLevel } from '../types/adaptive';

/**
 * Topic-specific hints database
 */
const TOPIC_HINTS: Record<string, { level1: string[]; level2: string[]; level3: string[] }> = {
  'consideration': {
    level1: [
      "Think about what each party is giving up or gaining...",
      "Consider whether there's a bargain happening here...",
      "What makes a promise more than just a promise?"
    ],
    level2: [
      "Remember, consideration must move from the promisee...",
      "The key is whether there's something of value exchanged...",
      "Past consideration generally isn't valid - timing matters..."
    ],
    level3: [
      "The principle involves a 'benefit-detriment' analysis...",
      "Think 'Dunlop v Selfridge' - consideration must be sufficient but need not be adequate...",
      "You're looking for the concept that starts with 'consi'..."
    ]
  },
  'negligence': {
    level1: [
      "Think about who owes what to whom...",
      "Consider what a reasonable person would do in this situation...",
      "Break this down: duty, breach, causation, and...?"
    ],
    level2: [
      "Remember 'Donoghue v Stevenson' - the neighbour principle...",
      "The three-stage test from 'Caparo' might help here...",
      "Think about foreseeability, proximity, and fairness..."
    ],
    level3: [
      "You need to establish all four elements: duty, breach, causation, remoteness...",
      "The 'but for' test and 'reasonably foreseeable' are key phrases...",
      "Consider the 'Wagon Mound' case for remoteness..."
    ]
  },
  'contract formation': {
    level1: [
      "What makes an agreement legally binding?",
      "Think about the steps that happen before a contract exists...",
      "There are usually three key elements needed..."
    ],
    level2: [
      "Consider: offer, acceptance, and... what makes it enforceable?",
      "The timing and method of acceptance matters here...",
      "'Mirror image rule' - what does this mean?"
    ],
    level3: [
      "Offer + Acceptance + Consideration = ?",
      "Think 'Carlill v Carbolic Smoke Ball' - unilateral contracts...",
      "Acceptance must be communicated (postal rule exception)..."
    ]
  },
  'fiduciary duty': {
    level1: [
      "Think about relationships of trust and confidence...",
      "Who has power or influence over whom?",
      "Consider what duties arise from special relationships..."
    ],
    level2: [
      "Remember, directors owe duties to the company, not shareholders...",
      "The duty includes loyalty, good faith, and avoiding conflicts...",
      "'Bona fide in the best interests of the company'..."
    ],
    level3: [
      "Section 166 of Companies Act 2013 covers this...",
      "The 'no conflict' and 'no profit' rules apply...",
      "Think 'Keech v Sandford' - strict liability for breach..."
    ]
  },
  'misrepresentation': {
    level1: [
      "Think about what was said versus what was true...",
      "Consider whether statements influenced the decision...",
      "What's the difference between puffery and a false statement?"
    ],
    level2: [
      "Was it fraudulent, negligent, or innocent?",
      "'With v O'Flanagan' - duty to correct changing circumstances...",
      "Silence can be misrepresentation in certain cases..."
    ],
    level3: [
      "Three types: fraudulent (Derry v Peek), negligent (s.2(1)), innocent (s.2(2))...",
      "Remedies vary: rescission and/or damages depending on type...",
      "Must be a statement of fact, not opinion or future intention..."
    ]
  }
};

/**
 * General hints for common situations
 */
const GENERAL_HINTS = {
  level1: [
    "Think about who's affected by this...",
    "Consider the timing of events...",
    "What's the relationship between the parties?",
    "Break the problem into smaller parts...",
    "What would a reasonable person think here?"
  ],
  level2: [
    "This is similar to a concept we discussed earlier...",
    "The key word in your question is important...",
    "Think about the policy reasons behind this rule...",
    "Consider both sides of the argument...",
    "What are the practical implications?"
  ],
  level3: [
    "You're very close - think about the exception to the general rule...",
    "The answer lies in balancing competing interests...",
    "Consider what happens if we extend this logic...",
    "Look at the specific wording of the statute/case law...",
    "The test has multiple parts - have you considered them all?"
  ]
};

/**
 * Determine topic from context
 */
function detectTopic(context: string): string | null {
  const lowerContext = context.toLowerCase();
  
  const topicKeywords: Record<string, string[]> = {
    'consideration': ['consideration', 'promise', 'bargain', 'value'],
    'negligence': ['negligence', 'duty of care', 'breach', 'reasonable'],
    'contract formation': ['offer', 'acceptance', 'formation', 'agreement'],
    'fiduciary duty': ['fiduciary', 'director', 'trustee', 'loyalty'],
    'misrepresentation': ['misrepresentation', 'false statement', 'inducement']
  };
  
  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(keyword => lowerContext.includes(keyword))) {
      return topic;
    }
  }
  
  return null;
}

/**
 * Generate hint based on level and context
 */
export function generateHint(
  level: HintLevel,
  context: string,
  attemptNumber: number = 1
): HintConfig {
  const topic = detectTopic(context);
  
  let hintText: string;
  let shouldRevealPrinciple = false;
  let reasoning: string;
  
  if (topic && TOPIC_HINTS[topic]) {
    const topicHints = TOPIC_HINTS[topic];
    const hints = level === 1 ? topicHints.level1 : level === 2 ? topicHints.level2 : topicHints.level3;
    
    // Rotate through hints based on attempt number
    const hintIndex = (attemptNumber - 1) % hints.length;
    hintText = hints[hintIndex];
    
    reasoning = `Topic-specific hint for ${topic} at level ${level}`;
    shouldRevealPrinciple = level === 3;
  } else {
    // Use general hints
    const hints = level === 1 ? GENERAL_HINTS.level1 : level === 2 ? GENERAL_HINTS.level2 : GENERAL_HINTS.level3;
    const hintIndex = (attemptNumber - 1) % hints.length;
    hintText = hints[hintIndex];
    
    reasoning = `General hint at level ${level} - topic not specifically matched`;
    shouldRevealPrinciple = false;
  }
  
  return {
    level,
    text: hintText,
    reasoning,
    shouldRevealPrinciple,
  };
}

/**
 * Get progressive hint sequence
 */
export function getHintSequence(
  context: string,
  currentLevel: HintLevel,
  attemptNumber: number
): HintConfig[] {
  const sequence: HintConfig[] = [];
  
  // Build up hint sequence from level 1 to current level
  for (let level = 1; level <= currentLevel; level++) {
    sequence.push(generateHint(level as HintLevel, context, attemptNumber));
  }
  
  return sequence;
}

/**
 * Determine if hint should be offered
 */
export function shouldOfferHint(
  responseQuality: 'surface' | 'moderate' | 'deep' | 'confused',
  exchangeNumber: number,
  timeSpentSeconds: number
): boolean {
  // Offer hint if user is struggling
  if (responseQuality === 'confused' && exchangeNumber >= 2) return true;
  if (responseQuality === 'surface' && exchangeNumber >= 3) return true;
  if (responseQuality === 'moderate' && exchangeNumber >= 4 && timeSpentSeconds > 120) return true;
  
  return false;
}

/**
 * Get encouragement based on progress
 */
export function getEncouragement(isBreakthrough: boolean, quality: string): string {
  if (isBreakthrough) {
    return "🌟 Excellent reasoning! You just discovered that principle yourself - that's exactly how great lawyers think!";
  }
  
  switch (quality) {
    case 'deep':
      return "You're connecting the dots perfectly. That's the kind of analysis that wins cases.";
    case 'moderate':
      return "You're on the right track! Keep pushing your thinking...";
    case 'surface':
      return "That's a start. Dig a little deeper - what's the reasoning behind that?";
    default:
      return "Let's break this down together...";
  }
}
