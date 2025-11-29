import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User as FirebaseUser } from 'firebase/auth';
import { Trash2, User, Mail, Briefcase, GraduationCap, Target, Heart, Calendar } from 'lucide-react';
import firebaseAuthService from '../services/firebaseAuthService';
import { getUserProfile, updateUserProfile } from '../lib/userProfile';
import type { UserProfile } from '../lib/userProfile';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        loadProfile(firebaseUser.uid);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      setLoading(true);
      const userProfile = await getUserProfile(userId);
      setProfile(userProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProfile = async () => {
    if (!user || !profile) return;

    const confirmed = window.confirm(
      '⚠️ Delete Profile Data?\n\n' +
      'This will:\n' +
      '• Delete your professional info, interests, and goals\n' +
      '• Mark your profile as incomplete\n' +
      '• You will be REQUIRED to complete your profile again before chatting\n' +
      '• Your conversation count will be preserved\n\n' +
      'Your account will NOT be deleted.\n\n' +
      'Continue?'
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      console.log('🗑️ Deleting profile data...');

      // Reset profile to initial state (keep userId, email, AND conversationCount)
      await updateUserProfile(user.uid, {
        professionalStatus: null,
        yearOfStudyPractice: null,
        lawSchoolFirm: null,
        areasOfInterest: [],
        primaryGoal: null,
        profileCompleted: false,
        // DO NOT reset conversationCount - preserve it to enforce profile completion
      });

      console.log('✅ Profile data deleted successfully');
      alert('✅ Profile data deleted! You must complete your profile again to continue chatting.');

      // Reload profile
      await loadProfile(user.uid);
      
      // Redirect to learning page where modal will appear
      navigate('/learn');
    } catch (error) {
      console.error('❌ Error deleting profile:', error);
      alert('Error deleting profile. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-24 px-4">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto pt-24 px-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Please Sign In</h2>
          <p className="text-gray-600 mb-6">You need to be signed in to view your profile.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto pt-24 px-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
          <p className="text-gray-600">Unable to load profile data.</p>
        </div>
      </div>
    );
  }

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'N/A';
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-24 px-4 pb-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Your Profile</h1>
        <p className="text-gray-600">View and manage your Maeve AI profile</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* User Info Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-8 text-white">
          <div className="flex items-center space-x-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-20 h-20 rounded-full border-4 border-white shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 rounded-full border-4 border-white bg-purple-500 flex items-center justify-center">
                <User size={40} />
              </div>
            )}
            <div>
              <h2 className="text-2xl font-bold">{profile.name || 'User'}</h2>
              <p className="text-purple-100 flex items-center gap-2">
                <Mail size={16} />
                {profile.email}
              </p>
            </div>
          </div>
        </div>

        {/* Profile Data */}
        <div className="p-8 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <p className="text-sm text-purple-600 font-medium mb-1">Conversations</p>
              <p className="text-3xl font-bold text-purple-900">{profile.conversationCount}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-sm text-green-600 font-medium mb-1">Profile Status</p>
              <p className="text-lg font-bold text-green-900">
                {profile.profileCompleted ? '✅ Completed' : '⏳ Incomplete'}
              </p>
            </div>
          </div>

          {/* Profile Details */}
          {profile.profileCompleted ? (
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <Briefcase className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600 font-medium">Professional Status</p>
                  <p className="text-lg text-gray-900">{profile.professionalStatus || 'Not set'}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <GraduationCap className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600 font-medium">Year/Experience</p>
                  <p className="text-lg text-gray-900">{profile.yearOfStudyPractice || 'Not set'}</p>
                </div>
              </div>

              {profile.lawSchoolFirm && (
                <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                  <GraduationCap className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Institution/Firm</p>
                    <p className="text-lg text-gray-900">{profile.lawSchoolFirm}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <Heart className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600 font-medium">Areas of Interest</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {profile.areasOfInterest && profile.areasOfInterest.length > 0 ? (
                      profile.areasOfInterest.map((interest, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                        >
                          {interest}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500">None selected</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <Target className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600 font-medium">Primary Goal</p>
                  <p className="text-lg text-gray-900">{profile.primaryGoal || 'Not set'}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <p className="text-yellow-800 font-medium mb-2">Profile Not Completed</p>
              <p className="text-yellow-700 text-sm">
                Complete 3 conversations to unlock the profile setup!
              </p>
              <p className="text-yellow-600 text-sm mt-2">
                Progress: {profile.conversationCount}/3 conversations
              </p>
            </div>
          )}

          {/* Timestamps */}
          <div className="border-t pt-6 mt-6 space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar size={16} />
              <span>Created: {formatDate(profile.createdAt)}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar size={16} />
              <span>Last Login: {formatDate(profile.lastLogin)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="border-t pt-6 mt-6 space-y-4">
            <button
              onClick={() => navigate('/learn')}
              className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Go to Chat
            </button>

            {profile.profileCompleted && (
              <button
                onClick={handleDeleteProfile}
                disabled={deleting}
                className="w-full py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 size={18} />
                {deleting ? 'Deleting...' : 'Delete Profile Data'}
              </button>
            )}
          </div>

          {/* Warning */}
          {profile.profileCompleted && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                <strong>⚠️ Warning:</strong> Deleting your profile data will remove all your preferences and mark your profile as incomplete. You will be <strong>immediately required</strong> to complete your profile again before you can continue chatting. Your conversation count will be preserved. Your account will remain active.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
