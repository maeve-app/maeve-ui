/**
 * Legal Context Types
 * Defines the structure for conversation context (jurisdiction, area of law, etc.)
 */

export interface LegalContext {
  jurisdiction: string;
  areaOfLaw: string;
  timeScope: string;
  lastUpdated?: Date;
  updatedBy?: 'ai' | 'user';
}

export interface ContextDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: Date;
  content?: string; // Extracted text content from document
  size?: number; // File size in bytes
}

export interface ConversationContext extends LegalContext {
  documents: ContextDocument[];
}

// Default context values
export const DEFAULT_CONTEXT: ConversationContext = {
  jurisdiction: 'Not specified',
  areaOfLaw: 'General Law',
  timeScope: 'Current law (2025)',
  documents: [],
};

// Context extraction from AI response
export interface ExtractedContext {
  jurisdiction?: string;
  areaOfLaw?: string;
  timeScope?: string;
}
