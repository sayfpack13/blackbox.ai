const API_BASE_URL = 'http://localhost:3001/api';

// Token management
const TOKEN_KEY = 'blackbox_ai_admin_token';

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// Helper function to make authenticated requests
const authFetch = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers
  };
  
  const response = await fetch(url, {
    ...options,
    headers
  });
  
  // If token is invalid/expired, remove it
  if (response.status === 401) {
    removeToken();
  }
  
  return response;
};

export const checkApiStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/config/status`);
    return await response.json();
  } catch (error) {
    console.error('API status check failed:', error);
    return { configured: false };
  }
};

// Login with password and get JWT token
export const loginAdmin = async (password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  const data = await response.json();
  
  if (data.success && data.token) {
    setToken(data.token);
  }
  
  return data;
};

// Verify current token is still valid
export const verifyToken = async () => {
  const token = getToken();
  if (!token) return { valid: false };
  
  const response = await authFetch(`${API_BASE_URL}/auth/verify`);
  return await response.json();
};

// Logout
export const logoutAdmin = async () => {
  removeToken();
  return { success: true };
};

// Get configuration (requires JWT)
export const getConfig = async () => {
  const response = await authFetch(`${API_BASE_URL}/config/get`);
  return await response.json();
};

// Update configuration (requires JWT)
export const updateConfig = async (config) => {
  const response = await authFetch(`${API_BASE_URL}/config/update`, {
    method: 'POST',
    body: JSON.stringify(config)
  });
  return await response.json();
};

// Legacy functions for backwards compatibility
export const verifyAdmin = loginAdmin;

export const sendChatMessage = async (messages, model, options = {}) => {
  const response = await fetch(`${API_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      model,
      ...options
    })
  });
  return await response.json();
};

export const generateImage = async (prompt, model, options = {}) => {
  const response = await fetch(`${API_BASE_URL}/image/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      model,
      ...options
    })
  });
  return await response.json();
};

export const generateVideo = async (prompt, model, options = {}) => {
  const response = await fetch(`${API_BASE_URL}/video/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      model,
      ...options
    })
  });
  return await response.json();
};

export const getModels = async () => {
  const response = await fetch(`${API_BASE_URL}/chat/models`);
  return await response.json();
};
