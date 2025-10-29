// Utility functions for authentication and token management

// Use environment variable for base URL, with fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8088";

// Refresh tokens when access token expires
export const refreshTokens = async (): Promise<{ access: string; refresh: string } | null> => {
  const refreshToken = localStorage.getItem("refreshToken");
  
  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/api/token/refresh/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    });

    if (!response.ok) {
      // Clear tokens if refresh fails
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("userFullName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userPhone");
      return null;
    }

    const data = await response.json();
    
    // Update tokens in localStorage
    localStorage.setItem("refreshToken", data.refresh);
    localStorage.setItem("accessToken", data.access);
    
    return {
      access: data.access,
      refresh: data.refresh,
    };
  } catch (error) {
    console.error("Token refresh error:", error);
    // Clear tokens on error
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userFullName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userPhone");
    return null;
  }
};

// Perform logout with API call
export const apiLogout = async (): Promise<boolean> => {
  const refreshToken = localStorage.getItem("refreshToken");
  const accessToken = localStorage.getItem("accessToken");
  
  if (!refreshToken || !accessToken) {
    // If we don't have tokens, just clean up local storage
    logout();
    return true;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/api/logout/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    });

    // Regardless of the response, clear local tokens
    logout();
    return response.ok;
  } catch (error) {
    console.error("Logout error:", error);
    // Still clear local tokens even if API call fails
    logout();
    return false;
  }
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  const accessToken = localStorage.getItem("accessToken");
  return !!accessToken;
};

// Get access token
export const getAccessToken = (): string | null => {
  return localStorage.getItem("accessToken");
};

// Logout user (clear all stored data)
export const logout = (): void => {
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userPhone");
};