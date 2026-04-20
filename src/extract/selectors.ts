export const SELECTORS = {
  post: [
    '[data-urn^="urn:li:activity"]',
    '[data-id^="urn:li:activity"]',
    'div.feed-shared-update-v2',
    'article.feed-shared-update-v2',
  ],
  postUrnAttrs: ['data-urn', 'data-id'],
  authorName: [
    '.update-components-actor__name span[aria-hidden="true"]',
    '.update-components-actor__name',
    '.feed-shared-actor__name',
  ],
  authorLink: [
    'a.update-components-actor__meta-link',
    'a.update-components-actor__container-link',
    'a.feed-shared-actor__container',
  ],
  authorHeadline: [
    '.update-components-actor__description',
    '.feed-shared-actor__description',
  ],
  body: [
    '.update-components-text .break-words',
    '.update-components-update-v2__commentary',
    '.feed-shared-update-v2__description .break-words',
    '.feed-shared-text',
  ],
  seeMoreButton: [
    'button.feed-shared-inline-show-more-text__see-more-less-toggle',
    'button.inline-show-more-text__button',
  ],
  postedAt: [
    'a.update-components-actor__sub-description-link time',
    '.update-components-actor__sub-description',
    '.feed-shared-actor__sub-description',
  ],
  reactionsCount: [
    '.social-details-social-counts__reactions-count',
    '.social-details-social-counts__social-proof-fallback-number',
  ],
  commentsCount: [
    'button[aria-label*="comment" i] span',
    '.social-details-social-counts__comments button',
  ],
  repostsCount: [
    'button[aria-label*="repost" i] span',
    '.social-details-social-counts__reposts button',
  ],
  repostWrapper: [
    '.feed-shared-update-v2__update-content-wrapper [data-urn^="urn:li:activity"]',
    '.update-components-mini-update-v2',
  ],
  mediaImage: [
    '.update-components-image img',
    '.feed-shared-image img',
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
  for (const sel of SELECTORS[key] as readonly string[]) {
    const found = root.querySelector(sel);
    if (found) return found;
  }
  return null;
}

export function allMatches(root: ParentNode, key: SelectorKey): Element[] {
  const seen = new Set<Element>();
  for (const sel of SELECTORS[key] as readonly string[]) {
    for (const el of root.querySelectorAll(sel)) seen.add(el);
  }
  return [...seen];
}
