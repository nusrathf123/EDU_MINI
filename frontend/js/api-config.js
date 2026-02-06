/**
 * API Configuration Utility
 * Automatically detects the base URL for API calls
 * Works in both local development and production deployment
 */

// Get the base URL dynamically based on current location
const getApiBaseUrl = () => {
  // If we're on the same origin, use relative URLs (works everywhere)
  return window.location.origin;
};

// Helper function to build full API endpoint URLs
const apiUrl = (endpoint) => {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  // Ensure endpoint starts with /api/
  const apiEndpoint = cleanEndpoint.startsWith('api/') ? `/${cleanEndpoint}` : `/api/${cleanEndpoint}`;
  return `${getApiBaseUrl()}${apiEndpoint}`;
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
  window.API_CONFIG = {
    baseUrl: getApiBaseUrl(),
    apiUrl: apiUrl
  };
}

