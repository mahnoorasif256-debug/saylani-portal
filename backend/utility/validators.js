export function asSafeString(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function parseKeywordsInput(raw) {
  if (Array.isArray(raw)) {
    return raw
      .filter((k) => typeof k === 'string')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 15);
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return parseKeywordsInput(parsed);
      } catch {
        // Fallback to comma split
      }
    }
    return trimmed
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 15);
  }

  return [];
}
