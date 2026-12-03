const DEFAULT_API_BASE = import.meta.env.VITE_API_URL || '/api';

let authTokenMemory = null;

export function setAuthToken(token) {
  authTokenMemory = token || null;
}

export function getAuthToken() {
  return authTokenMemory;
}

export function clearAuthToken() {
  authTokenMemory = null;
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, isFormData = false, headers = {} } = options;
  const url = `${DEFAULT_API_BASE}${endpoint}`;

  const requestHeaders = { ...headers };
  if (!isFormData) {
    requestHeaders['Content-Type'] = 'application/json';
  }
  if (authTokenMemory) {
    requestHeaders.Authorization = `Bearer ${authTokenMemory}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new Error(
      'Unable to reach the backend server. Please make sure the backend is running.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : null;

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
