/**
 * Hexagonal Architecture API Service
 * Replaces direct Firebase calls with new backend API calls
 * 
 * NOTE: API_BASE_URL should NOT include /api at the end
 * The /api path is automatically appended in each API call
 */

import firebaseAuthService from './firebaseAuthService';

// Get base URL from environment (should NOT include /api)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface MessageResponse {
  conversationId: string;
  userMessage: {
    id: string;
    content: string;
    timestamp: Date;
  };
  assistantMessage: {
    id: string;
    content: string;
    timestamp: Date;
  };
}

export interface ConversationSummary {
  id: string;
  title?: string;
  lastMessage?: string;
  messageCount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

class HexagonalApiService {
  private async getAuthHeader(): Promise<string> {
    const token = await firebaseAuthService.getIdToken();
    if (!token) {
      throw new Error('Authentication required');
    }
    return `Bearer ${token}`;
  }

  /**
   * Send a message (creates new conversation if needed)
   */
  async sendMessage(
    userId: string,
    message: string,
    conversationId?: string
  ): Promise<MessageResponse> {
    const authHeader = await this.getAuthHeader();
    
    const response = await fetch(`${API_BASE_URL}/api/conversations/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify({
        userId,
        conversationId,
        message,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send message');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Get all conversations for a user
   */
  async getConversations(userId: string): Promise<ConversationSummary[]> {
    const authHeader = await this.getAuthHeader();
    
    const response = await fetch(
      `${API_BASE_URL}/api/conversations?userId=${userId}`,
      {
        headers: {
          'Authorization': authHeader,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get conversations');
    }

    const result = await response.json();
    return result.data.conversations;
  }

  /**
   * Get a specific conversation
   */
  async getConversation(
    conversationId: string,
    userId: string
  ): Promise<any> {
    const authHeader = await this.getAuthHeader();
    
    const response = await fetch(
      `${API_BASE_URL}/api/conversations/${conversationId}?userId=${userId}`,
      {
        headers: {
          'Authorization': authHeader,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get conversation');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Create or update user profile
   */
  async updateUserProfile(
    userId: string,
    profileData: any
  ): Promise<void> {
    const authHeader = await this.getAuthHeader();
    
    const response = await fetch(
      `${API_BASE_URL}/api/users/${userId}/profile`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
        },
        body: JSON.stringify(profileData),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update profile');
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string): Promise<any> {
    const authHeader = await this.getAuthHeader();
    
    const response = await fetch(
      `${API_BASE_URL}/api/users/${userId}`,
      {
        headers: {
          'Authorization': authHeader,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get user profile');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Submit feedback
   */
  async submitFeedback(
    userId: string,
    feedbackData: {
      rating: number;
      feedbackText: string;
    }
  ): Promise<void> {
    const authHeader = await this.getAuthHeader();
    
    const response = await fetch(
      `${API_BASE_URL}/api/feedback`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
        },
        body: JSON.stringify({
          userId,
          ...feedbackData,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit feedback');
    }
  }
}

export default new HexagonalApiService();
