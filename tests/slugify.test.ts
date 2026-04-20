import { describe, expect, it } from 'vitest';
import { slugify } from '@/lib/slugify';

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Paul Graham')).toBe('paul-graham');
  });
  it('strips punctuation', () => {
    expect(slugify('It\'s "fine", really!')).toBe('its-fine-really');
  });
  it('collapses repeated whitespace and hyphens', () => {
    expect(slugify('  hello   --  world  ')).toBe('hello-world');
  });
  it('transliterates common accented latin', () => {
    expect(slugify('Ángel Muñoz')).toBe('angel-munoz');
  });
  it('drops non-latin script gracefully to empty', () => {
    expect(slugify('日本語')).toBe('');
  });
  it('truncates to maxLen at word boundary', () => {
    const input = 'the best startup ideas seem like bad ideas at first glance';
    expect(slugify(input, { maxLen: 30 })).toBe('the-best-startup-ideas-seem');
  });
  it('returns empty string for empty input', () => {
    expect(slugify('')).toBe('');
  });
});
