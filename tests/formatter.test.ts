import { describe, expect, it } from 'vitest';
import { formatMarkdown } from '@/lib/formatter';
import type { CapturedPost } from '@/lib/types';

const base: CapturedPost = {
  postId: 'urn:li:activity:7123456789',
  url: 'https://www.linkedin.com/posts/paulgraham_activity-7123456789',
  author: { name: 'Paul Graham', url: 'https://www.linkedin.com/in/paulgraham/' },
  body: 'The best startup ideas seem like bad ideas at first.\n\nThe trick is distinguishing good bad ideas from bad bad ideas.',
  postedAt: '2026-04-18',
  capturedAt: '2026-04-20T14:32:11+05:30',
  type: 'post',
  engagement: { reactions: 2341, comments: 187, reposts: 94 },
};

describe('formatMarkdown', () => {
  it('renders frontmatter + title + body + engagement footer for happy path', () => {
    const out = formatMarkdown(base, { includeEngagement: true });
    expect(out).toContain('---\n');
    expect(out).toContain('author: Paul Graham\n');
    expect(out).toContain('author_url: https://www.linkedin.com/in/paulgraham/\n');
    expect(out).toContain('url: https://www.linkedin.com/posts/paulgraham_activity-7123456789\n');
    expect(out).toContain('captured: 2026-04-20T14:32:11+05:30\n');
    expect(out).toContain('posted: 2026-04-18\n');
    expect(out).toContain('type: post\n');
    expect(out).toContain('tags: []\n');
    expect(out).toContain('# The best startup ideas seem like bad ideas at first');
    expect(out).toContain('The trick is distinguishing good bad ideas from bad bad ideas.');
    expect(out).toContain('---\n\n**Engagement at capture**: 2,341 reactions · 187 comments · 94 reposts');
  });

  it('omits engagement footer when includeEngagement is false', () => {
    const out = formatMarkdown(base, { includeEngagement: false });
    expect(out).not.toContain('Engagement at capture');
  });

  it('omits engagement footer when engagement is absent', () => {
    const { engagement: _e, ...noEng } = base;
    const out = formatMarkdown(noEng, { includeEngagement: true });
    expect(out).not.toContain('Engagement at capture');
  });

  it('escapes YAML quoting for authors with colons', () => {
    const post = { ...base, author: { ...base.author, name: 'Dr. Who: A Story' } };
    const out = formatMarkdown(post, { includeEngagement: false });
    expect(out).toContain('author: "Dr. Who: A Story"\n');
  });

  it('includes reposted_by when type=repost', () => {
    const post: CapturedPost = {
      ...base,
      type: 'repost',
      repostedBy: { name: 'Jane Smith', url: 'https://www.linkedin.com/in/janesmith/' },
    };
    const out = formatMarkdown(post, { includeEngagement: false });
    expect(out).toContain('type: repost\n');
    expect(out).toContain('reposted_by: Jane Smith\n');
    expect(out).toContain('reposted_by_url: https://www.linkedin.com/in/janesmith/\n');
  });

  it('marks capture_failed in frontmatter and skips body when set', () => {
    const post: CapturedPost = { ...base, captureFailed: true, body: '' };
    const out = formatMarkdown(post, { includeEngagement: false });
    expect(out).toContain('capture_failed: true\n');
    expect(out).not.toContain('# ');
  });

  it('emits media URLs in frontmatter when present', () => {
    const post: CapturedPost = {
      ...base,
      media: [
        { type: 'image', url: 'https://cdn.li/a.jpg', alt: 'chart' },
        { type: 'video', url: 'https://cdn.li/b.mp4' },
      ],
    };
    const out = formatMarkdown(post, { includeEngagement: false });
    expect(out).toContain('media:\n  - type: image\n    url: https://cdn.li/a.jpg\n    alt: chart\n');
    expect(out).toContain('  - type: video\n    url: https://cdn.li/b.mp4\n');
  });

  it('preserves blank lines between paragraphs in body', () => {
    const out = formatMarkdown(base, { includeEngagement: false });
    expect(out).toMatch(/first\.\n\nThe trick/);
  });

  it('no trailing SaveToMD watermark (spec §4.2)', () => {
    const out = formatMarkdown(base, { includeEngagement: true });
    expect(out.toLowerCase()).not.toContain('savetomd');
    expect(out.toLowerCase()).not.toContain('captured with');
  });
});
