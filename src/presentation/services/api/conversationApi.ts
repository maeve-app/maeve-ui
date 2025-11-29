import { apiRequest } from './baseApi';

/**
 * Conversation API Service
 * Handles all conversation-related API calls
 */

export interface SendMessageRequest {
  userId: string;
  conversationId?: string;
  message: string;
}

// Python backend response structure
export interface SendMessageResponse {
  success: boolean;
  conversationId: string;
  userMessage: {
    id: string;
    content: string;
    role: string;
    timestamp: string;
  };
  aiMessage: {
    id: string;
    content: string;
    role: string;
    timestamp: string;
  };
  remainingQuota: number;
  conversationCount: number;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string; // Backend generates title from first message
  messageCount: number;
  messages: Array<{
    id: string;
    conversationId: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

// Python backend returns array directly
export interface ConversationListItem {
  id: string;
  userId: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Send a message and get AI response
 */
export async function sendMessage(
  userId: string,
  message: string,
  conversationId?: string
): Promise<SendMessageResponse> {
  console.log('📤 [ConversationAPI] Sending message...', {
    userId,
    messageLength: message.length,
    conversationId,
  });

  // Python backend doesn't need userId in body (gets it from token)
  // Only send conversationId if it exists, otherwise backend will create new conversation
  const requestBody: { message: string; conversationId?: string } = { message };
  
  if (conversationId) {
    requestBody.conversationId = conversationId;
  }
  
  console.log('📤 [ConversationAPI] Request body:', requestBody);
  
  return apiRequest<SendMessageResponse>('/conversations/messages', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  });
}

/**
 * Get all conversations for a user
 */
export async function getUserConversations(
  userId: string
): Promise<ConversationListItem[]> {
  console.log('📥 [ConversationAPI] Fetching user conversations...', { userId });

  // Python backend gets userId from token, returns array directly
  const response = await apiRequest<ConversationListItem[]>(
    `/conversations`,
    {
      method: 'GET',
    }
  );

  console.log('✅ [ConversationAPI] Received conversations:', {
    count: response.length,
    conversations: response.map(c => ({
      id: c.id,
      title: c.title,
      messageCount: c.messageCount,
      updatedAt: c.updatedAt
    }))
  });

  return response;
}

/**
 * Get a specific conversation by ID
 */
export async function getConversation(
  conversationId: string,
  userId: string
): Promise<Conversation> {
  console.log('📥 [ConversationAPI] Fetching conversation...', {
    conversationId,
    userId,
  });

  // Backend returns conversation directly (not wrapped in { data: ... })
  const response = await apiRequest<Conversation>(
    `/conversations/${conversationId}?userId=${userId}`,
    {
      method: 'GET',
    }
  );

  console.log('✅ [ConversationAPI] Conversation loaded:', {
    id: response.id,
    messageCount: response.messages?.length || 0,
    title: (response as any).title
  });

  return response;
}

/**
 * Delete a conversation
 */
export async function deleteConversation(
  conversationId: string,
  userId: string
): Promise<void> {
  console.log('🗑️ [ConversationAPI] Deleting conversation...', {
    conversationId,
    userId,
  });

  await apiRequest<{ success: boolean }>(
    `/conversations/${conversationId}`,
    {
      method: 'DELETE',
      body: JSON.stringify({ userId }),
    }
  );
}
