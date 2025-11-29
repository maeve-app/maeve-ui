/**
 * Conversation Storage Service
 * Manages localStorage persistence for conversation history
 */

import type { Conversation, ConversationStorage, ConversationMessage } from '../types/conversation';

const STORAGE_KEY = 'maeve_conversations';
const MAX_CONVERSATIONS = 50; // Limit to prevent quota issues

/**
 * Generate a unique conversation ID
 */
export function generateConversationId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a conversation title from the first user message
 */
export function generateTitle(firstMessage: string): string {
  if (!firstMessage || firstMessage.trim().length === 0) {
    return `Conversation from ${new Date().toLocaleDateString()}`;
  }
  
  const truncated = firstMessage.trim().substring(0, 50);
  return truncated.length < firstMessage.trim().length ? `${truncated}...` : truncated;
}

/**
 * Check if localStorage is available
 */
export function isLocalStorageAvailable(): boolean {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Get all conversations from localStorage
 */
export function getAllConversations(): ConversationStorage {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage not available');
    return { current_id: null, conversations: {} };
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return { current_id: null, conversations: {} };
    }

    const parsed = JSON.parse(data);
    
    // Convert date strings back to Date objects
    if (parsed.conversations) {
      Object.keys(parsed.conversations).forEach(key => {
        const conv = parsed.conversations[key];
        conv.created_at = new Date(conv.created_at);
        conv.updated_at = new Date(conv.updated_at);
        conv.metadata.lastUpdated = new Date(conv.metadata.lastUpdated);
        conv.messages = conv.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
      });
    }

    return parsed;
  } catch (error) {
    console.error('Error parsing conversation data:', error);
    return { current_id: null, conversations: {} };
  }
}

/**
 * Save conversations to localStorage
 */
export function saveAllConversations(storage: ConversationStorage): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage not available');
    return false;
  }

  try {
    // Check if we're approaching quota limits
    const conversationCount = Object.keys(storage.conversations).length;
    if (conversationCount > MAX_CONVERSATIONS) {
      // Remove oldest conversations
      const sorted = Object.entries(storage.conversations).sort(
        ([, a], [, b]) => a.updated_at.getTime() - b.updated_at.getTime()
      );
      
      const toKeep = sorted.slice(-MAX_CONVERSATIONS);
      storage.conversations = Object.fromEntries(toKeep);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
    return true;
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.error('LocalStorage quota exceeded');
      // Try to free up space by removing old conversations
      const conversationIds = Object.keys(storage.conversations);
      if (conversationIds.length > 10) {
        const sorted = conversationIds.sort((a, b) => 
          storage.conversations[a].updated_at.getTime() - 
          storage.conversations[b].updated_at.getTime()
        );
        
        // Remove oldest half
        const toRemove = sorted.slice(0, Math.floor(conversationIds.length / 2));
        toRemove.forEach(id => delete storage.conversations[id]);
        
        // Try again
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
          return true;
        } catch (retryError) {
          console.error('Failed to save even after cleanup:', retryError);
          return false;
        }
      }
    }
    console.error('Error saving conversations:', error);
    return false;
  }
}

/**
 * Get a specific conversation by ID
 */
export function getConversation(conversationId: string): Conversation | null {
  const storage = getAllConversations();
  return storage.conversations[conversationId] || null;
}

/**
 * Save or update a conversation
 */
export function saveConversation(conversation: Conversation): boolean {
  const storage = getAllConversations();
  storage.conversations[conversation.conversation_id] = conversation;
  return saveAllConversations(storage);
}

/**
 * Delete a conversation
 */
export function deleteConversation(conversationId: string): boolean {
  const storage = getAllConversations();
  delete storage.conversations[conversationId];
  
  // If deleting the current conversation, clear current_id
  if (storage.current_id === conversationId) {
    storage.current_id = null;
  }
  
  return saveAllConversations(storage);
}

/**
 * Create a new conversation
 */
export function createNewConversation(): Conversation {
  const conversationId = generateConversationId();
  const now = new Date();
  
  return {
    conversation_id: conversationId,
    created_at: now,
    updated_at: now,
    title: 'New Conversation',
    messages: [],
    metadata: {
      totalExchanges: 0,
      conversationDuration: 0,
      legalTopicsDiscussed: [],
      lastUpdated: now,
    }
  };
}

/**
 * Update conversation with new messages
 */
export function updateConversation(
  conversationId: string,
  messages: ConversationMessage[]
): boolean {
  const conversation = getConversation(conversationId);
  if (!conversation) {
    console.error(`Conversation ${conversationId} not found`);
    return false;
  }

  const now = new Date();
  conversation.messages = messages;
  conversation.updated_at = now;
  conversation.metadata.lastUpdated = now;
  conversation.metadata.totalExchanges = Math.floor(messages.length / 2);
  
  // Update title if it's still "New Conversation"
  if (conversation.title === 'New Conversation' && messages.length > 0) {
    const firstUserMessage = messages.find(m => m.role === 'user');
    if (firstUserMessage) {
      conversation.title = generateTitle(firstUserMessage.content);
    }
  }

  // Calculate conversation duration
  if (messages.length > 0) {
    const firstTimestamp = messages[0].timestamp.getTime();
    const lastTimestamp = messages[messages.length - 1].timestamp.getTime();
    conversation.metadata.conversationDuration = lastTimestamp - firstTimestamp;
  }

  return saveConversation(conversation);
}

/**
 * Set the current active conversation
 */
export function setCurrentConversation(conversationId: string | null): boolean {
  const storage = getAllConversations();
  storage.current_id = conversationId;
  return saveAllConversations(storage);
}

/**
 * Get the current active conversation ID
 */
export function getCurrentConversationId(): string | null {
  const storage = getAllConversations();
  return storage.current_id;
}

/**
 * Get conversation list sorted by last updated
 */
export function getConversationList(): Conversation[] {
  const storage = getAllConversations();
  return Object.values(storage.conversations).sort(
    (a, b) => b.updated_at.getTime() - a.updated_at.getTime()
  );
}

/**
 * Export conversation to JSON
 */
export function exportConversationJSON(conversationId: string): string | null {
  const conversation = getConversation(conversationId);
  if (!conversation) return null;

  const exportData = {
    conversation_id: conversation.conversation_id,
    date: conversation.created_at.toISOString(),
    messages: conversation.messages,
    metadata: conversation.metadata,
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Export conversation to Markdown
 */
export function exportConversationMarkdown(conversationId: string): string | null {
  const conversation = getConversation(conversationId);
  if (!conversation) return null;

  let markdown = `# ${conversation.title}\n\n`;
  markdown += `**Date:** ${conversation.created_at.toLocaleDateString()} ${conversation.created_at.toLocaleTimeString()}\n\n`;
  markdown += `**Total Exchanges:** ${conversation.metadata.totalExchanges}\n\n`;
  markdown += `---\n\n`;

  conversation.messages.forEach(msg => {
    const sender = msg.role === 'user' ? 'You' : 'Maeve';
    const time = msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    markdown += `**${sender}** (${time}):\n\n${msg.content}\n\n`;
  });

  return markdown;
}

/**
 * Clear all conversations (with confirmation in UI)
 */
export function clearAllConversations(): boolean {
  if (!isLocalStorageAvailable()) return false;
  
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing conversations:', error);
    return false;
  }
}

/**
 * Get storage usage information
 */
export function getStorageInfo(): {
  conversationCount: number;
  estimatedSize: number;
  isNearQuota: boolean;
} {
  const storage = getAllConversations();
  const conversationCount = Object.keys(storage.conversations).length;
  const estimatedSize = new Blob([JSON.stringify(storage)]).size;
  const isNearQuota = conversationCount > MAX_CONVERSATIONS * 0.8;

  return {
    conversationCount,
    estimatedSize,
    isNearQuota,
  };
}
