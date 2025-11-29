import { useState, useEffect, ReactNode } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import firebaseAuthService from '../services/firebaseAuthService';
import { LogIn } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * ProtectedRoute Component
 * 
 * Wraps routes that require authentication.
 * - Shows loading state while checking auth
 * - Shows login prompt if not authenticated
 * - Renders children if authenticated
 * - Handles edge cases like token expiration
 */
const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    console.log('🔒 [ProtectedRoute] Checking authentication...');
    
    // Subscribe to auth state changes
    const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
      console.log('🔒 [ProtectedRoute] Auth state changed:', firebaseUser ? firebaseUser.email : 'Not authenticated');
      setUser(firebaseUser);
      setLoading(false);
      setChecking(false);
    });

    // Cleanup subscription on unmount
    return () => {
      console.log('🔒 [ProtectedRoute] Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  // Show loading spinner while checking authentication
  if (loading || checking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-purple-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, show login prompt instead of redirect
  if (!user) {
    console.log('🔒 [ProtectedRoute] User not authenticated, showing login prompt');
    
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                <LogIn className="w-8 h-8 text-purple-600" />
              </div>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
              Authentication Required
            </h2>
            
            {/* Description */}
            <p className="text-gray-600 text-center mb-6">
              Please sign in with your Google account to access the Maeve AI learning platform.
            </p>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-blue-900 text-sm font-medium mb-1">
                    Why do I need to sign in?
                  </p>
                  <p className="text-blue-800 text-sm">
                    We use secure authentication to protect your learning sessions and maintain conversation history.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => window.location.href = '/'}
                className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg"
              >
                Go to Home & Sign In
              </button>
              
              <p className="text-center text-sm text-gray-500">
                Look for the "Sign in with Google" button in the navigation bar
              </p>
            </div>

            {/* Features List */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">
                What you get with Maeve AI:
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Socratic learning with AI guidance
                </li>
                <li className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Personalized legal reasoning sessions
                </li>
                <li className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Secure conversation history
                </li>
              </ul>
            </div>
          </div>

          {/* Security Badge */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-500 flex items-center justify-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              Secured with Firebase Authentication
            </p>
          </div>
        </div>
      </div>
    );
  }

  // User is authenticated, render the protected content
  console.log('✅ [ProtectedRoute] User authenticated, rendering protected content');
  return <>{children}</>;
};

export default ProtectedRoute;
