import { useState } from 'react';
import EditContextModal from './EditContextModal';
import type { ConversationContext, ContextDocument } from '../types/legalContext';

interface ActiveContextProps {
  jurisdiction?: string;
  areaOfLaw?: string;
  timeScope?: string;
  documents?: ContextDocument[];
  onContextUpdate?: (updatedContext: Partial<ConversationContext>) => void;
  onDocumentRemove?: (docId: string) => void;
  onCompareJurisdictions?: () => void;
}

const ActiveContextSidebar = ({
  jurisdiction = 'Not specified',
  areaOfLaw = 'General Law',
  timeScope = 'Current law (2025)',
  documents = [],
  onContextUpdate,
  onDocumentRemove,
  onCompareJurisdictions,
}: ActiveContextProps) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="w-80 bg-gray-50 border-l border-gray-200 overflow-y-auto p-4 space-y-6">
      {/* Active Context Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
            Active Context
          </h3>
          <div className="flex items-center space-x-2">
            {onCompareJurisdictions && (
              <button
                onClick={onCompareJurisdictions}
                className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center space-x-1 hover:bg-purple-50 px-2 py-1 rounded transition-colors"
                title="Compare jurisdictions"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Compare</span>
              </button>
            )}
            {onContextUpdate && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center space-x-1 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit</span>
              </button>
            )}
          </div>
        </div>
        
        {/* Jurisdiction */}
        <div className="mb-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-blue-700 font-medium mb-1">Jurisdiction</div>
              <div className="text-sm text-blue-900 font-semibold break-words">
                {jurisdiction}
              </div>
            </div>
          </div>
        </div>

        {/* Area of Law */}
        <div className="mb-3 bg-purple-50 border border-purple-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <svg className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-purple-700 font-medium mb-1">Area of Law</div>
              <div className="text-sm text-purple-900 font-semibold break-words">
                {areaOfLaw}
              </div>
            </div>
          </div>
        </div>

        {/* Time Scope */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-yellow-700 font-medium mb-1">Time Scope</div>
              <div className="text-sm text-yellow-900 font-semibold break-words">
                {timeScope}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Documents Section */}
      <div>
        <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
          Documents
        </h3>
        
        {documents.length === 0 ? (
          <div className="text-center py-6 bg-white border border-gray-200 rounded-lg">
            <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-xs text-gray-500">No documents attached</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="group bg-white border border-gray-200 rounded-lg p-3 hover:border-purple-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2 flex-1 min-w-0">
                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 font-medium truncate">{doc.name}</p>
                      {doc.size && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatFileSize(doc.size)}
                        </p>
                      )}
                    </div>
                  </div>
                  {onDocumentRemove && (
                    <button
                      onClick={() => onDocumentRemove(doc.id)}
                      className="opacity-0 group-hover:opacity-100 ml-2 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-all"
                      title="Remove document"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Citations & Research Trail - Coming Soon */}
      <div>
        <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
          Citations & Research Trail
        </h3>
        <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-700 mb-1">Coming Soon</p>
          <p className="text-xs text-gray-500">
            Track citations, case references, and your research trail
          </p>
        </div>
      </div>

      {/* Edit Context Modal */}
      {isEditModalOpen && onContextUpdate && (
        <EditContextModal
          context={{ jurisdiction, areaOfLaw, timeScope, documents }}
          onSave={(updatedContext) => {
            onContextUpdate(updatedContext);
          }}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  );
};

export default ActiveContextSidebar;
