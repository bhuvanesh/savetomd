import type { CapturedPost } from './types';
import { deriveTitle } from './title';

export interface FormatOptions {
  includeEngagement: boolean;
}

function yamlString(v: string): string {
  // Quote if the value contains any YAML-meta-meaningful chars or leading/trailing whitespace.
  if (/[:#\[\]\{\}&*!|>'"%@`,?\-]/.test(v) || /^\s|\s$/.test(v)) {
    return `"${v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return v;
}

function fmtNum(n: number): string {
  return n.toLocaleString('en-US');
}

export function formatMarkdown(post: CapturedPost, opts: FormatOptions): string {
  const lines: string[] = ['---'];
  lines.push(`author: ${yamlString(post.author.name)}`);
  lines.push(`author_url: ${post.author.url}`);
  lines.push(`url: ${post.url}`);
  lines.push(`captured: ${post.capturedAt}`);
  if (post.postedAt) lines.push(`posted: ${post.postedAt}`);
  else if (post.postedAtRaw) lines.push(`posted_raw: ${yamlString(post.postedAtRaw)}`);
  lines.push(`type: ${post.type}`);
  if (post.type === 'repost' && post.repostedBy) {
    lines.push(`reposted_by: ${yamlString(post.repostedBy.name)}`);
    lines.push(`reposted_by_url: ${post.repostedBy.url}`);
  }
  if (post.captureFailed) lines.push('capture_failed: true');
  if (post.media && post.media.length) {
    lines.push('media:');
    for (const m of post.media) {
      lines.push(`  - type: ${m.type}`);
      lines.push(`    url: ${m.url}`);
      if (m.alt) lines.push(`    alt: ${yamlString(m.alt)}`);
    }
  }
  lines.push('tags: []');
  lines.push('---');
  lines.push('');

  if (!post.captureFailed && post.body) {
    const title = deriveTitle(post.body);
    if (title) {
      lines.push(`# ${title}`);
      lines.push('');
    }
    lines.push(post.body.trim());
    lines.push('');
  }

  if (opts.includeEngagement && post.engagement) {
    const e = post.engagement;
    lines.push('---');
    lines.push('');
    lines.push(
      `**Engagement at capture**: ${fmtNum(e.reactions)} reactions · ${fmtNum(e.comments)} comments · ${fmtNum(e.reposts)} reposts`,
    );
    lines.push('');
  }

  return lines.join('\n');
}
