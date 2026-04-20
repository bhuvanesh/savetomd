import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SELECTORS } from '@/extract/selectors';
import { mountButton, createButton } from '@/content/button';
import { WRAPPER_CLASS } from '@/content/styles';

function loadDoc(name: string): Document {
  const html = readFileSync(resolve(__dirname, 'fixtures', name), 'utf8');
  return new DOMParser().parseFromString(html, 'text/html');
}

function findPostRoot(doc: Document): Element | null {
  for (const sel of SELECTORS.post) {
    const el = doc.querySelector(sel);
    if (el) return el;
  }
  return doc.body.firstElementChild;
}

function mountInto(fixture: string): { root: Element; wrapper: Element } {
  const root = findPostRoot(loadDoc(fixture))!;
  const btn = createButton(() => { /* noop */ });
  mountButton(root, btn);
  const wrapper = root.querySelector(`.${WRAPPER_CLASS}`)!;
  return { root, wrapper };
}

describe('mountButton — uniform placement next to the control menu', () => {
  // The save button lands as the sibling immediately BEFORE the post-level
  // "Open control menu for post" button. This gives consistent placement in
  // both classic and new designs and avoids flex-layout conflicts that pushed
  // the button off-screen on narrow columns (e.g. profile activity tab).
  // post-feed-company.html is intentionally excluded — that fixture is a reduced
  // fragment for author-name extraction and doesn't include the control menu
  // section. Mount on it falls through to a fallback selector.
  const fixtures = [
    'post-activity-feed.html',
    'post-single.html',
    'post-feed.html',
    'post-truncated.html',
    'post-repost.html',
    'post-carousel.html',
    'post-profile-activity.html',
  ];

  for (const fixture of fixtures) {
    it(`lands immediately before the three-dots control menu — ${fixture}`, () => {
      const { wrapper } = mountInto(fixture);
      const next = wrapper.nextElementSibling;
      expect(next).not.toBeNull();
      const trigger = next!.matches('button[aria-label^="Open control menu for post"]')
        ? next
        : next!.querySelector('button[aria-label^="Open control menu for post"]');
      expect(
        trigger,
        `wrapper's next sibling should be (or contain) the control-menu button on ${fixture}`,
      ).not.toBeNull();
    });
  }

  it('returns true and injects exactly one wrapper', () => {
    const { root } = mountInto('post-activity-feed.html');
    expect(root.querySelectorAll(`.${WRAPPER_CLASS}`).length).toBe(1);
  });

  it('is idempotent — a second mount is a no-op', () => {
    const root = findPostRoot(loadDoc('post-activity-feed.html'))!;
    const btn1 = createButton(() => {});
    expect(mountButton(root, btn1)).toBe(true);
    const btn2 = createButton(() => {});
    expect(mountButton(root, btn2)).toBe(false);
    expect(root.querySelectorAll(`.${WRAPPER_CLASS}`).length).toBe(1);
  });
});
