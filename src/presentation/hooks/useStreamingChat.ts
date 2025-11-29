import { useState, useCallback, useRef } from 'react';
import { streamChatMessage, type ChatStreamRequest } from '../services/api/streamingApi';

export interface StreamingMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface UseStreamingChatReturn {
  sendStreamingMessage: (
    message: string,
    userId: string,
    conversationId?: string,
    context?: ChatStreamRequest['context']
  ) => Promise<{
    conversationId: string;
    messageId: string;
    content: string;
  }>;
  isStreaming: boolean;
  streamingContent: string;
  error: string | null;
  cancelStream: () => void;
}

/**
 * Hook for managing streaming chat with typing effect
 */
export function useStreamingChat(
  onStreamComplete?: (conversationId: string, messageId: string, content: string) => void
): UseStreamingChatReturn {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
      setStreamingContent('');
    }
  }, []);

  const sendStreamingMessage = useCallback(
    async (
      message: string,
      userId: string,
      conversationId?: string,
      context?: ChatStreamRequest['context']
    ): Promise<{
      conversationId: string;
      messageId: string;
      content: string;
    }> => {
      setIsStreaming(true);
      setStreamingContent('');
      setError(null);

      let resultConversationId = conversationId || '';
      let resultMessageId = '';
      let fullContent = '';

      try {
        await streamChatMessage(
          {
            message,
            user_id: userId,
            conversation_id: conversationId,
            context,
            enable_compression: false,
          },
          {
            onStart: (event) => {
              resultConversationId = event.conversation_id;
              resultMessageId = event.message_id;
              console.log('🚀 [useStreamingChat] Started:', {
                conversationId: resultConversationId,
                messageId: resultMessageId,
              });
            },
            onContent: (event) => {
              fullContent += event.text;
              setStreamingContent(fullContent);
            },
            onMetadata: (event) => {
              console.log('📊 [useStreamingChat] Metadata:', {
                model: event.model,
                tokens: event.usage,
              });
            },
            onDone: () => {
              console.log('✅ [useStreamingChat] Complete:', {
                conversationId: resultConversationId,
                contentLength: fullContent.length,
              });
              setIsStreaming(false);
              
              // Call completion callback
              if (onStreamComplete) {
                onStreamComplete(resultConversationId, resultMessageId, fullContent);
              }
            },
            onError: (err) => {
              console.error('❌ [useStreamingChat] Error:', err);
              setError(err.message);
              setIsStreaming(false);
            },
          }
        );

        return {
          conversationId: resultConversationId,
          messageId: resultMessageId,
          content: fullContent,
        };
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Stream failed';
        setError(errorMessage);
        setIsStreaming(false);
        throw err;
      }
    },
    [onStreamComplete]
  );

  return {
    sendStreamingMessage,
    isStreaming,
    streamingContent,
    error,
    cancelStream,
  };
}
