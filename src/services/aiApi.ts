import type { Message } from '../types';
import type { DraftingState } from './draftingPhaseTracker';
import type { ConversationContext } from '../types/legalContext';
import firebaseAuthService from './firebaseAuthService';

// Backend API Configuration - uses Vite's import.meta.env for environment variables
// NOTE: Base URL should NOT include /api - we append it below
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/**
 * Send a message to the AI API
 * 
 * @param message - The user's input message
 * @param conversationHistory - Optional array of previous messages for context
 * @param provider - The AI provider to use ('claude' or 'ollama')
 * @param draftingContext - Optional drafting phase context for progressive assistance
 * @param legalContext - Optional legal context (jurisdiction, area of law, etc.)
 * @returns Promise with the AI's response text
 */
export interface AIResponse {
  text: string;
  extractedContext?: {
    jurisdiction?: string;
    areaOfLaw?: string;
    timeScope?: string;
  };
}

export async function sendMessage(
  message: string,
  conversationHistory: Message[] = [],
  provider: 'claude' | 'ollama' = 'claude',
  draftingContext?: DraftingState,
  legalContext?: ConversationContext
): Promise<AIResponse> {
  if (!message.trim()) {
    throw new Error('Message cannot be empty');
  }

  try {
    const messages = [
      ...conversationHistory.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant' as const,
        content: msg.text,
      })),
      { role: 'user' as const, content: message.trim() }
    ];

    // Route to the specific provider endpoint
    const endpoint = provider === 'claude' ? 'claude/messages' : 'ollama/messages';
    const url = `${API_BASE_URL}/api/${endpoint}`;
    
    console.log('🚀 [Frontend] AI API Call Started');
    console.log('📍 Provider:', provider.toUpperCase());
    console.log('🌐 URL:', url);
    console.log('📤 Messages count:', messages.length);
    
    if (draftingContext) {
      console.log('📝 [Frontend] Drafting context included:', {
        phase: draftingContext.phase,
        exchangeCount: draftingContext.exchangeCount,
        requirements: draftingContext.requirementsGathered,
      });
    }
    
    const requestBody: { 
      messages: typeof messages; 
      draftingContext?: DraftingState;
      legalContext?: ConversationContext;
    } = { messages };
    
    if (draftingContext) {
      requestBody.draftingContext = draftingContext;
    }
    
    if (legalContext) {
      requestBody.legalContext = legalContext;
      console.log('⚖️ [Frontend] Legal context included:', {
        jurisdiction: legalContext.jurisdiction,
        areaOfLaw: legalContext.areaOfLaw,
      });
    }
    
    // Get Firebase ID token for authentication
    const idToken = await firebaseAuthService.getIdToken();
    if (!idToken) {
      throw new Error('Please sign in with Google to use Maeve AI');
    }
    
    console.log('🔐 [Frontend] Adding Firebase auth token to request');
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`,
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      console.error('❌ [Frontend] API Error:', response.status, response.statusText);
      const error = await response.json();
      console.error('❌ [Frontend] Error details:', error);
      throw new Error(error.message || 'Failed to get response');
    }

    const data = await response.json();
    console.log('✅ [Frontend] Response received');
    console.log('📥 Response data:', data);
    
    const responseText = data.content[0]?.text || 'No response from AI';
    
    // Check if context was extracted by backend
    if (data.extractedContext) {
      console.log('🎯 [Frontend] Context extracted from AI response:', data.extractedContext);
      return {
        text: responseText,
        extractedContext: data.extractedContext
      };
    }
    
    return { text: responseText };
  } catch (error) {
    console.error('❌ [Frontend] Error calling AI API:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to get response: ${error.message}`);
    }
    throw new Error('Failed to get response. Please try again.');
  }
}
