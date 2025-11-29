import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User as FirebaseUser } from 'firebase/auth';
import firebaseAuthService from '../services/firebaseAuthService';

const HomePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(false);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const handleTryMaeve = async () => {
    if (user) {
      // Already logged in, go directly to /learn
      console.log('👤 User already logged in, navigating to /learn');
      navigate('/learn');
    } else {
      // Not logged in, trigger Google sign-in
      try {
        setLoading(true);
        console.log('🔐 Starting Google sign-in...');
        const signedInUser = await firebaseAuthService.signInWithGoogle();
        console.log('✅ Sign-in successful:', signedInUser?.email);
        // After successful login, navigate to /learn
        // Small delay to ensure auth state is updated
        setTimeout(() => {
          console.log('🚀 Navigating to /learn');
          navigate('/learn');
        }, 500);
      } catch (error: any) {
        console.error('❌ Login failed:', error);
        alert(`Login failed: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };
  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="text-center py-30 px-4 max-w-4xl mx-auto">
        <h1 className="text-6xl md:text-7xl font-bold text-black mb-6 leading-none font-ui">
          Introducing Maeve
        </h1>
        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto font-ui">
          The AI for Critical Legal Thinking
        </p>
        <button 
          onClick={handleTryMaeve}
          disabled={loading}
          className="inline-block bg-black text-white text-lg font-medium px-8 py-4 rounded-full hover:shadow-button transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Signing in...
            </span>
          ) : (
            'Try Maeve'
          )}
        </button>
      </section>

      {/* Value Proposition */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-black mb-6 leading-tight font-ui">
          Maeve empowers legal professionals through guided, AI-driven critical reasoning.
        </h2>
        <p className="text-3xl md:text-4xl text-gray-400 leading-relaxed font-ui font-normal">
          Master legal logic and strengthen your approach using Socratic dialogue.
        </p>
      </section>

      {/* How It Works */}
      <section className="bg-gray-100 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16">How It Works</h2>
          
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                icon: (
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                ),
                title: "Ask any legal question"
              },
              {
                icon: (
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                ),
                title: "AI guides you"
              },
              {
                icon: (
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                ),
                title: "Find your answer"
              },
              {
                icon: (
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                ),
                title: "Empower learning"
              }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="text-gray-900">
                  {item.icon}
                </div>
                <h3 className="text-lg font-medium">{item.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Legal Reasoning Section */}
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">Legal Reasoning with Maeve</h2>
        <div className="space-y-6 text-gray-700">
          <p>
            Maeve transforms legal education through AI-powered Socratic dialogue. Our platform guides you through complex legal concepts with carefully crafted questions that stimulate critical thinking and deeper understanding.
          </p>
          <p>
            By breaking down legal principles into fundamental components, Maeve helps you develop the analytical skills essential for legal practice. The interactive format ensures active engagement with the material, leading to better retention and application of legal knowledge.
          </p>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                title: "Socratic Method",
                description: "Engage in guided questioning that reveals underlying assumptions and strengthens legal reasoning skills through structured dialogue.",
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )
              },
              {
                title: "Sharpen Reasoning",
                description: "Develop sharper analytical skills by breaking down complex legal issues into fundamental components through targeted questioning.",
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                )
              },
              {
                title: "For Legal Minds",
                description: "Tailored specifically for legal education, Maeve's AI understands the nuances of legal reasoning and case analysis.",
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                )
              },
              {
                title: "Interactive Learning",
                description: "Engage in dynamic, responsive conversations that adapt to your learning pace and style for maximum educational impact.",
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                )
              }
            ].map((feature, index) => (
              <div 
                key={index} 
                className="bg-white p-8 rounded-lg shadow-card hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 px-4 text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to transform your legal learning?</h2>
        <button 
          onClick={handleTryMaeve}
          disabled={loading}
          className="inline-block bg-black text-white text-lg font-medium px-8 py-4 rounded-full hover:shadow-button transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Signing in...' : 'Get Started'}
        </button>
      </section>
    </div>
  );
};

export default HomePage;
