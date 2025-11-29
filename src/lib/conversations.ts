import { 
  collection, 
  doc, 
  getDoc, 
  getDocs,
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Conversation {
  conversationId: string;
  title: string;
  messages: Message[];
  createdAt: Timestamp | any;
  updatedAt: Timestamp | any;
}

/**
 * Create new conversation
 */
export async function createConversation(
  userId: string,
  firstMessage: string
): Promise<string> {
  try {
    const conversationId = `conv_${Date.now()}`;
    const title = firstMessage.substring(0, 50) + (firstMessage.length > 50 ? '...' : '');
    
    console.log('💬 [Firestore] Creating conversation:', conversationId);
    
    await setDoc(doc(db, 'users', userId, 'conversations', conversationId), {
      conversationId,
      title,
      messages: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] Conversation created');
    return conversationId;
  } catch (error) {
    console.error('❌ [Firestore] Error creating conversation:', error);
    throw error;
  }
}

/**
 * Add message to conversation
 */
export async function addMessageToConversation(
  userId: string,
  conversationId: string,
  message: Message
): Promise<void> {
  try {
    // Validate inputs
    if (!userId || !conversationId) {
      console.error('❌ [Firestore] Invalid userId or conversationId in addMessage');
      throw new Error('Invalid userId or conversationId');
    }
    
    console.log('💬 [Firestore] Adding message to conversation:', conversationId);
    
    const conversationRef = doc(db, 'users', userId, 'conversations', conversationId);
    const conversationDoc = await getDoc(conversationRef);
    
    if (conversationDoc.exists()) {
      const currentMessages = conversationDoc.data().messages || [];
      await updateDoc(conversationRef, {
        messages: [...currentMessages, message],
        updatedAt: serverTimestamp(),
      });
      console.log('✅ [Firestore] Message added');
    } else {
      console.warn('⚠️ [Firestore] Conversation not found, creating new one');
      // Create conversation if it doesn't exist
      await setDoc(conversationRef, {
        conversationId,
        title: message.content.substring(0, 50) + (message.content.length > 50 ? '...' : ''),
        messages: [message],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('❌ [Firestore] Error adding message:', error);
    throw error;
  }
}

/**
 * Get all conversations for user
 */
export async function getUserConversations(
  userId: string,
  maxConversations: number = 20
): Promise<Conversation[]> {
  try {
    console.log('📥 [Firestore] Getting user conversations');
    
    const conversationsRef = collection(db, 'users', userId, 'conversations');
    const q = query(conversationsRef, orderBy('updatedAt', 'desc'), limit(maxConversations));
    
    const snapshot = await getDocs(q);
    const conversations = snapshot.docs
      .map(doc => {
        const data = doc.data();
        return {
          ...data,
          conversationId: data.conversationId || doc.id, // Ensure conversationId is set
        } as Conversation;
      })
      .filter(conv => {
        // Filter out conversations without valid IDs
        return conv.conversationId && conv.conversationId !== 'undefined' && conv.conversationId !== 'null';
      });
    
    console.log(`✅ [Firestore] Found ${conversations.length} valid conversations`);
    return conversations;
  } catch (error) {
    console.error('❌ [Firestore] Error getting conversations:', error);
    return [];
  }
}

/**
 * Get single conversation
 */
export async function getConversation(
  userId: string,
  conversationId: string
): Promise<Conversation | null> {
  try {
    // Validate inputs
    if (!userId || !conversationId) {
      console.error('❌ [Firestore] Invalid userId or conversationId');
      return null;
    }
    
    console.log('📥 [Firestore] Getting conversation:', conversationId);
    
    const conversationDoc = await getDoc(
      doc(db, 'users', userId, 'conversations', conversationId)
    );
    
    if (conversationDoc.exists()) {
      console.log('✅ [Firestore] Conversation found');
      return conversationDoc.data() as Conversation;
    } else {
      console.warn('⚠️ [Firestore] Conversation not found');
      return null;
    }
  } catch (error) {
    console.error('❌ [Firestore] Error getting conversation:', error);
    return null;
  }
}

/**
 * Delete conversation
 */
export async function deleteConversation(
  userId: string,
  conversationId: string
): Promise<void> {
  try {
    // Validate inputs
    if (!userId || !conversationId) {
      console.error('❌ [Firestore] Invalid userId or conversationId in delete');
      throw new Error('Invalid userId or conversationId');
    }
    
    console.log('🗑️ [Firestore] Deleting conversation:', conversationId);
    
    await deleteDoc(doc(db, 'users', userId, 'conversations', conversationId));
    
    console.log('✅ [Firestore] Conversation deleted');
  } catch (error) {
    console.error('❌ [Firestore] Error deleting conversation:', error);
    throw error;
  }
}

/**
 * Update conversation title
 */
export async function updateConversationTitle(
  userId: string,
  conversationId: string,
  newTitle: string
): Promise<void> {
  try {
    console.log('✏️ [Firestore] Updating conversation title:', conversationId);
    
    await updateDoc(doc(db, 'users', userId, 'conversations', conversationId), {
      title: newTitle,
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] Title updated');
  } catch (error) {
    console.error('❌ [Firestore] Error updating title:', error);
    throw error;
  }
}

/**
 * Clear all messages from a conversation (keep conversation shell)
 */
export async function clearConversationMessages(
  userId: string,
  conversationId: string
): Promise<void> {
  try {
    console.log('🧹 [Firestore] Clearing conversation messages:', conversationId);
    
    await updateDoc(doc(db, 'users', userId, 'conversations', conversationId), {
      messages: [],
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ [Firestore] Messages cleared');
  } catch (error) {
    console.error('❌ [Firestore] Error clearing messages:', error);
    throw error;
  }
}

/**
 * Get conversation count for user
 */
export async function getConversationCount(userId: string): Promise<number> {
  try {
    const conversationsRef = collection(db, 'users', userId, 'conversations');
    const snapshot = await getDocs(conversationsRef);
    return snapshot.size;
  } catch (error) {
    console.error('❌ [Firestore] Error getting conversation count:', error);
    return 0;
  }
}
