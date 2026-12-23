const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getToken() {
  return localStorage.getItem('eventsphere_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('eventsphere_token', token);
  } else {
    localStorage.removeItem('eventsphere_token');
  }
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (response.status === 401 && token && !options.skipAuthReset) {
    setToken(null);
    if (unauthorizedHandler) {
      unauthorizedHandler(data?.message || 'Session expired. Please sign in again.');
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
