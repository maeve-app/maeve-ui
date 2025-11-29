import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getContextIndicator } from '../utils/contextTrimming';
import type { Conversation } from '../types/conversation';
import type { ConversationListItem } from '../presentation/services/api/conversationApi';
import type { ConversationContext } from '../types/legalContext';
import {
  isDraftingQuery,
  initializeDraftingState,
  updateDraftingState,
  type DraftingState,
} from '../services/draftingPhaseTracker';
import ActiveContextSidebar from './ActiveContextSidebar';
import ComingSoonModal from './ComingSoonModal';
import JurisdictionCompareModal from './JurisdictionCompareModal';
import FormattedMessage from './FormattedMessage';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  onSendMessage?: (message: string, currentMessages: Message[], draftingContext?: DraftingState | null) => Promise<string>;
  initialMessages?: Message[];
  onClearChat?: () => void;
  conversations?: (Conversation | ConversationListItem)[]; // Support both types
  currentConversationId?: string | null;
  onSelectConversation?: (conversationId: string) => void;
  onDeleteConversation?: (conversationId: string) => void;
  onNewConversation?: () => void;
  conversationContext?: ConversationContext;
  onContextUpdate?: (updatedContext: Partial<ConversationContext>) => void;
  onDocumentRemove?: (docId: string) => void;
  isStreaming?: boolean; // Whether AI is currently streaming a response
  streamingContent?: string; // Current streaming content being displayed
}

const ChatInterface = ({ 
  onSendMessage, 
  initialMessages = [], 
  onClearChat,
  conversations = [],
  currentConversationId = null,
  onSelectConversation,
  onDeleteConversation,
  onNewConversation,
  conversationContext,
  onContextUpdate,
  onDocumentRemove,
  isStreaming = false,
  streamingContent = '',
}: ChatInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [draftingState, setDraftingState] = useState<DraftingState | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isComingSoonModalOpen, setIsComingSoonModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [currentCompareMessage, setCurrentCompareMessage] = useState<string | null>(null);

  // Reset messages when initialMessages prop changes (e.g., user logs out or profile deleted)
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-scroll during streaming to follow the response
  useEffect(() => {
    if (isStreaming && streamingContent) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isStreaming, streamingContent]);

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isFullscreen]);

  // Lock body scroll when in fullscreen mode
  useEffect(() => {
    if (isFullscreen) {
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    } else {
      // Restore body scroll
      document.body.style.overflow = 'auto';
    }
    
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isFullscreen]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputValue]);

  // Get context indicator
  const contextIndicator = getContextIndicator(messages.length);
  const contextColorClass = contextIndicator.status === 'green' 
    ? 'bg-green-100 text-green-800 border-green-200'
    : contextIndicator.status === 'yellow'
    ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
    : 'bg-red-100 text-red-800 border-red-200';
  const contextMessage = contextIndicator.label || 'Good';

  const handleSend = async (customMessage?: string) => {
    const messageToSend = customMessage || inputValue;
    if (!messageToSend.trim() || isLoading || !onSendMessage) return;

    const userMessageContent = inputValue.trim();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!customMessage) setInputValue(''); // Only clear input if not using custom message
    setIsLoading(true);

    try {
      // Check if this is a drafting query and initialize/update drafting state
      let currentDraftingState = draftingState;
      
      if (!currentDraftingState && isDraftingQuery(userMessageContent)) {
        currentDraftingState = initializeDraftingState();
        console.log('📝 [ChatInterface] Drafting conversation detected - initialized state');
      }
      
      if (currentDraftingState) {
        currentDraftingState = updateDraftingState(currentDraftingState, userMessageContent);
        setDraftingState(currentDraftingState);
        
        console.log('📝 [ChatInterface] Drafting state updated:', {
          phase: currentDraftingState.phase,
          exchangeCount: currentDraftingState.exchangeCount,
          requirements: currentDraftingState.requirementsGathered,
        });
      }
      
      let aiResponse: string;
      if (onSendMessage) {
        const currentMessages = [...messages, userMessage];
        aiResponse = await onSendMessage(messageToSend, currentMessages, draftingState);
      } else {
        aiResponse = 'I am here to help you learn about legal concepts!';
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: aiResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      
      if (currentDraftingState) {
        const updatedState = updateDraftingState(currentDraftingState, aiResponse);
        setDraftingState(updatedState);
        console.log('📝 [ChatInterface] Drafting state updated after AI response');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleCompareJurisdictions = (jurisdictions: string[], topic: string) => {
    const contextMessage = currentCompareMessage || '';
    const comparisonPrompt = `
I would like to compare the following jurisdictions regarding ${topic}:

${jurisdictions.map((j, i) => `${i + 1}. ${j}`).join('\n')}

Please provide a detailed comparison in a table format with the following structure:
- Use markdown table syntax with | separators
- Include a header row with: Jurisdiction | Key Provisions | Requirements | Penalties/Consequences | Notable Cases/Precedents
- Compare across all specified jurisdictions
- Highlight significant differences
- Include relevant statutory references

${contextMessage ? `Context from previous discussion:\n${contextMessage.substring(0, 500)}...` : ''}

Please format your response as a clear comparison table.`;

    void handleSend(comparisonPrompt);
  };

  const handleClearChat = () => {
    setMessages([]);
    setDraftingState(null);
    if (onClearChat) {
      onClearChat();
    }
  };

  const formatDate = (date: Date | string | any): string => {
    if (!date) return 'Unknown';
    
    // Handle different date formats: Date object, ISO string, or Firestore Timestamp
    let dateObj: Date;
    if (date.toDate && typeof date.toDate === 'function') {
      // Firestore Timestamp
      dateObj = date.toDate();
    } else if (date instanceof Date) {
      // JavaScript Date object
      dateObj = date;
    } else if (typeof date === 'string') {
      // ISO string from backend API (e.g., "2025-11-28T18:47:48.882391")
      dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) {
        return 'Unknown';
      }
    } else {
      return 'Unknown';
    }

    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return dateObj.toLocaleDateString();
  };

  // Render chat interface content
  const chatContent = (
    <div className={`flex bg-white ${
      isFullscreen 
        ? 'fixed inset-0 z-[9999] h-screen w-screen m-0 p-0 overflow-hidden' 
        : 'relative h-[calc(100vh-12rem)] rounded-lg shadow-lg border border-gray-200'
    }`}>
      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="relative flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center justify-center text-gray-900 font-black text-4xl leading-none" style={{ fontWeight: 900 }}>
            ‹
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 font-ui tracking-tight">Maeve AI</h2>
          </div>
        </div>
        
        <div className="relative flex items-center space-x-3">
          {/* Fullscreen toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            )}
          </button>
          
          {/* History dropdown toggle */}
          <div className="relative">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>History</span>
              {conversations.length > 0 && (
                <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded-full">
                  {conversations.length}
                </span>
              )}
            </button>

            {/* Dropdown menu */}
            {isSidebarOpen && (
              <>
                {/* Backdrop */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setIsSidebarOpen(false)}
                />
                
                {/* Dropdown panel */}
                <div className="absolute right-0 mt-2 w-96 max-h-[500px] bg-white rounded-lg shadow-2xl border border-gray-200 z-20 overflow-hidden">
                  {/* Dropdown header */}
                  <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-900">Conversation History</h3>
                      <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Conversation list */}
                  <div className="overflow-y-auto max-h-[400px]">
                    {conversations.length === 0 ? (
                      <div className="text-center py-8 px-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                          </svg>
                        </div>
                        <p className="text-sm text-gray-500 font-medium">No conversations yet</p>
                        <p className="text-xs text-gray-400 mt-1">Start by asking a question!</p>
                      </div>
                    ) : (
                      <div className="p-2 space-y-1">
                        {conversations
                          .filter((conv) => {
                            // Filter out conversations without valid IDs
                            const id = (conv as any).id || (conv as any).conversationId || (conv as any).conversation_id;
                            return id && id !== 'undefined' && id !== 'null';
                          })
                          .map((conversation, index) => {
                          // Handle backend API (id), Firestore (conversationId), and snake_case field names
                          const convId = (conversation as any).id || (conversation as any).conversationId || (conversation as any).conversation_id || `fallback-${Date.now()}-${index}`;
                          const updatedAt = (conversation as any).updatedAt || (conversation as any).updated_at;
                          
                          return (
                            <div
                              key={convId}
                              onClick={() => {
                                if (onSelectConversation && convId) {
                                  onSelectConversation(convId);
                                }
                                setIsSidebarOpen(false);
                              }}
                              className={`group p-3 rounded-lg cursor-pointer transition-all ${
                                currentConversationId === convId
                                  ? 'bg-purple-50 border-2 border-purple-600'
                                  : 'hover:bg-gray-50 border-2 border-transparent'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-1">
                                <h4 className="text-sm font-medium text-gray-900 truncate flex-1">
                                  {conversation.title || 'Untitled Conversation'}
                                </h4>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onDeleteConversation) {
                                      if (window.confirm('Delete this conversation?')) {
                                        onDeleteConversation(convId);
                                      }
                                    }
                                  }}
                                  className="opacity-0 group-hover:opacity-100 ml-2 text-red-500 hover:text-red-700 transition-opacity"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                              <div className="flex items-center text-xs text-gray-500 space-x-2">
                                <span>{formatDate(updatedAt)}</span>
                                <span>•</span>
                                <span>{(conversation as any).messageCount || (conversation as any).messages?.length || 0} messages</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Context Indicator */}
          <div className={`px-3 py-1 rounded-full border text-xs font-medium ${contextColorClass} flex items-center space-x-2`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
            <span>Context: {contextMessage}</span>
          </div>

          {/* New Conversation button */}
          {onNewConversation && (
            <button
              onClick={onNewConversation}
              className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors font-medium"
            >
              ➕ New
            </button>
          )}

          {/* Clear button */}
          {messages.length > 0 && (
            <button
              onClick={handleClearChat}
              className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
            >
              🗑️ Clear
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <p className="text-lg font-medium mb-2">👋 Start a conversation</p>
              <p className="text-sm">Ask me anything about legal concepts!</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className="max-w-3xl">
                <div
                  className={`px-4 py-3 rounded-lg shadow-md ${
                    message.role === 'user'
                      ? 'text-black'
                      : 'bg-white border border-gray-200 text-gray-900 shadow-sm'
                  }`}
                  style={message.role === 'user' ? { backgroundColor: 'rgb(213, 213, 213)' } : {}}
                >
                  <FormattedMessage content={message.content} role={message.role} />
                  <div className={`text-xs mt-1 ${message.role === 'user' ? 'text-gray-600' : 'text-gray-500'}`}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
                
                {/* Action buttons for AI messages */}
                {message.role === 'ai' && (
                  <div className="flex items-center space-x-3 mt-2">
                    <button 
                      onClick={() => handleSend(`${message.content}\n\nExplain further`)}
                      className="flex items-center space-x-1 text-xs text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Explain further</span>
                    </button>
                    <button 
                      onClick={() => handleSend(`${message.content}\n\nProvide an alternative perspective or viewpoint on this`)}
                      className="flex items-center space-x-1 text-xs text-gray-600 hover:text-purple-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                      <span>Alternative view</span>
                    </button>
                    <button 
                      onClick={() => {
                        setCurrentCompareMessage(message.content);
                        setIsCompareModalOpen(true);
                      }}
                      className="flex items-center space-x-1 text-xs text-gray-600 hover:text-green-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <span>Compare jurisdiction</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {/* Show streaming message with typing effect */}
        {isStreaming && streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-3xl">
              <div className="bg-white border border-gray-200 text-gray-900 px-4 py-3 rounded-lg shadow-sm">
                <FormattedMessage content={streamingContent} role="ai" />
                <div className="flex items-center space-x-2 mt-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-xs text-purple-600">Streaming...</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Show loading indicator when not streaming but waiting */}
        {isLoading && !isStreaming && (
          <div className="flex justify-start">
            <div className="bg-gray-100 px-4 py-3 rounded-lg">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a follow-up question or request analysis..."
              rows={1}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none max-h-32"
              disabled={isLoading}
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!inputValue.trim() || isLoading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            Send
          </button>
        </div>
        
        {/* Additional actions */}
        <div className="flex items-center space-x-4 mt-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.doc,.docx,.json"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = e.target.files;
              if (files && files.length > 0 && onContextUpdate) {
                // Trigger file processing in parent
                const event = new CustomEvent('filesSelected', { detail: files });
                window.dispatchEvent(event);
              }
            }}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-2 text-sm text-gray-600 hover:text-purple-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            <span>Attach document</span>
          </button>
          <button 
            onClick={() => setIsComingSoonModalOpen(true)}
            className="flex items-center justify-center w-8 h-8 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="More features coming soon"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
      </div>
      
      {/* Right Sidebar - Active Context (hidden in fullscreen mode) */}
      {conversationContext && !isFullscreen && (
        <ActiveContextSidebar 
          jurisdiction={conversationContext.jurisdiction}
          areaOfLaw={conversationContext.areaOfLaw}
          timeScope={conversationContext.timeScope}
          documents={conversationContext.documents}
          onContextUpdate={onContextUpdate}
          onDocumentRemove={onDocumentRemove}
          onCompareJurisdictions={() => {
            setCurrentCompareMessage(null);
            setIsCompareModalOpen(true);
          }}
        />
      )}
      
      {/* Coming Soon Features Modal */}
      <ComingSoonModal 
        isOpen={isComingSoonModalOpen}
        onClose={() => setIsComingSoonModalOpen(false)}
      />
      
      {/* Jurisdiction Comparison Modal */}
      {conversationContext && (
        <JurisdictionCompareModal
          isOpen={isCompareModalOpen}
          currentJurisdiction={conversationContext.jurisdiction}
          areaOfLaw={conversationContext.areaOfLaw}
          onCompare={handleCompareJurisdictions}
          onClose={() => {
            setIsCompareModalOpen(false);
            setCurrentCompareMessage(null);
          }}
        />
      )}
    </div>
  );

  // Use portal for fullscreen to render at document body level
  if (isFullscreen && typeof document !== 'undefined') {
    return createPortal(chatContent, document.body);
  }

  return chatContent;
};

export default ChatInterface;
