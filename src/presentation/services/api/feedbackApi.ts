import { apiRequest } from './baseApi';

/**
 * Feedback API Service
 * Handles feedback submission
 */

// Python backend request/response structure
export interface SubmitFeedbackRequest {
  type: string; // 'bug', 'feature', 'general'
  message: string;
  rating?: number; // 1-5, optional
}

export interface SubmitFeedbackResponse {
  success: boolean;
  message: string;
  feedbackId: string;
}

/**
 * Submit feedback
 */
export async function submitFeedback(
  type: string,
  message: string,
  rating?: number
): Promise<SubmitFeedbackResponse> {
  console.log('📝 [FeedbackAPI] Submitting feedback...', {
    type,
    rating,
    messageLength: message.length,
  });

  if (rating !== undefined && (rating < 1 || rating > 5)) {
    throw new Error('Rating must be between 1 and 5');
  }

  if (!message || message.trim().length === 0) {
    throw new Error('Feedback message is required');
  }

  // Python backend gets userId from token
  return apiRequest<SubmitFeedbackResponse>('/feedback', {
    method: 'POST',
    body: JSON.stringify({
      type,
      message: message.trim(),
      rating,
    }),
  });
}
