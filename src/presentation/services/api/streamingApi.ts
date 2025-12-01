import { getAuthHeaders } from './baseApi';

/**
 * Streaming Chat API Service
 * Handles Server-Sent Events (SSE) for real-time chat streaming
 */

export interface StreamStartEvent {
  type: 'start';
  message_id: string;
  conversation_id: string;
  user_id: string;
  compression_enabled: boolean;
  compression_metadata: any | null;
  active_context: any | null;
}

export interface StreamContentEvent {
  type: 'content';
  text: string;
  index: number;
}

export interface StreamMetadataEvent {
  type: 'metadata';
  usage: {
    cache_creation_input_tokens: number;
    cache_read_input_tokens: number;
    input_tokens: number;
    output_tokens: number;
  };
  model: string;
  compression_stats: any | null;
}

export interface StreamDoneEvent {
  type: 'done';
  message_id: string;
  conversation_id: string;
  total_tokens: number | null;
  finish_reason: string;
  token_savings: any | null;
}

export type StreamEvent = StreamStartEvent | StreamContentEvent | StreamMetadataEvent | StreamDoneEvent;

export interface StreamCallbacks {
  onStart?: (event: StreamStartEvent) => void;
  onContent?: (event: StreamContentEvent) => void;
  onMetadata?: (event: StreamMetadataEvent) => void;
  onDone?: (event: StreamDoneEvent) => void;
  onError?: (error: Error) => void;
}

export interface ChatStreamRequest {
  message: string;
  user_id: string;
  conversation_id?: string;
  context?: {
    jurisdiction?: string;
    area?: string;
    time?: string;
  };
  enable_compression?: boolean;
}

/**
 * Stream chat messages with Server-Sent Events (SSE)
 * Provides real-time typing effect as AI generates response
 * 
 * NOTE: API_BASE_URL should NOT include /api - we append it here
 */
export async function streamChatMessage(
  request: ChatStreamRequest,
  callbacks: StreamCallbacks
): Promise<void> {
  // Get base URL from environment (should NOT include /api)
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://maeve-backend.onrender.com';
  // Append /api/chat/stream to base URL
  const url = `${API_BASE_URL}/api/chat/stream`;

  console.log('🌊 [StreamAPI] Starting stream...', {
    message: request.message.substring(0, 50),
    hasConversationId: !!request.conversation_id,
    hasContext: !!request.context,
  });

  try {
    // Get auth headers
    const headers = await getAuthHeaders();

    // Make streaming request
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify({
        message: request.message,
        user_id: request.user_id,
        conversation_id: request.conversation_id,
        context: request.context,
        enable_compression: request.enable_compression ?? false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Stream request failed: ${response.status} ${errorText}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    // Process the stream
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        console.log('✅ [StreamAPI] Stream completed');
        break;
      }

      // Decode chunk and add to buffer
      buffer += decoder.decode(value, { stream: true });

      // Process complete events from buffer
      const events = buffer.split('\n\n');
      buffer = events.pop() || ''; // Keep incomplete event in buffer

      for (const eventBlock of events) {
        if (!eventBlock.trim()) continue;

        const lines = eventBlock.split('\n');
        let eventType = '';
        let eventData = '';

        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventType = line.substring(6).trim();
          } else if (line.startsWith('data:')) {
            eventData = line.substring(5).trim();
          }
        }

        if (!eventType || !eventData) continue;

        try {
          const data = JSON.parse(eventData);

          switch (eventType) {
            case 'start':
              console.log('🚀 [StreamAPI] Stream started:', {
                conversationId: data.conversation_id,
                messageId: data.message_id,
              });
              callbacks.onStart?.(data as StreamStartEvent);
              break;

            case 'content':
              callbacks.onContent?.(data as StreamContentEvent);
              break;

            case 'metadata':
              console.log('📊 [StreamAPI] Metadata received:', {
                model: data.model,
                inputTokens: data.usage?.input_tokens,
                outputTokens: data.usage?.output_tokens,
              });
              callbacks.onMetadata?.(data as StreamMetadataEvent);
              break;

            case 'done':
              console.log('✅ [StreamAPI] Stream done:', {
                conversationId: data.conversation_id,
                finishReason: data.finish_reason,
              });
              callbacks.onDone?.(data as StreamDoneEvent);
              break;

            default:
              console.warn('⚠️ [StreamAPI] Unknown event type:', eventType);
          }
        } catch (err) {
          console.error('❌ [StreamAPI] Error parsing event:', err, eventData);
        }
      }
    }
  } catch (error) {
    console.error('❌ [StreamAPI] Stream error:', error);
    callbacks.onError?.(error as Error);
    throw error;
  }
}

/**
 * Legacy compatibility: Convert streaming response to single message
 * Use this if you want to switch between streaming and non-streaming modes
 */
export async function sendChatMessage(
  request: ChatStreamRequest
): Promise<{
  conversationId: string;
  messageId: string;
  content: string;
  metadata: StreamMetadataEvent | null;
}> {
  return new Promise((resolve, reject) => {
    let conversationId = '';
    let messageId = '';
    let content = '';
    let metadata: StreamMetadataEvent | null = null;

    streamChatMessage(request, {
      onStart: (event) => {
        conversationId = event.conversation_id;
        messageId = event.message_id;
      },
      onContent: (event) => {
        content += event.text;
      },
      onMetadata: (event) => {
        metadata = event;
      },
      onDone: () => {
        resolve({ conversationId, messageId, content, metadata });
      },
      onError: (error) => {
        reject(error);
      },
    });
  });
}
