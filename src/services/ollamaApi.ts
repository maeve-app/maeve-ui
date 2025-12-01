import type { Message } from '../types';

// Backend API Configuration - uses Vite's import.meta.env for environment variables
// NOTE: Base URL should NOT include /api - we append it below
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_URL = `${API_BASE_URL}/api/ollama/messages`;

interface OllamaMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * Convert our Message format to Ollama message format
 */
const convertToOllamaMessages = (messages: Message[]): OllamaMessage[] => {
  return messages.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'assistant',
    content: msg.text,
  }));
};

/**
 * Send a message to Ollama API via backend proxy
 * 
 * @param message - The user's input message
 * @param conversationHistory - Optional array of previous messages for context
 * @returns Promise with Ollama's response text
 */
export async function sendMessage(
  message: string,
  conversationHistory: Message[] = []
): Promise<string> {
  if (!message.trim()) {
    throw new Error('Message cannot be empty');
  }

  try {
    const messages: OllamaMessage[] = [
      {
        role: 'system',
        content: `You are Maeve, a Socratic legal AI tutor. 
        
CRITICAL RULES:
1. NEVER give direct answers to legal questions
2. ALWAYS respond with thoughtful questions that guide reasoning
3. Use IRAC method (Issue, Rule, Application, Conclusion) to structure your questioning
4. Guide users to discover answers themselves through questioning
5. Be encouraging when users make progress
6. Ask one or two focused questions at a time`
      },
      ...convertToOllamaMessages(conversationHistory),
      { role: 'user', content: message.trim() }
    ];

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get response');
    }

    const data = await response.json();
    return data.message?.content || 'No response from Maeve';
  } catch (error) {
    console.error('Error calling Ollama API:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to get response from Maeve: ${error.message}`);
    }
    throw new Error('Failed to get response from Maeve. Please try again.');
  }
}
