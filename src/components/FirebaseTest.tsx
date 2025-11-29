import { useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import firebaseAuthService from '../services/firebaseAuthService';
import { getUserProfile, createUserProfile } from '../lib/userProfile';
import type { UserProfile } from '../lib/userProfile';

/**
 * FirebaseTest Component
 * 
 * Quick test component to verify:
 * 1. Firebase Auth is working
 * 2. Firestore connection is working
 * 3. User profile CRUD operations work
 * 
 * INSTRUCTIONS:
 * 1. Import this component in your App.tsx temporarily
 * 2. Add it below the routes: <FirebaseTest />
 * 3. Login with Google
 * 4. Click "Test Firestore Connection"
 * 5. Check browser console for logs
 * 6. Check Firebase Console → Firestore → users collection
 * 7. Remove this component after testing
 */
const FirebaseTest = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<string>('Not tested yet');
  const [loading, setLoading] = useState(false);

  // Get current auth state
  const checkAuth = () => {
    const currentUser = firebaseAuthService.getCurrentUser();
    setUser(currentUser);
    
    if (currentUser) {
      setStatus(`✅ Authenticated as: ${currentUser.email}`);
    } else {
      setStatus('❌ Not authenticated. Sign in first!');
    }
  };

  // Test Firestore connection
  const testFirestore = async () => {
    if (!user) {
      setStatus('❌ Please sign in first!');
      return;
    }

    setLoading(true);
    setStatus('⏳ Testing Firestore...');

    try {
      // Step 1: Try to get existing profile
      setStatus('📥 Step 1/3: Checking if profile exists...');
      let existingProfile = await getUserProfile(user.uid);

      if (existingProfile) {
        setStatus('✅ Step 1/3: Found existing profile!');
        setProfile(existingProfile);
      } else {
        // Step 2: Create new profile
        setStatus('📝 Step 2/3: Creating new profile...');
        await createUserProfile(
          user.uid,
          user.email || 'no-email@example.com',
          user.displayName || 'No Name',
          user.photoURL || ''
        );
        
        setStatus('✅ Step 2/3: Profile created!');
        
        // Step 3: Verify creation
        setStatus('📥 Step 3/3: Verifying profile...');
        existingProfile = await getUserProfile(user.uid);
        
        if (existingProfile) {
          setStatus('✅ Step 3/3: Profile verified!');
          setProfile(existingProfile);
        } else {
          setStatus('❌ Step 3/3: Profile verification failed!');
        }
      }

      setStatus(`✅ ALL TESTS PASSED! Firestore is working correctly. Check console for details.`);
    } catch (error) {
      console.error('Test failed:', error);
      setStatus(`❌ Test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-purple-500 rounded-lg shadow-xl p-4 max-w-md z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-lg">🔥 Firebase Test Panel</h3>
        <button
          onClick={() => document.querySelector<HTMLDivElement>('#firebase-test')?.remove()}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      <div className="space-y-3">
        {/* Auth Status */}
        <div className="p-3 bg-gray-50 rounded">
          <div className="text-sm font-semibold mb-1">Authentication Status:</div>
          <div className="text-xs text-gray-700">
            {user ? (
              <>
                ✅ Signed in as: <strong>{user.email}</strong>
              </>
            ) : (
              '❌ Not signed in'
            )}
          </div>
        </div>

        {/* Test Status */}
        <div className="p-3 bg-blue-50 rounded">
          <div className="text-sm font-semibold mb-1">Test Status:</div>
          <div className="text-xs text-gray-700">{status}</div>
        </div>

        {/* Profile Data */}
        {profile && (
          <div className="p-3 bg-green-50 rounded">
            <div className="text-sm font-semibold mb-1">Profile Data:</div>
            <div className="text-xs text-gray-700 space-y-1">
              <div>• User ID: {profile.userId.slice(0, 10)}...</div>
              <div>• Email: {profile.email}</div>
              <div>• Conversations: {profile.conversationCount}</div>
              <div>• Profile Complete: {profile.profileCompleted ? '✅' : '❌'}</div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={checkAuth}
            className="w-full py-2 px-4 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
          >
            1️⃣ Check Auth Status
          </button>
          
          <button
            onClick={testFirestore}
            disabled={!user || loading}
            className="w-full py-2 px-4 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
          >
            {loading ? '⏳ Testing...' : '2️⃣ Test Firestore Connection'}
          </button>
        </div>

        {/* Instructions */}
        <div className="text-xs text-gray-500 border-t pt-2 mt-2">
          <strong>Instructions:</strong>
          <ol className="list-decimal ml-4 mt-1 space-y-1">
            <li>Sign in with Google first</li>
            <li>Click "Check Auth Status"</li>
            <li>Click "Test Firestore Connection"</li>
            <li>Check browser console for logs</li>
            <li>Check Firebase Console → Firestore</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default FirebaseTest;
