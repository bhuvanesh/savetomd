import { describe, expect, it } from 'vitest';
import { resolveFilename } from '@/lib/filename';
import type { CapturedPost } from '@/lib/types';

const base: CapturedPost = {
  postId: 'urn:li:activity:7123456789',
  url: 'https://www.linkedin.com/posts/paulgraham_activity-7123456789',
  author: { name: 'Paul Graham', url: 'https://www.linkedin.com/in/paulgraham/' },
  body: 'The best startup ideas seem like bad ideas at first. More here.',
  capturedAt: '2026-04-20T14:32:11+05:30',
  type: 'post',
};

describe('resolveFilename', () => {
  it('substitutes {date} {author} {slug}', () => {
    const r = resolveFilename('{date}-{author}-{slug}', base);
    expect(r).toBe('2026-04-20-paul-graham-the-best-startup-ideas-seem-like-bad-ideas-at-first.md');
  });
  it('supports {post-id}', () => {
    expect(resolveFilename('{date}-{post-id}', base)).toBe('2026-04-20-urn-li-activity-7123456789.md');
  });
  it('appends .md if not present', () => {
    expect(resolveFilename('{slug}', base).endsWith('.md')).toBe(true);
  });
  it('does not double-append .md', () => {
    expect(resolveFilename('{slug}.md', base).endsWith('.md.md')).toBe(false);
  });
  it('strips unknown tokens but keeps literals', () => {
    expect(resolveFilename('linkedin/{date}-{unknown}-{author}', base))
      .toBe('linkedin/2026-04-20--paul-graham.md');
  });
  it('replaces filesystem-hostile characters', () => {
    const hostile = { ...base, author: { ...base.author, name: 'A/B:C*D?E' } };
    expect(resolveFilename('{author}', hostile)).toBe('a-b-c-d-e.md');
  });
  it('caps final length at 200 chars before extension', () => {
    const long = { ...base, body: 'x'.repeat(500) };
    const out = resolveFilename('{slug}', long);
    expect(out.length).toBeLessThanOrEqual(203);
  });
});
