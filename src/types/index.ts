/**
 * Core type definitions for Maeve AI
 */

// ============================================================================
// User Types
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role?: 'student' | 'professional' | 'educator' | 'admin';
  createdAt: string;
  updatedAt?: string;
  lastLoginAt?: string;
  preferences?: UserPreferences;
  profile?: UserProfile;
}

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'auto';
  notifications?: boolean;
  emailNotifications?: boolean;
  language?: string;
  timezone?: string;
}

export interface UserProfile {
  bio?: string;
  institution?: string;
  yearOfStudy?: string;
  areasOfInterest?: string[];
  linkedIn?: string;
  website?: string;
}

// ============================================================================
// Message & Chat Types
// ============================================================================

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  threadId: string;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  tokens?: number;
  model?: string;
  confidence?: number;
  citations?: string[];
  isEdited?: boolean;
  editedAt?: Date;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  lastActive: Date;
  userId?: string;
  topic?: string;
  tags?: string[];
  isArchived?: boolean;
  isPinned?: boolean;
}

// Legacy support - keeping for backward compatibility
export interface ChatMessage {
  id: string;
  role: 'user' | 'ai' | 'system';
  content: string;
  timestamp: string;
}

export interface LearningSession {
  id: string;
  userId: string;
  topic: string;
  startedAt: string;
  endedAt?: string;
  messages: ChatMessage[];
  threadId?: string;
}

// ============================================================================
// Claude API Types
// ============================================================================

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeApiRequest {
  model: string;
  messages: ClaudeMessage[];
  max_tokens: number;
  temperature?: number;
  top_p?: number;
  top_k?: number;
  system?: string;
  stop_sequences?: string[];
  stream?: boolean;
}

export interface ClaudeApiResponse {
  id: string;
  type: 'message';
  role: 'assistant';
  content: ClaudeContent[];
  model: string;
  stop_reason: 'end_turn' | 'max_tokens' | 'stop_sequence' | null;
  stop_sequence: string | null;
  usage: ClaudeUsage;
}

export interface ClaudeContent {
  type: 'text';
  text: string;
}

export interface ClaudeUsage {
  input_tokens: number;
  output_tokens: number;
}

export interface ClaudeStreamResponse {
  type: 'message_start' | 'content_block_start' | 'content_block_delta' | 'content_block_stop' | 'message_delta' | 'message_stop';
  index?: number;
  delta?: {
    type: 'text_delta';
    text: string;
  };
  message?: Partial<ClaudeApiResponse>;
  usage?: Partial<ClaudeUsage>;
}

// ============================================================================
// Legal Education Types
// ============================================================================

export interface LegalTopic {
  id: string;
  title: string;
  description: string;
  category: LegalCategory;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime?: number; // in minutes
  prerequisites?: string[];
}

export type LegalCategory = 
  | 'constitutional-law'
  | 'contracts'
  | 'torts'
  | 'criminal-law'
  | 'property'
  | 'civil-procedure'
  | 'evidence'
  | 'other';

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
  success: boolean;
  timestamp?: string;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, any>;
  timestamp?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ============================================================================
// Utility Types
// ============================================================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncResult<T> = Promise<ApiResponse<T>>;

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
