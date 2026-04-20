import { describe, expect, it } from 'vitest';
import { deriveTitle } from '@/lib/title';

describe('deriveTitle', () => {
  it('uses first sentence when under 80 chars', () => {
    expect(deriveTitle('The best startup ideas seem like bad ideas. More body here.'))
      .toBe('The best startup ideas seem like bad ideas');
  });
  it('falls back to first 10 words + ellipsis when first sentence is long', () => {
    const body =
      'The best startup ideas seem like bad ideas at first because if they seemed like good ideas someone would already be doing them which is the whole point';
    expect(deriveTitle(body)).toBe('The best startup ideas seem like bad ideas at first…');
  });
  it('handles single-sentence short post without trailing period', () => {
    expect(deriveTitle('Shipping beats perfection')).toBe('Shipping beats perfection');
  });
  it('strips leading/trailing whitespace', () => {
    expect(deriveTitle('  Hello world.  Second.  ')).toBe('Hello world');
  });
  it('uses first 10 words for bodies with no sentence punctuation', () => {
    const body = 'one two three four five six seven eight nine ten eleven twelve';
    expect(deriveTitle(body)).toBe('one two three four five six seven eight nine ten…');
  });
  it('returns empty string for empty body', () => {
    expect(deriveTitle('')).toBe('');
  });
  it('treats ! and ? as sentence terminators', () => {
    expect(deriveTitle('What if it works? Then we win.')).toBe('What if it works');
  });
});
