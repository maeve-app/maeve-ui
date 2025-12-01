import type { Message } from '../types';

// Backend API Configuration - uses Vite's import.meta.env for environment variables
// NOTE: Base URL should NOT include /api - we append it below
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_URL = `${API_BASE_URL}/api/claude/messages`;

interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ClaudeResponse {
  content: Array<{
    type: string;
    text: string;
  }>;
}

/**
 * Convert our Message format to Claude message format
 */
const convertToClaudeMessages = (messages: Message[]): ClaudeMessage[] => {
  return messages.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'assistant',
    content: msg.text,
  }));
};

/**
 * Send a message to Claude API via backend proxy
 * 
 * @param message - The user's input message
 * @param conversationHistory - Optional array of previous messages for context
 * @returns Promise with Claude's response text
 */
export async function sendMessage(
  message: string,
  conversationHistory: Message[] = []
): Promise<string> {
  if (!message.trim()) {
    throw new Error('Message cannot be empty');
  }

  try {
    const messages: ClaudeMessage[] = [
      ...convertToClaudeMessages(conversationHistory),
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

    const data: ClaudeResponse = await response.json();
    return data.content[0]?.text || 'No response from Maeve';
  } catch (error) {
    console.error('Error calling Claude API:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to get response from Maeve: ${error.message}`);
    }
    throw new Error('Failed to get response from Maeve. Please try again.');
  }
}
