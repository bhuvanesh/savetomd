import type { CapturedPost } from './types';
import { slugify } from './slugify';
import { deriveTitle } from './title';

const MAX_LEN = 200;

function dateYmd(iso: string): string {
  return iso.slice(0, 10);
}

function cleanId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
}

/**
 * Replaces filesystem-hostile chars with spaces so that slugify can
 * collapse them into hyphens between the real word characters.
 */
function sanitizeForSlug(input: string): string {
  return input.replace(/[\\/:*?"<>|]/g, ' ');
}

export function resolveFilename(template: string, post: CapturedPost): string {
  const title = deriveTitle(post.body).replace(/…$/, '');
  const tokens: Record<string, string> = {
    date: dateYmd(post.capturedAt),
    author: slugify(sanitizeForSlug(post.author.name), { maxLen: 40 }),
    slug: slugify(title, { maxLen: 80 }),
    'post-id': cleanId(post.postId),
  };

  // Substitute known tokens; unknown tokens become empty string (preserving surrounding literals).
  let name = template.replace(/\{([a-z-]+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key]! : '');

  // Replace any remaining filesystem-hostile characters with hyphens (e.g. in literal path parts).
  // We do NOT collapse runs of hyphens — test 5 expects the double hyphen that results from an
  // empty token between two literal hyphens to be preserved.
  name = name.replace(/[\\:*?"<>|]/g, '-');

  // Strip .md suffix before we apply length cap, then re-add it exactly once.
  if (name.toLowerCase().endsWith('.md')) name = name.slice(0, -3);
  if (name.length > MAX_LEN) name = name.slice(0, MAX_LEN).replace(/-+$/, '');

  return name + '.md';
}
