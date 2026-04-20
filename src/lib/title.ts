const SENTENCE_END = /[.!?]/;

export function deriveTitle(body: string): string {
  const s = body.trim();
  if (!s) return '';
  const match = s.match(/^(.*?)([.!?])(\s|$)/);
  const firstSentence = match ? match[1]!.trim() : '';
  if (firstSentence && firstSentence.length < 80) return firstSentence;
  const allWords = s.split(/\s+/);
  if (allWords.length <= 10) return allWords.join(' ');
  return allWords.slice(0, 10).join(' ') + '…';
}

export { SENTENCE_END };
