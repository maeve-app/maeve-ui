import { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import firebaseAuthService from '../../services/firebaseAuthService';

/**
 * Custom hook for Firebase authentication
 * Manages authentication state and provides auth methods
 */
export function useAuth() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('🔐 [useAuth] Setting up auth listener...');
    
    const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
      console.log('🔐 [useAuth] Auth state changed:', firebaseUser?.email || 'Not authenticated');
      setUser(firebaseUser);
      setLoading(false);
    });

    return () => {
      console.log('🔐 [useAuth] Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  const signIn = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔐 [useAuth] Starting sign-in...');
      
      const user = await firebaseAuthService.signInWithGoogle();
      console.log('✅ [useAuth] Sign-in successful:', user.email);
      
      return user;
    } catch (err: any) {
      console.error('❌ [useAuth] Sign-in failed:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔐 [useAuth] Signing out...');
      
      await firebaseAuthService.signOut();
      console.log('✅ [useAuth] Sign-out successful');
    } catch (err: any) {
      console.error('❌ [useAuth] Sign-out failed:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    signIn,
    signOut,
  };
}
