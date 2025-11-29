import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User as FirebaseUser } from 'firebase/auth';
import ChatInterface from '@components/ChatInterface';
import { useDailyQuota } from '../presentation/hooks/useDailyQuota';
import ProfileSetupModal from '@components/ProfileSetupModal';
import { useStreamingChat } from '../presentation/hooks/useStreamingChat';
import type { ConversationContext, ContextDocument } from '../types/legalContext';
import { DEFAULT_CONTEXT } from '../types/legalContext';
import { extractContextFromResponse, cleanResponseText } from '../services/contextExtractor';
import { processDocument, validateFile } from '../services/documentProcessor';
import firebaseAuthService from '@services/firebaseAuthService';
import { getUserProfile, createUserProfile, incrementConversationCount } from '../lib/userProfile';
import type { UserProfile } from '../lib/userProfile';
import type { DraftingState } from '@services/draftingPhaseTracker';
// Backend API for conversation management (primary source of truth)
import {
  getUserConversations as getUserConversationsAPI,
  getConversation as getConversationAPI,
  deleteConversation as deleteConversationAPI,
} from '../presentation/services/api/conversationApi';
import { 
  updateStreak,
  recordDailyActivity,
  addLearningTime,
  initializeLearningProgress 
} from '../lib/progress';
import { checkAndUnlockAchievements } from '../lib/achievements';

// Local interface for ChatInterface messages
interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

const LearningPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [conversationCount, setConversationCount] = useState(0);
  
  // Firestore conversation state
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [sessionStartTime] = useState(Date.now());
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  
  // Legal context state
  const [conversationContext, setConversationContext] = useState<ConversationContext>(DEFAULT_CONTEXT);

  // Streaming chat hook for real-time typing effect
  const {
    sendStreamingMessage,
    isStreaming,
    streamingContent,
  } = useStreamingChat((conversationId, messageId, content) => {
    // Callback when stream completes
    console.log('✅ [Stream] Complete:', { conversationId, messageId, contentLength: content.length });
    
    // Update conversation ID if new
    if (!currentConversationId) {
      setCurrentConversationId(conversationId);
    }
    
    // Reload conversation list to update title and count
    if (user) {
      loadUserConversations(user.uid);
    }
    
    // Refresh quota
    if (refreshQuota) {
      refreshQuota();
    }
  });

  // Track authentication state and load user profile
  useEffect(() => {
    const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        loadUserProfile(firebaseUser.uid);
        loadUserConversations(firebaseUser.uid);
        initializeUserProgress(firebaseUser.uid);
      } else {
        // Clear chat when user logs out
        setChatMessages([]);
        setCurrentConversationId(null);
        setUserProfile(null);
        setConversationCount(0);
      }
    });

    return () => unsubscribe();
  }, []);
  
  // Reload profile when navigating to this page (catches profile deletions from /profile page)
  useEffect(() => {
    if (user) {
      console.log('🔄 [Profile] Reloading profile due to navigation');
      loadUserProfile(user.uid);
    }
  }, [location.pathname, user]); // Reload whenever route changes
  
  // Daily quota hook
  const { 
    quota, 
    refreshQuota, 
    getResetTimeLocal, 
    getTimeUntilReset, 
    isLimitReached,
    remaining 
  } = useDailyQuota(user);

  // Enforce profile completion check whenever profile or count changes
  useEffect(() => {
    if (userProfile && conversationCount >= 3 && !userProfile.profileCompleted) {
      console.log('⚠️ [Profile] Profile completion enforced - count:', conversationCount);
      setShowProfileSetup(true);
      // Clear chat messages when profile is incomplete
      setChatMessages([]);
      setCurrentConversationId(null);
    }
    
    // Note: Daily quota limits are now handled by the daily quota system
    // No need to redirect based on old limitReached flag
  }, [userProfile, conversationCount, navigate]);
  
  // Initialize user progress and update streak
  const initializeUserProgress = async (userId: string) => {
    try {
      await initializeLearningProgress(userId);
      await updateStreak(userId);
      console.log('✅ [Progress] User progress initialized and streak updated');
    } catch (error) {
      console.error('❌ [Progress] Error initializing progress:', error);
    }
  };
  
  // Load user's conversation history from backend API
  const loadUserConversations = async (userId: string) => {
    try {
      console.log('📥 [Conversations] Loading conversations from backend API...');
      const conversations = await getUserConversationsAPI(userId);
      setConversationHistory(conversations);
      console.log(`✅ [Conversations] Loaded ${conversations.length} conversations from backend`);
    } catch (error) {
      console.error('❌ [Conversations] Error loading conversations from backend:', error);
      // Optionally fall back to Firestore if needed
      // const conversations = await getUserConversationsFirestore(userId, 20);
    }
  };

  // Load user profile from Firestore
  const loadUserProfile = async (userId: string) => {
    try {
      console.log('📥 [Profile] Loading user profile...');
      let profile = await getUserProfile(userId);
      
      // If profile doesn't exist, create it
      if (!profile && user) {
        await createUserProfile(
          userId,
          user.email || 'no-email@example.com',
          user.displayName || 'User',
          user.photoURL || ''
        );
        profile = await getUserProfile(userId);
      }
      
      if (profile) {
        console.log('✅ [Profile] Profile loaded:', {
          conversationCount: profile.conversationCount,
          profileCompleted: profile.profileCompleted
        });
        setUserProfile(profile);
        setConversationCount(profile.conversationCount);
        
        // Show profile setup if not completed and >= 3 conversations
        if (!profile.profileCompleted && profile.conversationCount >= 3) {
          console.log('🚨 [Profile] BLOCKING CHAT - Profile incomplete with count >= 3');
          setShowProfileSetup(true);
        }
      }
    } catch (error) {
      console.error('❌ [Profile] Error loading user profile:', error);
    }
  };

  // Handle conversation completion (increment count)
  const onConversationComplete = async () => {
    if (!user) return;
    
    // Increment conversation count in Firestore
    const newCount = await incrementConversationCount(user.uid);
    setConversationCount(newCount);
    
    // Reload user profile to get fresh data
    const updatedProfile = await getUserProfile(user.uid);
    if (updatedProfile) {
      setUserProfile(updatedProfile);
      
      // Check if should show profile setup (3 conversations and not completed)
      if (!updatedProfile.profileCompleted && newCount >= 3) {
        console.log('🎉 3 conversations completed! Showing profile setup...');
        setShowProfileSetup(true);
      }
      
      // Refresh daily quota after conversation increment
      if (refreshQuota) {
        refreshQuota();
      }
    }
  };

  // Handle clear chat
  const handleClearChat = () => {
    setChatMessages([]);
    setCurrentConversationId(null);
    console.log('🗑️ [Chat] Chat cleared');
  };

  // Handle new conversation (start fresh chat)
  const handleNewConversation = () => {
    console.log('🆕 [Chat] Starting new conversation');
    setCurrentConversationId(null);
    setChatMessages([]);
    setConversationContext(DEFAULT_CONTEXT);
    setError(null);
  };
  
  // Handle context update from user
  const handleContextUpdate = (updatedContext: Partial<ConversationContext>) => {
    setConversationContext(prev => ({
      ...prev,
      ...updatedContext,
      lastUpdated: new Date(),
      updatedBy: 'user'
    }));
    console.log('🔄 [Context] User updated context:', updatedContext);
  };
  
  // Handle document upload
  const handleDocumentUpload = async (files: FileList) => {
    console.log('📄 [Documents] Processing', files.length, 'file(s)');
    
    const processedDocs: ContextDocument[] = [];
    const errors: string[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const validation = validateFile(file);
      
      if (!validation.valid) {
        errors.push(`${file.name}: ${validation.error}`);
        continue;
      }
      
      try {
        const doc = await processDocument(file);
        processedDocs.push(doc);
      } catch (error) {
        console.error('❌ [Documents] Error processing file:', file.name, error);
        errors.push(`${file.name}: Processing failed`);
      }
    }
    
    if (processedDocs.length > 0) {
      setConversationContext(prev => ({
        ...prev,
        documents: [...prev.documents, ...processedDocs],
        lastUpdated: new Date(),
        updatedBy: 'user'
      }));
      console.log('✅ [Documents] Added', processedDocs.length, 'document(s) to context');
    }
    
    if (errors.length > 0) {
      setError(`Some files could not be processed: ${errors.join(', ')}`);
      setTimeout(() => setError(null), 5000);
    }
  };
  
  // Handle document removal
  const handleDocumentRemove = (docId: string) => {
    setConversationContext(prev => ({
      ...prev,
      documents: prev.documents.filter(doc => doc.id !== docId),
      lastUpdated: new Date(),
      updatedBy: 'user'
    }));
    console.log('🗑️ [Documents] Removed document:', docId);
  };
  
  // Listen for file selection events from ChatInterface
  useEffect(() => {
    const handleFilesSelected = (event: any) => {
      const files = event.detail as FileList;
      if (files) {
        handleDocumentUpload(files);
      }
    };
    
    window.addEventListener('filesSelected', handleFilesSelected);
    return () => window.removeEventListener('filesSelected', handleFilesSelected);
  }, []);

  // Handle select conversation (load from backend API)
  const handleSelectConversation = async (conversationId: string) => {
    if (!user) return;
    
    // Validate conversationId
    if (!conversationId || conversationId === 'undefined' || conversationId === 'null') {
      console.error('❌ [Chat] Invalid conversation ID:', conversationId);
      return;
    }
    
    try {
      console.log('💬 [Chat] Loading conversation from backend:', conversationId);
      setCurrentConversationId(conversationId);
      
      // Load conversation from backend API
      const conversation = await getConversationAPI(conversationId, user.uid);
      console.log('📦 [Chat] Conversation data:', {
        id: conversation.id,
        title: conversation.title,
        messageCount: conversation.messageCount,
        hasMessages: !!conversation.messages
      });
      
      if (conversation && conversation.messages) {
        // Convert backend API messages to ChatInterface format
        // Backend returns 'createdAt' field, not 'timestamp'
        const loadedMessages = conversation.messages.map((msg, index: number) => ({
          id: msg.id || `${conversationId}_${index}`,
          role: msg.role === 'assistant' ? 'ai' as const : 'user' as const,
          content: msg.content,
          timestamp: new Date(msg.createdAt), // Backend uses 'createdAt', not 'timestamp'
        }));
        
        setChatMessages(loadedMessages);
        console.log(`✅ [Chat] Loaded ${loadedMessages.length} messages from backend:`, 
          loadedMessages.map(m => ({ role: m.role, preview: m.content.substring(0, 50) }))
        );
      } else {
        console.log('⚠️ [Chat] Conversation has no messages');
        setChatMessages([]);
      }
    } catch (error) {
      console.error('❌ [Chat] Error loading conversation from backend:', error);
      setChatMessages([]);
    }
  };

  // Handle delete conversation (from backend API)
  const handleDeleteConversation = async (conversationId: string) => {
    if (!user) return;
    try {
      console.log('🗑️ [Chat] Deleting conversation from backend:', conversationId);
      
      // Delete from backend API
      await deleteConversationAPI(conversationId, user.uid);
      console.log('✅ [Chat] Conversation deleted from backend');
      
      // Reload conversation list from backend
      await loadUserConversations(user.uid);
      
      // If deleted current conversation, start new one
      if (conversationId === currentConversationId) {
        handleNewConversation();
      }
    } catch (error) {
      console.error('❌ [Chat] Error deleting conversation from backend:', error);
    }
  };

  // Logout is now handled globally in Navbar component

  const handleSendMessage = async (
    userMessage: string, 
    _messages: ChatMessage[], 
    _draftingContext?: DraftingState | null
  ) => {
    if (!user) {
      setError('You must be logged in to send messages');
      return 'Please log in to continue.';
    }
    
    // Check daily quota limit
    if (isLimitReached) {
      console.log('⚠️ [Daily Quota] Daily conversation limit reached!');
      setError(`You have reached your daily conversation limit. Resets at ${getResetTimeLocal()}.`);
      return 'You have reached your daily conversation limit.';
    }
    
    // CRITICAL: Check if profile is required but missing/deleted
    if (userProfile && conversationCount >= 3 && !userProfile.profileCompleted) {
      console.log('⚠️ [Profile] Profile completion required! Count:', conversationCount);
      setShowProfileSetup(true);
      setError('Please complete your profile to continue chatting.');
      return 'Please complete your profile setup to continue our conversation.';
    }
    
    // Daily quota is checked above, no need for additional conversation count check
    
    setError(null);
    
    try {
      // Prepare context for backend
      const context = {
        jurisdiction: conversationContext.jurisdiction || 'General',
        area: conversationContext.areaOfLaw || 'Legal Concepts',
        time: conversationContext.timeScope || 'Current',
      };

      console.log('💬 [Streaming] Starting stream...', {
        hasConversationId: !!currentConversationId,
        conversationId: currentConversationId,
        context,
      });
      
      // Send streaming message with real-time typing effect
      const result = await sendStreamingMessage(
        userMessage,
        user.uid,
        currentConversationId || undefined,
        context
      );
      
      // Stream completion callback already handled conversation ID update
      console.log('✅ [Streaming] Message sent:', {
        conversationId: result.conversationId,
        contentLength: result.content.length,
      });
      
      const responseText = cleanResponseText(result.content);
      
      // Try to extract context from response text (fallback method)
      const extractedContext = extractContextFromResponse(responseText);
      if (extractedContext) {
        const updatedContext = {
          ...conversationContext,
          ...extractedContext,
          lastUpdated: new Date(),
          updatedBy: 'ai' as const
        };
        setConversationContext(updatedContext);
        console.log('🎯 [Context] Extracted from response text:', extractedContext);
      }
      
      // 5. Optionally save to local Firestore (backend already has it)
      // For now, skip local Firestore sync - backend is source of truth
      console.log('✅ [Conversations] Message handled by backend');
      
      // 6. Update progress tracking
      await onConversationComplete();
      
      // 7. Record daily activity
      const today = new Date().toISOString().split('T')[0];
      await recordDailyActivity(user.uid, today, 1, 0, 2); // 1 conversation turn, 0 minutes (tracked separately), 2 messages
      console.log('✅ [Progress] Daily activity recorded');
      
      // 8. Check for achievements
      const newlyUnlocked = await checkAndUnlockAchievements(user.uid, {
        conversationCount: conversationCount + 1,
        profileCompleted: userProfile?.profileCompleted,
      });
      
      if (newlyUnlocked.length > 0) {
        console.log(`🎉 [Achievements] Unlocked ${newlyUnlocked.length} new achievements!`, newlyUnlocked);
        // TODO: Show achievement notification toast
      }
      
      // 9. Reload conversation history
      await loadUserConversations(user.uid);
      
      return responseText;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('❌ [Error] in LearningPage:', err);
      
      // Return a fallback error message to display in chat
      const providerMessage = 'Please check your Claude API configuration and ensure you have credits available.';
      return `I apologize, but I encountered an error processing your question. ${providerMessage}`;
    }
  };

  // Track session time and save on unmount
  useEffect(() => {
    return () => {
      // Save learning time when user leaves the page
      if (user) {
        const sessionMinutes = Math.round((Date.now() - sessionStartTime) / 60000);
        if (sessionMinutes > 0) {
          addLearningTime(user.uid, sessionMinutes);
          console.log(`⏱️ [Progress] Session time saved: ${sessionMinutes} minutes`);
        }
      }
    };
  }, [user, sessionStartTime]);

  // Check if user should be blocked from chatting
  const isChatBlocked = userProfile && !userProfile.profileCompleted && conversationCount >= 3;
  // isLimitReached comes from daily quota hook

  return (
    <div className="max-w-6xl mx-auto h-full" style={{paddingTop: '5em'}}>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-4xl font-bold text-gray-900">Thinking Session</h1>
              {user && (
                <>
                  <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 border border-green-300 rounded-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium text-green-800">
                      Authenticated
                    </span>
                  </div>
                  {/* Daily Quota Counter */}
                  {quota && (
                    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${
                      isLimitReached
                        ? 'bg-red-100 border border-red-300'
                        : remaining <= 5
                        ? 'bg-orange-100 border border-orange-300'
                        : 'bg-purple-100 border border-purple-300'
                    }`}>
                      <span className={`text-xs font-medium ${
                        isLimitReached
                          ? 'text-red-800'
                          : remaining <= 5
                          ? 'text-orange-800'
                          : 'text-purple-800'
                      }`}>
                        💬 {remaining}/{quota.limit} remaining today
                      </span>
                      <span className="text-xs opacity-75">
                        • Resets in {getTimeUntilReset()}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <p className="text-gray-600">
                Deepen your understanding of the law
              </p>
              {user && (
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>•</span>
                  <span className="font-medium">{user.displayName || user.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Error</h3>
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Block chat if conversation limit reached */}
      {isLimitReached ? (
        <div className="mb-4 bg-purple-50 border-2 border-purple-300 rounded-xl p-8 text-center">
          <div className="mb-4">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🎉</span>
            </div>
            <h3 className="text-2xl font-bold text-purple-900 mb-3">Congratulations!</h3>
            <p className="text-purple-800 text-lg mb-2">
              You've reached your daily conversation limit!
            </p>
            <p className="text-purple-700 mb-2">
              Your quota resets at {getResetTimeLocal()} ({getTimeUntilReset()} remaining)
            </p>
            <p className="text-purple-700 mb-6">
              Thank you for being part of our journey. Please share your feedback to help us improve.
            </p>
            <button
              onClick={() => navigate('/feedback')}
              className="px-8 py-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-bold text-lg shadow-lg hover:shadow-xl"
            >
              🌟 Share Your Feedback
            </button>
          </div>
        </div>
      ) : isChatBlocked ? (
        <div className="mb-4 bg-orange-50 border-2 border-orange-300 rounded-xl p-8 text-center">
          <div className="mb-4">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-orange-900 mb-3">Complete Your Profile to Continue</h3>
            <p className="text-orange-800 text-lg mb-2">
              You've reached your 3 free conversations! 🎉
            </p>
            <p className="text-orange-700 mb-6">
              To continue using Maeve AI, please complete your profile setup. This helps us personalize your learning experience.
            </p>
            <button
              onClick={() => setShowProfileSetup(true)}
              className="px-8 py-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold text-lg shadow-lg hover:shadow-xl"
            >
              ✨ Complete Profile Now
            </button>
          </div>
          <div className="mt-6 pt-6 border-t border-orange-200">
            <p className="text-sm text-orange-600">
              💡 <strong>Why we need this:</strong> Your profile helps Maeve adapt to your learning level and interests, providing better legal reasoning guidance.
            </p>
          </div>
        </div>
      ) : (
        <ChatInterface 
          onSendMessage={handleSendMessage} 
          initialMessages={chatMessages}
          onClearChat={handleClearChat}
          conversations={conversationHistory}
          currentConversationId={currentConversationId}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
          onNewConversation={handleNewConversation}
          conversationContext={conversationContext}
          onContextUpdate={handleContextUpdate}
          onDocumentRemove={handleDocumentRemove}
          isStreaming={isStreaming}
          streamingContent={streamingContent}
        />
      )}


      {/* Profile Setup Modal - Shows after 3 conversations */}
      {showProfileSetup && user && (
        <ProfileSetupModal
          userId={user.uid}
          userName={user.displayName || user.email || 'User'}
          onComplete={() => {
            setShowProfileSetup(false);
            // Reload profile to get updated data
            if (user) {
              loadUserProfile(user.uid);
            }
          }}
        />
      )}
    </div>
  );
};

export default LearningPage;
