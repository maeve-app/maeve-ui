/**
 * Context Trimming Utilities
 * Smart context management for long conversations
 */

import type { ConversationMessage } from '../types/conversation';
import type { Message as ApiMessage } from '../types';

/**
 * Estimate token count (rough approximation: 1 token ≈ 4 characters)
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Estimate total tokens in messages
 */
export function estimateTotalTokens(messages: ConversationMessage[]): number {
  return messages.reduce((total, msg) => total + estimateTokens(msg.content), 0);
}

/**
 * Get context indicator status based on message count
 */
export function getContextIndicator(messageCount: number): {
  status: 'green' | 'yellow' | 'red';
  label: string;
} {
  if (messageCount < 20) {
    return { status: 'green', label: 'Good' };
  } else if (messageCount < 40) {
    return { status: 'yellow', label: 'Moderate' };
  } else {
    return { status: 'red', label: 'High' };
  }
}

/**
 * Create a summary of older exchanges
 */
function summarizeMessages(messages: ConversationMessage[]): string {
  const topics = new Set<string>();
  const keyPhrases: string[] = [];

  messages.forEach(msg => {
    if (msg.role === 'user') {
      // Extract potential topics (simplified - in production, use NLP)
      const content = msg.content.toLowerCase();
      
      // Common legal terms
      const legalTerms = [
        'contract', 'consideration', 'tort', 'negligence', 'duty', 'breach',
        'damages', 'liability', 'remedy', 'statute', 'precedent', 'case law',
        'constitution', 'rights', 'property', 'criminal', 'civil', 'evidence'
      ];
      
      legalTerms.forEach(term => {
        if (content.includes(term)) {
          topics.add(term);
        }
      });

      // Add first 100 chars of user messages as context
      if (keyPhrases.length < 3) {
        keyPhrases.push(msg.content.substring(0, 100).trim());
      }
    }
  });

  let summary = 'Previous discussion covered: ';
  
  if (topics.size > 0) {
    summary += Array.from(topics).slice(0, 5).join(', ');
  } else {
    summary += 'general legal concepts';
  }

  if (keyPhrases.length > 0) {
    summary += `. Key questions included: "${keyPhrases.join('", "')}"`;
  }

  return summary;
}

/**
 * Trim conversation context based on length and token limits
 * 
 * Strategy:
 * - Keep ALL messages if < 10 exchanges (20 messages)
 * - After 10 exchanges, keep last 10 exchanges + first 2
 * - After 20 exchanges, use sliding window with summary
 */
export function trimContext(
  messages: ConversationMessage[],
  maxTokens: number = 4000
): {
  trimmedMessages: ConversationMessage[];
  contextSummary: string | null;
  wasTrimmed: boolean;
} {
  const messageCount = messages.length;
  const exchangeCount = Math.floor(messageCount / 2);

  // No trimming needed for short conversations
  if (exchangeCount <= 10) {
    return {
      trimmedMessages: messages,
      contextSummary: null,
      wasTrimmed: false,
    };
  }

  // Medium length: Keep first 2 exchanges + last 10 exchanges
  if (exchangeCount <= 20) {
    const firstExchanges = messages.slice(0, 4); // First 2 exchanges (4 messages)
    const lastExchanges = messages.slice(-20); // Last 10 exchanges (20 messages)
    
    const trimmedMessages = [...firstExchanges, ...lastExchanges];
    
    // Check token count
    const tokenCount = estimateTotalTokens(trimmedMessages);
    if (tokenCount <= maxTokens) {
      return {
        trimmedMessages,
        contextSummary: null,
        wasTrimmed: true,
      };
    }
  }

  // Long conversation: Use sliding window with summary
  // Keep last 15 exchanges and summarize the rest
  const lastExchanges = messages.slice(-30); // Last 15 exchanges (30 messages)
  const olderMessages = messages.slice(0, -30);
  
  const contextSummary = summarizeMessages(olderMessages);
  
  // Check if we're still over token limit
  const tokenCount = estimateTotalTokens(lastExchanges);
  if (tokenCount > maxTokens) {
    // Aggressive trimming: keep only last 10 exchanges
    const aggressiveTrim = messages.slice(-20);
    return {
      trimmedMessages: aggressiveTrim,
      contextSummary,
      wasTrimmed: true,
    };
  }

  return {
    trimmedMessages: lastExchanges,
    contextSummary,
    wasTrimmed: true,
  };
}

/**
 * Convert conversation messages to API format with context trimming
 */
export function prepareMessagesForApi(
  messages: ConversationMessage[],
  maxTokens: number = 4000
): {
  apiMessages: ApiMessage[];
  contextNote: string | null;
} {
  const { trimmedMessages, contextSummary } = trimContext(messages, maxTokens);
  
  // Convert to API format
  const apiMessages: ApiMessage[] = trimmedMessages.map(msg => ({
    id: msg.id,
    text: msg.content,
    sender: msg.role === 'user' ? 'user' : 'ai',
    timestamp: msg.timestamp,
    threadId: 'main',
  }));

  return {
    apiMessages,
    contextNote: contextSummary,
  };
}

/**
 * Extract legal topics from conversation
 */
export function extractLegalTopics(messages: ConversationMessage[]): string[] {
  const topics = new Set<string>();
  
  // Legal topic keywords mapping
  const topicKeywords: Record<string, string[]> = {
    'Contracts': ['contract', 'agreement', 'consideration', 'offer', 'acceptance', 'breach'],
    'Torts': ['tort', 'negligence', 'duty of care', 'causation', 'damages', 'liability'],
    'Criminal Law': ['criminal', 'crime', 'mens rea', 'actus reus', 'intent', 'prosecution'],
    'Constitutional Law': ['constitution', 'constitutional', 'rights', 'amendment', 'federal'],
    'Property Law': ['property', 'ownership', 'title', 'deed', 'easement', 'tenant'],
    'Civil Procedure': ['procedure', 'pleading', 'motion', 'discovery', 'trial', 'jurisdiction'],
    'Evidence': ['evidence', 'hearsay', 'testimony', 'witness', 'admissible', 'relevance'],
    'Corporate Law': ['corporation', 'shareholder', 'corporate', 'director', 'fiduciary'],
  };

  messages.forEach(msg => {
    const content = msg.content.toLowerCase();
    
    Object.entries(topicKeywords).forEach(([topic, keywords]) => {
      if (keywords.some(keyword => content.includes(keyword))) {
        topics.add(topic);
      }
    });
  });

  return Array.from(topics);
}
