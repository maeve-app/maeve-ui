import { useState, useEffect } from 'react';
import { getDailyQuota, DailyQuota } from '../services/api/quotaApi';
import { User } from 'firebase/auth';

/**
 * Custom hook for managing daily conversation quota
 */
export const useDailyQuota = (user: User | null) => {
  const [quota, setQuota] = useState<DailyQuota | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshQuota = async () => {
    if (!user) {
      setQuota(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const quotaData = await getDailyQuota(user.uid);
      setQuota(quotaData);
    } catch (err: any) {
      console.error('❌ Failed to fetch quota:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshQuota();
  }, [user]);

  const getResetTimeLocal = (): string => {
    if (!quota) return '';
    
    const resetDate = new Date(quota.resetAt);
    return resetDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTimeUntilReset = (): string => {
    if (!quota) return '';
    
    const now = new Date();
    const reset = new Date(quota.resetAt);
    const diffMs = reset.getTime() - now.getTime();
    
    if (diffMs <= 0) return '0m';
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  return {
    quota,
    loading,
    error,
    refreshQuota,
    getResetTimeLocal,
    getTimeUntilReset,
    isLimitReached: quota?.isLimitReached || false,
    remaining: quota?.remaining || 0
  };
};
