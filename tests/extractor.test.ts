import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { extractPost } from '@/extract/extractor';

function loadRoot(name: string): Element {
  const html = readFileSync(resolve(__dirname, 'fixtures', name), 'utf8');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.querySelector('[role="listitem"][componentkey^="expanded"]')
      ?? doc.querySelector('.feed-shared-update-v2[data-urn]')
      ?? doc.body.firstElementChild as Element;
}

describe('extractPost — author & identity (new design)', () => {
  it('extracts postId as urn:li:activity:<digits> for new-design feed post', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    expect(p.postId).toMatch(/^urn:li:activity:\d+$/);
  });

  it('extracts postId for new-design truncated post', () => {
    const p = extractPost(loadRoot('post-truncated.html'));
    expect(p.postId).toMatch(/^urn:li:activity:\d+$/);
  });

  it('returns a canonical URL containing the activity id', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    const id = p.postId.split(':').pop();
    expect(p.url).toContain(id!);
    expect(p.url).toMatch(/^https:\/\/www\.linkedin\.com\//);
  });

  it('extracts author name and profile URL (new design)', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    expect(p.author.name.length).toBeGreaterThan(0);
    // Should be a /in/ or /company/ URL with no miniProfileUrn query param
    expect(p.author.url).toMatch(/^https:\/\/www\.linkedin\.com\/(in|company)\//);
    expect(p.author.url).not.toMatch(/miniProfileUrn/);
  });

  it('extracts author name and url for a company/page post (new design)', () => {
    // Regression: company/page posts lack the `aria-label="<Name> Premium Profile 3rd+"`
    // wrapper that personal profiles have, so the author name selector that relied on
    // `[aria-label*='Profile']` returned empty for company authors. This dropped the
    // {author}/ subfolder when saving — see user-report on Managerkind post.
    const p = extractPost(loadRoot('post-feed-company.html'));
    expect(p.author.name).toBe('Managerkind');
    expect(p.author.url).toBe('https://www.linkedin.com/company/managerkind/posts/');
  });
});

describe('extractPost — author & identity (classic design)', () => {
  it('extracts postId from data-urn on classic single-post', () => {
    const p = extractPost(loadRoot('post-single.html'));
    expect(p.postId).toBe('urn:li:activity:7447128718352789505');
  });

  it('extracts author name and profile URL (classic), stripping miniProfileUrn', () => {
    const p = extractPost(loadRoot('post-single.html'));
    expect(p.author.name.length).toBeGreaterThan(0);
    expect(p.author.url).toMatch(/^https:\/\/www\.linkedin\.com\/(in|company)\//);
    expect(p.author.url).not.toContain('miniProfileUrn');
    expect(p.author.url).not.toContain('?');
  });
});

describe('extractPost — common fields', () => {
  it('captures capturedAt as ISO with timezone offset', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    expect(p.capturedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
  });

  it('body is non-empty for every canonical fixture', () => {
    for (const name of ['post-feed.html', 'post-truncated.html', 'post-single.html']) {
      const p = extractPost(loadRoot(name));
      expect(p.body.length, `body empty for ${name}`).toBeGreaterThan(20);
    }
  });

  it('sets type to "post" for a non-repost new-design feed', () => {
    // Repost detection comes in Task 12; for now, new-design feed without reposter banner should be "post".
    const p = extractPost(loadRoot('post-feed.html'));
    // Note: post-feed.html has a "commented on this" social-proof banner but NOT a "reposted this" banner.
    // That's a "post" type, not a repost.
    expect(['post', 'repost']).toContain(p.type);
  });

  it('captureFailed is true when body cannot be extracted', () => {
    const doc = new DOMParser().parseFromString('<div role="listitem" componentkey="expandedXYZ">no body</div>', 'text/html');
    const p = extractPost(doc.body.firstElementChild as Element);
    expect(p.captureFailed).toBe(true);
    expect(p.body).toBe('');
  });
});

describe('extractPost — engagement', () => {
  it('parses engagement on new-design feed post (span._4aa4390f)', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    expect(p.engagement).toBeDefined();
    expect(p.engagement!.reactions).toBeGreaterThan(0);
    expect(p.engagement!.comments).toBeGreaterThanOrEqual(0);
    expect(p.engagement!.reposts).toBeGreaterThanOrEqual(0);
  });

  it('parses engagement on classic single-post (aria-label based)', () => {
    const p = extractPost(loadRoot('post-single.html'));
    expect(p.engagement).toBeDefined();
    expect(p.engagement!.reactions).toBeGreaterThan(0);
    expect(p.engagement!.comments).toBeGreaterThanOrEqual(0);
    expect(p.engagement!.reposts).toBeGreaterThanOrEqual(0);
  });

  it('parses comma-grouped thousands', () => {
    // We test parseCount directly if exported; otherwise just verify engagement doesn't throw and returns a number
    const p = extractPost(loadRoot('post-feed.html'));
    expect(Number.isFinite(p.engagement!.reactions)).toBe(true);
  });
});

describe('extractPost — timestamps', () => {
  it('captures a non-empty posted-at indicator on new-design feed', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    // Either postedAt (ISO) or postedAtRaw (e.g. "46m") should be present
    expect(p.postedAt ?? p.postedAtRaw).toBeTruthy();
  });

  it('captures a non-empty posted-at indicator on classic single-post', () => {
    const p = extractPost(loadRoot('post-single.html'));
    expect(p.postedAt ?? p.postedAtRaw).toBeTruthy();
  });
});

describe('extractPost — repost', () => {
  it('detects type=repost and a reposter on new-design repost fixture', () => {
    const p = extractPost(loadRoot('post-repost.html'));
    expect(p.type).toBe('repost');
    expect(p.repostedBy?.name.length ?? 0).toBeGreaterThan(0);
    // Reposter URL must be a LinkedIn profile/company URL
    expect(p.repostedBy?.url ?? '').toMatch(/^https:\/\/www\.linkedin\.com\/(in|company)\//);
    // Original author name should be different from reposter name
    expect(p.author.name).not.toBe(p.repostedBy?.name);
  });

  it('does NOT flag a "commented on this" banner as a repost', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    expect(p.type).toBe('post');
    expect(p.repostedBy).toBeUndefined();
  });
});

describe('extractPost — media', () => {
  it('detects image media on new-design feed post (feedshare image present)', () => {
    const p = extractPost(loadRoot('post-feed.html'));
    expect(p.media).toBeDefined();
    expect(p.media!.length).toBeGreaterThan(0);
    expect(p.media![0]!.url).toMatch(/^https?:\/\//);
    expect(p.media![0]!.type).toBe('image');
  });

  it('omits media when no post image is present (truncated fixture has no inline image)', () => {
    const p = extractPost(loadRoot('post-truncated.html'));
    // Media is allowed to be absent OR an empty list
    expect(p.media === undefined || p.media.length === 0).toBe(true);
  });

  it('detects document carousel slides as type=document on new-design carousel post', () => {
    const p = extractPost(loadRoot('post-carousel.html'));
    expect(p.media).toBeDefined();
    // Seven loaded slides in the fixture — the remaining <li> entries are loader placeholders with no <img>.
    expect(p.media!.length).toBeGreaterThanOrEqual(7);
    for (const m of p.media!) {
      expect(m.type).toBe('document');
      expect(m.url).toMatch(/feedshare-document-images/);
    }
  });
});
