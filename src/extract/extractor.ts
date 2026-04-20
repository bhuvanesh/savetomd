import type { CapturedPost } from '@/lib/types';
import { firstMatch, SELECTORS } from './selectors';
import { extractBodyText } from './see-more';
import { detectRepost } from './repost';

const URN_RE = /urn:li:activity:(\d+)/;

function readPostIdFromAttrs(root: Element): string | null {
  for (const attr of SELECTORS.postUrnAttrs) {
    const v = root.getAttribute(attr);
    if (v) {
      const m = v.match(URN_RE);
      if (m) return `urn:li:activity:${m[1]}`;
    }
  }
  return null;
}

function readPostIdFromCommentKey(root: ParentNode): string | null {
  // The replaceableComment_* elements are often siblings of the post root, not descendants.
  // We search: root itself, then root's parent (which covers sibling comment sections).
  const searchScope: ParentNode[] = [root];
  if ((root as Element).parentElement) {
    searchScope.push((root as Element).parentElement as Element);
  }

  for (const scope of searchScope) {
    // First try CSS selector (may fail in environments that choke on parens in attribute values)
    for (const sel of SELECTORS.urnFromCommentKey) {
      try {
        const el = scope.querySelector(sel);
        if (el) {
          const ck = el.getAttribute('componentkey');
          if (ck) {
            const m = ck.match(URN_RE);
            if (m) return `urn:li:activity:${m[1]}`;
          }
        }
      } catch { /* skip — selector may not be supported */ }
    }
    // Fallback: walk all [componentkey] elements and match programmatically.
    // Needed because some DOM engines (e.g., happy-dom) reject attribute selectors
    // whose value contains parentheses.
    try {
      for (const el of scope.querySelectorAll('[componentkey]')) {
        const ck = el.getAttribute('componentkey');
        if (ck && ck.startsWith('replaceableComment_')) {
          const m = ck.match(URN_RE);
          if (m) return `urn:li:activity:${m[1]}`;
        }
      }
    } catch { /* skip */ }
  }
  return null;
}

function readPostIdFromTrackingScope(root: ParentNode): string | null {
  for (const sel of SELECTORS.urnFromTrackingScope) {
    try {
      for (const el of root.querySelectorAll(sel)) {
        const scope = el.getAttribute('data-view-tracking-scope');
        if (scope) {
          const m = scope.match(URN_RE);
          if (m) return `urn:li:activity:${m[1]}`;
        }
      }
    } catch { /* skip */ }
  }
  return null;
}

function readPostIdFromAnchor(root: ParentNode): string | null {
  for (const sel of SELECTORS.permalinkAnchor) {
    try {
      const a = root.querySelector(sel) as HTMLAnchorElement | null;
      const href = a?.getAttribute('href') ?? '';
      const m = href.match(URN_RE) ?? href.match(/activity-(\d+)/);
      if (m) return `urn:li:activity:${m[1]}`;
    } catch { /* skip */ }
  }
  return null;
}

function readPostId(root: Element): string {
  return readPostIdFromAttrs(root)
      ?? readPostIdFromCommentKey(root)
      ?? readPostIdFromTrackingScope(root)
      ?? readPostIdFromAnchor(root)
      ?? 'urn:li:activity:unknown';
}

function stripQuery(url: string): string {
  const q = url.indexOf('?');
  return q >= 0 ? url.slice(0, q) : url;
}

function readAuthor(root: Element): { name: string; url: string; headline?: string } {
  const nameEl = firstMatch(root, 'authorName');
  const linkEl = firstMatch(root, 'authorLink') as HTMLAnchorElement | null;
  const headlineEl = firstMatch(root, 'authorHeadline');
  const name = (nameEl?.textContent ?? '').trim();
  const rawUrl = linkEl?.getAttribute('href') ?? '';
  const url = stripQuery(rawUrl);
  const headline = (headlineEl?.textContent ?? '').trim() || undefined;
  return headline ? { name, url, headline } : { name, url };
}

function canonicalUrl(postId: string, root: Element): string {
  for (const sel of SELECTORS.permalinkAnchor) {
    try {
      const a = root.querySelector(sel) as HTMLAnchorElement | null;
      const href = a?.getAttribute('href') ?? '';
      if (href.startsWith('https://www.linkedin.com/')) return stripQuery(href);
    } catch { /* skip */ }
  }
  const id = postId.split(':').pop() ?? 'unknown';
  return `https://www.linkedin.com/feed/update/urn:li:activity:${id}`;
}

function nowIsoLocal(): string {
  const d = new Date();
  const tzMin = -d.getTimezoneOffset();
  const sign = tzMin >= 0 ? '+' : '-';
  const hh = String(Math.floor(Math.abs(tzMin) / 60)).padStart(2, '0');
  const mm = String(Math.abs(tzMin) % 60).padStart(2, '0');
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${hh}:${mm}`;
}

function parseCount(raw: string | null | undefined): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().replace(/,/g, '').toLowerCase();
  // Accepts forms like "163", "163 reactions", "1,234 comments", "1.2k reposts"
  const m = cleaned.match(/([\d.]+)\s*([km]?)/);
  if (!m) return undefined;
  const n = parseFloat(m[1]!);
  if (!Number.isFinite(n)) return undefined;
  const mult = m[2] === 'k' ? 1000 : m[2] === 'm' ? 1_000_000 : 1;
  return Math.round(n * mult);
}

function readEngagementNewDesign(root: Element): { reactions: number; comments: number; reposts: number } | null {
  // Find span._4aa4390f repeated 3x in order: reactions, comments, reposts.
  // But the LI comments in the replies may also use this class. Scope narrowly:
  // These labels sit in the social activity bar of the specific post.
  const labels = root.querySelectorAll('span._4aa4390f');
  if (labels.length === 0) return null;
  // The first three labels (scoped under the post root) that match "N reactions|comments|reposts" are the counts.
  let r = 0, c = 0, rp = 0;
  let gotR = false, gotC = false, gotRp = false;
  for (const s of labels) {
    const txt = (s.textContent ?? '').trim().toLowerCase();
    if (!gotR && /reaction/.test(txt))   { r  = parseCount(txt) ?? 0; gotR  = true; continue; }
    if (!gotC && /comment/.test(txt))    { c  = parseCount(txt) ?? 0; gotC  = true; continue; }
    if (!gotRp && /repost/.test(txt))    { rp = parseCount(txt) ?? 0; gotRp = true; continue; }
    if (gotR && gotC && gotRp) break;
  }
  if (!gotR && !gotC && !gotRp) return null;
  return { reactions: r, comments: c, reposts: rp };
}

function readEngagementClassic(root: Element): { reactions: number; comments: number; reposts: number } | null {
  const reactionsEl = firstMatch(root, 'reactionsCount');
  const reactionsText = reactionsEl?.getAttribute('aria-label') ?? reactionsEl?.textContent ?? null;
  const commentsEl = firstMatch(root, 'commentsCount');
  const repostsEl = firstMatch(root, 'repostsCount');
  const reactions = parseCount(reactionsText);
  const comments = parseCount(commentsEl?.textContent);
  const reposts = parseCount(repostsEl?.textContent);
  if (reactions === undefined && comments === undefined && reposts === undefined) return null;
  return { reactions: reactions ?? 0, comments: comments ?? 0, reposts: reposts ?? 0 };
}

function readEngagement(root: Element) {
  return readEngagementNewDesign(root) ?? readEngagementClassic(root);
}

function readPostedAt(root: Element): { postedAt?: string; postedAtRaw?: string } {
  // Classic <time datetime> first
  const timeEl = root.querySelector('a.update-components-actor__sub-description-link time') as HTMLTimeElement | null;
  if (timeEl?.dateTime) return { postedAt: timeEl.dateTime.slice(0, 10) };

  // Classic aria-hidden span
  const classicSpan = root.querySelector('.update-components-actor__sub-description span[aria-hidden="true"]')
                      ?? root.querySelector('.update-components-actor__sub-description');
  const classicText = classicSpan?.textContent?.trim() ?? '';
  if (classicText) {
    const clean = classicText.replace(/[•·].*$/, '').trim();
    if (clean) return { postedAtRaw: clean };
  }

  // New design: <p> containing globe SVG; we walk manually because :has() is not supported in happy-dom.
  const ps = root.querySelectorAll('p');
  for (const p of ps) {
    if (p.querySelector('svg#globe-americas-small')) {
      const text = (p.textContent ?? '').trim();
      const clean = text.replace(/[•·].*$/, '').trim();
      if (clean) return { postedAtRaw: clean };
    }
  }

  return {};
}

function readMedia(root: Element) {
  const media: { type: 'image' | 'video' | 'document'; url: string; alt?: string }[] = [];
  const seen = new Set<string>();

  for (const sel of SELECTORS.mediaDocumentImage) {
    try {
      for (const img of root.querySelectorAll<HTMLImageElement>(sel)) {
        const src = img.getAttribute('src') ?? '';
        if (!src || seen.has(src)) continue;
        seen.add(src);
        media.push({ type: 'document', url: src });
      }
    } catch { /* skip */ }
  }
  for (const sel of SELECTORS.mediaImage) {
    try {
      for (const img of root.querySelectorAll<HTMLImageElement>(sel)) {
        const src = img.getAttribute('src') ?? '';
        if (!src || seen.has(src)) continue;
        seen.add(src);
        const alt = img.getAttribute('alt') ?? '';
        media.push(alt ? { type: 'image', url: src, alt } : { type: 'image', url: src });
      }
    } catch { /* skip */ }
  }
  for (const sel of SELECTORS.mediaVideo) {
    try {
      for (const video of root.querySelectorAll<HTMLVideoElement>(sel)) {
        const src = video.getAttribute('src') ?? video.querySelector('source')?.getAttribute('src') ?? '';
        if (!src || seen.has(src)) continue;
        seen.add(src);
        media.push({ type: 'video', url: src });
      }
    } catch { /* skip */ }
  }
  return media.length ? media : undefined;
}

export function extractPost(root: Element): CapturedPost {
  const postId = readPostId(root);
  const url = canonicalUrl(postId, root);
  const author = readAuthor(root);
  const body = extractBodyText(root);
  const engagement = readEngagement(root);
  const { postedAt, postedAtRaw } = readPostedAt(root);
  const media = readMedia(root);
  const repost = detectRepost(root);

  return {
    postId,
    url,
    author,
    body,
    capturedAt: nowIsoLocal(),
    type: repost ? 'repost' : 'post',
    ...(postedAt ? { postedAt } : {}),
    ...(postedAtRaw ? { postedAtRaw } : {}),
    ...(repost?.reposter ? { repostedBy: repost.reposter } : {}),
    ...(engagement ? { engagement } : {}),
    ...(media ? { media } : {}),
    ...(body.length === 0 ? { captureFailed: true } : {}),
  };
}
