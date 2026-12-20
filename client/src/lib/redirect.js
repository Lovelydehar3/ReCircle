const FALLBACK_PATH = '/home';

// Only allow same-origin absolute paths after login.
// Reject protocol-relative ("//evil.com"), backslash tricks ("/\\evil.com") and control characters.
export function getSafeRedirectPath(value, fallback = FALLBACK_PATH) {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  if (value.includes('\\')) return fallback;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 0x20 || code === 0x7f) return fallback;
  }
  return value;
}
