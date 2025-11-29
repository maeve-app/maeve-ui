/**
 * Drafting Phase Tracker
 * Tracks progression through drafting phases to ensure proper transition
 * from strategic questioning to collaborative drafting
 */

export type DraftingPhase = 'strategic' | 'scope' | 'collaborative' | 'completion';

export interface DraftingState {
  phase: DraftingPhase;
  exchangeCount: number;
  requirementsGathered: {
    parties: string[];
    risks: string[];
    limits: string[];
    scope: string[];
  };
  userAttemptedDraft: boolean;
  readyForCompletion: boolean;
  lastTransitionExchange: number;
}

/**
 * Initialize new drafting state
 */
export function initializeDraftingState(): DraftingState {
  return {
    phase: 'strategic',
    exchangeCount: 0,
    requirementsGathered: {
      parties: [],
      risks: [],
      limits: [],
      scope: [],
    },
    userAttemptedDraft: false,
    readyForCompletion: false,
    lastTransitionExchange: 0,
  };
}

/**
 * Detect if user message is a drafting query
 */
export function isDraftingQuery(message: string): boolean {
  const draftingKeywords = [
    /draft\s+(a|an|the)?\s*\w+\s+(clause|contract|agreement|document)/i,
    /help me (draft|write|create)/i,
    /can you draft/i,
    /write\s+(a|an|the)?\s*\w+\s+(clause|contract|agreement)/i,
    /create\s+(a|an|the)?\s*\w+\s+(clause|contract|agreement)/i,
    /need\s+(a|an|the)?\s*\w+\s+(clause|contract|agreement)/i,
  ];
  
  return draftingKeywords.some(pattern => pattern.test(message));
}

/**
 * Check if user is attempting to draft themselves
 */
export function isUserDraftAttempt(message: string): boolean {
  // Long message with legal language indicators
  if (message.length < 100) return false;
  
  const legalDraftingPatterns = [
    /\bshall\b/i,
    /\bhereby\b/i,
    /\bwhereas\b/i,
    /\bindemnify\b/i,
    /\bliability\b/i,
    /\bagreement\b/i,
    /\bparty|parties\b/i,
    /\bpursuant to\b/i,
    /\bnotwithstanding\b/i,
    /\bin consideration of\b/i,
  ];
  
  const matchCount = legalDraftingPatterns.filter(pattern => 
    pattern.test(message)
  ).length;
  
  // At least 2 legal drafting patterns = likely user draft attempt
  return matchCount >= 2;
}

/**
 * Check if user is explicitly asking for draft completion
 */
export function isRequestingDraftCompletion(message: string): boolean {
  const completionPatterns = [
    /help me draft/i,
    /can you draft/i,
    /just give me (a|the) (draft|clause|contract)/i,
    /write it for me/i,
    /give me (a|the) (draft|clause|contract|document)/i,
    /show me (a|the) (draft|clause|contract)/i,
    /provide (a|the) (draft|clause|contract)/i,
    /need (a|the) complete (draft|clause)/i,
  ];
  
  return completionPatterns.some(pattern => pattern.test(message));
}

/**
 * Extract requirements from user message
 */
export function extractRequirements(
  message: string,
  currentRequirements: DraftingState['requirementsGathered']
): DraftingState['requirementsGathered'] {
  const updated = { ...currentRequirements };
  const lowerMessage = message.toLowerCase();
  
  // Extract parties
  if (/\b(company|consultant|contractor|employer|employee|client|vendor)\b/i.test(message)) {
    const partyMatches = message.match(/\b(company|consultant|contractor|employer|employee|client|vendor)\b/gi);
    if (partyMatches) {
      partyMatches.forEach(party => {
        if (!updated.parties.includes(party.toLowerCase())) {
          updated.parties.push(party.toLowerCase());
        }
      });
    }
  }
  
  // Extract risks
  const riskKeywords = [
    'ip infringement', 'intellectual property', 'patent', 'copyright',
    'negligence', 'gross negligence', 'misconduct', 'fraud',
    'breach', 'data breach', 'security', 'confidentiality',
    'regulatory', 'compliance', 'violation'
  ];
  
  riskKeywords.forEach(risk => {
    if (lowerMessage.includes(risk) && !updated.risks.includes(risk)) {
      updated.risks.push(risk);
    }
  });
  
  // Extract limits
  if (/no cap|unlimited|uncapped/i.test(message)) {
    if (!updated.limits.includes('no cap')) {
      updated.limits.push('no cap');
    }
  } else if (/cap(ped)?|limit(ed)?/i.test(message)) {
    if (!updated.limits.includes('capped')) {
      updated.limits.push('capped');
    }
  }
  
  // Extract scope indicators
  if (/mutual|both parties|reciprocal/i.test(message)) {
    if (!updated.scope.includes('mutual')) {
      updated.scope.push('mutual');
    }
  } else if (/one.?way|unilateral/i.test(message)) {
    if (!updated.scope.includes('one-way')) {
      updated.scope.push('one-way');
    }
  }
  
  return updated;
}

/**
 * Determine if phase should transition
 */
export function shouldTransitionPhase(
  state: DraftingState,
  userMessage: string
): boolean {
  // User explicitly requests completion
  if (isRequestingDraftCompletion(userMessage)) {
    return state.phase !== 'completion';
  }
  
  // User attempts their own draft
  if (isUserDraftAttempt(userMessage)) {
    state.userAttemptedDraft = true;
    return state.phase === 'strategic' || state.phase === 'scope';
  }
  
  // Automatic progression by exchange count
  switch (state.phase) {
    case 'strategic':
      // Move to scope after 2 exchanges if any risks identified
      return state.exchangeCount >= 2 && state.requirementsGathered.risks.length > 0;
    
    case 'scope':
      // Move to collaborative after 4 exchanges if parties identified
      return state.exchangeCount >= 4 && state.requirementsGathered.parties.length > 0;
    
    case 'collaborative':
      // Move to completion after 6 exchanges or user requests
      return state.exchangeCount >= 6 || isRequestingDraftCompletion(userMessage);
    
    case 'completion':
      // Stay in completion
      return false;
    
    default:
      return false;
  }
}

/**
 * Determine next phase
 */
export function determineNextPhase(currentPhase: DraftingPhase): DraftingPhase {
  const progression: Record<DraftingPhase, DraftingPhase> = {
    strategic: 'scope',
    scope: 'collaborative',
    collaborative: 'completion',
    completion: 'completion',
  };
  return progression[currentPhase];
}

/**
 * Update drafting state with new exchange
 */
export function updateDraftingState(
  state: DraftingState,
  userMessage: string
): DraftingState {
  const updatedState = { ...state };
  
  // Increment exchange count
  updatedState.exchangeCount += 1;
  
  // Extract requirements
  updatedState.requirementsGathered = extractRequirements(
    userMessage,
    state.requirementsGathered
  );
  
  // Check for user draft attempt
  if (isUserDraftAttempt(userMessage)) {
    updatedState.userAttemptedDraft = true;
  }
  
  // Check if ready for completion
  if (isRequestingDraftCompletion(userMessage)) {
    updatedState.readyForCompletion = true;
  }
  
  // Check phase transition
  if (shouldTransitionPhase(updatedState, userMessage)) {
    const nextPhase = determineNextPhase(updatedState.phase);
    updatedState.phase = nextPhase;
    updatedState.lastTransitionExchange = updatedState.exchangeCount;
    
    console.log('📝 [Drafting Tracker] Phase transition:', {
      from: state.phase,
      to: nextPhase,
      exchange: updatedState.exchangeCount,
      reason: updatedState.readyForCompletion ? 'User requested' : 'Automatic progression',
    });
  }
  
  return updatedState;
}

/**
 * Get phase-specific guidance for AI
 */
export function getPhaseGuidance(state: DraftingState): string {
  switch (state.phase) {
    case 'strategic':
      return `DRAFTING PHASE 1 (STRATEGIC): Focus on understanding context and risks. Ask 1-2 strategic questions. Requirements so far: ${JSON.stringify(state.requirementsGathered)}`;
    
    case 'scope':
      return `DRAFTING PHASE 2 (SCOPE): Define parties, risk allocation, limits. Ask 1-2 scoping questions. Requirements so far: ${JSON.stringify(state.requirementsGathered)}`;
    
    case 'collaborative':
      if (state.userAttemptedDraft) {
        return `DRAFTING PHASE 3 (COLLABORATIVE): User attempted draft. Provide feedback and improved version. Requirements: ${JSON.stringify(state.requirementsGathered)}`;
      } else {
        return `DRAFTING PHASE 3 (COLLABORATIVE): Provide draft template with guidance. Invite user to complete specific sections. Requirements: ${JSON.stringify(state.requirementsGathered)}`;
      }
    
    case 'completion':
      return `DRAFTING PHASE 4 (COMPLETION): Provide complete annotated draft based on requirements: ${JSON.stringify(state.requirementsGathered)}. Include explanations for key decisions.`;
    
    default:
      return '';
  }
}

/**
 * Serialize drafting state
 */
export function serializeDraftingState(state: DraftingState): string {
  return JSON.stringify(state);
}

/**
 * Deserialize drafting state
 */
export function deserializeDraftingState(data: string): DraftingState | null {
  try {
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to deserialize drafting state:', error);
    return null;
  }
}
