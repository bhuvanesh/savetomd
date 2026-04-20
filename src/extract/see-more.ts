import { SELECTORS } from './selectors';

const TRAIL_PATTERNS: RegExp[] = [
  /\s*…\s*more\s*$/i,        // new design: "…more"
  /\s*…\s*see\s+more\s*$/i,  // classic: "…see more"
  /\s*\.{3}\s*more\s*$/i,
  /\s*\.{3}\s*see\s+more\s*$/i,
];

export function extractBodyText(root: Element | ParentNode): string {
  // Find the body container using the SELECTORS.body fallback chain.
  let container: Element | null = null;
  for (const sel of SELECTORS.body) {
    try {
      const found = (root as ParentNode).querySelector(sel);
      if (found) { container = found as Element; break; }
    } catch {
      // unsupported selector in happy-dom — skip
    }
  }
  if (!container) return '';

  // Clone so we don't mutate the page. We're going to remove the see-more buttons
  // from the clone so they don't pollute the textContent.
  const clone = container.cloneNode(true) as Element;

  // Strip see-more button UI from the clone (both designs). It's been reported that
  // the new-design button element is a descendant of the expandable-text-box span itself.
  for (const sel of SELECTORS.seeMoreButton) {
    try {
      clone.querySelectorAll(sel).forEach((b) => b.remove());
    } catch {
      // skip
    }
  }

  // Classic-design "…" ellipsis dot placeholder before the see-more toggle
  clone.querySelectorAll('.feed-shared-inline-show-more-text__dot-dot-dot').forEach((e) => e.remove());

  // Preserve paragraph structure: <br> becomes newline.
  clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));

  // Insert blank lines after block-level elements. We do this by appending a
  // trailing newline pair to certain wrappers before reading textContent.
  clone.querySelectorAll('p, div').forEach((el) => {
    if (el.nextSibling) el.append(document.createTextNode('\n\n'));
  });

  let raw = (clone.textContent ?? '').replace(/\u00a0/g, ' ');
  raw = raw.replace(/[ \t]+\n/g, '\n');
  raw = raw.replace(/\n{3,}/g, '\n\n');
  raw = raw.trim();
  for (const pat of TRAIL_PATTERNS) raw = raw.replace(pat, '').trim();
  return raw;
}
