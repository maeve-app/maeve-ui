import firebaseAuthService from '../../../services/firebaseAuthService';

/**
 * Base API configuration and utilities
 * 
 * IMPORTANT: 
 * - API_BASE_URL should NOT include /api at the end
 * - The /api path is automatically appended in apiRequest()
 * - Example: https://maeve-backend.onrender.com (NOT https://maeve-backend.onrender.com/api)
 */

// Get base URL from environment or use default
// NOTE: Do NOT include /api - it's appended automatically
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://maeve-backend.onrender.com';

// Debug: Log the API URL being used
console.log('🔗 [API] Base URL:', API_BASE_URL);
console.log('🔗 [API] From env:', import.meta.env.VITE_API_BASE_URL);
console.log('🔗 [API] All env vars:', import.meta.env);

/**
 * Get authentication headers with Firebase token
 */
export async function getAuthHeaders(): Promise<HeadersInit> {
  const user = firebaseAuthService.getCurrentUser();
  const token = await firebaseAuthService.getIdToken();
  
  console.log('🔑 [Auth] Getting auth headers...');
  console.log('   User logged in:', !!user);
  console.log('   User ID:', user?.uid || 'N/A');
  console.log('   Token available:', !!token);
  console.log('   Token preview:', token ? token.substring(0, 30) + '...' : 'N/A');
  
  if (!token) {
    console.error('❌ [Auth] No token available! User must be logged in.');
    throw new Error('Authentication required - no token available');
  }

  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Base API request wrapper with error handling
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}/api${endpoint}`;
  
  try {
    const headers = await getAuthHeaders();
    
    console.log(`📡 [API] Request: ${options.method || 'GET'} ${endpoint}`);
    console.log(`📡 [API] Full URL: ${url}`);
    if (options.body) {
      console.log(`📡 [API] Request Body:`, JSON.parse(options.body as string));
    }
    
    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    console.log(`📡 [API] Response: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: 'Request failed',
        message: response.statusText,
      }));
      
      console.error(`❌ [API] Error ${response.status}:`, error);
      
      if (response.status === 401) {
        console.error('🔒 [API] Authentication failed! Check:');
        console.error('   1. User is logged in');
        console.error('   2. Token is valid');
        console.error('   3. Backend Firebase Admin SDK is initialized');
      }
      
      throw new Error(error.message || error.error || 'Request failed');
    }

    return await response.json();
  } catch (error) {
    console.error(`❌ [API] Request failed [${endpoint}]:`, error);
    
    // Check if it's a CORS error
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      console.error('🚫 [CORS] This is likely a CORS error!');
      console.error('   The backend needs to allow origin: http://localhost:3000');
      console.error('   Backend CORS config should include:');
      console.error('   allow_origins=["http://localhost:3000", ...]');
    }
    
    throw error;
  }
}

/**
 * API request without authentication
 */
export async function publicApiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: 'Request failed',
        message: response.statusText,
      }));
      throw new Error(error.message || error.error || 'Request failed');
    }

    return await response.json();
  } catch (error) {
    console.error(`Public API Request failed [${endpoint}]:`, error);
    throw error;
  }
}
