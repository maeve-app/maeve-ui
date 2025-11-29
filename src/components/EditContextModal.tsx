import { useState } from 'react';
import type { ConversationContext } from '../types/legalContext';

interface EditContextModalProps {
  context: ConversationContext;
  onSave: (updatedContext: Partial<ConversationContext>) => void;
  onClose: () => void;
}

const EditContextModal = ({ context, onSave, onClose }: EditContextModalProps) => {
  const [jurisdiction, setJurisdiction] = useState(context.jurisdiction);
  const [areaOfLaw, setAreaOfLaw] = useState(context.areaOfLaw);
  const [timeScope, setTimeScope] = useState(context.timeScope);

  const handleSave = () => {
    onSave({
      jurisdiction,
      areaOfLaw,
      timeScope,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Edit Legal Context</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Jurisdiction */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jurisdiction
            </label>
            <input
              type="text"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Federal (9th Circuit)"
            />
            <p className="text-xs text-gray-500 mt-1">
              Specify the jurisdiction (e.g., Federal, State, Circuit)
            </p>
          </div>

          {/* Area of Law */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Area of Law
            </label>
            <select
              value={areaOfLaw}
              onChange={(e) => setAreaOfLaw(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="General Law">General Law</option>
              <option value="Contract Law">Contract Law</option>
              <option value="Tort Law">Tort Law</option>
              <option value="Criminal Law">Criminal Law</option>
              <option value="Constitutional Law">Constitutional Law</option>
              <option value="Property Law">Property Law</option>
              <option value="Corporate Law">Corporate Law</option>
              <option value="Intellectual Property">Intellectual Property</option>
              <option value="Labor & Employment Law">Labor & Employment Law</option>
              <option value="Tax Law">Tax Law</option>
              <option value="Family Law">Family Law</option>
            </select>
          </div>

          {/* Time Scope */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time Scope
            </label>
            <input
              type="text"
              value={timeScope}
              onChange={(e) => setTimeScope(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              placeholder="e.g., Current law (2025)"
            />
            <p className="text-xs text-gray-500 mt-1">
              Specify the time period for the legal analysis
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditContextModal;
