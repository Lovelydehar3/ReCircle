export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

const TOKEN_KEY = 'recircle_token';

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (for example in private mode); the in-memory session still works.
  }
}

function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore blocked storage.
  }
}

export function getToken() {
  return readStorage(TOKEN_KEY);
}

export function setToken(token) {
  writeStorage(TOKEN_KEY, token);
}

export function clearToken() {
  removeStorage(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, status, { code = 'REQUEST_FAILED', errors } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (errors) this.errors = errors;
  }
}

let authFailureHandler = null;

export function setAuthFailureHandler(handler) {
  authFailureHandler = handler;
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const token = getToken();

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0, {
      code: 'NETWORK_ERROR',
    });
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const code = typeof data?.code === 'string' ? data.code : 'REQUEST_FAILED';

    // Only an expired/invalid session (401) or a ban ends the local session.
    // Other 403 responses (for example "not allowed") leave the user logged in.
    if (token && (response.status === 401 || code === 'ACCOUNT_BANNED')) {
      authFailureHandler?.({ status: response.status, code, message: data?.message });
    }

    throw new ApiError(
      (data && data.message) || `Request failed (${response.status})`,
      response.status,
      { code, errors: Array.isArray(data?.errors) ? data.errors : undefined },
    );
  }

  return data;
}
