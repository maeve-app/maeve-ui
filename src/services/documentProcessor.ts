import type { ContextDocument } from '../types/legalContext';

/**
 * Document Processing Service
 * Handles file reading, validation, and text extraction
 */

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/json',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface ProcessedDocument extends ContextDocument {
  content: string; // Extracted text content
  size: number;
}

/**
 * Validate file before processing
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size exceeds 10MB limit' };
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type) && !file.name.endsWith('.txt')) {
    return {
      valid: false,
      error: 'File type not supported. Please upload PDF, TXT, DOC, or DOCX files.',
    };
  }

  return { valid: true };
}

/**
 * Read and extract text from file
 */
export async function processDocument(file: File): Promise<ProcessedDocument> {
  const validation = validateFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  console.log('📄 [Documents] Processing file:', file.name, file.type);

  let content = '';

  // Handle different file types
  if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
    content = await readTextFile(file);
  } else if (file.type === 'application/pdf') {
    // For MVP, we'll read PDF as text if possible, or show a message
    content = await readPDFFile(file);
  } else if (
    file.type === 'application/msword' ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    // For MVP, we'll inform that DOC files need conversion
    content = '[Document content: This Word document needs to be converted to text. Please export as .txt or PDF]';
  } else if (file.type === 'application/json') {
    content = await readTextFile(file);
  } else {
    content = '[Document attached but content extraction not supported for this file type]';
  }

  const doc: ProcessedDocument = {
    id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: file.name,
    type: file.type || 'unknown',
    uploadedAt: new Date(),
    content,
    size: file.size,
  };

  console.log('✅ [Documents] File processed:', doc.name, `(${formatFileSize(doc.size)})`);
  console.log('📝 [Documents] Extracted content length:', content.length, 'characters');

  return doc;
}

/**
 * Read text file content
 */
async function readTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target?.result as string;
      resolve(text || '');
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsText(file);
  });
}

/**
 * Read PDF file content
 * Note: This is a simplified version. For production, use a library like pdf.js
 */
async function readPDFFile(file: File): Promise<string> {
  // For MVP, we'll read the raw content and extract what we can
  // In production, integrate pdf.js or similar library
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Try to extract plain text from PDF (basic approach)
    let text = '';
    for (let i = 0; i < uint8Array.length; i++) {
      const char = String.fromCharCode(uint8Array[i]);
      if (char.match(/[\x20-\x7E\n\r\t]/)) { // Printable ASCII
        text += char;
      }
    }
    
    // Clean up the extracted text
    text = text
      .replace(/\s+/g, ' ') // Multiple spaces to single space
      .replace(/([a-z])([A-Z])/g, '$1 $2') // Add space between camelCase
      .trim();
    
    if (text.length < 100) {
      return '[PDF document attached. Content extraction limited - consider converting to text format for better AI analysis]';
    }
    
    return text;
  } catch (error) {
    console.error('Error reading PDF:', error);
    return '[PDF document attached but content could not be extracted. Please convert to text format.]';
  }
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Generate summary of documents for AI context
 */
export function generateDocumentSummary(documents: ProcessedDocument[]): string {
  if (documents.length === 0) return '';

  const summary = documents.map((doc, index) => {
    const preview = doc.content.slice(0, 500); // First 500 chars
    return `
DOCUMENT ${index + 1}: ${doc.name}
Type: ${doc.type}
Size: ${formatFileSize(doc.size)}
Uploaded: ${doc.uploadedAt.toLocaleString()}
Content Preview:
${preview}${doc.content.length > 500 ? '...' : ''}
`;
  }).join('\n---\n');

  return `
═══════════════════════════════════════════════════════════════════════
ATTACHED DOCUMENTS (${documents.length})
═══════════════════════════════════════════════════════════════════════

${summary}

IMPORTANT: Use the above document content to inform your legal analysis. Reference specific sections when relevant.
`;
}
