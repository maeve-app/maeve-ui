import type { ExtractedContext } from '../types/legalContext';

/**
 * Extract legal context from AI response text
 * Looks for context markers in the AI's response
 */
export function extractContextFromResponse(response: string): ExtractedContext | null {
  const extracted: ExtractedContext = {};
  
  // Look for context marker in response (format: [CONTEXT:jurisdiction=...,area=...,time=...])
  const contextMatch = response.match(/\[CONTEXT:([^\]]+)\]/);
  
  if (contextMatch) {
    const contextString = contextMatch[1];
    
    // Parse jurisdiction
    const jurisdictionMatch = contextString.match(/jurisdiction=([^,\]]+)/);
    if (jurisdictionMatch) {
      extracted.jurisdiction = jurisdictionMatch[1].trim();
    }
    
    // Parse area of law
    const areaMatch = contextString.match(/area=([^,\]]+)/);
    if (areaMatch) {
      extracted.areaOfLaw = areaMatch[1].trim();
    }
    
    // Parse time scope
    const timeMatch = contextString.match(/time=([^,\]]+)/);
    if (timeMatch) {
      extracted.timeScope = timeMatch[1].trim();
    }
    
    // Return if we found at least one field
    if (Object.keys(extracted).length > 0) {
      return extracted;
    }
  }
  
  // Fallback: Try to infer context from content
  return inferContextFromContent(response);
}

/**
 * Infer context from response content using pattern matching
 */
function inferContextFromContent(response: string): ExtractedContext | null {
  const extracted: ExtractedContext = {};
  
  // Jurisdiction patterns
  const jurisdictionPatterns = [
    { pattern: /federal.*9th circuit/i, value: 'Federal (9th Circuit)' },
    { pattern: /federal.*2nd circuit/i, value: 'Federal (2nd Circuit)' },
    { pattern: /federal.*court/i, value: 'Federal' },
    { pattern: /state.*california/i, value: 'California State' },
    { pattern: /state.*new york/i, value: 'New York State' },
    { pattern: /indian.*law/i, value: 'Indian Jurisdiction' },
    { pattern: /supreme court.*india/i, value: 'Indian Supreme Court' },
    { pattern: /high court/i, value: 'High Court' },
  ];
  
  for (const { pattern, value } of jurisdictionPatterns) {
    if (pattern.test(response)) {
      extracted.jurisdiction = value;
      break;
    }
  }
  
  // Area of law patterns
  const areaPatterns = [
    { pattern: /contract.*law|contractual/i, value: 'Contract Law' },
    { pattern: /tort.*law|negligence|liability/i, value: 'Tort Law' },
    { pattern: /criminal.*law|prosecution|offense/i, value: 'Criminal Law' },
    { pattern: /constitutional.*law|constitutional.*right/i, value: 'Constitutional Law' },
    { pattern: /property.*law|real estate/i, value: 'Property Law' },
    { pattern: /corporate.*law|company.*law/i, value: 'Corporate Law' },
    { pattern: /intellectual.*property|copyright|patent|trademark/i, value: 'Intellectual Property' },
    { pattern: /labor.*law|employment.*law/i, value: 'Labor & Employment Law' },
    { pattern: /tax.*law|taxation/i, value: 'Tax Law' },
    { pattern: /family.*law|divorce|custody/i, value: 'Family Law' },
  ];
  
  for (const { pattern, value } of areaPatterns) {
    if (pattern.test(response)) {
      extracted.areaOfLaw = value;
      break;
    }
  }
  
  // Time scope patterns
  const timePatterns = [
    { pattern: /current.*law|as of 202[0-9]/i, value: 'Current law (2025)' },
    { pattern: /historic|historical|before 20[0-9]{2}/i, value: 'Historical law' },
  ];
  
  for (const { pattern, value } of timePatterns) {
    if (pattern.test(response)) {
      extracted.timeScope = value;
      break;
    }
  }
  
  return Object.keys(extracted).length > 0 ? extracted : null;
}

/**
 * Remove context marker from AI response for display
 */
export function cleanResponseText(response: string): string {
  return response.replace(/\[CONTEXT:[^\]]+\]\s*/g, '').trim();
}
