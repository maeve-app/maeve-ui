/**
 * Conversation History Types and Interfaces
 */

export interface ConversationMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export interface ConversationMetadata {
  totalExchanges: number;
  conversationDuration: number; // in milliseconds
  legalTopicsDiscussed: string[];
  qualityScore?: number;
  lastUpdated: Date;
}

export interface Conversation {
  conversation_id: string;
  created_at: Date;
  updated_at: Date;
  title: string;
  messages: ConversationMessage[];
  metadata: ConversationMetadata;
}

export interface ConversationStorage {
  current_id: string | null;
  conversations: Record<string, Conversation>;
}

export interface ConversationExport {
  conversation_id: string;
  date: string;
  messages: ConversationMessage[];
  metadata: ConversationMetadata;
}

export type ContextIndicatorStatus = 'green' | 'yellow' | 'red';

export interface ContextIndicator {
  messageCount: number;
  status: ContextIndicatorStatus;
  label: string;
}
