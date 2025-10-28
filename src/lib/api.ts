import { refreshTokens, getAccessToken } from "@/lib/auth";

// Custom fetch wrapper that handles token refresh on 403 responses
export const apiFetch = async (url: string, options: RequestInit = {}) => {
  // Clone options to avoid mutating the original object
  const fetchOptions = { ...options };
  
  // Add authorization header if we have an access token
  const accessToken = getAccessToken();
  if (accessToken) {
    fetchOptions.headers = {
      ...fetchOptions.headers,
      Authorization: `Bearer ${accessToken}`,
    };
  }

  // Make the initial request
  let response = await fetch(url, fetchOptions);

  // If we get a 403, try to refresh the token
  if (response.status === 403) {
    const tokens = await refreshTokens();
    
    if (tokens) {
      // Retry the request with the new access token
      fetchOptions.headers = {
        ...fetchOptions.headers,
        Authorization: `Bearer ${tokens.access}`,
      };
      
      response = await fetch(url, fetchOptions);
    }
  }

  return response;
};

export default apiFetch;