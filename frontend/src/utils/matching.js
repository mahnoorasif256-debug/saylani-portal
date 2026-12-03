const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'near',
  'from',
  'this',
  'that',
  'have',
  'was',
  'are',
  'lost',
  'found',
  'item',
  'campus',
  'room',
  'lab',
  'saylani',
]);

export function tokenizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));
}

export function extractKeywords(item) {
  const tokens = new Set();
  (item.keywords || []).forEach((kw) => {
    tokenizeText(kw).forEach((t) => tokens.add(t));
  });
  tokenizeText(item.title).forEach((t) => tokens.add(t));
  if (item.category && !STOP_WORDS.has(item.category.toLowerCase())) {
    tokens.add(item.category.toLowerCase());
  }
  return tokens;
}

export function findPotentialMatches(target, allItems) {
  if (target.status === 'Found') {
    return [];
  }

  const targetTokens = extractKeywords(target);
  const matches = [];

  for (const candidate of allItems) {
    if (candidate.id === target.id) continue;
    if (candidate.type === target.type) continue;
    if (candidate.status === 'Found') continue;

    const candidateTokens = extractKeywords(candidate);
    const shared = [];

    targetTokens.forEach((token) => {
      if (candidateTokens.has(token)) {
        shared.push(token);
      }
    });

    if (shared.length > 0) {
      matches.push({
        matchedItem: candidate,
        sharedKeywords: shared,
      });
    }
  }

  return matches.sort((a, b) => b.sharedKeywords.length - a.sharedKeywords.length);
}

export function formatRelativeDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate || '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
