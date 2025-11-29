import api from './api';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatCompletionResponse {
  id: string;
  choices: Array<{
    message: Message;
    finish_reason: string;
  }>;
}

/**
 * Send a message to the AI and get a Socratic response
 */
export const sendMessage = async (
  messages: Message[]
): Promise<Message> => {
  try {
    const response = await api.post<ChatCompletionResponse>('/chat', {
      messages,
      model: import.meta.env.VITE_AI_MODEL || 'gpt-4',
    });

    return response.data.choices[0].message;
  } catch (error) {
    console.error('Error sending message to AI:', error);
    throw error;
  }
};

/**
 * Get a Socratic question based on user input
 */
export const getSocraticQuestion = async (
  topic: string,
  userResponse?: string
): Promise<string> => {
  try {
    const messages: Message[] = [
      {
        role: 'system',
        content: 'You are Maeve AI, a critcal legal thinking, Reasonsing and deep learning AI that uses the Socratic method to guide user through the legal principle rather than giving direct responses.',
      },
      {
        role: 'user',
        content: userResponse 
          ? `Topic: ${topic}\nMy response: ${userResponse}\nWhat's your next question?`
          : `I want to undertand the principle behind: ${topic}`,
      },
    ];

    const aiMessage = await sendMessage(messages);
    return aiMessage.content;
  } catch (error) {
    console.error('Error getting Socratic question:', error);
    throw error;
  }
};
