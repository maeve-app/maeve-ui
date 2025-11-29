import { useState } from 'react';

interface JurisdictionCompareModalProps {
  isOpen: boolean;
  currentJurisdiction: string;
  areaOfLaw: string;
  onCompare: (jurisdictions: string[], topic: string) => void;
  onClose: () => void;
}

const JURISDICTIONS = [
  { value: 'United States (Federal)', label: 'United States (Federal)' },
  { value: 'United States (9th Circuit)', label: 'United States (9th Circuit)' },
  { value: 'United States (2nd Circuit)', label: 'United States (2nd Circuit)' },
  { value: 'United Kingdom', label: 'United Kingdom' },
  { value: 'India', label: 'India' },
  { value: 'Canada', label: 'Canada' },
  { value: 'Australia', label: 'Australia' },
  { value: 'European Union', label: 'European Union' },
  { value: 'California', label: 'California' },
  { value: 'New York', label: 'New York' },
  { value: 'Texas', label: 'Texas' },
  { value: 'Singapore', label: 'Singapore' },
];

const JurisdictionCompareModal = ({
  isOpen,
  currentJurisdiction,
  areaOfLaw,
  onCompare,
  onClose,
}: JurisdictionCompareModalProps) => {
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([currentJurisdiction]);
  const [comparisonTopic, setComparisonTopic] = useState('');

  const handleToggleJurisdiction = (jurisdiction: string) => {
    if (selectedJurisdictions.includes(jurisdiction)) {
      setSelectedJurisdictions(selectedJurisdictions.filter(j => j !== jurisdiction));
    } else {
      if (selectedJurisdictions.length < 4) {
        setSelectedJurisdictions([...selectedJurisdictions, jurisdiction]);
      }
    }
  };

  const handleCompare = () => {
    if (selectedJurisdictions.length >= 2) {
      const topic = comparisonTopic.trim() || `${areaOfLaw} regulations and requirements`;
      onCompare(selectedJurisdictions, topic);
      onClose();
      // Reset for next time
      setComparisonTopic('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Compare Jurisdictions</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Select jurisdictions to compare for <span className="font-semibold">{areaOfLaw}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-white rounded-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Comparison Topic */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              What would you like to compare? (Optional)
            </label>
            <input
              type="text"
              value={comparisonTopic}
              onChange={(e) => setComparisonTopic(e.target.value)}
              placeholder={`e.g., Data protection requirements, Contract formation rules`}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Leave blank for general comparison across all aspects of {areaOfLaw}
            </p>
          </div>

          {/* Current Jurisdiction Badge */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium text-blue-900">
                Current Jurisdiction: <span className="font-bold">{currentJurisdiction}</span>
              </span>
            </div>
          </div>

          {/* Jurisdiction Selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-semibold text-gray-700">
                Select Jurisdictions to Compare ({selectedJurisdictions.length}/4)
              </label>
              <span className="text-xs text-gray-500">
                Select 2-4 jurisdictions
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {JURISDICTIONS.map((jurisdiction) => {
                const isSelected = selectedJurisdictions.includes(jurisdiction.value);
                const isCurrent = jurisdiction.value === currentJurisdiction;
                const isDisabled = selectedJurisdictions.length >= 4 && !isSelected;

                return (
                  <button
                    key={jurisdiction.value}
                    onClick={() => handleToggleJurisdiction(jurisdiction.value)}
                    disabled={isDisabled}
                    className={`
                      relative p-3 rounded-lg border-2 text-left transition-all
                      ${isSelected
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50'
                      }
                      ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                  >
                    <div className="flex items-start justify-between">
                      <span className={`text-sm font-medium ${isSelected ? 'text-blue-900' : 'text-gray-700'}`}>
                        {jurisdiction.label}
                      </span>
                      {isSelected && (
                        <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    {isCurrent && (
                      <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {selectedJurisdictions.length < 2 ? (
              <span className="text-amber-600 font-medium">⚠️ Select at least 2 jurisdictions</span>
            ) : (
              <span className="text-green-600 font-medium">✓ Ready to compare {selectedJurisdictions.length} jurisdictions</span>
            )}
          </p>
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCompare}
              disabled={selectedJurisdictions.length < 2}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Compare Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JurisdictionCompareModal;
