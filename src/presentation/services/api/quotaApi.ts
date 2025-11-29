import { apiRequest } from './baseApi';

export interface DailyQuota {
  count: number;
  limit: number;
  remaining: number;
  resetAt: string; // ISO string
  isLimitReached: boolean;
}

/**
 * Get user's daily conversation quota
 */
export const getDailyQuota = async (userId: string): Promise<DailyQuota> => {
  const response = await apiRequest<{ data: DailyQuota }>(
    `/users/${userId}/quota`,
    { method: 'GET' }
  );
  return response.data;
};
