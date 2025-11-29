import { useState } from 'react';

interface Feature {
  id: string;
  name: string;
  description: string;
  icon: JSX.Element;
  tag: 'Coming Soon' | 'Beta' | 'New';
  tagColor: string;
}

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ComingSoonModal = ({ isOpen, onClose }: ComingSoonModalProps) => {
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);

  const features: Feature[] = [
    {
      id: 'negotiation-simulator',
      name: 'Negotiation Simulator',
      description: 'Practice legal negotiations with AI-powered opposing counsel. Develop your negotiation skills in realistic scenarios with real-time feedback and strategy suggestions.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      tag: 'Coming Soon',
      tagColor: 'bg-purple-100 text-purple-700 border-purple-300'
    },
    {
      id: 'mock-court',
      name: 'Mock Court Simulator',
      description: 'Experience realistic courtroom scenarios with AI judge and opposing counsel. Practice oral arguments, objections, and courtroom procedures in a safe learning environment.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
        </svg>
      ),
      tag: 'Coming Soon',
      tagColor: 'bg-blue-100 text-blue-700 border-blue-300'
    },
    {
      id: 'intelligent-drafting',
      name: 'Intelligence Drafting',
      description: 'AI-assisted legal document drafting with clause suggestions, precedent analysis, and real-time compliance checking. Create professional legal documents faster and more accurately.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      tag: 'Coming Soon',
      tagColor: 'bg-green-100 text-green-700 border-green-300'
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Upcoming Features</h2>
            <p className="text-sm text-gray-500 mt-1">Exciting new capabilities coming to Maeve AI</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {selectedFeature ? (
            // Feature Detail View
            <div className="space-y-6">
              <button
                onClick={() => setSelectedFeature(null)}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Back to all features</span>
              </button>

              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    {selectedFeature.icon}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${selectedFeature.tagColor}`}>
                    {selectedFeature.tag}
                  </span>
                </div>

                <h3 className="text-3xl font-bold text-gray-900 mb-4">{selectedFeature.name}</h3>
                <p className="text-gray-700 text-lg leading-relaxed">{selectedFeature.description}</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-1">Stay Tuned!</h4>
                    <p className="text-blue-800 text-sm">
                      This feature is currently in development. We're working hard to bring you the best possible experience. 
                      Check back soon for updates!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Feature List View
            <div className="grid gap-4">
              {features.map((feature) => (
                <button
                  key={feature.id}
                  onClick={() => setSelectedFeature(feature)}
                  className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-lg transition-all text-left"
                >
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow">
                      {feature.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {feature.name}
                        </h3>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${feature.tagColor}`}>
                          {feature.tag}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2">{feature.description}</p>
                      <div className="mt-3 flex items-center text-blue-600 text-sm font-medium">
                        <span>Learn more</span>
                        <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <p className="text-center text-sm text-gray-500">
            Have feature requests? We'd love to hear from you!
          </p>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonModal;
