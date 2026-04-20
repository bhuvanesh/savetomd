import type { CapturedPost } from '@/lib/types';
import { firstMatch, SELECTORS } from './selectors';
import { extractBodyText } from './see-more';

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

export function extractPost(root: Element): CapturedPost {
  const postId = readPostId(root);
  const url = canonicalUrl(postId, root);
  const author = readAuthor(root);
  const body = extractBodyText(root);
  return {
    postId,
    url,
    author,
    body,
    capturedAt: nowIsoLocal(),
    type: 'post',
    ...(body.length === 0 ? { captureFailed: true } : {}),
  };
}
