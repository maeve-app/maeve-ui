import { useState } from 'react';
import { updateUserProfile } from '../lib/userProfile';

interface ProfileSetupModalProps {
  userId: string;
  userName: string;
  onComplete: () => void;
}

interface FormData {
  professionalStatus: string;
  yearOfStudyPractice: string;
  lawSchoolFirm: string;
  areasOfInterest: string[];
  primaryGoal: string;
}

/**
 * ProfileSetupModal Component
 * 
 * Multi-step modal shown after 3 conversations to collect user profile data.
 * Saves data to Firebase Firestore.
 */
const ProfileSetupModal = ({ userId, userName, onComplete }: ProfileSetupModalProps) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    professionalStatus: '',
    yearOfStudyPractice: '',
    lawSchoolFirm: '',
    areasOfInterest: [],
    primaryGoal: '',
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      console.log('💾 Saving profile data to Firestore...', formData);
      
      await updateUserProfile(userId, {
        professionalStatus: formData.professionalStatus,
        yearOfStudyPractice: formData.yearOfStudyPractice,
        lawSchoolFirm: formData.lawSchoolFirm || null,
        areasOfInterest: formData.areasOfInterest,
        primaryGoal: formData.primaryGoal,
      });
      
      console.log('✅ Profile saved successfully!');
      onComplete();
    } catch (error) {
      console.error('❌ Error saving profile:', error);
      alert('Error saving profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      areasOfInterest: prev.areasOfInterest.includes(interest)
        ? prev.areasOfInterest.filter(i => i !== interest)
        : [...prev.areasOfInterest, interest]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl animate-slideUp">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            {[1, 2, 3, 4, 5].map(s => (
              <div
                key={s}
                className={`h-2 flex-1 mx-1 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-purple-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600 font-medium">Step {step} of 5</p>
        </div>

        {/* Step 1: Professional Status */}
        {step === 1 && (
          <div className="animate-fadeIn">
            <h2 className="text-3xl font-bold mb-2">Welcome to Maeve! 👋</h2>
            <p className="text-gray-600 mb-2">Hi {userName}!</p>
            <p className="text-gray-600 mb-6">
              Let's personalize your learning experience. What best describes you?
            </p>
            <div className="space-y-3">
              {[
                { label: 'Law student', icon: '📚' },
                { label: 'Junior lawyer (0-5 years)', icon: '⚖️' },
                { label: 'Senior lawyer (5+ years)', icon: '👨‍⚖️' },
                { label: 'Professor/Academic', icon: '🎓' }
              ].map(option => (
                <button
                  key={option.label}
                  onClick={() => {
                    setFormData({ ...formData, professionalStatus: option.label });
                    setStep(2);
                  }}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left font-medium flex items-center space-x-3 group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{option.icon}</span>
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Year/Experience */}
        {step === 2 && (
          <div className="animate-fadeIn">
            <h2 className="text-3xl font-bold mb-2">
              {formData.professionalStatus.includes('student') ? 'Which year?' : 'Years of experience?'}
            </h2>
            <p className="text-gray-600 mb-6">This helps us adapt to your level</p>
            <div className="space-y-3">
              {formData.professionalStatus.includes('student')
                ? ['1st year', '2nd year', '3rd year', '4th year', '5th year'].map(option => (
                    <button
                      key={option}
                      onClick={() => {
                        setFormData({ ...formData, yearOfStudyPractice: option });
                        setStep(3);
                      }}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all font-medium"
                    >
                      {option}
                    </button>
                  ))
                : ['0-2 years', '2-5 years', '5-10 years', '10+ years'].map(option => (
                    <button
                      key={option}
                      onClick={() => {
                        setFormData({ ...formData, yearOfStudyPractice: option });
                        setStep(3);
                      }}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all font-medium"
                    >
                      {option}
                    </button>
                  ))}
            </div>
            <button
              onClick={() => setStep(1)}
              className="mt-4 text-gray-600 hover:text-gray-800 font-medium"
            >
              ← Back
            </button>
          </div>
        )}

        {/* Step 3: Law School/Firm (Optional) */}
        {step === 3 && (
          <div className="animate-fadeIn">
            <h2 className="text-3xl font-bold mb-2">Where do you study/work?</h2>
            <p className="text-gray-600 mb-6">Optional - helps us understand your context</p>
            <input
              type="text"
              placeholder={formData.professionalStatus.includes('student') ? 'e.g., NLU Delhi' : 'e.g., Khaitan & Co'}
              value={formData.lawSchoolFirm}
              onChange={(e) => setFormData({ ...formData, lawSchoolFirm: e.target.value })}
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none font-medium"
              autoFocus
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 font-medium transition-all"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex-1 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {formData.lawSchoolFirm ? 'Continue' : 'Skip'}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Areas of Interest */}
        {step === 4 && (
          <div className="animate-fadeIn">
            <h2 className="text-3xl font-bold mb-2">What interests you?</h2>
            <p className="text-gray-600 mb-6">Select all that apply</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Contract Law', icon: '📝' },
                { name: 'Company Law', icon: '🏢' },
                { name: 'Tort Law', icon: '⚠️' },
                { name: 'Criminal Law', icon: '👮' },
                { name: 'Constitutional Law', icon: '📜' },
                { name: 'IP Law', icon: '💡' }
              ].map(interest => (
                <button
                  key={interest.name}
                  onClick={() => toggleInterest(interest.name)}
                  className={`p-4 border-2 rounded-xl transition-all font-medium ${
                    formData.areasOfInterest.includes(interest.name)
                      ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-md'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{interest.icon}</div>
                  <div className="text-sm">{interest.name}</div>
                </button>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 font-medium transition-all"
              >
                Back
              </button>
              <button
                onClick={() => setStep(5)}
                disabled={formData.areasOfInterest.length === 0}
                className="flex-1 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium transition-all shadow-lg hover:shadow-xl"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Primary Goal */}
        {step === 5 && (
          <div className="animate-fadeIn">
            <h2 className="text-3xl font-bold mb-2">What's your main goal?</h2>
            <p className="text-gray-600 mb-6">This helps Maeve adapt to your needs</p>
            <div className="space-y-3">
              {[
                { text: 'Master concepts for exams', icon: '🎯' },
                { text: 'Improve legal reasoning skills', icon: '🧠' },
                { text: 'Professional development', icon: '📈' },
                { text: 'Prepare for practice', icon: '⚖️' },
                { text: 'Just exploring', icon: '🔍' }
              ].map(option => (
                <button
                  key={option.text}
                  onClick={() => setFormData({ ...formData, primaryGoal: option.text })}
                  className={`w-full p-4 border-2 rounded-xl transition-all text-left font-medium flex items-center space-x-3 ${
                    formData.primaryGoal === option.text
                      ? 'border-purple-500 bg-purple-50 shadow-md'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <span className="text-2xl">{option.icon}</span>
                  <span>{option.text}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(4)}
                className="flex-1 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 font-medium transition-all"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.primaryGoal || loading}
                className="flex-1 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:bg-gray-300 font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Saving...
                  </span>
                ) : (
                  '✨ Complete Setup'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileSetupModal;
