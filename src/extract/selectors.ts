// Each key is an array of CSS selectors, tried in order. First match wins.
export const SELECTORS = {
  post: [
    "[role='listitem'][componentkey^='expanded']",
    ".feed-shared-update-v2[data-urn]",
    ".feed-shared-update-v2",
  ],
  // Classic-only
  postUrnAttrs: ['data-urn', 'data-id'],
  // For new-design URN extraction via comment componentkey — used by extractor, not as a selector for finding text
  urnFromCommentKey: [
    "[componentkey^='replaceableComment_urn:li:comment:(urn:li:activity:']",
  ],
  // For new-design URN extraction via data-view-tracking-scope JSON (rare but useful fallback)
  urnFromTrackingScope: [
    '[data-view-tracking-scope]',
  ],
  // Author name text element (covers both designs)
  authorName: [
    // Classic
    ".update-components-actor__title span[dir='ltr'] span[aria-hidden='true']",
    ".update-components-actor__name span[aria-hidden='true']",
    ".update-components-actor__name",
    ".feed-shared-actor__name",
    // New design: the first <p> inside the aria-labelled profile div (deep descendant fine)
    "a[componentkey^='auto-component-'] [aria-label*='Profile'] p",
    // New design company/page author — no "Premium Profile 3rd+" aria-label is present
    // on company posts, so we scope by the /company/ href instead. The first <p> in
    // document order inside the anchor's content is the company name; the subsequent
    // <p> holds the relative-time + globe icon.
    "a[componentkey^='auto-component-'][href*='/company/'] p",
  ],
  authorLink: [
    // Classic
    'a.update-components-actor__meta-link',
    'a.update-components-actor__container-link',
    'a.feed-shared-actor__container',
    'a.update-components-actor__image',
    // New
    "a[componentkey^='auto-component-'][href*='/in/']",
    "a[componentkey^='auto-component-'][href*='/company/']",
  ],
  authorHeadline: [
    // Classic
    ".update-components-actor__description span[aria-hidden='true']",
    '.update-components-actor__description',
    '.feed-shared-actor__description',
  ],
  body: [
    // New design
    "[data-testid='expandable-text-box']",
    // Classic
    '.update-components-text.update-components-update-v2__commentary span[dir="ltr"]',
    '.update-components-text .break-words',
    '.update-components-update-v2__commentary',
    '.feed-shared-update-v2__description .break-words',
    '.feed-shared-text',
  ],
  seeMoreButton: [
    // New design
    "button[data-testid='expandable-text-button']",
    // Classic
    'button.feed-shared-inline-show-more-text__see-more-less-toggle',
    'button.inline-show-more-text__button',
  ],
  postedAt: [
    // Classic with <time>
    'a.update-components-actor__sub-description-link time',
    // Classic aria-hidden span
    ".update-components-actor__sub-description span[aria-hidden='true']",
    '.update-components-actor__sub-description',
    '.feed-shared-actor__sub-description',
    // New design: the <p> containing the globe SVG holds the relative time as its first text
    'p:has(svg[id="globe-americas-small"])',
  ],
  reactionsCount: [
    // Classic: aria-label on the reactions button is the canonical source
    'button[data-reaction-details][aria-label]',
    '.social-details-social-counts__reactions-count',
    '.social-details-social-counts__social-proof-fallback-number',
  ],
  commentsCount: [
    'button[aria-label*="comment" i] span[aria-hidden="true"]',
    'button[aria-label*="comment" i] span',
    '.social-details-social-counts__comments button',
  ],
  repostsCount: [
    'button[aria-label*="repost" i] span[aria-hidden="true"]',
    'button[aria-label*="repost" i] span',
    '.social-details-social-counts__reposts button',
  ],
  // New-design unified engagement label element (reactions/comments/reposts appear in this class repeated 3x in order)
  engagementLabelsNew: [
    'span._4aa4390f',
  ],
  // Indicates a repost in the new design — an <hr role="presentation"> inside the actor header, above the main author block
  repostSeparator: [
    'hr[role="presentation"]',
  ],
  // Reposter banner text: <p> whose trimmed textContent ends with "reposted this"
  repostBannerText: [
    'p',  // extractor scans for the one whose textContent ends with "reposted this"
  ],
  // Classic repost wrapper (older design mini-update, keep as fallback)
  repostWrapper: [
    '.feed-shared-update-v2__update-content-wrapper [data-urn^="urn:li:activity"]',
    '.update-components-mini-update-v2',
  ],
  mediaImage: [
    // New-design feedshare image
    "img[alt='View image'][src*='feedshare']",
    "img[src*='feedshare-shrink']",
    // Classic
    '.update-components-image img',
    '.feed-shared-image img',
  ],
  // Document carousel slides: each rendered slide is an <img src="...feedshare-document-images...">
  // inside a [componentkey^='document-container-'] wrapper. Unloaded slides use a loader <div> with no <img>.
  mediaDocumentImage: [
    "[componentkey^='document-container-'] img[src*='feedshare-document-images']",
    "img[src*='feedshare-document-images']",
  ],
  mediaVideo: [
    '.update-components-video video',
    '.feed-shared-linkedin-video video',
  ],
  permalinkAnchor: [
    'a[href*="/posts/"][href*="activity-"]',
    'a[href*="/feed/update/urn:li:activity"]',
  ],
} as const;

export type SelectorKey = keyof typeof SELECTORS;

export function firstMatch(root: ParentNode, key: SelectorKey): Element | null {
  for (const sel of (SELECTORS[key] as readonly string[])) {
    try {
      const found = root.querySelector(sel);
      if (found) return found;
    } catch {
      // Some selectors (e.g., :has()) may not be supported in happy-dom. Skip and continue.
    }
  }
  return null;
}

export function allMatches(root: ParentNode, key: SelectorKey): Element[] {
  const seen = new Set<Element>();
  for (const sel of (SELECTORS[key] as readonly string[])) {
    try {
      for (const el of root.querySelectorAll(sel)) seen.add(el);
    } catch {
      // Skip unsupported selectors
    }
  }
  return [...seen];
}
