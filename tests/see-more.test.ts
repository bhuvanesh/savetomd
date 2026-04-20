import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { extractBodyText } from '@/extract/see-more';

function loadRoot(name: string): Element {
  const html = readFileSync(resolve(__dirname, 'fixtures', name), 'utf8');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // Some fixtures have multiple wrapper divs; the post root per our selectors.ts
  return doc.querySelector('[role="listitem"][componentkey^="expanded"]')
      ?? doc.querySelector('.feed-shared-update-v2[data-urn]')
      ?? doc.body.firstElementChild as Element;
}

describe('extractBodyText', () => {
  it('reads full text from a new-design feed post', () => {
    const text = extractBodyText(loadRoot('post-feed.html'));
    expect(text.length).toBeGreaterThan(40);
    expect(text).not.toMatch(/…more$/);
    expect(text).not.toMatch(/\.\.\.more$/);
    expect(text).not.toMatch(/see more$/i);
  });

  it('reads full text from a new-design truncated post (without clicking the button)', () => {
    const text = extractBodyText(loadRoot('post-truncated.html'));
    expect(text.length).toBeGreaterThan(200);
    expect(text).not.toMatch(/…more$/);
    expect(text).not.toMatch(/see more$/i);
  });

  it('reads full text from a classic single-post page', () => {
    const text = extractBodyText(loadRoot('post-single.html'));
    expect(text.length).toBeGreaterThan(40);
    expect(text).not.toMatch(/…see more$/i);
  });

  it('reads body from a classic profile-activity fragment', () => {
    // Profile-activity fragment has no componentkey root; use first child
    const text = extractBodyText(loadRoot('post-profile-activity.html'));
    expect(text.length).toBeGreaterThan(20);
  });

  it('returns empty string when body selector finds nothing', () => {
    const doc = new DOMParser().parseFromString('<div>not a post</div>', 'text/html');
    expect(extractBodyText(doc.body)).toBe('');
  });
});
